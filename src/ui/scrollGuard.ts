import { enhanceSingPickerModal } from './panelEnhancer';

let installed = false;

/**
 * Installs lightweight, non-fighting scroll guards:
 * 1. Defaults HTMLElement.focus() to { preventScroll: true } so focusing buttons never jumps scrollbars.
 * 2. Blocks accidental scrollIntoView() calls inside game drawers and modals.
 * 3. Tags singularity picker modals for compact layout without mutating user scroll positions.
 *
 * Never attaches global pointerdown/click/MutationObserver scroll-snapback timers so user
 * wheel scrolling and scrollbar dragging always remain 100% responsive and immediate.
 */
export function installScrollGuard() {
  if (installed) return;
  installed = true;

  // 1. Default HTMLElement.focus() to preventScroll: true so clicking buttons/inputs never yanks scrollbars.
  const origFocus = HTMLElement.prototype.focus;
  if (typeof origFocus === 'function' && !(origFocus as any).__preventScrollPatched) {
    const patchedFocus = function (this: HTMLElement, options?: FocusOptions) {
      if (options && typeof options.preventScroll === 'boolean') {
        return origFocus.call(this, options);
      }
      return origFocus.call(this, { ...(options || {}), preventScroll: true });
    };
    (patchedFocus as any).__preventScrollPatched = true;
    HTMLElement.prototype.focus = patchedFocus;
  }

  // 2. Prevent accidental scrollIntoView() calls inside UI drawers/modals from yanking user scroll position.
  const origScrollIntoView = Element.prototype.scrollIntoView;
  if (typeof origScrollIntoView === 'function' && !(origScrollIntoView as any).__scrollGuardPatched) {
    const patchedSIV = function (this: Element, arg?: boolean | ScrollIntoViewOptions) {
      if (
        this.closest?.('.archive-drawer, #modalBox, #bottomDrawer, .vm-overlay, .gw-panel, #hudRoot')
      ) {
        return;
      }
      return origScrollIntoView.call(this, arg as any);
    };
    (patchedSIV as any).__scrollGuardPatched = true;
    Element.prototype.scrollIntoView = patchedSIV;
  }

  // 3. Tag singularity picker modal grids without ever overwriting scrollTop/scrollLeft.
  let tagging = false;
  const modalBox = document.getElementById('modalBox');
  if (modalBox) {
    const modalObs = new MutationObserver(() => {
      if (tagging) return;
      if (!modalBox.querySelector('.smelt-grid, .sing-picker-grid')) return;
      tagging = true;
      try {
        enhanceSingPickerModal(modalBox);
      } finally {
        tagging = false;
      }
    });
    modalObs.observe(modalBox, { childList: true, subtree: true });
  }
}

/**
 * Helper for custom TypeScript panels to synchronously re-render HTML while keeping
 * their own scroll offsets intact (never runs asynchronously after the render frame).
 */
export function withPreservedScroll<T extends HTMLElement>(root: T, renderFn: () => void): void {
  const saved: Array<[HTMLElement, number, number]> = [];
  const collect = (el: HTMLElement) => {
    if (el.scrollTop > 0 || el.scrollLeft > 0) {
      saved.push([el, el.scrollTop, el.scrollLeft]);
    }
  };
  collect(root);
  root
    .querySelectorAll<HTMLElement>('[data-preserve-scroll], .vm-body, .vm-relics-list, .gw-scroll, .archive-body')
    .forEach(collect);
  renderFn();
  for (const [el, top, left] of saved) {
    if (el.isConnected) {
      el.scrollTop = top;
      el.scrollLeft = left;
    }
  }
}
