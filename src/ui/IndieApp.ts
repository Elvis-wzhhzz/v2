import { ICONS } from './icons';
import { hydrateGameIcons } from './gameIcons';
import { enhanceEquipmentUI } from './equipEnhancer';
import { enhanceGemUI } from './gemRedesign';
import { enhancePanelCopy, initSmartTooltip } from './panelEnhancer';
import { installScrollGuard } from './scrollGuard';
import { WorldRenderer, type LandmarkHoverInfo, type WorldLandmarkId, type WorldSnapshot } from '../world/WorldRenderer';
import { VeinMasterModal } from '../vein/VeinMasterModal';
import { VeinMaster2D } from '../vein/VeinMaster2D';
import {
  getVeinMasterState,
  installVeinMasterHooks,
  subscribeVeinMaster,
  syncVeinMasterFromState,
  tickVeinMasterOnline
} from '../vein/veinMasterSystem';
import { pickVeinDialogue } from '../vein/veinDialogue';
import { getConsumableSvg } from './consumableIcons';
import { GemWorkshopPanel } from '../workshop/GemWorkshopPanel';
import { installGemWorkshopHooks, syncGemWorkshopFromState } from '../workshop/gemWorkshopSystem';

declare global {
  interface Window {
    state?: any;
    derived?: any;
    DEPTHS?: Array<{ name: string; ore: string; color: string }>;
    EQUIP_TYPES?: Record<string, { name: string; icon: string; stat: string }>;
    RARITIES?: Record<string, { name: string; color: string }>;
    PREFIX_SETS?: Record<string, { name: string; label: string }>;
    WILD_MAPS?: Record<string, any>;
    WILD_SERIES_META?: Record<string, any>;
    WILD_DIFF?: Record<string, any>;
    WILD_SLOT_NAMES?: Record<string, string>;
    PRESTIGE_CAP?: number;
    AUTO_SELL_CYCLE?: number;
    BET_VOID_FEE?: number;
    calcDerived?: () => any;
    applyTheme?: () => void;
    render?: () => void;
    renderWild?: () => void;
    renderShop?: () => void;
    renderStats?: () => void;
    renderBet?: (force?: boolean) => void;
    renderAch?: (force?: boolean) => void;
    renderGem?: () => void;
    renderEquip?: () => void;
    renderSingShop?: () => void;
    renderTavernShelf?: () => void;
    wildRenderWildDex?: () => void;
    sellOre?: (silent?: boolean) => void;
    descend?: () => void;
    tapTopMiner?: () => void;
    wildState?: () => any;
    wildGear?: () => Record<string, any>;
    wildStats?: (withTemp?: boolean) => any;
    wildMaxHp?: (stats: any, lv: number) => number;
    wildPlayerAttack?: (stats: any, lv: number) => number;
    wildPlayerInterval?: (stats: any, lv: number) => number;
    wildIsAway?: () => boolean;
    wildTowerIsComa?: () => boolean;
    wildSeriesActive?: (s: string) => boolean;
    wildSelectMap?: (id: string) => void;
    wildStart?: () => void;
    wildOpenMapSettings?: () => void;
    wildTowerConfirmStart?: () => void;
    wildPromptHire?: () => void;
    showBoneMarket?: () => void;
    boneMarket?: any;
    cloudEnabled?: () => boolean;
    marketRender?: () => void;
    marketScheduleRefresh?: () => void;
    marketCheckNotifications?: () => void;
    marketRefreshCountdown?: () => number;
    marketTradeIsLocked?: () => boolean;
    marketTradeCooldownLabel?: () => string;
    gemChess?: any;
    gemChessRenderModal?: () => void;
    gemChessRefresh?: (silent?: boolean) => void;
    showGemChessModal?: () => void;
    showCheckinModal?: () => void;
    showLeaderboard?: () => void;
    showHelp?: () => void;
    showCloudPanel?: () => void;
    showWildEncyclopedia?: () => void;
    showWildOffering?: () => void;
    showWildInfo?: () => void;
    momentAmberMenu?: () => void;
    openPipHud?: () => void;
    openAnnouncementModal?: () => void;
    showAnnouncementModal?: (kind?: string) => void;
    saveGame?: (push?: boolean) => void;
    toast?: (msg: string, color?: string, sub?: string, rawHTML?: boolean) => void;
    wildLogRichText?: (text: string, tone: string) => string;
    fmtText?: (n: number) => string;
    fmt?: (n: number) => string;
    fmtPrestige?: (n: number) => string;
    depthCost?: (d: number) => number;
    depthCap?: () => number;
    voidWager?: (silent: boolean, fee: number) => void;
    singMode?: () => boolean;
    singNoGoldActive?: () => boolean;
    prestigeGain?: () => number;
    hasUltimate?: () => boolean;
    ascendReady?: () => boolean;
    betDirty?: boolean;
    wildUiDirty?: boolean;
    wildControlDirty?: boolean;
    cloudUser?: any;
    __wildVisCue?: any;
    __indieOpenWildDex?: () => void;
    _svc?: {
      selected?: string;
      cands?: Record<string, any>;
    };
    svcApplySelected?: () => void;
  }
}

export type ArchiveSectionId =
  | 'shop'
  | 'equip'
  | 'sing'
  | 'gem'
  | 'workshop'
  | 'market'
  | 'bet'
  | 'ascend'
  | 'wildProfile'
  | 'wildCollections'
  | 'wildConsumables'
  | 'wildBook'
  | 'wildKit'
  | 'wildDex'
  | 'veinMaster';

export type BottomSectionId = 'crew' | 'wildControl';
export type OverlayKind = 'settings' | 'ach' | 'stats';

interface MineLogEntry {
  id: number;
  timeStr: string;
  titleHtml: string;
  subHtml: string;
  color: string;
}

type ArchiveLayoutMode = 'wing' | 'wide' | 'stage';

interface PaneSpec {
  icon: string;
  hostId: string;
  title: string;
  kicker: string;
  side: 'left' | 'right';
  layout: ArchiveLayoutMode;
  landmark?: WorldLandmarkId;
}

const ARCHIVE_SPECS: Record<ArchiveSectionId, PaneSpec> = {
  shop: { icon: ICONS.shop, hostId: 'pane-shop', title: '商店', kicker: 'MINING SHOP', side: 'left', layout: 'wing', landmark: 'shop' },
  equip: { icon: ICONS.equip, hostId: 'pane-equip', title: '装备', kicker: 'EQUIPMENT & BAG', side: 'left', layout: 'stage', landmark: 'equip' },
  gem: { icon: ICONS.gem, hostId: 'pane-gem', title: '宝石', kicker: 'GEMSTONES', side: 'left', layout: 'wing', landmark: 'gem' },
  wildProfile: { icon: ICONS.archive, hostId: 'wildProfile', title: '探险者档案', kicker: 'EXPLORER ARCHIVE', side: 'left', layout: 'wing', landmark: 'wildProfile' },
  wildCollections: { icon: ICONS.relics, hostId: 'wildCollectionsPane', title: '陈列品', kicker: 'COLLECTIONS', side: 'left', layout: 'wing', landmark: 'wildProfile' },
  wildConsumables: { icon: ICONS.flask, hostId: 'wildConsumablesPane', title: '探险消耗品', kicker: 'CONSUMABLES', side: 'left', layout: 'wing', landmark: 'wildKit' },
  wildBook: { icon: ICONS.book, hostId: 'wildBookPane', title: '山海杂记', kicker: 'SHANHAI CHRONICLES', side: 'left', layout: 'wing', landmark: 'wildProfile' },
  wildKit: { icon: ICONS.equip, hostId: 'wildKit', title: '矿野之笈', kicker: 'EXPEDITION KIT', side: 'left', layout: 'stage', landmark: 'wildKit' },
  wildDex: { icon: ICONS.map, hostId: 'pane-wild-dex', title: '矿野图鉴', kicker: 'WILD ENCYCLOPEDIA', side: 'left', layout: 'wide', landmark: 'wildMap' },
  sing: { icon: ICONS.spark, hostId: 'pane-sing', title: '奇点商店', kicker: 'SINGULARITY SHOP', side: 'right', layout: 'wing', landmark: 'ascend' },
  market: { icon: ICONS.market, hostId: 'pane-market', title: '矿骨市集', kicker: 'BONE MARKET', side: 'right', layout: 'wide', landmark: 'shop' },
  bet: { icon: ICONS.bet, hostId: 'pane-bet', title: '信吗', kicker: 'BELIEVE IT?', side: 'right', layout: 'wing', landmark: 'bet' },
  workshop: { icon: ICONS.shop, hostId: 'pane-workshop', title: '宝石工坊', kicker: 'GEM WORKSHOP', side: 'right', layout: 'wide', landmark: 'gem' },
  ascend: { icon: ICONS.ascend, hostId: 'pane-ascend', title: '转生/飞升', kicker: 'PRESTIGE & ASCENSION', side: 'right', layout: 'wing', landmark: 'ascend' },
  veinMaster: { icon: ICONS.relics, hostId: 'pane-vein-master', title: '探脉长', kicker: 'VEIN MASTER & RELICS', side: 'left', layout: 'stage' }
};

const BOTTOM_SPECS: Record<BottomSectionId, { hostId: string; title: string }> = {
  crew: { hostId: 'crewModuleHost', title: '矿工团队' },
  wildControl: { hostId: 'wildControl', title: '探险整备与路线' }
};

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatClockTime(d = new Date()): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

const RARITY_COLOR_MAP: Record<string, { label: string; isUnique: boolean; isSystem?: boolean; hex: string }> = {
  unique: { label: '无上', isUnique: true, hex: '#ff5db1' },
  artifact: { label: '至宝', isUnique: false, hex: '#ff6e6e' },
  legend: { label: '传说', isUnique: false, hex: '#ffd154' },
  epic: { label: '史诗', isUnique: false, hex: '#c77dff' },
  rare: { label: '稀有', isUnique: false, hex: '#54aeff' },
  normal: { label: '普通', isUnique: false, hex: '#b6c0ce' }
};

const SYSTEM_MSG_RE =
  /存档|读档|自动保存|云端|登录|退出|同步|设置|重置|切换|复制|导出|导入|签到|公告|成就|提示|已保存|已载入|已开启|已关闭|自动填充|自动出售|网络|保底|已清空|已重置|已更新|已复制|已领取|已解除|成功保存|刷新|绑定|断开|上传|下载|账号|版本|校验|兼容|无可用|未能|错误|失败|无法|暂停|恢复/;

function classifyMineRarity(
  color: string,
  titleHtml: string
): { label: string; isUnique: boolean; isSystem?: boolean; hex: string } {
  const c = String(color || '').trim().toLowerCase();
  const plain = String(titleHtml || '').replace(/<[^>]+>/g, '');

  // System notifications NEVER get a rarity badge or 无上 highlight!
  if (SYSTEM_MSG_RE.test(plain) && !plain.includes('掉落') && !plain.includes('[') && !plain.includes('装备')) {
    return { label: '', isUnique: false, isSystem: true, hex: '#9ea8b6' };
  }

  if (plain.includes('无上')) {
    return RARITY_COLOR_MAP.unique;
  }
  if (c === '#ff6262' || c === '#ff5c5c' || c === '#ff7676' || c === '#ef4444' || c === '#f87171' || c === '#ff6e6e' || plain.includes('至宝') || plain.includes('神器')) {
    return RARITY_COLOR_MAP.artifact;
  }
  if (c === '#ffd154' || c === '#ffd54f' || c === '#fbbf24' || c === '#facc15' || plain.includes('传说')) {
    return RARITY_COLOR_MAP.legend;
  }
  if (c === '#c77dff' || c === '#b894ff' || c === '#c084fc' || c === '#a855f7' || c === '#b388ff' || plain.includes('史诗')) {
    return RARITY_COLOR_MAP.epic;
  }
  if (c === '#54aeff' || c === '#60a5fa' || c === '#38bdf8' || c === '#4ea3ff' || plain.includes('稀有')) {
    return RARITY_COLOR_MAP.rare;
  }
  if (c === '#9ea8b6' || c === '#b6c0ce' || c === '#cbd5e1') {
    return RARITY_COLOR_MAP.normal;
  }
  if (c === '#ffcf5c' || c === '#ff9f43' || c === '#ffd770' || c === '#ffe599' || c === '#ffb74d' || c === '#f59e0b') {
    return RARITY_COLOR_MAP.unique;
  }
  const rTable = window.RARITIES;
  if (rTable && c) {
    for (const [k, meta] of Object.entries(rTable)) {
      if (meta?.color && String(meta.color).trim().toLowerCase() === c) {
        return RARITY_COLOR_MAP[k] || { label: meta.name || '', isUnique: k === 'unique', hex: meta.color };
      }
    }
  }
  return { label: '', isUnique: false, isSystem: true, hex: '#b4c2bd' };
}

function colorizeEquipDropHtml(
  titleHtml: string,
  rInfo: { label: string; isUnique: boolean; isSystem?: boolean; hex: string }
): string {
  if (!rInfo.label || rInfo.isSystem) return titleHtml;
  const cls = rInfo.isUnique ? 'log-eq-name r-unique-txt' : 'log-eq-name';
  const style = rInfo.isUnique ? '' : ` style="color:${escapeHtml(rInfo.hex)}"`;
  const re = /(\[[^\]<>]{1,6}\][^·\s<>,，。！!（(]{1,10})/;
  if (re.test(titleHtml) && !titleHtml.includes('log-eq-name')) {
    return titleHtml.replace(re, `<span class="${cls}"${style}>$1</span>`);
  }
  return titleHtml;
}

export class IndieApp {
  private world: WorldRenderer;
  private hudRoot: HTMLElement;
  private sinkEl: HTMLElement;

  private activeMode: 'mine' | 'wild' | null = null;
  private archiveOpen = false;
  private archiveSection: ArchiveSectionId = 'shop';
  private bottomOpen = false;
  private logExpanded = false;
  private overlayOpen: OverlayKind | null = null;

  private mountedArchive: HTMLElement | null = null;
  private mountedBottom: HTMLElement | null = null;
  private mountedOverlay: HTMLElement | null = null;

  private mineLogs: MineLogEntry[] = [];
  private mineLogSeq = 0;
  private mineLogDirty = true;
  private logPinnedBottom = true;

  private syncTimer = 0;
  private engineReady = false;
  private iconObserver: MutationObserver | null = null;
  private iconHydrateScheduled = false;
  private iconHydrateTimer = 0;
  private pendingEnhanceRoots = new Set<HTMLElement>();
  private lastPlateLayoutSig = '';
  private veinModal: VeinMasterModal | null = null;
  private veinHostEl: HTMLElement | null = null;
  private workshopPanel: GemWorkshopPanel | null = null;
  private workshopHostEl: HTMLElement | null = null;
  private homeVein2d: VeinMaster2D | null = null;
  private homeBubbleTimer = 0;
  private veinUnsub: (() => void) | null = null;
  private activeDockPopover: 'sell' | 'descend' | null = null;
  private els: Record<string, HTMLElement | null> = {};
  private lastCache: Record<string, string> = {};

