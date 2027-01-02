import { RANGER_LOOK, SCOUT_LOOK, type CharacterLook } from './veinMasterPersistence';

const DOLL_URLS = import.meta.glob('../assets/pixel/doll/*.png', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>;

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadDollLayer(name: string): Promise<HTMLImageElement> {
  let pending = imageCache.get(name);
  if (!pending) {
    const url = DOLL_URLS[`../assets/pixel/doll/${name}.png`];
    if (!url) return Promise.reject(new Error(`Missing doll layer: ${name}`));
    const img = new Image();
    img.src = url;
    pending = img.decode().then(() => img).catch((err) => {
      imageCache.delete(name);
      throw err;
    });
    imageCache.set(name, pending);
  }
  return pending;
}

export interface DollSlotDef {
  group: string;
  key: keyof CharacterLook;
  name: string;
  options: Record<string, string>;
  genderOnly?: 'female' | 'male';
}

export const PAPERDOLL_SLOTS: DollSlotDef[] = [
  { group: '体貌', key: 'gender', name: '体貌', options: { female: '女', male: '男' } },
  {
    group: '面容',
    key: 'eyeShape',
    name: '表情',
    options: { round: '微笑', wink: '眨眼' },
    genderOnly: 'female'
  },
  {
    group: '面容',
    key: 'beard',
    name: '胡须',
    options: { trim: '络腮短须', none: '清爽无须' },
    genderOnly: 'male'
  },
  {
    group: '发型',
    key: 'hairStyle',
    name: '发型',
    options: { ponytail: '高马尾', bob: '齐肩短发', cascade: '披肩长发', longbraid: '编发长辫' },
    genderOnly: 'female'
  },
  {
    group: '发型',
    key: 'hairStyle',
    name: '发型',
    options: { swept: '凌乱短发', spiky: '利落短发', cascade: '披肩长发' },
    genderOnly: 'male'
  },
  {
    group: '衣甲',
    key: 'outfitStyle',
    name: '套装',
    options: { leather: '斥候皮甲', warden: '银铠守卫', scholar: '秘术学者', adventurer: '轻装旅人' },
    genderOnly: 'female'
  },
  {
    group: '衣甲',
    key: 'outfitStyle',
    name: '套装',
    options: { adventurer: '游侠旅装', warden: '重甲铁卫', scholar: '秘术学者', leather: '暗影猎手' },
    genderOnly: 'male'
  },
  { group: '披风', key: 'cape', name: '披风', options: { long: '长披风', short: '短斗篷', none: '无披风' } },
  { group: '头饰', key: 'hat', name: '头饰', options: { none: '无', hat: '旅人帽', helmet: '矿灯盔' } },
  { group: '头饰', key: 'faceAccessory', name: '面饰', options: { none: '无', goggles: '蒸汽风镜' } },
  {
    group: '武器',
    key: 'toolStyle',
    name: '主手',
    options: { none: '空手', pickaxe: '矿镐', sword: '长剑', staff: '法杖' }
  },
  { group: '武器', key: 'offhand', name: '副手', options: { none: '空手', buckler: '木圆盾', shield: '钢鸢盾' } },
  { group: '武器', key: 'back', name: '背饰', options: { none: '无', twin: '背负双剑' } }
];

export const PAPERDOLL_SECTIONS = [...new Set(PAPERDOLL_SLOTS.map((s) => s.group))];

function parseHex(hex?: string): [number, number, number] | null {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function clamp(v: number) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function remapLuminance(
  r: number,
  g: number,
  b: number,
  target: [number, number, number],
  mid: number
): [number, number, number] {
  const light = r * 0.299 + g * 0.587 + b * 0.114;
  const ratio = Math.min(1.08, light / Math.max(20, mid));
  const lift = Math.max(0, light - mid) * 0.72;
  return [
    clamp(target[0] * ratio + lift),
    clamp(target[1] * ratio + lift),
    clamp(target[2] * ratio + lift)
  ];
}

// Head sprites include face, ears and sometimes a piece of the collar.
// Coordinates are in the shared 448×640 frame. Mask once per dye operation.
function hairMask(width: number, height: number, male: boolean, style: string) {
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const ctx = mask.getContext('2d')!;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'destination-out';
  const cut = (path: string) => ctx.fill(new Path2D(path));
  if (male) {
    const hairline = {
      swept: 'M187 93H207V88H215V81H220V75H238V90H244',
      spiky: 'M188 76H243V96',
      cascade: 'M188 94H193V80H200V75H229V80H237V92H244'
    }[style];
    // Keep the beard dyeable, with the mouth and the neck cut out.
    cut(hairline + ' V118L234 128H227V122H204V128H195L188 118Z');
    cut('M201 130H222V137H201Z M178 105H188V124H178Z M249 104H266V124H249Z');
    cut('M198 154H219L241 145V170H198Z');
    ctx.clearRect(0, style === 'spiky' ? 141 : 145, 182, 100);
    if (style === 'spiky') ctx.clearRect(241, 141, 100, 50);
    ctx.clearRect(0, style === 'cascade' ? 157 : 156, width, height);
  } else {
    const bob = style === 'bob';
    const jaw = style === 'ponytail' ? 158 : 152;
    cut('M190 103H199V98H207V92H215V87H221V76H232V86H240V94H250V122L244 138L241 146V' +
      jaw + 'H205V148L195 138Z');
    ctx.clearRect(bob ? 260 : 262, 104, 11, 18);
    ctx.clearRect(204, 148, 36, 17);
    if (bob) ctx.clearRect(198, 154, 48, 16);
  }
  return ctx.getImageData(0, 0, width, height).data;
}

// Three female jackets were cropped under the cape at x=260, y=190.
// Continue the already dyed sleeve up to a stepped shoulder seam.
function completeShoulder(ctx: CanvasRenderingContext2D, sleeve: CanvasImageSource) {
  const seam = [158, 158, 158, 162, 162, 166, 166, 170, 174, 178, 182];
  seam.forEach((top, i) => {
    const x = 256 + 4 * i;
    ctx.fillStyle = '#251e2a';
    ctx.fillRect(x, top, 4, 190 - top);
    ctx.drawImage(sleeve, x, 191, 4, 7, x, top + 4, 4, 187 - top);
  });
}

function tintCanvasLayer(
  img: HTMLImageElement,
  kind: 'cape' | 'hair' | 'outfit' | 'face',
  look: CharacterLook,
  outfitId: string,
  hairId: string,
  isMale: boolean
): HTMLCanvasElement | HTMLImageElement {
  const defaultLook = isMale ? RANGER_LOOK : SCOUT_LOOK;
  const capeRgb = look.capeColor && look.capeColor !== defaultLook.capeColor ? parseHex(look.capeColor) : null;
  const hairRgb = look.hairColor && (hairId === 'bob' || look.hairColor !== defaultLook.hairColor) ? parseHex(look.hairColor) : null;
  const skinRgb = look.skinTone && look.skinTone !== '#f8d9c4' ? parseHex(look.skinTone) : null;
  const eyeRgb = look.eyeColor && look.eyeColor !== defaultLook.eyeColor ? parseHex(look.eyeColor) : null;
  const outfitRgb =
    look.outfitColor && look.outfitColor !== defaultLook.outfitColor ? parseHex(look.outfitColor) : null;

  const needsTint =
    (kind === 'cape' && !!capeRgb) ||
    (kind === 'hair' && !!(hairRgb || skinRgb || eyeRgb)) ||
    (kind === 'face' && !!(skinRgb || eyeRgb)) ||
    (kind === 'outfit' && !!(outfitRgb || skinRgb));

  if (!needsTint) return img;

  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);
  const frame = ctx.getImageData(0, 0, c.width, c.height);
  const d = frame.data;
  const mask = kind === 'hair' ? hairMask(c.width, c.height, isMale, hairId) : null;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const light = r * 0.299 + g * 0.587 + b * 0.114;
    if (light < (kind === 'hair' ? 12 : 30) || light > 246) continue; // Keep crisp dark pixel outlines & pure catchlights

    const px = (i / 4) % c.width;
    const py = Math.floor(i / 4 / c.width);

    if (kind === 'cape' && capeRgb) {
      // Preserve gold/silver brooch clasp on upper-left collar
      const isBrooch = py >= 165 && py <= 205 && px >= 170 && px <= 208 && light > 115 && (r - b > 35 || Math.abs(r - b) < 16);
      if (isBrooch) continue;
      const [nr, ng, nb] = remapLuminance(r, g, b, capeRgb, isMale ? 102 : 74);
      d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
    } else if (kind === 'hair') {
      const inHeadBox = px >= 182 && px <= 258 && py >= 86 && py <= 164;
      const isEyeArea =
        py >= 98 &&
        py <= 114 &&
        (isMale
          ? (px >= 190 && px <= 210) || (px >= 220 && px <= 241)
          : (px >= 193 && px <= 214) || (px >= 223 && px <= 246));
      const isEyeIris = isEyeArea && light < 110 && light > 32;
      // The JPEG-derived edges vary by a few pixels between frames.
      const skinEdge = py >= 74 && py <= 162 && px >= 180 && px <= 266 &&
        r > 211 && g > 136 && r - b > 42;
      const isHair = mask![i + 3] >= 128 && !skinEdge;
      const isSkin = inHeadBox && r > 158 && g > 92 && r - b > 18;
      if (isHair && hairRgb) {
        const mid = hairId === 'bob' ? 185 : 96;
        const [nr, ng, nb] = remapLuminance(r, g, b, hairRgb, mid);
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      } else if (isHair) {
        continue;
      } else if (isEyeIris && eyeRgb) {
        const [nr, ng, nb] = remapLuminance(r, g, b, eyeRgb, 64);
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      } else if (isSkin && !isEyeArea && skinRgb) {
        const [nr, ng, nb] = remapLuminance(r, g, b, skinRgb, 212);
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      }
    } else if (kind === 'face') {
      const isSkin = r > 170 && g > 100 && r - b > 26;
      if (isSkin && skinRgb) {
        const [nr, ng, nb] = remapLuminance(r, g, b, skinRgb, 212);
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      }
    } else if (kind === 'outfit') {
      const isSkin =
        r > 175 && g > 102 && r - b > 30 &&
        ((py >= 152 && py <= 220 && px >= 190 && px <= 255) || (py >= 320 && py <= 395));
      if (isSkin && skinRgb) {
        const [nr, ng, nb] = remapLuminance(r, g, b, skinRgb, 212);
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      } else if (outfitRgb) {
        // Dye primary garment fabric while preserving brown leather belts/boots & bright metallic steel
        const isPrimaryCloth =
          (outfitId === 'leather' && !isMale && py < 345 && b > r + 4 && b > g) ||
          (outfitId === 'scholar' && py < 495 && b > r + 6 && g >= r) ||
          (outfitId === 'warden' && py < 420 && b > r + 24 && b > g + 10) ||
          (outfitId === 'adventurer' && py < 350 && light > 155 && Math.abs(r - b) < 38) ||
          (outfitId === 'leather' && isMale && py < 340 && Math.abs(r - b) < 18 && light >= 42 && light <= 105);
        if (isPrimaryCloth) {
          const mid = outfitId === 'adventurer' ? 205 : 88;
          const [nr, ng, nb] = remapLuminance(r, g, b, outfitRgb, mid);
          d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
        }
      }
    }
  }
  ctx.putImageData(frame, 0, 0);
  return c;
}

