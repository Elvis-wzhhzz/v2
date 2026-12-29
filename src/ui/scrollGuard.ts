import { enhanceSingPickerModal } from './panelEnhancer';

const savedScroll = new Map<string, number>();

function keyFor(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  if (el.classList.contains('smelt-grid')) return '.smelt-grid';
  if (el.classList.contains('m-body')) return '#modalBox .m-body';
  if (el.classList.contains('eq-stage-right')) return '.eq-stage-right';
  if (el.classList.contains('eq-stage-left')) return '.eq-stage-left';
  if (el.classList.contains('wk-stage-right')) return '.wk-stage-right';
  if (el.classList.contains('wk-stage-left')) return '.wk-stage-left';
  if (el.classList.contains('baggrid')) return '.baggrid';
  return '';
}

function captureModalScrolls() {
  const modalBox = document.getElementById('modalBox');
  if (!modalBox) return;
  modalBox.querySelectorAll<HTMLElement>('.smelt-grid, .sing-picker-grid, .m-body').forEach((el) => {
    const k = keyFor(el);
    if (k) savedScroll.set(k, el.scrollTop);
  });
  savedScroll.set('#modalBox', modalBox.scrollTop);
}

function restoreModalScrolls() {
  const modalBox = document.getElementById('modalBox');
  if (!modalBox) return;
  enhanceSingPickerModal(modalBox);
  modalBox.querySelectorAll<HTMLElement>('.smelt-grid, .sing-picker-grid, .m-body').forEach((el) => {
    const k = keyFor(el);
    if (k && savedScroll.has(k)) {
      el.scrollTop = savedScroll.get(k)!;
    }
  });
  if (savedScroll.has('#modalBox')) {
    modalBox.scrollTop = savedScroll.get('#modalBox')!;
  }
}

let installed = false;

/**
 * Prevents scroll-to-top jumps when game-core.js rebuilds modal innerHTML
 * (e.g. 饰位易形, 归源重塑, 三个皮匠, 装备熔炼, 智识晶粒祈献).
 */
export function installScrollGuard() {
  if (installed) return;
  installed = true;

  let activeModalTitle = '';
  let restoring = false;

  document.addEventListener(
    'scroll',
    (ev) => {
      const t = ev.target as HTMLElement | null;
      if (!t || !(t instanceof HTMLElement)) return;
      if (t.closest('#modalBox')) {
        const k = keyFor(t);
        if (k) savedScroll.set(k, t.scrollTop);
      }
    },
    true
  );

  // Capture right before any click/pointerdown inside #modalBox triggers innerHTML rebuild
  document.addEventListener(
    'pointerdown',
    (ev) => {
      const t = ev.target as HTMLElement | null;
      if (!t || !t.closest('#modalBox')) return;
      captureModalScrolls();
    },
    true
  );

  const modalBox = document.getElementById('modalBox');
  if (modalBox) {
    const obs = new MutationObserver(() => {
      if (restoring) return;
      const newTitle = modalBox.querySelector('h3')?.textContent?.trim() || '';
      if (newTitle && newTitle !== activeModalTitle) {
        // Brand-new modal opened: reset saved scroll for fresh modal
        activeModalTitle = newTitle;
        savedScroll.clear();
        restoring = true;
        try {
          enhanceSingPickerModal(modalBox);
        } finally {
          restoring = false;
        }
        return;
      }
      if (!newTitle) {
        activeModalTitle = '';
        return;
      }
      restoring = true;
      try {
        restoreModalScrolls();
      } finally {
        restoring = false;
      }
      // Second microtask/rAF safety restore in case images/fonts adjust height
      requestAnimationFrame(() => {
        if (restoring) return;
        restoring = true;
        try {
          restoreModalScrolls();
        } finally {
          restoring = false;
        }
      });
    });
    obs.observe(modalBox, { childList: true });
  }
}