  constructor(world: WorldRenderer) {
    this.world = world;
    this.hudRoot = document.getElementById('indieHud') as HTMLElement;
    this.sinkEl = document.getElementById('engineDomSink') as HTMLElement;

    this.renderHudShell();
    this.syncDrawerStates();
    this.bindHudEvents();
    initSmartTooltip();
    installScrollGuard();
    this.setupIconObserver();
    this.initHomeVeinMaster();
    this.initResourcesPlateDragScroll();
    window.addEventListener('resize', () => this.updateResourcesPlateLayout());

    const installOverrides = () => {
      window.__indieOpenWildDex = () => this.openArchive('wildDex', true);
      window.showBoneMarket = () => this.openArchive('market', true);
      window.showGemChessModal = () => this.openArchive('workshop', true);
      this.installToastRecorder();
      this.installSyncRenderHooks();
      this.installSaveConfirmHook();
      installVeinMasterHooks();
      installGemWorkshopHooks();
    };
    installOverrides();

    const initMode: 'mine' | 'wild' =
      window.state && window.wildState?.()?.mode === 'wild' ? 'wild' : 'mine';
    this.applyModeLayout(initMode, true);
    requestAnimationFrame(() => this.updateResourcesPlateLayout());

    this.syncTimer = window.setInterval(() => this.syncFromEngine(), 160);
    window.addEventListener('load', () => {
      setTimeout(() => {
        installOverrides();
        this.refreshAllMounted();
        this.syncFromEngine();
        this.applyAllEnhancements();
        this.updateResourcesPlateLayout();
      }, 60);
    });
  }

  private updateToastOpticalCenter() {
    const box = document.getElementById('toasts');
    if (!box) return;
    const leftRib = document.getElementById('sceneRibbonLeft');
    const rightRib = document.getElementById('sceneRibbonRight');
    const vw = window.innerWidth || 1280;
    if (leftRib && rightRib && vw >= 860) {
      const lr = leftRib.getBoundingClientRect();
      const rr = rightRib.getBoundingClientRect();
      if (lr.width > 0 && rr.width > 0 && rr.left - lr.right > 180) {
        const cx = Math.round((lr.right + rr.left) / 2);
        box.style.setProperty('--toast-cx', `${cx}px`);
        return;
      }
    }
    box.style.setProperty('--toast-cx', '50%');
  }

  private installToastRecorder() {
    const orig = window.toast;
    if (typeof orig !== 'function' || (orig as any).__indieToastHooked) return;
    const app = this;
    window.addEventListener('resize', () => app.updateToastOpticalCenter(), { passive: true });
    const wrapped = function (this: unknown, msg: string, color?: string, sub?: string, rawHTML?: boolean, drop?: { rarity: string; status: string }) {
      // Always record the full detail inside the bottom-right game log
      app.recordMineToast(msg, color, sub, rawHTML);

      // Keep top-center toast banner quiet & concise: skip noisy routine auto-sell messages
      const plain = String(msg || '').replace(/<[^>]+>/g, '').trim();
      const plainSub = String(sub || '').replace(/<[^>]+>/g, '').trim();
      if (
        /自动出售|已放入装备背包|背包已满且无更低优先级装备/.test(plain) &&
        !/获得|无上|至宝|失败|不足|解锁|开启|完成/.test(plain)
      ) {
        return;
      }

      app.updateToastOpticalCenter();

      // Limit visible stacked toasts to 2 for lightweight HUD clarity
      const box = document.getElementById('toasts');
      if (box) {
        while (box.children.length >= 2) {
          box.firstElementChild?.remove();
        }
      }

      // The game log retains the full placement history. Keep the banner to two lines.
      if (drop) {
        const hex = RARITY_COLOR_MAP[drop.rarity]?.hex || RARITY_COLOR_MAP.normal.hex;
        const banner = `<span class="drop-banner" style="--drop:${hex}"><span class="drop-title">${rawHTML ? msg : escapeHtml(msg)}</span><span class="drop-status">${escapeHtml(drop.status)}</span></span>`;
        return orig.call(this, banner, hex, undefined, true);
      }

      // Preserve meaningful context (e.g. "获得 xxx" or brief sub detail) instead of over-truncating
      let displayMsg = msg;
      const shouldAppendSub =
        plainSub &&
        plain.length <= 24 &&
        !/点击|请先|可在|会自动/.test(plainSub) &&
        /获得|掉落|解锁|完成|提升|购买|出售|兑换|合成|升级|重塑|易形|破启/.test(plain);
      if (shouldAppendSub) {
        const shortSub = plainSub.length > 22 ? `${plainSub.slice(0, 20)}…` : plainSub;
        displayMsg = rawHTML
          ? `${msg} <span style="opacity:.78;font-weight:500">· ${escapeHtml(shortSub)}</span>`
          : `${plain} · ${shortSub}`;
        return orig.call(this, displayMsg, color, undefined, true);
      }
      if (!rawHTML && plain.length > 48) {
        displayMsg = `${plain.slice(0, 46)}…`;
      }
      return orig.call(this, displayMsg, color, undefined, rawHTML);
    };
    (wrapped as any).__indieToastHooked = true;
    window.toast = wrapped;
  }

  private recordMineToast(msg: string, color?: string, sub?: string, rawHTML?: boolean) {
    const cleanMsg = String(msg || '').trim();
    if (!cleanMsg) return;
    const titleHtml = rawHTML ? cleanMsg : escapeHtml(cleanMsg);
    const subHtml = sub ? (rawHTML ? String(sub) : escapeHtml(String(sub))) : '';
    this.mineLogs.push({
      id: ++this.mineLogSeq,
      timeStr: formatClockTime(),
      titleHtml,
      subHtml,
      color: color || '#e8c88a'
    });
    if (this.mineLogs.length > 220) {
      this.mineLogs.splice(0, this.mineLogs.length - 220);
    }
    this.mineLogDirty = true;
  }

  private installSyncRenderHooks() {
    const wrap = (
      key:
        | 'renderShop'
        | 'renderSingShop'
        | 'renderTavernShelf'
        | 'renderGem'
        | 'renderEquip'
        | 'renderBet'
        | 'renderWild'
        | 'render',
      scopeFn: () => Array<ParentNode | null | undefined>
    ) => {
      const orig = (window as any)[key];
      if (typeof orig !== 'function' || orig.__indieSyncWrapped) return;
      const app = this;
      const wrapped = function (this: unknown, ...args: unknown[]) {
        const scopes = scopeFn();
        // Synchronously preserve scroll offsets across passive re-renders (e.g. gear drops in renderEquip)
        const savedScroll: Array<[HTMLElement, number, number]> = [];
        const captureEl = (el: HTMLElement | null) => {
          if (!el) return;
          savedScroll.push([el, el.scrollTop, el.scrollLeft]);
        };
        if (key === 'renderEquip' || key === 'renderGem') {
          scopes.forEach((sc) => {
            if (!(sc instanceof HTMLElement)) return;
            captureEl(sc);
            sc.querySelectorAll<HTMLElement>(
              '.eq-stage-left, .eq-stage-right, .baggrid, #dropFeed, #gemFeed, #pane-equip, #pane-gem, .gem-bag'
            ).forEach(captureEl);
          });
        }
        const res = orig.apply(this, args);
        app.runEnhancementsOn(scopes);
        if (savedScroll.length) {
          const restore = () => {
            for (const [el, top, left] of savedScroll) {
              if (!el.isConnected) continue;
              if (Math.abs(el.scrollTop - top) > 0.5) el.scrollTop = top;
              if (Math.abs(el.scrollLeft - left) > 0.5) el.scrollLeft = left;
            }
          };
          restore();
        }
        return res;
      };
      (wrapped as any).__indieSyncWrapped = true;
      (window as any)[key] = wrapped;
    };

    wrap('renderShop', () => [this.els.archiveBody]);
    wrap('renderSingShop', () => [this.els.archiveBody]);
    wrap('renderTavernShelf', () => [this.els.archiveBody]);
    wrap('renderGem', () => [this.els.archiveBody]);
    wrap('renderEquip', () => [this.els.archiveBody]);
    wrap('renderBet', () => [this.els.archiveBody]);
    wrap('renderWild', () => [this.els.archiveBody, this.els.bottomDrawerBody]);
    // NOTE: Do NOT wrap 10Hz render() here — it caused full DOM enhancement scans 10×/sec and severe frame drops!
  }

  private installSaveConfirmHook() {
    const orig = window.svcApplySelected;
    if (typeof orig !== 'function' || (orig as any).__indieSaveHooked) return;
    const app = this;
    const wrapped = function (this: unknown) {
      const svc = window._svc;
      const k = svc?.selected;
      const c = k && svc?.cands ? svc.cands[k] : null;
      if (!c || c.off) {
        return orig.call(this);
      }
      const chosenTime = Math.max(0, Number(c.st?.playtime) || 0);
      let maxTime = chosenTime;
      ['auto', 'bak', 'local'].forEach((key) => {
        const item = svc?.cands?.[key];
        if (item && !item.off && item.st) {
          maxTime = Math.max(maxTime, Math.max(0, Number(item.st.playtime) || 0));
        }
      });
      if (chosenTime < maxTime) {
        const fmtSec = (sec: number) => {
          const s = Math.max(0, Math.floor(sec));
          const h = Math.floor(s / 3600);
          const m = Math.floor((s % 3600) / 60);
          const r = s % 60;
          if (h > 0) return `${h}小时${m}分`;
          if (m > 0) return `${m}分${r}秒`;
          return `${r}秒`;
        };
        app.showSaveConfirmModal(
          `当前所选存档累计在线时长为 <b>${fmtSec(chosenTime)}</b>，低于其他可用存档（最长 <b>${fmtSec(maxTime)}</b>）。<br>载入后可能覆盖其他存档中的较新进度，确定继续载入吗？`,
          () => {
            const savedConfirm = window.confirm;
            window.confirm = () => true;
            try {
              orig.call(window);
            } finally {
              window.confirm = savedConfirm;
            }
          }
        );
        return;
      }
      return orig.call(this);
    };
    (wrapped as any).__indieSaveHooked = true;
    window.svcApplySelected = wrapped;
  }