export function resolvePaperDoll(look: CharacterLook) {
  const isMale = look.gender === 'male';
  const g = isMale ? 'm' : 'f';
  const validHairs = isMale ? ['swept', 'spiky', 'cascade'] : ['ponytail', 'bob', 'cascade', 'longbraid'];
  const hair = validHairs.includes(look.hairStyle) ? look.hairStyle : validHairs[0];
  const validOutfits = isMale ? ['adventurer', 'warden', 'scholar', 'leather'] : ['leather', 'warden', 'scholar', 'adventurer'];
  const outfit = validOutfits.includes(look.outfitStyle) ? look.outfitStyle : validOutfits[0];
  const cape = look.cape === 'short' || look.cape === 'none' ? look.cape : 'long';
  const hat = look.hat === 'hat' || look.hat === 'helmet' ? look.hat : 'none';
  const goggles = look.faceAccessory === 'goggles';
  const weapon =
    look.carry !== 'back' && (look.toolStyle === 'pickaxe' || look.toolStyle === 'sword' || look.toolStyle === 'staff')
      ? look.toolStyle
      : 'none';
  const offhand = look.offhand === 'buckler' || look.offhand === 'shield' ? look.offhand : 'none';
  const back = look.back === 'twin' ? 'twin' : 'none';
  const wink = !isMale && look.eyeShape === 'wink';
  const cleanShaven = isMale && look.beard === 'none';
  return { isMale, g, hair, outfit, cape, hat, goggles, weapon, offhand, back, wink, cleanShaven };
}