  private showSaveConfirmModal(htmlMessage: string, onConfirm: () => void) {
    document.getElementById('svcCustomConfirm')?.remove();
    const backdrop = document.createElement('div');
    backdrop.id = 'svcCustomConfirm';
    backdrop.className = 'svc-confirm-backdrop';
    backdrop.innerHTML = `
      <div class="svc-confirm-dialog plate" role="alertdialog" aria-modal="true" aria-labelledby="svcConfirmTitle">
        <div class="svc-confirm-head" id="svcConfirmTitle">确认载入较早存档</div>
        <div class="svc-confirm-body">${htmlMessage}</div>
        <div class="svc-confirm-actions">
          <button type="button" class="svc-cf-btn" id="svcCfCancel">取消</button>
          <button type="button" class="svc-cf-btn is-primary" id="svcCfOk">确认载入</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector('#svcCfCancel')?.addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.remove();
    });
    backdrop.querySelector('#svcCfOk')?.addEventListener('click', () => {
      backdrop.remove();
      onConfirm();
    });
  }

  private observeEnhancementRoots() {
    const modalBox = document.getElementById('modalBox');
    [this.els.archiveBody, this.els.bottomDrawerBody, this.els.hudModalBody, modalBox].forEach((el) => {
      if (el) {
        this.iconObserver?.observe(el, { childList: true, subtree: true });
      }
    });
  }

  private runEnhancementsOn(targets: Array<ParentNode | null | undefined>) {
    // Capture scroll offsets before any DOM enhancements to prevent scroll jumping to top
    const scrollSelectors = [
      '.archive-body',
      '.bottom-drawer-body',
      '.eq-stage-left',
      '.eq-stage-right',
      '.wk-stage-left',
      '.wk-stage-right'
    ];
    const savedScrolls: Array<[HTMLElement, number]> = [];
    for (const sel of scrollSelectors) {
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        if (el.scrollTop > 0) savedScrolls.push([el, el.scrollTop]);
      });
    }

    this.iconObserver?.disconnect();
    try {
      for (const root of targets) {
        if (!root) continue;
        hydrateGameIcons(root);
        enhanceEquipmentUI(root);
        enhanceGemUI(root);
        enhancePanelCopy(root);
      }
    } finally {
      this.observeEnhancementRoots();
      for (const [el, top] of savedScrolls) {
        if (el.isConnected && Math.abs(el.scrollTop - top) > 1) {
          el.scrollTop = top;
        }
      }
    }
  }

  private applyAllEnhancements() {
    const modalBox = document.getElementById('modalBox');
    this.runEnhancementsOn([this.els.archiveBody, this.els.bottomDrawerBody, this.els.hudModalBody, modalBox]);
  }

  private setupIconObserver() {
    this.iconObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        // Ignore pure text/countdown mutations to prevent frame spikes during ticking timers
        if (m.type !== 'childList') continue;
        let hasElement = false;
        for (let i = 0; i < m.addedNodes.length; i++) {
          if (m.addedNodes[i].nodeType === 1) {
            hasElement = true;
            break;
          }
        }
        if (!hasElement) continue;
        const target = m.target instanceof HTMLElement ? m.target : null;
        if (!target) continue;
        const host =
          target.closest<HTMLElement>('#archiveBody, #bottomDrawerBody, #hudModalBody, #modalBox') ||
          target;
        if (host.querySelector?.('.gw-root, .vm-shell') && !target.closest('#pane-equip, #pane-gem, #wildKit, #pane-shop')) {
          continue;
        }
        this.pendingEnhanceRoots.add(host);
      }
      if (this.pendingEnhanceRoots.size > 0) {
        this.scheduleIconHydration();
      }
    });
    this.observeEnhancementRoots();
    this.scheduleIconHydration();
  }

  private scheduleIconHydration() {
    if (this.iconHydrateScheduled) return;
    this.iconHydrateScheduled = true;
    if (this.iconHydrateTimer) clearTimeout(this.iconHydrateTimer);
    this.iconHydrateTimer = window.setTimeout(() => {
      requestAnimationFrame(() => {
        this.iconHydrateScheduled = false;
        this.iconHydrateTimer = 0;
        if (this.pendingEnhanceRoots.size > 0) {
          const roots = Array.from(this.pendingEnhanceRoots);
          this.pendingEnhanceRoots.clear();
          this.runEnhancementsOn(roots);
        } else {
          this.applyAllEnhancements();
        }
      });
    }, 48);
  }

  private renderHudShell() {
    this.hudRoot.innerHTML = `
      <!-- Ambient Atmospheric Edge Veil (Zero backdrop-filter) -->
      <div id="hudVeil"></div>

      <!-- Top Row: Logo + Aligned Resource Status Bar + Right Utility Circles -->
      <header class="top-hud-bar" id="topHudBar">
        <div class="brand-card plate hud-interactive" id="crestCard">
          <div class="brand-herald" id="crestEmblem">${ICONS.heraldCrest}</div>
          <div class="brand-copy">
            <div class="brand-title">矿工<span id="hudPlayerName">???</span>传说</div>
            <div class="brand-loc-static" title="当前所在区域">
              <span class="loc-ico" id="locIco">${ICONS.pickaxe}</span>
              <span id="crestLocationLabel">第 1 层 · 泥土层</span>
            </div>
          </div>
        </div>

        <div class="resources-plate plate hud-interactive" id="resourcesPlate">
          <button type="button" class="res-cell res-btn" id="hudAmberBtn" data-hud-tip="瞬光珀 · 点击加速或开启秘宝">
            <span class="res-ico amber">${ICONS.amber}</span>
            <span class="res-num" id="hudAmber">0</span>
          </button>
          <div class="res-cell" id="resGoldCell" data-hud-tip="金币储备">
            <span class="res-ico gold">${ICONS.gold}</span>
            <span class="res-num" id="hudGold">0</span>
          </div>
          <div class="res-cell" id="resIncomeCell" data-hud-tip="每秒自动金币产值">
            <span class="res-ico good">${ICONS.income}</span>
            <span class="res-num" id="hudIncome">0/s</span>
          </div>
          <div class="res-cell" id="resPrestigeCell" data-hud-tip="声望值">
            <span class="res-ico brass">${ICONS.prestige}</span>
            <span class="res-num" id="hudPrestige">0</span>
          </div>
          <div class="res-cell" id="resMultCell" data-hud-tip="综合全局倍率">
            <span class="res-ico mult">${ICONS.mult}</span>
            <span class="res-num" id="hudMult">×1.00</span>
          </div>
          <div class="res-cell" id="resLuckCell" data-hud-tip="幸运值">
            <span class="res-ico good">${ICONS.luck}</span>
            <span class="res-num" id="hudLuck">0</span>
          </div>
        </div>

        <div class="tools-circles hud-interactive">
          <button type="button" class="circle-medallion" id="hudAnnounceBtn" data-hud-tip="游戏公告">
            ${ICONS.announce}
          </button>
          <button type="button" class="circle-medallion" id="hudCheckinBtn" data-hud-tip="每日签到">
            ${ICONS.checkin}<span class="badge-dot" id="hudCheckinDot"></span>
          </button>
          <button type="button" class="circle-medallion" id="hudAchBtn" data-hud-tip="成就">
            ${ICONS.ach}<span class="badge-dot" id="hudAchDot"></span>
          </button>
          <button type="button" class="circle-medallion" id="hudStatsBtn" data-hud-tip="统计">
            ${ICONS.stats}
          </button>
          <button type="button" class="circle-medallion" id="hudSettingsBtn" data-hud-tip="设置">
            ${ICONS.settings}
          </button>
        </div>
      </header>

      <!-- Second Row: Scene-Specific Left Ribbon & Persistent Right Shared Ribbon -->
      <div class="nav-hud-bar" id="navHudBar">
        <nav class="scene-ribbon plate hud-interactive" id="sceneRibbonLeft" aria-label="当前场景功能"></nav>
        <nav class="scene-ribbon plate hud-interactive" id="sceneRibbonRight" aria-label="通用核心功能"></nav>
      </div>

      <!-- Bottom-Left: Double-Sided 3D Flipping Mode Medallion + Matching Action Medallions -->
      <div class="dock-tap-floats" id="dockTapFloats" aria-hidden="true"></div>
      <div class="bottom-left-dock hud-interactive" id="bottomLeftDock">
        <button type="button" class="flip-medallion" id="modeFlipBtn" title="点击翻转切换矿洞 / 矿野">
          <span class="flip-coin-scene">
            <span class="flip-coin-inner">
              <span class="flip-face flip-face-mine">
                <span class="medallion-ring-inner"></span>
                <span class="medallion-svg">${ICONS.medallionMineCoin}</span>
                <span class="medallion-subbadge">切换</span>
              </span>
              <span class="flip-face flip-face-wild">
                <span class="medallion-ring-inner"></span>
                <span class="medallion-svg">${ICONS.medallionWildCoin}</span>
                <span class="medallion-subbadge">切换</span>
              </span>
            </span>
          </span>
          <b class="medallion-label" id="modeFlipLabel">矿洞</b>
        </button>

        <span class="dock-sep"></span>

        <div class="dock-medallion-row" id="dockMineRow">
          <div class="dock-btn-anchor">
            <button type="button" class="hero-medallion dock-action emerald" id="dockTapBtn" title="手工敲击采矿">
              <span class="medallion-disc">
                <span class="medallion-ring-inner"></span>
                <span class="medallion-svg">${ICONS.medallionTap}</span>
              </span>
              <b class="medallion-label">敲击</b>
            </button>
          </div>

          <div class="dock-btn-anchor">
            <button type="button" class="hero-medallion dock-action primary" id="dockSellBtn" data-hud-tip="挖矿背包 · 悬停查看容量与溢价">
              <span class="medallion-disc has-progress-ring">
                <svg class="medallion-progress-svg" viewBox="0 0 60 60" aria-hidden="true">
                  <circle class="mp-track" cx="30" cy="30" r="27" />
                  <circle class="mp-fill" id="dockSellRingFill" cx="30" cy="30" r="27" />
                </svg>
                <span class="medallion-ring-inner"></span>
                <span class="medallion-svg">${ICONS.medallionSell}</span>
                <span class="medallion-subbadge" id="dockSellSub">0%</span>
              </span>
              <b class="medallion-label" id="dockSellLabel">背包</b>
            </button>
            <div class="dock-popover plate" id="dockSellPopover" hidden>
              <div class="dp-head">挖矿背包</div>
              <div class="dp-stat"><span id="dpOreRatio">0 / 4</span><b id="dpOreVal">+0</b></div>
              <div class="dp-actions">
                <button type="button" class="dp-btn is-primary" id="dpManualSellBtn">立即出售</button>
                <button type="button" class="dp-btn" id="dpAutoSellToggleBtn">自动出售：关</button>
              </div>
            </div>
          </div>

          <div class="dock-btn-anchor">
            <button type="button" class="hero-medallion dock-action secondary" id="dockDescendBtn" data-hud-tip="下潜至下一矿层">
              <span class="medallion-disc has-progress-ring">
                <svg class="medallion-progress-svg" viewBox="0 0 60 60" aria-hidden="true">
                  <circle class="mp-track" cx="30" cy="30" r="27" />
                  <circle class="mp-fill is-descend" id="dockDescendRingFill" cx="30" cy="30" r="27" />
                </svg>
                <span class="medallion-ring-inner"></span>
                <span class="medallion-svg">${ICONS.medallionDescend}</span>
                <span class="medallion-subbadge" id="dockDescendSub">L1</span>
              </span>
              <b class="medallion-label">下潜</b>
            </button>
            <div class="dock-popover plate" id="dockDescendPopover" hidden>
              <div class="dp-head" id="dpDescTitle">下一矿层突破</div>
              <div class="dp-meta" id="dpDescNeed">所需金币：—</div>
              <div class="dp-meta" id="dpDescEta">预计时间：—</div>
              <button type="button" class="dp-btn is-primary" id="dpDescGoBtn">立即下潜</button>
            </div>
          </div>

          <button type="button" class="hero-medallion dock-action slate" id="dockCrewBtn" data-hud-tip="展开矿工团队">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg">${ICONS.medallionCrew}</span>
              <span class="medallion-subbadge" id="dockCrewSub">1/16</span>
            </span>
            <b class="medallion-label">团队</b>
          </button>

          <button type="button" class="hero-medallion dock-action amber" id="dockVeinBtn" title="探脉长 · 角色装扮与圣物">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg">${ICONS.archive}</span>
              <span class="medallion-subbadge" id="dockVeinSub">圣物</span>
            </span>
            <b class="medallion-label">探脉长</b>
          </button>
        </div>

        <div class="dock-medallion-row" id="dockWildRow" style="display:none">
          <button type="button" class="hero-medallion dock-action primary" id="dockWildGoBtn" title="出征探险或查看巡行">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg">${ICONS.medallionExpedition}</span>
              <span class="medallion-subbadge" id="dockWildGoSub">就绪</span>
            </span>
            <b class="medallion-label" id="dockWildGoLabel">出征</b>
          </button>
          <button type="button" class="hero-medallion dock-action secondary" id="dockWildTowerBtn" title="进入野径重塔试炼" style="display:none">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg">${ICONS.medallionTower}</span>
              <span class="medallion-subbadge" id="dockWildTowerSub">试炼</span>
            </span>
            <b class="medallion-label">重塔</b>
          </button>
          <button type="button" class="hero-medallion dock-action slate" id="dockWildControlBtn" title="展开探险整备与路线设置">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg">${ICONS.medallionMap}</span>
              <span class="medallion-subbadge" id="dockWildHpSub">100%</span>
            </span>
            <b class="medallion-label">整备/路线</b>
          </button>
          <button type="button" class="hero-medallion dock-action amber" id="dockWildConsBtn" data-hud-tip="查看与装配探险消耗品">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg" id="dockWildConsIcon">${getConsumableSvg(null)}</span>
            </span>
            <b class="medallion-label" id="dockWildConsLabel">消耗品</b>
          </button>
          <button type="button" class="hero-medallion dock-action amber" id="dockWildOfferBtn" title="查看巨龙供奉清单" style="display:none">
            <span class="medallion-disc">
              <span class="medallion-ring-inner"></span>
              <span class="medallion-svg">${ICONS.medallionOffering}</span>
            </span>
            <b class="medallion-label">供奉</b>
          </button>
        </div>
      </div>

      <!-- Home-Screen Interactive Vein Master (visible in mine mode when showOnHome is ON) -->
      <div class="vm-home-wrap" id="vmHomeWrap" aria-live="polite">
        <div class="vm-home-bubble" id="vmHomeBubble" hidden>
          <span class="vm-hb-tag" id="vmHomeBubbleTag">闲谈</span>
          <p class="vm-hb-text" id="vmHomeBubbleText"></p>
        </div>
        <button type="button" class="vm-home-actor hud-interactive" id="vmHomeActor" title="点击和探脉长聊一句"></button>
      </div>

      <!-- Bottom-Right: Live Game Log Card (Mine Log / Wild Log, 3-Row Semi-Transparent -> Expandable Opaque Upward Panel) -->
      <section class="log-corner-card hud-interactive" id="logCornerCard">
        <header class="log-corner-head" id="logCornerHead" role="button" tabindex="0" aria-expanded="false">
          <span class="log-head-ico">${ICONS.chronicle}</span>
          <b class="log-head-title" id="logCornerTitle">矿洞日志</b>
          <span class="log-head-count" id="logCornerCount">0 条</span>
          <span class="log-head-rule"></span>
          <span class="log-head-toggle" id="logCornerToggle">${ICONS.chevronUp}<span>展开</span></span>
        </header>
        <div class="log-corner-body" id="logCornerBody"></div>
        <button type="button" class="log-jump-btn" id="logCornerJump" title="滚动到最新日志">↓ 最新</button>
      </section>

      <!-- Stage / Wide Sheet Backdrop Scrim (Zero backdrop-filter) -->
      <div class="archive-backdrop hud-interactive" id="archiveBackdrop" aria-hidden="true"></div>

      <!-- On-Demand Slide-Over Archive / Stage Drawer -->
      <aside class="archive-drawer plate hud-interactive" id="archiveDrawer" data-side="left" data-layout="wing" aria-hidden="true">
        <header class="archive-head">
          <div class="archive-head-title-row">
            <span id="archiveSeal" class="archive-seal" aria-hidden="true"></span>
            <div>
              <div class="archive-kicker" id="archiveKicker">MINING SHOP</div>
              <h2 class="archive-title" id="archiveTitle">商店</h2>
            </div>
            <span class="archive-rule"></span>
            <button type="button" class="archive-close-btn" id="archiveCloseBtn" aria-label="关闭档案">${ICONS.close}</button>
          </div>
        </header>
        <div class="archive-body" id="archiveBody"></div>
      </aside>

      <!-- On-Demand Bottom-Left Expandable Deck (Miner Crew / Wild Control) -->
      <section class="bottom-drawer plate hud-interactive" id="bottomDrawer" aria-hidden="true">
        <header class="archive-head compact">
          <div class="archive-head-title-row">
            <h3 class="archive-title sm" id="bottomDrawerTitle">矿工团队与货仓</h3>
            <span class="archive-rule"></span>
            <button type="button" class="archive-close-btn" id="bottomCloseBtn" aria-label="收起">${ICONS.close}</button>
          </div>
        </header>
        <div class="bottom-drawer-body" id="bottomDrawerBody"></div>
      </section>

      <!-- Global Settings / About Overlay Dialog -->
      <div class="hud-modal-backdrop hud-interactive" id="hudModalBackdrop">
        <div class="hud-modal-dialog plate" id="hudModalDialog" role="dialog" aria-modal="true">
          <div class="hud-modal-head">
            <div>
              <div class="archive-kicker" id="hudModalKicker">GLOBAL SYSTEM</div>
              <h3 class="hud-modal-title" id="hudModalTitle">设置</h3>
            </div>
            <span class="archive-rule"></span>
            <button type="button" class="archive-close-btn" id="hudModalClose" aria-label="关闭">${ICONS.close}</button>
          </div>
          <div class="hud-modal-body" id="hudModalBody"></div>
        </div>
      </div>

      <!-- Minimalist 3D Landmark Hover Label -->
      <div class="world-hover-tag plate" id="worldHoverTag">
        <b id="worldHoverTitle"></b>
        <span id="worldHoverSub"></span>
      </div>

      <!-- Mobile Portrait Soft Landscape Prompt (shown only on coarse-pointer portrait screens) -->
      <div class="mobile-rotate-pill hud-interactive" id="mobileRotatePill" hidden>
        <span>横屏视野更佳</span>
        <button type="button" id="mobileRotateBtn">一键横屏</button>
        <button type="button" id="mobileRotateClose" aria-label="忽略横屏提示">×</button>
      </div>
    `;

    const ids = [
      'crestCard', 'crestEmblem', 'hudPlayerName', 'locIco', 'crestLocationLabel',
      'sceneRibbonLeft', 'sceneRibbonRight',
      'hudGold', 'hudIncome', 'hudPrestige', 'hudAmberBtn', 'hudAmber', 'hudMult', 'hudLuck',
      'resGoldCell', 'resIncomeCell', 'resPrestigeCell', 'resMultCell', 'resLuckCell',
      'hudAnnounceBtn', 'hudCheckinBtn', 'hudCheckinDot', 'hudAchBtn', 'hudAchDot', 'hudStatsBtn', 'hudSettingsBtn',
      'resourcesPlate',
      'modeFlipBtn', 'modeFlipLabel', 'dockMineRow', 'dockWildRow',
      'dockTapBtn', 'dockTapFloats',
      'dockSellBtn', 'dockSellSub', 'dockSellLabel', 'dockSellRingFill', 'dockSellPopover',
      'dpOreRatio', 'dpOreVal', 'dpManualSellBtn', 'dpAutoSellToggleBtn',
      'dockDescendBtn', 'dockDescendSub', 'dockDescendRingFill', 'dockDescendPopover',
      'dpDescTitle', 'dpDescNeed', 'dpDescEta', 'dpDescGoBtn',
      'dockCrewBtn', 'dockCrewSub', 'dockVeinBtn', 'dockVeinSub',
      'dockWildGoBtn', 'dockWildGoLabel', 'dockWildGoSub', 'dockWildTowerBtn', 'dockWildTowerSub',
      'dockWildControlBtn', 'dockWildHpSub', 'dockWildConsBtn', 'dockWildConsIcon', 'dockWildConsLabel', 'dockWildOfferBtn',
      'vmHomeWrap', 'vmHomeBubble', 'vmHomeBubbleTag', 'vmHomeBubbleText', 'vmHomeActor',
      'logCornerCard', 'logCornerHead', 'logCornerTitle', 'logCornerCount', 'logCornerToggle', 'logCornerBody', 'logCornerJump',
      'archiveBackdrop', 'archiveDrawer', 'archiveSeal', 'archiveKicker', 'archiveTitle', 'archiveCloseBtn', 'archiveBody',
      'bottomDrawer', 'bottomDrawerTitle', 'bottomCloseBtn', 'bottomDrawerBody',
      'hudModalBackdrop', 'hudModalDialog', 'hudModalKicker', 'hudModalTitle', 'hudModalClose', 'hudModalBody',
      'worldHoverTag', 'worldHoverTitle', 'worldHoverSub'
    ];
    ids.forEach((id) => {
      this.els[id] = document.getElementById(id);
    });
  }

  private renderSceneRibbons(mode: 'mine' | 'wild') {
    if (this.els.sceneRibbonLeft) {
      if (mode === 'mine') {
        this.els.sceneRibbonLeft.innerHTML = `
          <button type="button" class="ribbon-btn" data-archive-tab="shop">${ICONS.shop}<span>商店</span></button>
          <button type="button" class="ribbon-btn" data-archive-tab="equip">${ICONS.equip}<span>装备</span><span class="badge-dot" id="hudEquipDot"></span></button>
          <button type="button" class="ribbon-btn" data-archive-tab="gem">${ICONS.gem}<span>宝石</span></button>
        `;
      } else {
        this.els.sceneRibbonLeft.innerHTML = `
          <button type="button" class="ribbon-btn" data-archive-tab="wildProfile">${ICONS.archive}<span>档案</span></button>
          <button type="button" class="ribbon-btn" data-archive-tab="wildCollections">${ICONS.relics}<span>陈列品</span></button>
          <button type="button" class="ribbon-btn" data-archive-tab="wildBook">${ICONS.book}<span>山海杂记</span></button>
          <button type="button" class="ribbon-btn" data-archive-tab="wildKit">${ICONS.equip}<span>矿野之笈</span></button>
          <button type="button" class="ribbon-btn" data-archive-tab="wildDex">${ICONS.map}<span>图鉴</span></button>
        `;
      }
      this.els.hudEquipDot = document.getElementById('hudEquipDot');
    }

    if (this.els.sceneRibbonRight && !this.els.sceneRibbonRight.dataset.built) {
      this.els.sceneRibbonRight.dataset.built = '1';
      this.els.sceneRibbonRight.innerHTML = `
        <button type="button" class="ribbon-btn" data-archive-tab="sing">${ICONS.spark}<span>奇点商店</span></button>
        <button type="button" class="ribbon-btn" data-archive-tab="market">${ICONS.market}<span>市集</span><span class="badge-dot" id="hudMarketDot"></span></button>
        <button type="button" class="ribbon-btn" data-archive-tab="bet">${ICONS.bet}<span>信吗</span><span class="badge-dot" id="hudBetDot"></span></button>
        <button type="button" class="ribbon-btn" data-archive-tab="workshop">${ICONS.gem}<span>工坊</span></button>
        <button type="button" class="ribbon-btn" data-archive-tab="ascend">${ICONS.ascend}<span>转生/飞升</span></button>
      `;
      this.els.hudMarketDot = document.getElementById('hudMarketDot');
      this.els.hudBetDot = document.getElementById('hudBetDot');
    }

    this.syncActiveHighlights();
  }

  private syncDrawerStates() {
    const curLayout = ARCHIVE_SPECS[this.archiveSection]?.layout || 'wing';
    const curSide = ARCHIVE_SPECS[this.archiveSection]?.side || 'left';
    document.body.classList.toggle('archive-open', this.archiveOpen);
    document.body.classList.toggle('archive-right-open', this.archiveOpen && curLayout === 'wing' && curSide === 'right');
    document.body.classList.toggle('archive-modal-open', this.archiveOpen);
    document.body.classList.toggle('bottom-open', this.bottomOpen);
    document.body.classList.toggle('log-expanded', this.logExpanded);

    this.els.archiveBackdrop?.setAttribute('aria-hidden', this.archiveOpen ? 'false' : 'true');
    this.els.archiveDrawer?.setAttribute('aria-hidden', this.archiveOpen ? 'false' : 'true');
    this.els.bottomDrawer?.setAttribute('aria-hidden', this.bottomOpen ? 'false' : 'true');
    this.els.logCornerCard?.classList.toggle('expanded', this.logExpanded);
    this.els.logCornerHead?.setAttribute('aria-expanded', this.logExpanded ? 'true' : 'false');
    if (this.els.logCornerToggle) {
      this.els.logCornerToggle.innerHTML = this.logExpanded
        ? `${ICONS.chevronDown}<span>收起</span>`
        : `${ICONS.chevronUp}<span>展开</span>`;
    }
    this.syncActiveHighlights();
  }

  private syncActiveHighlights() {
    this.hudRoot.querySelectorAll('[data-archive-tab]').forEach((el) => {
      const id = (el as HTMLElement).dataset.archiveTab;
      el.classList.toggle('active', this.archiveOpen && id === this.archiveSection);
    });
    this.els.bottomDrawer?.classList.toggle('is-crew-large', this.bottomOpen && this.activeMode === 'mine');
    this.els.dockCrewBtn?.classList.toggle('active', this.bottomOpen && this.activeMode === 'mine');
    this.els.dockVeinBtn?.classList.toggle('active', this.archiveOpen && this.archiveSection === 'veinMaster');
    this.els.dockWildControlBtn?.classList.toggle('active', this.bottomOpen && this.activeMode === 'wild');
    this.els.dockWildConsBtn?.classList.toggle('active', this.archiveOpen && this.archiveSection === 'wildConsumables');
    const autoCrewBtn = document.getElementById('btnAutoCrew');
    if (autoCrewBtn && autoCrewBtn.closest('#bottomDrawer')) {
      autoCrewBtn.classList.toggle('is-hidden-ctx', !(this.bottomOpen && this.activeMode === 'mine'));
    }
    this.syncHomeVeinVisibility();
  }

  private bindHudEvents() {
    // Archive tabs via Event Delegation (Top-Left + Top-Right ribbons)
    this.hudRoot.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const tabBtn = target.closest<HTMLElement>('[data-archive-tab]');
      if (tabBtn) {
        const sec = tabBtn.dataset.archiveTab as ArchiveSectionId | undefined;
        if (!sec) return;
        if (this.archiveOpen && this.archiveSection === sec) {
          this.closeArchive();
        } else {
          this.openArchive(sec, true);
        }
      }
    });

    this.els.archiveCloseBtn?.addEventListener('click', () => this.closeArchive());
    this.els.archiveBackdrop?.addEventListener('click', () => this.closeArchive());
    this.els.bottomCloseBtn?.addEventListener('click', () => {
      this.bottomOpen = false;
      this.syncDrawerStates();
    });

    // Bottom-Right Log Expand / Collapse & Scroll
    const toggleLog = () => {
      this.logExpanded = !this.logExpanded;
      if (this.logExpanded && this.archiveOpen && ARCHIVE_SPECS[this.archiveSection]?.side === 'right') {
        this.closeArchive();
      }
      this.logPinnedBottom = true;
      this.mineLogDirty = true;
      this.lastCache.logRenderKey = '';
      this.syncDrawerStates();
      this.syncLogPanel();
      if (this.logExpanded && this.els.logCornerBody) {
        requestAnimationFrame(() => {
          if (this.els.logCornerBody) {
            this.els.logCornerBody.scrollTop = this.els.logCornerBody.scrollHeight;
            this.updateLogJumpVisibility();
          }
        });
      }
    };

    this.els.logCornerHead?.addEventListener('click', toggleLog);
    this.els.logCornerHead?.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
        e.preventDefault();
        toggleLog();
      }
    });
    this.els.logCornerBody?.addEventListener('click', () => {
      if (!this.logExpanded) toggleLog();
    });
    this.els.logCornerBody?.addEventListener(
      'scroll',
      () => {
        const body = this.els.logCornerBody;
        if (!body || !this.logExpanded) return;
        const gap = body.scrollHeight - body.clientHeight - body.scrollTop;
        this.logPinnedBottom = gap <= 32;
        this.updateLogJumpVisibility();
      },
      { passive: true }
    );
    this.els.logCornerJump?.addEventListener('click', (e) => {
      e.stopPropagation();
      const body = this.els.logCornerBody;
      if (!body) return;
      this.logPinnedBottom = true;
      body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
      setTimeout(() => this.updateLogJumpVisibility(), 220);
    });

    // Bottom-Left 3D Coin Flip Mode Switch
    this.els.modeFlipBtn?.addEventListener('click', () => {
      const next = this.activeMode === 'wild' ? 'mine' : 'wild';
      this.switchMode(next);
    });

    // Bottom-Left Mine Action Medallions
    this.els.dockTapBtn?.addEventListener('click', () => {
      const beforeOre = Number(window.state?.ore) || 0;
      window.tapTopMiner?.();
      const afterOre = Number(window.state?.ore) || 0;
      const delta = Math.max(0, afterOre - beforeOre);
      const gain = delta > 0 ? delta : Number(window.derived?.orePerHit) || 1;
      const fmtText = window.fmtText || ((n: number) => String(Math.floor(n)));
      this.spawnTapFloat(`+${fmtText(gain)}`);
      this.world.spawnBurst('ore', 'tap');
      this.syncFromEngine();
    });

    this.els.dockSellBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleDockPopover('sell');
    });
    this.els.dpManualSellBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!window.state || !window.derived) return;
      window.sellOre?.(false);
      this.world.spawnBurst('gold');
      window.render?.();
      this.syncFromEngine();
    });
    this.els.dpAutoSellToggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const st = window.state;
      if (!st) return;
      const sw = document.getElementById('swAutoSell') as HTMLButtonElement | null;
      if (st.autoSell) {
        if (sw) sw.click();
        else {
          st.autoSell = false;
          window.render?.();
        }
      } else {
        if (st.autoSellUnlocked && sw) sw.click();
        else {
          this.toggleDockPopover(null);
          this.openArchive('shop', true);
        }
      }
      this.syncFromEngine();
    });

    this.els.dockDescendBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const st = window.state;
      const depths = window.DEPTHS || [];
      const cap = window.depthCap?.() || depths.length;
      if (st && window.derived) {
        const canFreeDescend = st.depth < st.maxDepth;
        const nextUnlock = st.maxDepth < cap && window.depthCost ? Number(window.depthCost(st.maxDepth + 1)) || 0 : Infinity;
        const canAfford = st.maxDepth < cap && (Number(st.gold) || 0) >= nextUnlock;
        if (canFreeDescend || canAfford) {
          this.toggleDockPopover(null);
          window.descend?.();
          this.world.spawnBurst('ore', 'tap');
          window.render?.();
          this.syncFromEngine();
          return;
        }
      }
      this.toggleDockPopover('descend');
    });
    this.els.dpDescGoBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!window.state || !window.derived) return;
      window.descend?.();
      this.world.spawnBurst('ore', 'tap');
      window.render?.();
      this.toggleDockPopover(null);
      this.syncFromEngine();
    });

    this.els.dockCrewBtn?.addEventListener('click', () => {
      this.toggleDockPopover(null);
      this.toggleBottomDrawer();
    });
    this.els.dockVeinBtn?.addEventListener('click', () => {
      this.toggleDockPopover(null);
      if (this.archiveOpen && this.archiveSection === 'veinMaster') this.closeArchive();
      else this.openArchive('veinMaster', false);
    });

    document.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (!this.activeDockPopover) return;
      if (t.closest('.dock-btn-anchor')) return;
      this.toggleDockPopover(null);
    });

    // Bottom-Left Wild Action Medallions
    this.els.dockWildGoBtn?.addEventListener('click', () => {
      if (!window.state || !window.derived) return;
      const w = window.wildState?.();
      if (!w?.explorer) {
        window.wildPromptHire?.();
      } else if (window.wildIsAway?.() || w.trip || window.wildTowerIsComa?.()) {
        return;
      } else {
        window.wildStart?.();
        this.world.spawnBurst('wild', 'wildControl');
      }
      this.syncFromEngine();
    });
    this.els.dockWildTowerBtn?.addEventListener('click', () => {
      if (!window.state || !window.derived) return;
      window.wildTowerConfirmStart?.();
      this.syncFromEngine();
    });
    this.els.dockWildControlBtn?.addEventListener('click', () => this.toggleBottomDrawer());
    this.els.dockWildConsBtn?.addEventListener('click', () => {
      if (this.archiveOpen && this.archiveSection === 'wildConsumables') this.closeArchive();
      else this.openArchive('wildConsumables', false);
    });
    this.els.dockWildOfferBtn?.addEventListener('click', () => window.showWildOffering?.());

    // Top Utility Bar (order: 游戏公告、每日签到、成就、统计、设置、隐藏/恢复界面)
    this.els.hudAmberBtn?.addEventListener('click', () => window.momentAmberMenu?.());
    this.els.hudAnnounceBtn?.addEventListener('click', () => {
      if (window.showAnnouncementModal) window.showAnnouncementModal('manual');
      else document.getElementById('btnAnnounce')?.click();
    });
    this.els.hudCheckinBtn?.addEventListener('click', () => window.showCheckinModal?.());
    this.els.hudAchBtn?.addEventListener('click', () => {
      if (this.overlayOpen === 'ach') this.closeOverlay();
      else this.openOverlay('ach');
    });
    this.els.hudStatsBtn?.addEventListener('click', () => {
      if (this.overlayOpen === 'stats') this.closeOverlay();
      else this.openOverlay('stats');
    });
    this.els.hudSettingsBtn?.addEventListener('click', () => {
      if (this.overlayOpen === 'settings') this.closeOverlay();
      else this.openOverlay('settings');
    });

    // Settings quick service buttons
    document.getElementById('btnSettingsCloud')?.addEventListener('click', () => {
      this.closeOverlay();
      window.showCloudPanel?.();
    });
    document.getElementById('btnSettingsPip')?.addEventListener('click', () => {
      if (window.openPipHud) window.openPipHud();
      else document.getElementById('btnPipHud')?.click();
    });

    // Overlay Modal
    this.els.hudModalClose?.addEventListener('click', () => this.closeOverlay());
    this.els.hudModalBackdrop?.addEventListener('click', (e) => {
      if (e.target === this.els.hudModalBackdrop) this.closeOverlay();
    });
  }

  private updateLogJumpVisibility() {
    const body = this.els.logCornerBody;
    const btn = this.els.logCornerJump;
    if (!body || !btn) return;
    const gap = body.scrollHeight - body.clientHeight - body.scrollTop;
    btn.classList.toggle('show', this.logExpanded && gap > 44);
  }

  private toggleBottomDrawer(forceOpen?: boolean) {
    this.bottomOpen = typeof forceOpen === 'boolean' ? forceOpen : !this.bottomOpen;
    if (this.bottomOpen) {
      // Mutual exclusivity: close any open archive drawer when opening crew/wildControl
      if (this.archiveOpen) {
        this.archiveOpen = false;
        this.closeMarketPane();
      }
      this.selectBottomSection(this.activeMode === 'wild' ? 'wildControl' : 'crew');
    }
    this.syncDrawerStates();
  }

  private spawnTapFloat(label: string) {
    const btn = this.els.dockTapBtn;
    const wrap = this.els.dockTapFloats;
    if (btn) {
      btn.classList.remove('is-tapping');
      void btn.offsetWidth;
      btn.classList.add('is-tapping');
    }
    if (!wrap || !btn) return;
    // Keep the effect outside the dock's horizontal scroll clip.
    const bounds = btn.getBoundingClientRect();
    Object.assign(wrap.style, {
      left: bounds.left + 'px', top: bounds.top + 'px',
      width: bounds.width + 'px', height: bounds.height + 'px'
    });

    // Shockwave ring pulse
    const ring = document.createElement('span');
    ring.className = 'dock-tap-ring';
    wrap.appendChild(ring);
    setTimeout(() => ring.remove(), 520);

    // Burst ore / spark chips
    const sparkColors = ['#ffe596', '#86efac', '#5eead4', '#fcd34d', '#ffffff'];
    for (let i = 0; i < 7; i++) {
      const sp = document.createElement('span');
      sp.className = 'dock-tap-spark';
      const angle = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.45;
      const dist = 26 + Math.random() * 24;
      sp.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
      sp.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 14)}px`);
      sp.style.background = sparkColors[i % sparkColors.length];
      wrap.appendChild(sp);
      setTimeout(() => sp.remove(), 460);
    }

    // Crisp pop-up yield float
    const node = document.createElement('span');
    node.className = 'dock-tap-pop';
    node.textContent = label;
    node.style.left = `${40 + Math.random() * 20}%`;
    wrap.appendChild(node);
    setTimeout(() => node.remove(), 1100);
  }

  private toggleDockPopover(kind: 'sell' | 'descend' | null) {
    this.activeDockPopover = this.activeDockPopover === kind ? null : kind;
    if (this.els.dockSellPopover) this.els.dockSellPopover.hidden = this.activeDockPopover !== 'sell';
    if (this.els.dockDescendPopover) this.els.dockDescendPopover.hidden = this.activeDockPopover !== 'descend';
    if (this.activeDockPopover) {
      this.updateDockPopovers();
    }
  }

  private formatEta(seconds: number): string {
    if (!isFinite(seconds) || seconds <= 0) return '已可突破';
    if (seconds < 60) return `${Math.ceil(seconds)} 秒`;
    if (seconds < 3600) {
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return `${m}分 ${s}秒`;
    }
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 48) return `${(h / 24).toFixed(1)} 天`;
    return `${h}小时 ${m}分`;
  }

  private updateDockPopovers() {
    const st = window.state;
    const dr = window.derived;
    if (!st || !dr) return;
    const fmtText = window.fmtText || ((n: number) => String(Math.floor(n)));
    if (this.els.dpOreRatio) {
      this.els.dpOreRatio.textContent = `${fmtText(st.ore || 0)} / ${fmtText(dr.capacity || 4)}`;
    }
    const sellVal = (st.ore || 0) * (dr.goldPerOre || 1) * (dr.sellMult || 1);
    if (this.els.dpOreVal) {
      this.els.dpOreVal.textContent = `+${fmtText(sellVal)}`;
    }
    if (this.els.dpAutoSellToggleBtn) {
      this.els.dpAutoSellToggleBtn.textContent = st.autoSell
        ? '自动出售：开'
        : st.autoSellUnlocked
        ? '自动出售：关'
        : '前往商店解锁';
      this.els.dpAutoSellToggleBtn.classList.toggle('is-active', !!st.autoSell);
    }

    const depths = window.DEPTHS || [];
    const cap = window.depthCap?.() || depths.length;
    const nextDepth = st.depth < st.maxDepth ? st.depth + 1 : st.maxDepth + 1;
    if (st.depth < st.maxDepth) {
      const dMeta = depths[nextDepth - 1];
      if (this.els.dpDescTitle) this.els.dpDescTitle.textContent = `下潜至第 ${nextDepth} 层 · ${dMeta?.name || ''}`;
      if (this.els.dpDescNeed) this.els.dpDescNeed.textContent = '已解锁，无需突破金币';
      if (this.els.dpDescEta) this.els.dpDescEta.textContent = '预计时间：立即';
      if (this.els.dpDescGoBtn) {
        (this.els.dpDescGoBtn as HTMLButtonElement).disabled = false;
        this.els.dpDescGoBtn.textContent = `前往 L${nextDepth}`;
      }
    } else if (st.maxDepth < cap && window.depthCost) {
      const need = Number(window.depthCost(nextDepth)) || 0;
      const curGold = Number(st.gold) || 0;
      const missing = Math.max(0, need - curGold);
      const gps = window.singNoGoldActive?.() ? 0 : Number(dr.goldPerSec) || 0;
      const dMeta = depths[nextDepth - 1];
      if (this.els.dpDescTitle) this.els.dpDescTitle.textContent = `突破第 ${nextDepth} 层 · ${dMeta?.name || ''}`;
      if (this.els.dpDescNeed) this.els.dpDescNeed.textContent = `突破所需：${fmtText(need)} 金币`;
      if (this.els.dpDescEta) {
        this.els.dpDescEta.textContent =
          missing <= 0 ? '预计时间：已达标' : gps > 0 ? `预计时间：${this.formatEta(missing / gps)}` : '预计时间：无金币产出';
      }
      if (this.els.dpDescGoBtn) {
        (this.els.dpDescGoBtn as HTMLButtonElement).disabled = missing > 0;
        this.els.dpDescGoBtn.textContent = missing > 0 ? `还差 ${fmtText(missing)}` : `突破 L${nextDepth}`;
      }
    } else {
      if (this.els.dpDescTitle) this.els.dpDescTitle.textContent = '已达当前矿层上限';
      if (this.els.dpDescNeed) this.els.dpDescNeed.textContent = '可通过转生/犹大密室继续解锁';
      if (this.els.dpDescEta) this.els.dpDescEta.textContent = '预计时间：—';
      if (this.els.dpDescGoBtn) {
        (this.els.dpDescGoBtn as HTMLButtonElement).disabled = true;
        this.els.dpDescGoBtn.textContent = '已封顶';
      }
    }
  }

  private ensureVeinMasterHost(): HTMLElement {
    if (this.veinHostEl) return this.veinHostEl;
    const host = document.createElement('div');
    host.id = 'pane-vein-master';
    host.className = 'pane-vein-master';
    this.sinkEl.appendChild(host);
    this.veinHostEl = host;
    this.veinModal = new VeinMasterModal(host);
    return host;
  }

  private ensureWorkshopHost(): HTMLElement {
    if (this.workshopHostEl) return this.workshopHostEl;
    const host = document.createElement('div');
    host.id = 'pane-workshop';
    host.className = 'pane-workshop';
    this.sinkEl.appendChild(host);
    this.workshopHostEl = host;
    this.workshopPanel = new GemWorkshopPanel(host);
    return host;
  }

  public openArchive(id: ArchiveSectionId, focusWorld = true) {
    const spec = ARCHIVE_SPECS[id];
    const hostEl =
      id === 'veinMaster'
        ? this.ensureVeinMasterHost()
        : id === 'workshop'
          ? this.ensureWorkshopHost()
          : spec
            ? document.getElementById(spec.hostId)
            : null;
    if (!spec || !hostEl) return;

    if (id !== 'market') this.closeMarketPane();
    if (id !== this.archiveSection && this.els.archiveBody) this.els.archiveBody.scrollTop = 0;

    // Mutual exclusivity: close bottom crew/wildControl drawer when opening any archive drawer
    if (this.bottomOpen) {
      this.bottomOpen = false;
    }

    // If opening a right-side wing drawer while right log is expanded, collapse log cleanly
    if (spec.layout === 'wing' && spec.side === 'right' && this.logExpanded) {
      this.logExpanded = false;
      this.lastCache.logRenderKey = '';
    }

    this.archiveSection = id;
    this.archiveOpen = true;
    if (this.els.archiveDrawer) {
      this.els.archiveDrawer.dataset.side = spec.side;
      this.els.archiveDrawer.dataset.layout = spec.layout;
    }
    if (this.els.archiveSeal) this.els.archiveSeal.innerHTML = spec.icon;
    if (this.els.archiveTitle) this.els.archiveTitle.textContent = spec.title;
    if (this.els.archiveKicker) this.els.archiveKicker.textContent = spec.kicker;

    this.mountIntoSlot('archive', hostEl, this.els.archiveBody);
    if (id === 'veinMaster') {
      this.veinModal?.onShow();
    } else if (id === 'workshop') {
      this.workshopPanel?.render();
    }

    const st = window.state;
    if (st?.badges && id in st.badges) st.badges[id] = false;

    this.syncDrawerStates();
    if (id !== 'veinMaster' && id !== 'workshop') this.refreshHost(spec.hostId);

    if (focusWorld && spec.landmark) {
      this.world.focusLandmark(spec.landmark);
    }
  }

  public closeArchive() {
    this.archiveOpen = false;
    this.closeMarketPane();
    this.syncDrawerStates();
  }

  public handleLandmarkClick = (id: WorldLandmarkId) => {
    if (!window.state || !window.derived) return;
    if (id === 'tap') {
      window.tapTopMiner?.();
      this.world.spawnBurst('ore', 'tap');
      this.syncFromEngine();
      return;
    }
    if (id === 'crew') {
      if (this.activeMode !== 'mine') this.switchMode('mine');
      this.toggleBottomDrawer(true);
      this.world.focusLandmark('crew');
      return;
    }
    if (id === 'wildControl') {
      if (this.activeMode !== 'wild') this.switchMode('wild');
      this.toggleBottomDrawer(true);
      this.world.focusLandmark('wildControl');
      return;
    }
    if (id === 'wildMap') {
      window.wildOpenMapSettings?.();
      return;
    }
    if (id === 'wildTower') {
      window.wildTowerConfirmStart?.();
      return;
    }
    if (id === 'wildMode') {
      this.switchMode('wild');
      return;
    }

    const archiveMap: Partial<Record<WorldLandmarkId, ArchiveSectionId>> = {
      shop: 'shop',
      equip: 'equip',
      gem: 'gem',
      bet: 'bet',
      ascend: 'ascend',
      wildProfile: 'wildProfile',
      wildKit: 'wildKit'
    };
    if (archiveMap[id]) {
      this.openArchive(archiveMap[id]!, true);
    }
  };

  public handleHoverChange = (_info: LandmarkHoverInfo | null) => {
    this.els.worldHoverTag?.classList.remove('show');
  };

  public switchMode(mode: 'mine' | 'wild') {
    if (window.state && window.derived) {
      const w = window.wildState?.();
      if (w) {
        w.mode = mode;
        window.wildUiDirty = true;
        window.wildControlDirty = true;
        window.renderWild?.();
      }
    }
    this.applyModeLayout(mode, false);
    this.syncFromEngine();
  }

  private applyModeLayout(mode: 'mine' | 'wild', forceMount: boolean) {
    const changed = this.activeMode !== mode;
    this.activeMode = mode;
    document.body.classList.toggle('mode-wild', mode === 'wild');
    document.body.classList.toggle('mode-mine', mode === 'mine');

    if (this.els.modeFlipBtn) {
      this.els.modeFlipBtn.classList.toggle('is-wild', mode === 'wild');
    }
    if (this.els.modeFlipLabel) {
      this.els.modeFlipLabel.textContent = mode === 'wild' ? '矿野' : '矿洞';
    }
    if (this.els.dockMineRow) {
      this.els.dockMineRow.style.display = mode === 'mine' ? 'flex' : 'none';
    }
    if (this.els.dockWildRow) {
      this.els.dockWildRow.style.display = mode === 'wild' ? 'flex' : 'none';
    }

    if (changed || forceMount) {
      this.renderSceneRibbons(mode);
      this.selectBottomSection(mode === 'mine' ? 'crew' : 'wildControl');
      if (this.archiveOpen) {
        const shared: ArchiveSectionId[] = ['sing', 'market', 'bet', 'workshop', 'ascend'];
        if (!shared.includes(this.archiveSection)) {
          this.openArchive(mode === 'mine' ? 'shop' : 'wildProfile', false);
        }
      }
      this.lastCache.logRenderKey = '';
      this.mineLogDirty = true;
      this.world.resetCamera();
    }

    this.syncActiveHighlights();
  }

  public selectBottomSection(id: BottomSectionId) {
    const spec = BOTTOM_SPECS[id];
    const hostEl = document.getElementById(spec.hostId);
    if (!spec || !hostEl) return;
    if (this.els.bottomDrawerTitle) this.els.bottomDrawerTitle.textContent = spec.title;
    this.mountIntoSlot('bottom', hostEl, this.els.bottomDrawerBody);
    this.refreshHost(spec.hostId);
    this.syncActiveHighlights();
  }

  private mountIntoSlot(slot: 'archive' | 'bottom' | 'overlay', targetEl: HTMLElement, host: HTMLElement | null) {
    if (!host) return;
    const prevMap = {
      archive: this.mountedArchive,
      bottom: this.mountedBottom,
      overlay: this.mountedOverlay
    };
    const prev = prevMap[slot];
    if (prev && prev !== targetEl) {
      prev.classList.remove('active');
      this.sinkEl.appendChild(prev);
    }

    host.appendChild(targetEl);
    targetEl.style.display = '';
    if (targetEl.classList.contains('tabpane')) {
      targetEl.classList.add('active');
    }

    if (slot === 'archive') this.mountedArchive = targetEl;
    else if (slot === 'bottom') this.mountedBottom = targetEl;
    else this.mountedOverlay = targetEl;
  }

  private openMarketPane() {
    const root = document.getElementById('boneMarketRoot');
    if (!root) return;
    const bm = window.boneMarket;
    if (!window.cloudUser || !window.cloudEnabled?.()) {
      if (bm) {
        bm.open = false;
        if (bm.timer) { clearTimeout(bm.timer); bm.timer = null; }
        if (bm.countdownTimer) { clearInterval(bm.countdownTimer); bm.countdownTimer = null; }
      }
      root.innerHTML = `
        <div class="bone-login-card">
          <div class="market-seal">${ICONS.market}</div>
          <div class="sing-locked-title">矿骨市集</div>
          <p class="sing-locked-desc">登录后可浏览全服挂单、查询成交记录，或在留言板与矿工交流。</p>
          <button type="button" class="bone-primary" id="indieMarketLoginBtn">登录 / 绑定云端账号</button>
        </div>
      `;
      document.getElementById('indieMarketLoginBtn')?.addEventListener('click', () => window.showCloudPanel?.());
      return;
    }
    if (!bm) return;
    bm.open = true;
    if (bm.lastRefreshAt === null || bm.lastRefreshAt === undefined) bm.lastRefreshAt = 0;
    if (!Array.isArray(bm.offerSlots) || !bm.offerSlots.length) bm.offerSlots = Array(6).fill(null);
    if (!Array.isArray(bm.requestSlots) || !bm.requestSlots.length) bm.requestSlots = Array(6).fill(null);
    window.marketRender?.();
    window.marketScheduleRefresh?.();
    window.marketCheckNotifications?.();
    if (bm.countdownTimer) clearInterval(bm.countdownTimer);
    bm.countdownTimer = window.setInterval(() => {
      if (!bm.open || !this.archiveOpen || this.archiveSection !== 'market') {
        clearInterval(bm.countdownTimer);
        bm.countdownTimer = null;
        return;
      }
      const el = document.querySelector('.bone-refresh-compact');
      if (el) {
        const cd = window.marketRefreshCountdown ? window.marketRefreshCountdown() : 0;
        const label = bm.actionBusy ? '提交中' : bm.loading ? '同步中' : `刷新 ${cd}s`;
        const node = el.lastChild;
        if (node && node.nodeType === 3) node.nodeValue = label;
        else el.appendChild(document.createTextNode(label));
      }
      const lock = document.getElementById('boneResetTradeLock');
      if (lock && window.marketTradeIsLocked?.()) {
        const bold = lock.querySelector('b');
        if (bold && window.marketTradeCooldownLabel) bold.textContent = window.marketTradeCooldownLabel();
      } else if (lock && window.marketTradeIsLocked && !window.marketTradeIsLocked()) {
        window.marketRender?.();
      }
    }, 1000);
  }

  private closeMarketPane() {
    const bm = window.boneMarket;
    if (!bm) return;
    bm.open = false;
    if (bm.timer) { clearTimeout(bm.timer); bm.timer = null; }
    if (bm.countdownTimer) { clearInterval(bm.countdownTimer); bm.countdownTimer = null; }
  }

  private refreshHost(hostId: string) {
    if (!window.state || !window.derived) return;
    if (hostId === 'pane-shop' || hostId === 'pane-sing') {
      window.renderShop?.();
    } else if (hostId === 'pane-equip') {
      window.renderEquip?.();
      window.render?.();
    } else if (hostId === 'pane-gem') {
      window.renderGem?.();
    } else if (hostId === 'pane-workshop') {
      if (this.archiveOpen) this.workshopPanel?.render();
    } else if (hostId === 'pane-market') {
      if (this.archiveOpen) this.openMarketPane();
    } else if (hostId === 'pane-bet') {
      window.betDirty = true;
      window.renderBet?.(true);
    } else if (hostId === 'pane-ach') {
      window.renderAch?.(true);
    } else if (hostId === 'pane-stats') {
      window.renderStats?.();
    } else if (hostId === 'pane-wild-dex') {
      window.wildRenderWildDex?.();
    } else if (
      hostId === 'wildProfile' ||
      hostId === 'wildCollectionsPane' ||
      hostId === 'wildConsumablesPane' ||
      hostId === 'wildBookPane' ||
      hostId === 'wildKit' ||
      hostId === 'wildControl'
    ) {
      window.wildUiDirty = true;
      window.wildControlDirty = true;
      window.renderWild?.();
    } else if (hostId === 'crewModuleHost' || hostId === 'pane-ascend') {
      window.render?.();
    }
    this.scheduleIconHydration();
  }

  private refreshAllMounted() {
    if (this.mountedArchive) this.refreshHost(this.mountedArchive.id);
    if (this.mountedBottom) this.refreshHost(this.mountedBottom.id);
    if (this.mountedOverlay) this.refreshHost(this.mountedOverlay.id);
  }

  private openOverlay(kind: OverlayKind) {
    this.overlayOpen = kind;
    this.els.hudModalBackdrop?.classList.add('open');

    if (kind === 'settings') {
      if (this.els.hudModalKicker) this.els.hudModalKicker.textContent = 'SYSTEM PREFERENCES';
      if (this.els.hudModalTitle) this.els.hudModalTitle.textContent = '设置';
      this.els.hudModalDialog?.classList.remove('wide');
      const pane = document.getElementById('pane-settings');
      if (pane) {
        this.mountIntoSlot('overlay', pane, this.els.hudModalBody);
        this.refreshHost('pane-settings');
      }
    } else if (kind === 'ach') {
      if (this.els.hudModalKicker) this.els.hudModalKicker.textContent = 'ACHIEVEMENTS';
      if (this.els.hudModalTitle) this.els.hudModalTitle.textContent = '成就';
      this.els.hudModalDialog?.classList.add('wide');
      const pane = document.getElementById('pane-ach');
      if (pane) {
        this.mountIntoSlot('overlay', pane, this.els.hudModalBody);
        this.refreshHost('pane-ach');
      }
      if (window.state?.badges) window.state.badges.ach = false;
    } else {
      if (this.els.hudModalKicker) this.els.hudModalKicker.textContent = 'STATISTICS & TROPHIES';
      if (this.els.hudModalTitle) this.els.hudModalTitle.textContent = '统计';
      this.els.hudModalDialog?.classList.add('wide');
      const pane = document.getElementById('pane-stats');
      if (pane) {
        this.mountIntoSlot('overlay', pane, this.els.hudModalBody);
        this.refreshHost('pane-stats');
        requestAnimationFrame(() => this.runEnhancementsOn([this.els.hudModalBody]));
      }
    }

    this.els.hudSettingsBtn?.classList.toggle('active', kind === 'settings');
    this.els.hudAchBtn?.classList.toggle('active', kind === 'ach');
    this.els.hudStatsBtn?.classList.toggle('active', kind === 'stats');
  }

  private closeOverlay() {
    this.overlayOpen = null;
    this.els.hudModalBackdrop?.classList.remove('open');
    if (this.mountedOverlay) {
      this.mountedOverlay.classList.remove('active');
      this.sinkEl.appendChild(this.mountedOverlay);
      this.mountedOverlay = null;
    }
    this.els.hudSettingsBtn?.classList.remove('active');
    this.els.hudAchBtn?.classList.remove('active');
    this.els.hudStatsBtn?.classList.remove('active');
  }

  private syncLogPanel() {
    const body = this.els.logCornerBody;
    const titleEl = this.els.logCornerTitle;
    const countEl = this.els.logCornerCount;
    if (!body) return;

    const mode = this.activeMode || 'mine';
    if (titleEl) {
      const targetTitle = mode === 'wild' ? '矿野日志' : '矿洞日志';
      if (titleEl.textContent !== targetTitle) titleEl.textContent = targetTitle;
    }

    if (mode === 'mine') {
      const total = this.mineLogs.length;
      if (countEl) {
        const lbl = `${total} 条`;
        if (countEl.textContent !== lbl) countEl.textContent = lbl;
      }
      if (!this.mineLogDirty && this.lastCache.logRenderMode === 'mine' && this.lastCache.logRenderExp === String(this.logExpanded)) {
        return;
      }
      this.mineLogDirty = false;
      this.lastCache.logRenderMode = 'mine';
      this.lastCache.logRenderExp = String(this.logExpanded);

      const list = this.logExpanded ? this.mineLogs : this.mineLogs.slice(-3);
      if (!list.length) {
        body.innerHTML = `<div class="log-empty">暂无矿洞提醒记录，操作或掉落消息将实时汇入此处</div>`;
      } else {
        body.innerHTML = list
          .map((entry) => {
            const rInfo = classifyMineRarity(entry.color, entry.titleHtml);
            const rarityPill = !rInfo.isSystem && rInfo.label
              ? `<span class="log-rarity-pill${rInfo.isUnique ? ' is-unique' : ''}" style="--rc:${escapeHtml(rInfo.hex)}">${rInfo.label}</span>`
              : '';
            const msgClass = `log-entry-msg${rInfo.isSystem ? ' is-system-msg' : rInfo.isUnique ? ' r-unique-txt' : rInfo.label ? ' has-rarity-color' : ''}`;
            const msgStyle = !rInfo.isSystem && !rInfo.isUnique && rInfo.label ? ` style="color:${escapeHtml(rInfo.hex)}"` : '';
            const richTitle = colorizeEquipDropHtml(entry.titleHtml, rInfo);
            return `
          <div class="log-entry${rInfo.isSystem ? ' is-system' : rInfo.isUnique ? ' is-unique-entry' : ''}" style="--lc:${escapeHtml(rInfo.hex)}">
            <div class="log-entry-lead">
              <time class="log-entry-time">${entry.timeStr}</time>
              ${rarityPill}
            </div>
            <div class="log-entry-content">
              <div class="${msgClass}"${msgStyle}>${richTitle}</div>
              ${entry.subHtml ? `<div class="log-entry-sub">${entry.subHtml}</div>` : ''}
            </div>
          </div>`;
          })
          .join('');
      }
    } else {
      const w = window.wildState?.() || {};
      const now = Date.now();
      const rawLogs: any[] = Array.isArray(w.logs)
        ? w.logs.filter((x: any) => !x?.revealAt || x.revealAt <= now)
        : [];
      const total = rawLogs.length;
      if (countEl) {
        const lbl = `${total} 条`;
        if (countEl.textContent !== lbl) countEl.textContent = lbl;
      }

      const newest = rawLogs[0];
      const newestSig = newest ? `${newest.t || 0}:${newest.kind || ''}:${newest.text || ''}` : 'empty';
      const key = `wild|${this.logExpanded}|${total}|${newestSig}`;
      if (this.lastCache.logRenderKey === key) return;
      this.lastCache.logRenderKey = key;
      this.lastCache.logRenderMode = 'wild';
      this.lastCache.logRenderExp = String(this.logExpanded);

      // w.logs is stored newest-first; reverse chronological slice for bottom-latest order
      const slice = (this.logExpanded ? rawLogs.slice(0, 200) : rawLogs.slice(0, 3)).slice().reverse();
      if (!slice.length) {
        body.innerHTML = `<div class="log-empty">暂无探险动态，点击左下角「出征」开启矿野之旅</div>`;
      } else {
        body.innerHTML = slice
          .map((x) => {
            const kind = String(x?.kind || '');
            const isBattle = kind.startsWith('battle');
            const isStep = kind === 'step';
            const tone = kind === 'good' || kind === 'battle-good' ? 'good' : kind === 'bad' || kind === 'battle-bad' ? 'bad' : '';
            const badge = isBattle ? '战斗' : isStep ? '行程' : '事件';
            const color =
              tone === 'good'
                ? '#85d66b'
                : tone === 'bad'
                ? '#ee6e6e'
                : isBattle
                ? '#f39c58'
                : isStep
                ? '#78c8f5'
                : '#e8c88a';
            const rich = window.wildLogRichText
              ? window.wildLogRichText(x?.text || '', tone)
              : escapeHtml(String(x?.text || ''));
            const timeStr = x?.t ? formatClockTime(new Date(Number(x.t))) : badge;
            return `
              <div class="log-entry ${isStep ? 'is-step' : ''} ${tone}" style="--lc:${color}">
                <span class="log-entry-badge">${badge}</span>
                <div class="log-entry-content">
                  <div class="log-entry-msg">${rich}</div>
                  ${x?.t ? `<div class="log-entry-sub">${timeStr}</div>` : ''}
                </div>
              </div>`;
          })
          .join('');
      }
    }

    if (this.logExpanded && this.logPinnedBottom) {
      body.scrollTop = body.scrollHeight;
    }
    this.updateLogJumpVisibility();
  }

  private syncFromEngine() {
    const st = window.state;
    const dr = window.derived;
    if (!st || !dr) return;

    if (!this.engineReady) {
      this.engineReady = true;
      this.refreshAllMounted();
    }
    syncVeinMasterFromState();
    syncGemWorkshopFromState();

    const w = window.wildState?.() || {};
    const mode: 'mine' | 'wild' = w.mode === 'wild' ? 'wild' : 'mine';
    const depths = window.DEPTHS || [];
    const curDepth = depths[(st.depth || 1) - 1] || { name: '泥土层', ore: '碎土', color: '#8d6e63' };
    const wildMaps = window.WILD_MAPS || {};
    const trip = w.trip || null;
    const activeMapId = trip?.map || w.selectedMap || 'sunny';
    const activeMap = wildMaps[activeMapId] || { name: '阳光沙滩', series: 'sea', diff: 'hike' };
    const activeSeries = trip?.towerMode ? 'tower' : activeMap.series || 'sea';

    let hpRatio = 1;
    let stepProgress = 0;
    let maxHp = 100;
    let curHp = 100;
    if (w.explorer) {
      try {
        const wStats = window.wildStats?.(!!trip) || {};
        maxHp = Math.max(1, window.wildMaxHp?.(wStats, w.explorer.level || 1) || 100);
        curHp = Math.max(0, Math.min(maxHp, Number(w.explorer.hp) || 0));
        hpRatio = Math.max(0, Math.min(1, curHp / maxHp));
      } catch {
        hpRatio = 1;
      }
    }
    if (trip) {
      const denom = Math.max(1, Number(trip.targetSteps || trip.threshold || 24));
      stepProgress = Math.max(0.06, Math.min(0.96, (Number(trip.steps || 1) % denom) / denom));
    }

    const visCue = window.__wildVisCue && window.__wildVisCue.until > Date.now() ? window.__wildVisCue : null;

    const snap: WorldSnapshot = {
      mode,
      depth: st.depth || 1,
      oreRatio: dr.capacity ? Math.min(1, (st.ore || 0) / dr.capacity) : 0,
      minerCount: Array.isArray(st.miners) ? st.miners.length : 1,
      maxMinerLv: dr.maxMinerLv || 1,
      swingSpeed: dr.swingSpeed || 1,
      xmasActive: !!window.wildSeriesActive?.('xmas'),
      singMode: !!window.singMode?.(),
      wildMapId: activeMapId,
      wildSeries: activeSeries,
      wildMapName: activeMap.name || '阳光沙滩',
      wildDiff: trip?.diff || activeMap.diff || 'hike',
      hasExplorer: !!w.explorer,
      wildAway: !!(w.explorer && trip),
      wildPhase: trip ? (trip.towerMode ? 'tower' : trip.phase === 'return' ? 'return' : 'forward') : 'home',
      wildInBattle: !!(trip && trip.battle),
      wildComa: !!window.wildTowerIsComa?.(),
      wildHpRatio: hpRatio,
      wildStepProgress: stepProgress,
      wildDragonVault: !!(trip && trip.towerMode && trip.dragonVaultMode),
      wildTowerUnlocked: !!st.zenith,
      wildTowerFloor: trip?.towerMode ? Number(trip.floor) || 1 : 0,
      wildTowerStep: trip?.towerMode ? Number(trip.floorStep) || 1 : 0,
      wildCue: visCue
    };
    this.world.updateSnapshot(snap);

    if (this.activeMode !== mode) {
      this.applyModeLayout(mode, false);
    }

    const fmtText = window.fmtText || ((n: number) => String(Math.floor(n)));
    const fmtPrestige = window.fmtPrestige || fmtText;
    const setTextCached = (key: string, el: HTMLElement | null | undefined, val: string) => {
      if (!el || this.lastCache[key] === val) return;
      this.lastCache[key] = val;
      el.textContent = val;
    };

    // Top-Left Brand Static Location
    setTextCached('pName', this.els.hudPlayerName, st.user || '???');
    if (this.els.locIco && this.lastCache.mode !== mode) {
      this.lastCache.mode = mode;
      this.els.locIco.innerHTML = mode === 'mine' ? ICONS.pickaxe : ICONS.wild;
    }
    const locLabel =
      mode === 'mine'
        ? `第 ${st.depth} 层 · ${curDepth.name}`
        : `${activeMap.name}${window.WILD_DIFF?.[activeMap.diff]?.name ? ' · ' + window.WILD_DIFF[activeMap.diff].name : ''}`;
    setTextCached('locLabel', this.els.crestLocationLabel, locLabel);

    // Top-Center Aligned Resources Plate (strict order: 瞬光珀、金币、收入、声望、全局倍率、幸运值)
    const pCap = window.PRESTIGE_CAP || 999999999;
    const isPrestigeCapped = (Number(st.prestige) || 0) >= pCap;
    setTextCached('amber', this.els.hudAmber, fmtText(st.momentAmber || 0));
    setTextCached('gold', this.els.hudGold, fmtText(st.gold || 0));
    const inc = window.singNoGoldActive?.() ? 0 : dr.goldPerSec || 0;
    setTextCached('income', this.els.hudIncome, `${fmtText(inc)}/s`);
    setTextCached('prestige', this.els.hudPrestige, fmtPrestige(st.prestige || 0));
    this.els.hudPrestige?.classList.toggle('is-capped-red', isPrestigeCapped);
    setTextCached('mult', this.els.hudMult, `×${(dr.globalMult || 1).toFixed(2)}`);
    setTextCached('luck', this.els.hudLuck, fmtText(dr.luck || 0));

    // Rich dynamic hover tooltips for Top Resource Bar (Req 3)
    const goldReserveSec = inc > 0 ? (Number(st.gold) || 0) / inc : 0;
    this.els.resGoldCell?.setAttribute(
      'data-hud-tip',
      `金币储量：${fmtText(st.gold || 0)}\n${inc > 0 ? `≈ ${this.formatEta(goldReserveSec)} 的当前收入` : '当前无自动金币产出'}`
    );
    const ip = dr.incomeParts || {};
    const incLines = [
      `总收入：${fmtText(inc)}/s`,
      ip.minerPower ? `矿工战力：${fmtText(ip.minerPower)}` : '',
      ip.speed?.total ? `挥镐速度：×${Number(ip.speed.total).toFixed(2)}（训练 ×${Number(ip.speed.training || 1).toFixed(2)} · 装备 ×${Number(ip.speed.equipment || 1).toFixed(2)}）` : '',
      ip.yield?.total ? `单镐产量：×${Number(ip.yield.total).toFixed(2)}（全局 ×${Number(ip.yield.global || 1).toFixed(2)}）` : '',
      ip.crit?.average ? `暴击均倍：×${Number(ip.crit.average).toFixed(2)}（暴击 ${(Number(ip.crit.chance || 0) * 100).toFixed(1)}%）` : '',
      ip.oreValue?.perOre ? `单矿价值：${fmtText(ip.oreValue.perOre)} 金币` : '',
      ip.sell ? `出售溢价：×${Number(ip.sell).toFixed(2)}` : ''
    ].filter(Boolean).join('\n');
    this.els.resIncomeCell?.setAttribute('data-hud-tip', incLines);

    this.els.resPrestigeCell?.setAttribute(
      'data-hud-tip',
      `声望：${fmtPrestige(st.prestige || 0)} / ${fmtPrestige(pCap)}${isPrestigeCapped ? '\n已达声望上限（溢出转生折算奇点值）' : ''}`
    );
    const gp = dr.globalParts || {};
    const multLines = [
      `综合全局倍率：×${Number(dr.globalMult || 1).toFixed(2)}`,
      gp.prestige ? `声望基础：×${Number(gp.prestige).toFixed(2)}` : '',
      gp.mars ? `战神/火星：+${gp.mars}` : '',
      gp.sapphire ? `蓝宝石：+${gp.sapphire}` : '',
      gp.thanos ? `灭霸宝石：+${Number(gp.thanos).toFixed(2)}` : '',
      gp.lottery ? `抽奖加成：+${gp.lottery}` : '',
      gp.casket ? `陈列品加成：+${Number(gp.casket).toFixed(2)}` : '',
      gp.perfect7 ? `完美七件：+${gp.perfect7}` : '',
      gp.obs2Mult && gp.obs2Mult !== 1 ? `黑曜石乘区：×${Number(gp.obs2Mult).toFixed(2)}` : ''
    ].filter(Boolean).join('\n');
    this.els.resMultCell?.setAttribute('data-hud-tip', multLines);

    const lp = dr.luckParts || {};
    const luckLines = [
      `幸运总值：${fmtText(dr.luck || 0)}`,
      lp.training ? `训练：+${fmtText(lp.training)}` : '',
      lp.equipment ? `装备：+${fmtText(lp.equipment)}` : '',
      lp.set ? `套装：+${fmtText(lp.set)}` : '',
      lp.prestige ? `声望：+${fmtText(lp.prestige)}` : '',
      lp.spirit ? `内在精神：+${fmtText(lp.spirit)}` : '',
      lp.topaz ? `黄宝石：+${fmtText(lp.topaz)}` : '',
      lp.collection ? `陈列品：+${fmtText(lp.collection)}` : ''
    ].filter(Boolean).join('\n');
    this.els.resLuckCell?.setAttribute('data-hud-tip', luckLines);

    tickVeinMasterOnline();

    // Badge Dots
    const achOn = !!document.getElementById('dot-ach')?.classList.contains('on');
    this.els.hudCheckinDot?.classList.toggle('on', !!document.getElementById('dot-checkin')?.classList.contains('on'));
    this.els.hudEquipDot?.classList.toggle('on', !!document.getElementById('dot-equip')?.classList.contains('on'));
    this.els.hudBetDot?.classList.toggle('on', !!document.getElementById('dot-bet')?.classList.contains('on'));
    const marketDotEl = document.getElementById('boneMarketDot');
    const marketDotOn = !!marketDotEl && marketDotEl.style.display !== 'none';
    this.els.hudMarketDot?.classList.toggle('on', marketDotOn);
    this.els.hudAchDot?.classList.toggle('on', achOn);

    // Bottom-Left Action Medallions
    if (mode === 'mine') {
      const capOre = Math.max(1, Number(dr.capacity) || 4);
      const curOre = Number(st.ore) || 0;
      const oreRatio = Math.max(0, Math.min(1, curOre / capOre));
      const circumference = 2 * Math.PI * 27;
      if (this.els.dockSellRingFill) {
        this.els.dockSellRingFill.style.strokeDasharray = `${circumference}`;
        this.els.dockSellRingFill.style.strokeDashoffset = `${circumference * (1 - oreRatio)}`;
      }
      const isFull = !st.autoSell && oreRatio >= 0.999;
      this.els.dockSellBtn?.classList.toggle('is-ore-full', isFull);
      setTextCached('dockSellSub', this.els.dockSellSub, isFull ? '已满' : `${Math.round(oreRatio * 100)}%`);
      setTextCached('dockSellLabel', this.els.dockSellLabel, isFull ? '背包已满' : '背包');
      const sellVal = curOre * (dr.goldPerOre || 1) * (dr.sellMult || 1);
      this.els.dockSellBtn?.setAttribute(
        'data-hud-tip',
        `挖矿背包：${fmtText(curOre)} / ${fmtText(capOre)}（${Math.round(oreRatio * 100)}%）\n售出溢价：×${Number(dr.sellMult || 1).toFixed(2)}\n预计售出：+${fmtText(sellVal)} 金币\n自动出售：${st.autoSell ? '已开启' : '未开启'}`
      );

      // Descend button ring + hover info (Req 2)
      const cap = window.depthCap?.() || depths.length;
      const nextDepth = st.depth < st.maxDepth ? st.depth + 1 : st.maxDepth + 1;
      let descPct = 1;
      let descTip = '';
      if (st.depth < st.maxDepth) {
        descPct = 1;
        const dMeta = depths[nextDepth - 1];
        descTip = `下潜至第 ${nextDepth} 层 · ${dMeta?.name || ''}\n已解锁 · 点击直接下潜`;
      } else if (st.maxDepth < cap && window.depthCost) {
        const need = Number(window.depthCost(nextDepth)) || 1;
        const curGold = Number(st.gold) || 0;
        descPct = Math.max(0, Math.min(1, curGold / need));
        const missing = Math.max(0, need - curGold);
        const gps = window.singNoGoldActive?.() ? 0 : Number(dr.goldPerSec) || 0;
        const dMeta = depths[nextDepth - 1];
        descTip = `突破第 ${nextDepth} 层 · ${dMeta?.name || ''}\n所需金币：${fmtText(need)}（当前 ${Math.round(descPct * 100)}%）\n${missing <= 0 ? '已达标 · 点击立即突破！' : gps > 0 ? `预计还需：${this.formatEta(missing / gps)}` : '当前无自动金币产出'}`;
      } else {
        descPct = 1;
        descTip = `已达当前矿层上限（第 ${cap} 层）\n可通过转生/飞升继续解锁`;
      }
      if (this.els.dockDescendRingFill) {
        this.els.dockDescendRingFill.style.strokeDasharray = `${circumference}`;
        this.els.dockDescendRingFill.style.strokeDashoffset = `${circumference * (1 - descPct)}`;
      }
      const nextLbl = st.depth < st.maxDepth ? `L${st.depth + 1}` : st.maxDepth < cap ? (descPct >= 1 ? '可破' : `${Math.round(descPct * 100)}%`) : '封顶';
      setTextCached('dockDescendSub', this.els.dockDescendSub, nextLbl);
      this.els.dockDescendBtn?.classList.toggle('is-descend-ready', descPct >= 1 && (st.depth < st.maxDepth || st.maxDepth < cap));
      this.els.dockDescendBtn?.setAttribute('data-hud-tip', descTip);

      // Crew button auto-recruit glowing green ring (Req 6)
      const mCount = Array.isArray(st.miners) ? st.miners.length : 1;
      setTextCached('dockCrewSub', this.els.dockCrewSub, `${mCount}/16`);
      const autoCrewOn = !!st.sing?.autoCrew;
      this.els.dockCrewBtn?.classList.toggle('is-auto-crew', autoCrewOn);
      this.els.dockCrewBtn?.setAttribute('data-hud-tip', autoCrewOn ? '矿工团队 · 自动填充已开启' : '展开矿工团队');

      if (this.activeDockPopover) {
        this.updateDockPopovers();
      }
    } else {
      const isComa = !!window.wildTowerIsComa?.();
      const isAway = !!(window.wildIsAway?.() || trip);
      const goStatusLabel = !w.explorer
        ? '招募'
        : isComa
        ? '昏迷中'
        : trip
        ? trip.towerMode
          ? '重塔中'
          : trip.phase === 'return'
          ? '返程中'
          : '探险中'
        : '出征';
      const pSub = !w.explorer ? '招募' : isComa ? '休养' : trip ? (trip.towerMode ? `${trip.floor || 1}层` : `${trip.steps || 0}步`) : '就绪';
      setTextCached('dockWildGoSub', this.els.dockWildGoSub, pSub);
      setTextCached('dockWildGoLabel', this.els.dockWildGoLabel, goStatusLabel);
      if (this.els.dockWildGoBtn) {
        (this.els.dockWildGoBtn as HTMLButtonElement).disabled = !!(w.explorer && (isAway || isComa));
        this.els.dockWildGoBtn.classList.toggle('is-away-locked', !!(w.explorer && (isAway || isComa)));
        this.els.dockWildGoBtn.setAttribute(
          'data-hud-tip',
          !w.explorer
            ? '点击招募探险者'
            : isComa
            ? '探险者昏迷休养中 · 满血后可再次出征'
            : trip
            ? trip.towerMode
              ? `野径重塔挑战中 · 第 ${trip.floor || 1} 层`
              : trip.phase === 'return'
              ? `返程中 · 剩 ${trip.returnLeft || 0} 步`
              : `探险中 · 已深入 ${trip.steps || 0} 步`
            : '点击立即出发探险'
        );
      }
      setTextCached('dockWildTowerSub', this.els.dockWildTowerSub, trip?.towerMode ? `${trip.floor || 1}层` : '试炼');
      if (this.els.dockWildTowerBtn) {
        this.els.dockWildTowerBtn.style.display = st.zenith ? 'flex' : 'none';
      }
      setTextCached('dockWildHpSub', this.els.dockWildHpSub, w.explorer ? `${Math.round(hpRatio * 100)}%` : '--');
      const eqCons = w.equippedConsumable;
      const consType = eqCons?.type ? String(eqCons.type) : '';
      const consQty = eqCons ? Math.max(1, Number(eqCons.qty) || 1) : 0;
      const consName = eqCons ? String(eqCons.name || eqCons.type || '已装配').replace(/^普通|^优质|^稀有/, '') : '消耗品';
      const shortCons = eqCons ? (consName.length > 4 ? consName.slice(0, 4) : consName) : '消耗品';
      if (this.els.dockWildConsIcon && this.lastCache.dockWildConsIconKey !== consType) {
        this.lastCache.dockWildConsIconKey = consType;
        this.els.dockWildConsIcon.innerHTML = getConsumableSvg(consType);
      }
      setTextCached('dockWildConsLabel', this.els.dockWildConsLabel, shortCons);
      this.els.dockWildConsBtn?.classList.toggle('is-cons-equipped', !!eqCons);
      this.els.dockWildConsBtn?.setAttribute(
        'data-hud-tip',
        eqCons ? `当前装配消耗品：${eqCons.name || eqCons.type}${consQty > 1 ? ` ×${consQty}` : ''}\n点击管理或更换` : '当前未装配消耗品\n点击前往装配'
      );
      if (this.els.dockWildOfferBtn) {
        this.els.dockWildOfferBtn.style.display = w?.dragonOffering ? 'flex' : 'none';
      }
    }

    // Bottom-Right Live Game Log
    this.syncLogPanel();

    // Singularity Lock Hint & Ascension Status inside Archive Drawer
    const singHint = document.getElementById('singLockedHint');
    const singDesc = document.getElementById('singLockedDesc');
    const isSing = !!window.singMode?.();
    if (singHint) {
      singHint.style.display = isSing ? 'none' : '';
      if (!isSing && singDesc) {
        const cap = window.PRESTIGE_CAP || 999999999;
        const singKey = `${cap}|${fmtPrestige(st.prestige || 0)}`;
        if (this.lastCache.singKey !== singKey) {
          this.lastCache.singKey = singKey;
          singDesc.innerHTML = `需声望 <b class="g">${fmtPrestige(cap)}</b> 开启 · 当前 <b>${fmtPrestige(st.prestige || 0)}</b> <span class="hud-info-dot" data-hud-tip="达到声望上限后开启奇点商店，原矿区商店仍在旁侧并行保留。">?</span>`;
        }
      }
    }

    const ascLines = document.getElementById('ascendStatusLines');
    if (ascLines) {
      const pGain = window.prestigeGain ? window.prestigeGain() : 0;
      const hasUlt = window.hasUltimate ? window.hasUltimate() : false;
      const aReady = window.ascendReady ? window.ascendReady() : false;
      const spiritCount = Array.isArray(st.spirits) ? st.spirits.length : 0;
      const prestigeRowVisible = hasUlt || (st.maxDepth >= 6 && pGain > 0);
      const ascKey = `${st.prestiges || 0}|${st.ascensions || 0}|${st.kiResets || 0}|${spiritCount}|${fmtPrestige(pGain)}|${prestigeRowVisible}|${aReady}`;
      if (this.lastCache.ascKey !== ascKey) {
        this.lastCache.ascKey = ascKey;
        ascLines.innerHTML = `
          <div class="asc-stat-grid">
            <div class="asc-stat-cell" data-hud-tip="第 6 层开放转生；重置当前矿层与金币并结算声望与奇点值"><span>转生次数</span><b>${st.prestiges || 0}</b></div>
            <div class="asc-stat-cell" data-hud-tip="集齐 6 件同前缀无上套装后可触发飞升，点亮内在精神"><span>飞升次数</span><b>${st.ascensions || 0}</b></div>
            <div class="asc-stat-cell" data-hud-tip="点亮全部 6 种内在精神后可在「極」之境触发返璞归真"><span>返璞归真</span><b>${st.kiResets || 0}</b></div>
            <div class="asc-stat-cell"><span>内在精神</span><b>${spiritCount} / 6</b></div>
          </div>
          <div class="asc-cond-chips">
            <span class="asc-cond-chip${prestigeRowVisible ? ' is-ready' : ''}">转生 <b>+${fmtPrestige(pGain)}</b></span>
            <span class="asc-cond-chip${aReady ? ' is-ready' : ''}">${aReady ? '飞升就绪' : '飞升需6无上'}</span>
            <span class="asc-cond-chip${spiritCount >= 6 ? ' is-ready' : ''}">${spiritCount >= 6 ? '極境可归真' : `精神 ${spiritCount}/6`}</span>
          </div>
        `;
      }
    }
    // Cached responsive plate check (avoids forcing layout reflow every 160ms)
    const plateSig = `${window.innerWidth}|${this.els.hudGold?.textContent?.length || 0}|${this.els.hudIncome?.textContent?.length || 0}|${this.els.hudPrestige?.textContent?.length || 0}|${this.els.hudMult?.textContent?.length || 0}|${this.els.hudLuck?.textContent?.length || 0}`;
    if (plateSig !== this.lastPlateLayoutSig) {
      this.lastPlateLayoutSig = plateSig;
      this.updateResourcesPlateLayout();
    }
  }

  private initMobileRotatePrompt() {
    const pill = document.getElementById('mobileRotatePill');
    const goBtn = document.getElementById('mobileRotateBtn');
    const closeBtn = document.getElementById('mobileRotateClose');
    if (!pill) return;

    let dismissed = false;
    const sync = () => {
      const isCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
      const isPortrait = window.innerHeight > window.innerWidth && window.innerWidth <= 760;
      pill.hidden = dismissed || !isCoarse || !isPortrait;
    };
    closeBtn?.addEventListener('click', () => {
      dismissed = true;
      pill.hidden = true;
    });
    goBtn?.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        const orient: any = screen.orientation;
        if (orient && typeof orient.lock === 'function') {
          await orient.lock('landscape');
        }
      } catch {
        window.toast?.('请开启手机自动旋转并横持设备', '#ffcf5c');
      }
      sync();
    });
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    sync();
  }

  private applyHomeVeinScale() {
    const wrap = this.els.vmHomeWrap;
    if (!wrap) return;
    const s = Math.max(0.3, Math.min(3, Number(getVeinMasterState().homeScale ?? 1) || 1));
    wrap.style.setProperty('--vm-home-scale', String(s));
  }

  private positionHomeVeinBubble() {
    const wrap = this.els.vmHomeWrap;
    const bubble = this.els.vmHomeBubble;
    if (!wrap || !bubble || bubble.hidden) return;

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const wr = wrap.getBoundingClientRect();
    const br = bubble.getBoundingClientRect();
    const bw = br.width || 220;
    const bh = br.height || 68;

    // Decide vertical placement: prefer above actor; flip below if too close to top bar
    const placeBelow = wr.top - bh - 12 < 56 && vh - wr.bottom > bh + 16;
    bubble.dataset.vert = placeBelow ? 'bottom' : 'top';

    // Decide horizontal alignment so bubble stays inside viewport and points toward actor center
    const actorCenterX = wr.left + wr.width / 2;
    let leftOffset = wr.width / 2 - bw / 2;
    const projectedLeft = wr.left + leftOffset;
    const projectedRight = projectedLeft + bw;
    if (projectedLeft < 10) {
      leftOffset += 10 - projectedLeft;
    } else if (projectedRight > vw - 10) {
      leftOffset -= projectedRight - (vw - 10);
    }
    const arrowX = Math.max(14, Math.min(bw - 14, actorCenterX - (wr.left + leftOffset)));
    bubble.style.left = `${Math.round(leftOffset)}px`;
    bubble.style.setProperty('--vm-arrow-x', `${Math.round(arrowX)}px`);
  }

  private initHomeVeinMaster() {
    this.initMobileRotatePrompt();
    const actor = this.els.vmHomeActor;
    const wrap = this.els.vmHomeWrap;
    if (!actor || !wrap) return;
    this.homeVein2d = new VeinMaster2D(actor, getVeinMasterState().look, {
      showPedestal: false,
      label: '探脉长 · 点击对话，拖动移动位置'
    });
    this.applyHomeVeinScale();
    this.veinUnsub = subscribeVeinMaster(() => {
      this.homeVein2d?.updateLook(getVeinMasterState().look);
      this.applyHomeVeinScale();
      this.syncHomeVeinVisibility();
      this.positionHomeVeinBubble();
    });

    const POS_KEY = 'miner_idle_vm_pos_v1';
    const applyClampedPos = (left: number, top: number) => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const rect = wrap.getBoundingClientRect();
      const w = rect.width || 168;
      const h = rect.height || 232;
      const cx = Math.max(8, Math.min(Math.max(8, vw - w - 8), left));
      const cy = Math.max(56, Math.min(Math.max(56, vh - h - 8), top));
      wrap.style.left = `${Math.round(cx)}px`;
      wrap.style.top = `${Math.round(cy)}px`;
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
      wrap.classList.add('is-custom-pos');
      return { left: Math.round(cx), top: Math.round(cy) };
    };

    try {
      const raw = localStorage.getItem(POS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.left === 'number' && typeof parsed?.top === 'number') {
          applyClampedPos(parsed.left, parsed.top);
        }
      }
    } catch {
      // ignore corrupted saved pos
    }

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    actor.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = wrap.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
      actor.setPointerCapture?.(e.pointerId);
    });

    actor.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) >= 6) {
        moved = true;
        wrap.classList.add('is-dragging');
      }
      if (moved) {
        applyClampedPos(originLeft + dx, originTop + dy);
        this.positionHomeVeinBubble();
      }
    });

    const finishDrag = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove('is-dragging');
      actor.releasePointerCapture?.(e.pointerId);
      if (moved) {
        const rect = wrap.getBoundingClientRect();
        const saved = applyClampedPos(rect.left, rect.top);
        try {
          localStorage.setItem(POS_KEY, JSON.stringify(saved));
        } catch {
          // ignore storage quota errors
        }
      } else {
        e.stopPropagation();
        this.triggerHomeVeinDialogue();
      }
    };

    actor.addEventListener('pointerup', finishDrag);
    actor.addEventListener('pointercancel', finishDrag);

    window.addEventListener('resize', () => {
      if (wrap.classList.contains('is-custom-pos')) {
        const rect = wrap.getBoundingClientRect();
        applyClampedPos(rect.left, rect.top);
      }
      this.positionHomeVeinBubble();
    });

    this.syncHomeVeinVisibility();
  }

  private syncHomeVeinVisibility() {
    const wrap = this.els.vmHomeWrap;
    if (!wrap) return;
    const show = this.activeMode === 'mine' && getVeinMasterState().showOnHome;
    wrap.classList.toggle('is-visible', show);
    if (!show && this.els.vmHomeBubble) {
      this.els.vmHomeBubble.hidden = true;
    }
  }

  private triggerHomeVeinDialogue() {
    const bubble = this.els.vmHomeBubble;
    const tag = this.els.vmHomeBubbleTag;
    const text = this.els.vmHomeBubbleText;
    const actor = this.els.vmHomeActor;
    if (!bubble || !text || !tag) return;

    const line = pickVeinDialogue();
    tag.textContent = line.tag;
    tag.dataset.cat = line.category;
    text.textContent = line.text;
    bubble.hidden = false;
    this.positionHomeVeinBubble();
    bubble.classList.remove('pop-in');
    void bubble.offsetWidth;
    bubble.classList.add('pop-in');

    if (actor) {
      actor.classList.remove('is-talking');
      void actor.offsetWidth;
      actor.classList.add('is-talking');
    }

    if (this.homeBubbleTimer) clearTimeout(this.homeBubbleTimer);
    this.homeBubbleTimer = window.setTimeout(() => {
      bubble.hidden = true;
      actor?.classList.remove('is-talking');
    }, 5200);
  }

  private initResourcesPlateDragScroll() {
    const plate = this.els.resourcesPlate;
    if (!plate) return;
    let pointerDown = false;
    let dragging = false;
    let activePointerId: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let suppressClickUntil = 0;

    plate.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (plate.scrollWidth <= plate.clientWidth + 2) return;
      pointerDown = true;
      dragging = false;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startScroll = plate.scrollLeft;
    });
    plate.addEventListener('pointermove', (e) => {
      if (!pointerDown || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 6) {
        dragging = true;
        plate.classList.add('is-dragging');
        try {
          plate.setPointerCapture?.(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      if (dragging) {
        plate.scrollLeft = startScroll - dx;
      }
    });
    const endDrag = (e: PointerEvent) => {
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      if (dragging) {
        suppressClickUntil = Date.now() + 180;
        try {
          plate.releasePointerCapture?.(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      pointerDown = false;
      dragging = false;
      activePointerId = null;
      plate.classList.remove('is-dragging');
    };
    plate.addEventListener('pointerup', endDrag);
    plate.addEventListener('pointercancel', endDrag);
    plate.addEventListener(
      'click',
      (e) => {
        if (Date.now() < suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );
    plate.addEventListener(
      'wheel',
      (e) => {
        if (plate.scrollWidth <= plate.clientWidth + 2) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          plate.scrollLeft += e.deltaY * 0.85;
        }
      },
      { passive: false }
    );
  }

  private updateResourcesPlateLayout() {
    const plate = this.els.resourcesPlate;
    if (!plate) return;
    const isScrollable = plate.scrollWidth > plate.clientWidth + 2;
    plate.classList.toggle('is-scrollable', isScrollable);
  }

  public dispose() {
    clearInterval(this.syncTimer);
    if (this.iconHydrateTimer) clearTimeout(this.iconHydrateTimer);
    if (this.homeBubbleTimer) clearTimeout(this.homeBubbleTimer);
    this.veinUnsub?.();
    this.homeVein2d?.dispose();
    this.closeMarketPane();
    this.iconObserver?.disconnect();
    this.veinModal?.dispose();
    this.workshopPanel?.dispose();
  }
}