export interface PaperDollPlanItem {
  name: string;
  kind: 'cape' | 'hair' | 'outfit' | 'face' | 'acc';
  dx: number;
  dy: number;
  lift: boolean;
  clipTopY?: number;
}

export function buildPaperDollPlan(look: CharacterLook): PaperDollPlanItem[] {
  const r = resolvePaperDoll(look);
  const items: PaperDollPlanItem[] = [];

  if (r.cape !== 'none') {
    items.push({ name: `${r.g}-cape-${r.cape}-back`, kind: 'cape', dx: 0, dy: 0, lift: false });
  }
  if (r.back === 'twin') {
    items.push({ name: 'acc-back-twin', kind: 'acc', dx: r.isMale ? 0 : 6, dy: r.isMale ? 0 : 6, lift: false });
  }
  if (r.offhand !== 'none') {
    items.push({
      name: `acc-offhand-${r.offhand}`,
      kind: 'acc',
      dx: r.isMale ? 0 : 10,
      dy: r.isMale ? 0 : 4,
      lift: false
    });
  }
  items.push({ name: `${r.g}-outfit-${r.outfit}`, kind: 'outfit', dx: 0, dy: 0, lift: false });
  if (r.cape !== 'none') {
    items.push({ name: `${r.g}-cape-long-front`, kind: 'cape', dx: 0, dy: 0, lift: true });
  }
  // Clip top hair spikes cleanly under hat or miner helmet (PixelDoll clips: ['hair'] rule)
  const hairClipY = r.hat === 'hat' ? 78 : r.hat === 'helmet' ? 84 : undefined;
  items.push({ name: `${r.g}-hair-${r.hair}`, kind: 'hair', dx: 0, dy: 0, lift: true, clipTopY: hairClipY });

  if (r.wink) {
    items.push({ name: 'f-face-wink', kind: 'face', dx: 0, dy: 0, lift: true });
  }
  if (r.cleanShaven) {
    items.push({ name: 'm-face-clean', kind: 'face', dx: 0, dy: 0, lift: true });
  }
  if (r.goggles && r.hat !== 'helmet') {
    items.push({ name: 'acc-face-goggles', kind: 'acc', dx: r.isMale ? 2 : 0, dy: 0, lift: true });
  }
  if (r.hat !== 'none') {
    const hatDy = r.hat === 'hat' ? (r.isMale ? -3 : -1) : (r.isMale ? -1 : 0);
    items.push({ name: `acc-hat-${r.hat}`, kind: 'acc', dx: r.isMale ? 2 : 0, dy: hatDy, lift: true });
  }
  if (r.weapon !== 'none') {
    items.push({
      name: `acc-wpn-${r.weapon}`,
      kind: 'acc',
      dx: r.isMale ? -11 : 0,
      dy: r.isMale ? 3 : 0,
      lift: false
    });
  }
  return items;
}

export async function loadPaperDollComposer(look: CharacterLook) {
  const r = resolvePaperDoll(look);
  const plan = buildPaperDollPlan(look);
  const loaded = await Promise.all(
    plan.map(async (item) => {
      const raw = await loadDollLayer(item.name);
      const drawable =
        item.kind === 'acc'
          ? raw
          : tintCanvasLayer(raw, item.kind, look, r.outfit, r.hair, r.isMale);
      return { item, drawable };
    })
  );

  // Load pixel-art closed-eye overlay matched to gender & skinTone (for natural blink without flat boxes)
  let blinkDrawable: HTMLCanvasElement | HTMLImageElement | null = null;
  if (!r.wink) {
    try {
      const rawBlink = await loadDollLayer(`${r.g}-face-blink`);
      blinkDrawable = tintCanvasLayer(rawBlink, 'face', look, r.outfit, r.hair, r.isMale);
    } catch {
      blinkDrawable = null;
    }
  }

  const layerIds = plan.map((p) => p.name);
  if (r.weapon !== 'none') layerIds.push(`ranger-scout-${r.weapon}`);
  if (r.offhand === 'buckler') layerIds.push('ranger-scout-buckler');
  if (!r.isMale && r.hair === 'ponytail') layerIds.push('ranger-scout-face');
  if (look.carry === 'back' && look.toolStyle !== 'none') layerIds.push(`stowed-${look.toolStyle}`);

  const compose = (phase: 'rest' | 'inhale' | 'blink') => {
    const frame = document.createElement('canvas');
    frame.width = 448;
    frame.height = 640;
    const ctx = frame.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const liftY = phase === 'inhale' ? -2 : 0;

    for (const { item, drawable } of loaded) {
      const dy = item.dy + (item.lift ? liftY : 0);
      if (item.kind === 'outfit' && !r.isMale) {
        // Join the cropped chin to the collar even on the raised idle frame.
        ctx.drawImage(drawable, 207, 154, 33, 4, 207, 143, 33, 12);
        if (r.cape === 'none' && r.outfit !== 'warden') completeShoulder(ctx, drawable);
      }
      if (item.clipTopY) {
        ctx.drawImage(
          drawable,
          0,
          item.clipTopY,
          448,
          640 - item.clipTopY,
          item.dx,
          dy + item.clipTopY,
          448,
          640 - item.clipTopY
        );
      } else {
        ctx.drawImage(drawable, item.dx, dy);
      }
      if (phase === 'blink' && blinkDrawable && item.kind === 'hair') {
        ctx.drawImage(blinkDrawable, 0, liftY);
      }
    }

    return frame;
  };

  return { compose, layerIds };
}
