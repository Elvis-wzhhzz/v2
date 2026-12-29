import type { CharacterLook } from './veinMasterSystem';

function shadeHex(hex: string, amount: number): string {
  const clean = (hex || '#888888').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function mixHex(a: string, b: string, t: number): string {
  const parse = (h: string) => {
    const c = (h || '#888888').replace('#', '');
    const f = c.length === 3 ? c.split('').map((ch) => ch + ch).join('') : c.padEnd(6, '0').slice(0, 6);
    const n = parseInt(f, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

/**
 * Crisp 2D modular layered SVG character renderer inspired by cozy 2D RPG paper-doll creators.
 * Zero WebGL overhead, instant real-time part & palette swapping, soft idle breathing & blink.
 */
export interface VeinMaster2DOptions {
  showPedestal?: boolean;
  label?: string;
}

export class VeinMaster2D {
  private container: HTMLElement;
  private look: CharacterLook;
  private facingRight = true;
  private disposed = false;
  private showPedestal: boolean;
  private label: string;

  constructor(container: HTMLElement, look: CharacterLook, opts?: VeinMaster2DOptions) {
    this.container = container;
    this.look = { ...look };
    this.showPedestal = opts?.showPedestal !== false;
    this.label = opts?.label || '探脉长 2D 角色预览';
    this.render();
  }

  public updateLook(look: CharacterLook) {
    if (this.disposed) return;
    this.look = { ...look };
    this.render();
  }

  public flipFacing() {
    if (this.disposed) return;
    this.facingRight = !this.facingRight;
    this.render();
  }

  public dispose() {
    this.disposed = true;
    this.container.innerHTML = '';
  }

  private renderBackHair(hair: string, hairDark: string, hairHi: string, ink: string): string {
    switch (this.look.hairStyle) {
      case 'ponytail':
        return `
          <g class="vm2d-hair-sway">
            <path d="M126 78 C154 74, 174 102, 168 148 C164 166, 152 178, 144 176 C150 156, 148 124, 128 96 Z"
                  fill="${hair}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M138 92 C156 106, 160 132, 154 156" fill="none" stroke="${hairHi}" stroke-width="3.2" stroke-linecap="round" opacity="0.5"/>
            <ellipse cx="131" cy="79" rx="7" ry="6" fill="#e5b85c" stroke="${ink}" stroke-width="1.8"/>
            <path d="M72 78 C66 112, 72 132, 82 136 L124 136 C134 132, 140 112, 134 78 Z" fill="${hairDark}" stroke="${ink}" stroke-width="2.2"/>
          </g>`;
      case 'twintail':
        return `
          <g class="vm2d-hair-sway">
            <path d="M68 82 C44 92, 34 130, 44 174 C52 166, 62 152, 66 128 C68 110, 72 96, 74 88 Z"
                  fill="${hair}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M138 82 C162 92, 172 130, 162 174 C154 166, 144 152, 140 128 C138 110, 134 96, 132 88 Z"
                  fill="${hair}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M54 102 C48 120, 48 138, 52 152" fill="none" stroke="${hairHi}" stroke-width="2.8" stroke-linecap="round" opacity="0.45"/>
            <path d="M152 102 C158 120, 158 138, 154 152" fill="none" stroke="${hairHi}" stroke-width="2.8" stroke-linecap="round" opacity="0.45"/>
            <circle cx="71" cy="84" r="6" fill="#e5b85c" stroke="${ink}" stroke-width="1.8"/>
            <circle cx="135" cy="84" r="6" fill="#e5b85c" stroke="${ink}" stroke-width="1.8"/>
            <path d="M72 80 C66 112, 72 128, 82 132 L124 132 C134 128, 140 112, 134 80 Z" fill="${hairDark}" stroke="${ink}" stroke-width="2.2"/>
          </g>`;
      case 'longbraid':
        return `
          <g class="vm2d-hair-sway">
            <path d="M70 78 C60 118, 66 156, 80 170 L126 170 C140 156, 146 118, 136 78 Z" fill="${hairDark}" stroke="${ink}" stroke-width="2.2"/>
            <path d="M126 110 C140 128, 144 154, 138 192 C132 200, 126 202, 122 198 C126 174, 124 146, 118 124 Z"
                  fill="${hair}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M127 128 L136 138 M128 148 L137 158 M127 168 L136 178" stroke="${hairDark}" stroke-width="2" stroke-linecap="round"/>
            <circle cx="130" cy="193" r="5.5" fill="#e5b85c" stroke="${ink}" stroke-width="1.8"/>
          </g>`;
      case 'bob':
        return `
          <path d="M64 78 C58 118, 62 146, 78 150 C88 152, 118 152, 128 150 C144 146, 148 118, 142 78 Z"
                fill="${hairDark}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>`;
      case 'spiky':
        return `
          <path d="M66 84 L54 96 L66 104 L58 118 L74 122 L132 122 L148 116 L140 102 L152 94 L138 82 Z"
                fill="${hairDark}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
      case 'swept':
      default:
        return `
          <path d="M68 80 C62 104, 65 124, 76 130 L130 130 C141 124, 144 104, 138 80 Z"
                fill="${hairDark}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
  }

  private renderFrontHair(hair: string, hairDark: string, hairHi: string, ink: string): string {
    const cap = `<path d="M63 92 C60 56, 80 34, 103 34 C126 34, 146 56, 143 92 C141 84, 134 74, 122 68 C108 62, 92 64, 80 72 C70 78, 66 86, 63 92 Z"
      fill="${hair}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const highlight = `<path d="M80 54 C94 46, 112 46, 124 54" fill="none" stroke="${hairHi}" stroke-width="5" stroke-linecap="round" opacity="0.52"/>
      <path d="M77 63 C82 60, 88 59, 92 60" fill="none" stroke="${hairHi}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>`;

    let bangs = '';
    if (this.look.hairStyle === 'spiky') {
      bangs = `
        <path d="M63 86 L68 106 L78 86 L86 108 L98 84 L106 105 L118 84 L126 104 L136 86 L143 90 L138 66 L103 52 L68 68 Z"
              fill="${hair}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M98 36 L108 24 L112 38 M84 40 L78 29 L94 37 M118 42 L130 33 L125 46"
              fill="${hair}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`;
    } else if (this.look.hairStyle === 'swept') {
      bangs = `
        <path d="M64 88 C68 68, 92 58, 122 68 C134 72, 140 82, 142 94 C132 82, 116 74, 96 76 C84 78, 74 88, 69 102 C65 98, 64 92, 64 88 Z"
              fill="${hair}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M133 78 C141 94, 141 112, 134 126 C128 112, 128 96, 127 84 Z"
              fill="${hair}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>`;
    } else if (this.look.hairStyle === 'bob') {
      bangs = `
        <path d="M64 90 C68 64, 138 64, 142 90 C134 80, 124 84, 116 90 C110 80, 96 80, 90 92 C82 82, 72 84, 64 90 Z"
              fill="${hair}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M63 86 C60 108, 62 132, 74 146 C77 132, 75 108, 75 94 Z" fill="${hair}" stroke="${ink}" stroke-width="2.1"/>
        <path d="M143 86 C146 108, 144 132, 132 146 C129 132, 131 108, 131 94 Z" fill="${hair}" stroke="${ink}" stroke-width="2.1"/>`;
    } else {
      // Soft framing bangs for ponytail / twintail / longbraid
      bangs = `
        <path d="M65 86 C70 64, 136 64, 141 86 C134 80, 124 82, 116 92 C110 80, 102 78, 96 90 C88 80, 76 80, 65 86 Z"
              fill="${hair}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M65 88 C62 106, 64 124, 72 132 C74 118, 74 102, 74 92 Z" fill="${hair}" stroke="${ink}" stroke-width="2"/>
        <path d="M141 88 C144 106, 142 124, 134 132 C132 118, 132 102, 132 92 Z" fill="${hair}" stroke="${ink}" stroke-width="2"/>`;
    }

    // Subtle tiny ahoge / ribbon accent for extra charm
    const accent =
      this.look.gender === 'female' && (this.look.hairStyle === 'bob' || this.look.hairStyle === 'swept')
        ? `<path d="M74 68 L64 60 L69 72 Z" fill="#e5b85c" stroke="${ink}" stroke-width="1.6"/>`
        : `<path d="M104 35 C106 24, 116 20, 120 28" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>`;

    return cap + bangs + highlight + accent;
  }

  private renderOutfit(outfit: string, outDark: string, outHi: string, isFemale: boolean, ink: string): string {
    const trim = '#f0cc74';
    const leather = shadeHex(this.look.shoeColor || '#4a3328', 6);
    const shirt = '#f4eee0';

    if (this.look.outfitStyle === 'warden') {
      // Heavy mantle + armored chest + cape
      return `
        <path d="M64 148 C48 168, 42 208, 46 244 C76 254, 130 254, 160 244 C164 208, 158 168, 142 148 Z"
              fill="${outDark}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M74 142 L132 142 L139 202 L67 202 Z" fill="${outfit}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M64 146 C76 134, 130 134, 142 146 L146 164 C132 158, 74 158, 60 164 Z"
              fill="${outHi}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M78 144 L103 166 L128 144" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linejoin="round"/>
        <rect x="71" y="188" width="64" height="10" rx="3" fill="${leather}" stroke="${ink}" stroke-width="2"/>
        <rect x="96" y="186" width="14" height="14" rx="2.5" fill="${trim}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="103" cy="154" r="5" fill="#7bd8ff" stroke="${ink}" stroke-width="1.6"/>
        <path d="M76 202 L66 238 L103 242 L140 238 L130 202 Z" fill="${outfit}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M103 202 L103 241" stroke="${trim}" stroke-width="2.4"/>`;
    }

    if (this.look.outfitStyle === 'scholar') {
      // Astral academic robe with gold stole
      return `
        <path d="M76 140 L130 140 L146 242 C122 250, 84 250, 60 242 Z"
              fill="${outfit}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M90 140 L103 162 L116 140 Z" fill="${shirt}" stroke="${ink}" stroke-width="1.9"/>
        <path d="M84 142 L94 244 L112 244 L122 142" fill="none" stroke="${trim}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M62 234 C86 242, 120 242, 144 234" fill="none" stroke="${trim}" stroke-width="3"/>
        <rect x="75" y="186" width="56" height="8" rx="3" fill="${trim}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="103" cy="166" r="6" fill="#ffcf5c" stroke="${ink}" stroke-width="1.8"/>
        <polygon points="103,161 105,165 109,166 105,168 103,172 101,168 97,166 101,165" fill="#fff7d6"/>`;
    }

    if (this.look.outfitStyle === 'azure') {
      // Breezy light tunic with diagonal scarf
      const hem = isFemale
        ? `<path d="M71 196 L60 232 C84 240, 122 240, 146 232 L135 196 Z" fill="${outfit}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`
        : `<path d="M72 196 L68 228 C90 234, 116 234, 138 228 L134 196 Z" fill="${outDark}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
      return `
        <path d="M77 140 L129 140 L136 198 L70 198 Z" fill="${outfit}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M88 140 L103 160 L118 140 Z" fill="${shirt}" stroke="${ink}" stroke-width="1.8"/>
        <path d="M72 146 C86 158, 120 158, 134 146 L130 162 C116 170, 90 170, 76 162 Z"
              fill="${trim}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M120 162 L136 192 L126 196 L112 166 Z" fill="${trim}" stroke="${ink}" stroke-width="1.8"/>
        <rect x="72" y="190" width="62" height="7" rx="3" fill="${leather}" stroke="${ink}" stroke-width="1.8"/>
        ${hem}`;
    }

    // Default: adventurer (探脉劲装) — crisp jacket + brass buttons + pleated skirt or belt shorts
    const lower = isFemale
      ? `<path d="M73 194 L59 229 C84 236, 122 236, 147 229 L133 194 Z" fill="${outDark}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
         <path d="M85 196 L78 232 M103 196 L103 234 M121 196 L128 232" stroke="${ink}" stroke-width="1.6" opacity="0.55"/>
         <path d="M62 224 C86 231, 120 231, 144 224" fill="none" stroke="${trim}" stroke-width="2.6"/>`
      : `<path d="M73 194 L68 232 L98 232 L103 212 L108 232 L138 232 L133 194 Z" fill="${outDark}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>`;
    return `
      <path d="M78 140 L128 140 L134 196 L72 196 Z" fill="${outfit}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M90 140 L103 158 L116 140 L114 195 L92 195 Z" fill="${shirt}" stroke="${ink}" stroke-width="1.8"/>
      <path d="M78 140 L92 162 L88 195 M128 140 L114 162 L118 195" fill="none" stroke="${outHi}" stroke-width="2.4"/>
      <path d="M84 142 L103 158 L122 142" fill="none" stroke="${trim}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="72" y="188" width="62" height="9" rx="3" fill="${leather}" stroke="${ink}" stroke-width="2"/>
      <rect x="97" y="186" width="12" height="13" rx="2" fill="${trim}" stroke="${ink}" stroke-width="1.8"/>
      <circle cx="98" cy="170" r="2.2" fill="${trim}" stroke="${ink}" stroke-width="1"/>
      <circle cx="108" cy="170" r="2.2" fill="${trim}" stroke="${ink}" stroke-width="1"/>
      ${lower}`;
  }

  private renderShoes(shoe: string, shoeDark: string, ink: string): string {
    const trim = '#f0cc74';
    if (this.look.shoeStyle === 'greaves') {
      return `
        <path d="M75 234 L94 234 L94 268 C94 275, 71 276, 68 271 C66 266, 74 261, 75 256 Z" fill="${shoe}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M112 234 L131 234 L131 256 C132 261, 140 266, 138 271 C135 276, 112 275, 112 268 Z" fill="${shoe}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <rect x="74" y="236" width="21" height="7" rx="2" fill="${trim}" stroke="${ink}" stroke-width="1.5"/>
        <rect x="111" y="236" width="21" height="7" rx="2" fill="${trim}" stroke="${ink}" stroke-width="1.5"/>`;
    }
    if (this.look.shoeStyle === 'loafer') {
      return `
        <path d="M75 256 L94 256 L94 268 C94 274, 71 275, 69 270 C68 265, 75 262, 75 256 Z" fill="${shoe}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M112 256 L131 256 C131 262, 138 265, 137 270 C135 275, 112 274, 112 268 Z" fill="${shoe}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M73 263 L93 263 M113 263 L133 263" stroke="${trim}" stroke-width="2"/>`;
    }
    // boots (default)
    return `
      <path d="M74 240 L94 240 L94 268 C94 275, 69 276, 66 270 C65 265, 73 261, 74 254 Z" fill="${shoe}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M112 240 L132 240 L132 254 C133 261, 141 265, 140 270 C137 276, 112 275, 112 268 Z" fill="${shoe}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M73 243 L95 243 M111 243 L133 243" stroke="${shoeDark}" stroke-width="4" stroke-linecap="round"/>
      <path d="M73 241 L95 241 M111 241 L133 241" stroke="${trim}" stroke-width="2" stroke-linecap="round"/>`;
  }

  private renderTool(ink: string): string {
    switch (this.look.toolStyle) {
      case 'lantern':
        return `
          <g class="vm2d-tool-bob">
            <line x1="150" y1="184" x2="150" y2="196" stroke="#b89854" stroke-width="3" stroke-linecap="round"/>
            <path d="M140 198 L160 198 L156 226 L144 226 Z" fill="rgba(255,220,120,0.38)" stroke="#e5c16c" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="150" cy="212" r="8" fill="#ffdf7a" opacity="0.9"/>
            <circle cx="150" cy="212" r="4" fill="#fffbe0"/>
            <rect x="139" y="194" width="22" height="5" rx="2" fill="#6b5030" stroke="${ink}" stroke-width="1.6"/>
            <rect x="142" y="225" width="16" height="5" rx="2" fill="#6b5030" stroke="${ink}" stroke-width="1.6"/>
          </g>`;
      case 'staff':
        return `
          <g class="vm2d-tool-bob">
            <line x1="154" y1="92" x2="146" y2="262" stroke="#6c492c" stroke-width="5.5" stroke-linecap="round"/>
            <line x1="154" y1="92" x2="146" y2="262" stroke="#b98a52" stroke-width="2" stroke-linecap="round"/>
            <circle cx="155" cy="84" r="13" fill="none" stroke="#f0cc74" stroke-width="2.8"/>
            <polygon points="155,70 164,84 155,98 146,84" fill="#6ad8ff" stroke="${ink}" stroke-width="1.8"/>
            <polygon points="155,74 160,84 155,89 150,84" fill="#d8f6ff"/>
          </g>`;
      case 'compass':
        return `
          <g class="vm2d-tool-bob">
            <circle cx="154" cy="186" r="15" fill="#d8ae58" stroke="${ink}" stroke-width="2.2"/>
            <circle cx="154" cy="186" r="10.5" fill="#182a2c" stroke="#f4d88c" stroke-width="1.4"/>
            <polygon points="154,176 157,186 154,196 151,186" fill="#ff6e6e"/>
            <polygon points="154,176 157,186 154,186" fill="#ffe6b0"/>
            <circle cx="154" cy="186" r="2.2" fill="#ffe89c"/>
          </g>`;
      case 'pickaxe':
      default:
        return `
          <g class="vm2d-tool-bob">
            <line x1="146" y1="196" x2="174" y2="108" stroke="#6d482b" stroke-width="6" stroke-linecap="round"/>
            <line x1="146" y1="196" x2="174" y2="108" stroke="#a67346" stroke-width="2" stroke-linecap="round"/>
            <path d="M148 99 C166 95, 184 103, 198 124 C186 116, 174 113, 166 114 L152 108 Z"
                  fill="#6fd9ff" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M153 102 C166 100, 178 104, 188 114" fill="none" stroke="#e2f8ff" stroke-width="2.2" stroke-linecap="round"/>
            <rect x="166" y="102" width="10" height="10" rx="2" transform="rotate(18 171 107)" fill="#f0cc74" stroke="${ink}" stroke-width="1.6"/>
          </g>`;
    }
  }

  private renderAuraColors(): [string, string] {
    switch (this.look.bgAura) {
      case 'aqua':
        return ['#5ee7ff', '#3b82f6'];
      case 'sakura':
        return ['#ff8fc4', '#ffcfdf'];
      case 'violet':
        return ['#b983ff', '#62d8ff'];
      case 'none':
        return ['transparent', 'transparent'];
      case 'gold':
      default:
        return ['#f7cf70', '#5cc5ff'];
    }
  }

  private renderBlush(isFemale: boolean): string {
    const style = this.look.blushStyle || 'soft';
    if (style === 'none') return '';
    if (style === 'heart') {
      return `
        <ellipse cx="81" cy="109" rx="6.8" ry="3.6" fill="#ff84a6" opacity="0.48"/>
        <ellipse cx="125" cy="109" rx="6.8" ry="3.6" fill="#ff84a6" opacity="0.48"/>
        <path d="M80 107.5 c-.8-.9-2.2-.3-1.6.9 l1.6 1.7 1.6-1.7 c.6-1.2-.8-1.8-1.6-.9z" fill="#ff5e8a" opacity="0.72"/>
        <path d="M126 107.5 c-.8-.9-2.2-.3-1.6.9 l1.6 1.7 1.6-1.7 c.6-1.2-.8-1.8-1.6-.9z" fill="#ff5e8a" opacity="0.72"/>`;
    }
    if (style === 'freckle') {
      return `
        <ellipse cx="81" cy="108" rx="6.4" ry="3.4" fill="#ff9d8a" opacity="0.34"/>
        <ellipse cx="125" cy="108" rx="6.4" ry="3.4" fill="#ff9d8a" opacity="0.34"/>
        <circle cx="79" cy="107" r="0.95" fill="#9e5a42" opacity="0.65"/>
        <circle cx="82.5" cy="109" r="0.9" fill="#9e5a42" opacity="0.6"/>
        <circle cx="85" cy="106.5" r="0.85" fill="#9e5a42" opacity="0.58"/>
        <circle cx="121" cy="106.5" r="0.85" fill="#9e5a42" opacity="0.58"/>
        <circle cx="123.5" cy="109" r="0.9" fill="#9e5a42" opacity="0.6"/>
        <circle cx="127" cy="107" r="0.95" fill="#9e5a42" opacity="0.65"/>`;
    }
    return `
      <ellipse cx="81" cy="108" rx="6.5" ry="3.6" fill="#ff9494" opacity="${isFemale ? '0.45' : '0.28'}"/>
      <ellipse cx="125" cy="108" rx="6.5" ry="3.6" fill="#ff9494" opacity="${isFemale ? '0.45' : '0.28'}"/>`;
  }

  private renderOneEye(cx: number, isRight: boolean, irisColor: string, irisDark: string, ink: string, isFemale: boolean): string {
    const shape = this.look.eyeShape || 'round';
    const xOff = isRight ? -1 : 1;
    if (shape === 'wink' && isRight) {
      return `<path d="M${cx - 8} 98 Q${cx} 92 ${cx + 8} 98" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
              <path d="M${cx - 6} 102 Q${cx} 98 ${cx + 6} 102" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" opacity="0.35"/>`;
    }
    if (shape === 'gentle') {
      return `
        <ellipse cx="${cx}" cy="98.5" rx="7.6" ry="${isFemale ? '8.4' : '7.4'}" fill="#ffffff" stroke="${ink}" stroke-width="1.7"/>
        <ellipse cx="${cx + xOff}" cy="99.5" rx="5.2" ry="${isFemale ? '5.9' : '5.2'}" fill="${irisColor}"/>
        <ellipse cx="${cx + xOff}" cy="100.3" rx="3" ry="3.4" fill="${irisDark}"/>
        <circle cx="${cx + xOff - 1.8}" cy="96.2" r="2" fill="#ffffff"/>
        <path d="M${cx - 8.5} 94 C${cx - 3} 90, ${cx + 3} 90, ${cx + 8.5} 94.8" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    if (shape === 'sharp') {
      const lashDir = isRight ? -1 : 1;
      return `
        <path d="M${cx - 8.5} 95 Q${cx} 90 ${cx + 8.5} 96 Q${cx + 6} 104 ${cx} 104 Q${cx - 6} 104 ${cx - 8.5} 95 Z" fill="#ffffff" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>
        <ellipse cx="${cx + xOff * 0.6}" cy="98" rx="4.9" ry="5.5" fill="${irisColor}"/>
        <ellipse cx="${cx + xOff * 0.6}" cy="98.5" rx="2.7" ry="3.2" fill="${irisDark}"/>
        <circle cx="${cx + xOff * 0.6 - 1.6}" cy="95.4" r="1.9" fill="#ffffff"/>
        <path d="M${cx - 9} ${94 + lashDir * 0.4} L${cx + 9} ${94 - lashDir * 1.4}" fill="none" stroke="${ink}" stroke-width="2.9" stroke-linecap="round"/>`;
    }
    if (shape === 'starry') {
      return `
        <ellipse cx="${cx}" cy="98" rx="7.9" ry="${isFemale ? '9.6' : '8.4'}" fill="#ffffff" stroke="${ink}" stroke-width="1.8"/>
        <ellipse cx="${cx + xOff}" cy="99" rx="5.5" ry="${isFemale ? '6.9' : '6'}" fill="${irisColor}"/>
        <ellipse cx="${cx + xOff}" cy="99.6" rx="3.1" ry="3.8" fill="${irisDark}"/>
        <polygon points="${cx + xOff},94.2 ${cx + xOff + 1},97 ${cx + xOff + 3.6},97.2 ${cx + xOff + 1.5},99 ${cx + xOff + 2.2},101.6 ${cx + xOff},100.1 ${cx + xOff - 2.2},101.6 ${cx + xOff - 1.5},99 ${cx + xOff - 3.6},97.2 ${cx + xOff - 1},97" fill="#fff9d6"/>
        <path d="M${cx - 9} 92.6 C${cx - 4} 87.5, ${cx + 4} 87.5, ${cx + 9} 92.6" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
    // round (default)
    return `
      <ellipse cx="${cx}" cy="98" rx="7.6" ry="${isFemale ? '9.2' : '8'}" fill="#ffffff" stroke="${ink}" stroke-width="1.8"/>
      <ellipse cx="${cx + xOff}" cy="99" rx="5.3" ry="${isFemale ? '6.6' : '5.8'}" fill="${irisColor}"/>
      <ellipse cx="${cx + xOff}" cy="100" rx="3.1" ry="3.8" fill="${irisDark}"/>
      <circle cx="${cx + xOff - 2.2}" cy="95.4" r="2.2" fill="#ffffff"/>
      <circle cx="${cx + xOff + 2.2}" cy="101.8" r="1.1" fill="#ffffff" opacity="0.85"/>
      <path d="M${cx - 9} 92.5 C${cx - 4} 88, ${cx + 4} 88, ${cx + 9} 92.5" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
  }

  private renderBrows(hairDark: string): string {
    const b = this.look.browStyle || 'soft';
    if (b === 'straight') {
      return `
        <path d="M78 83 L95 83.4" fill="none" stroke="${hairDark}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M111 83.4 L128 83" fill="none" stroke="${hairDark}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    if (b === 'arch') {
      return `
        <path d="M78 85 Q87 78 96 84" fill="none" stroke="${hairDark}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M110 84 Q119 78 128 85" fill="none" stroke="${hairDark}" stroke-width="2.1" stroke-linecap="round"/>`;
    }
    if (b === 'determined') {
      return `
        <path d="M78 81 L95 85.8" fill="none" stroke="${hairDark}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M111 85.8 L128 81" fill="none" stroke="${hairDark}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
    return `
      <path d="M79 84 C84 81, 91 81, 95 84" fill="none" stroke="${hairDark}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M111 84 C115 81, 122 81, 127 84" fill="none" stroke="${hairDark}" stroke-width="2.1" stroke-linecap="round"/>`;
  }

  private renderMouth(): string {
    const m = this.look.mouthStyle || 'smile';
    switch (m) {
      case 'grin':
        return `<path d="M95 114 Q103 124 111 114 Z" fill="#e27a7a" stroke="#7c3b36" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M96.5 114.6 Q103 116.5 109.5 114.6" fill="none" stroke="#fff8ee" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'cat':
        return `<path d="M95.5 116.5 Q99.2 120.5 103 116.2 Q106.8 120.5 110.5 116.5" fill="none" stroke="#8a4b44" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 'calm':
        return `<path d="M98 117 Q103 118 108 117" fill="none" stroke="#8a4b44" stroke-width="2" stroke-linecap="round"/>`;
      case 'surprised':
        return `<ellipse cx="103" cy="117" rx="3.4" ry="4.1" fill="#d97272" stroke="#7c3b36" stroke-width="1.7"/>`;
      case 'smile':
      default:
        return `<path d="M97 116 C100 120, 106 120, 109 116" fill="none" stroke="#8a4b44" stroke-width="2.1" stroke-linecap="round"/>`;
    }
  }

  private renderFaceAccessory(ink: string): string {
    const acc = this.look.faceAccessory || 'none';
    switch (acc) {
      case 'glasses':
        return `
          <g fill="rgba(180,232,255,0.14)" stroke="#d9b45e" stroke-width="2.1">
            <rect x="75" y="89" width="24" height="17" rx="6"/>
            <rect x="107" y="89" width="24" height="17" rx="6"/>
            <line x1="99" y1="97" x2="107" y2="97"/>
          </g>`;
      case 'monocle':
        return `
          <g>
            <circle cx="119" cy="98" r="11.5" fill="rgba(180,232,255,0.14)" stroke="#f0cc74" stroke-width="2.2"/>
            <path d="M130.5 98 Q138 112 134 128" fill="none" stroke="#f0cc74" stroke-width="1.4" stroke-dasharray="2 2"/>
          </g>`;
      case 'bandaid':
        return `
          <g transform="rotate(-12 122 108)">
            <rect x="115" y="105" width="14" height="5.8" rx="2.4" fill="#f3d2b0" stroke="${ink}" stroke-width="1.3"/>
            <rect x="119.5" y="105.4" width="5" height="5" fill="#e8ba92"/>
          </g>`;
      case 'goggles':
        return `
          <g>
            <line x1="65" y1="68" x2="141" y2="68" stroke="#473326" stroke-width="6"/>
            <circle cx="88" cy="67" r="11.5" fill="#3a291f" stroke="#e5b85c" stroke-width="2.2"/>
            <circle cx="88" cy="67" r="7.5" fill="#63d8ff" opacity="0.88"/>
            <circle cx="85" cy="64" r="2.2" fill="#ffffff" opacity="0.8"/>
            <circle cx="118" cy="67" r="11.5" fill="#3a291f" stroke="#e5b85c" stroke-width="2.2"/>
            <circle cx="118" cy="67" r="7.5" fill="#63d8ff" opacity="0.88"/>
            <circle cx="115" cy="64" r="2.2" fill="#ffffff" opacity="0.8"/>
            <line x1="99.5" y1="67" x2="106.5" y2="67" stroke="#e5b85c" stroke-width="2.4"/>
          </g>`;
      case 'earring':
        return `
          <g>
            <circle cx="66" cy="109" r="3.4" fill="#7be8ff" stroke="#e5b85c" stroke-width="1.5"/>
            <polygon points="66,112 69,118 66,121 63,118" fill="#ffdf7a" stroke="${ink}" stroke-width="1"/>
            <circle cx="140" cy="109" r="3.4" fill="#7be8ff" stroke="#e5b85c" stroke-width="1.5"/>
            <polygon points="140,112 143,118 140,121 137,118" fill="#ffdf7a" stroke="${ink}" stroke-width="1"/>
          </g>`;
      case 'none':
      default:
        return '';
    }
  }

  private render() {
    const { skinTone, hairColor, outfitColor, shoeColor, gender, eyeColor, bgAura } = this.look;
    const isFemale = gender === 'female';
    const ink = '#231a18';
    const skinShade = mixHex(skinTone, '#d28b78', 0.28);
    const hairDark = shadeHex(hairColor, -36);
    const hairHi = mixHex(hairColor, '#fff6df', 0.38);
    const outDark = shadeHex(outfitColor, -34);
    const outHi = mixHex(outfitColor, '#fff2cf', 0.22);
    const shoeDark = shadeHex(shoeColor, -26);
    const irisColor = eyeColor || mixHex(outfitColor, '#72c8ff', 0.42);
    const irisDark = shadeHex(irisColor, -52);
    const flipTransform = this.facingRight ? '' : 'translate(216 0) scale(-1 1)';
    const [auraA, auraB] = this.renderAuraColors();
    const gradId = `vm2dAura_${Math.random().toString(36).slice(2, 7)}`;
    const pedId = `vm2dPed_${Math.random().toString(36).slice(2, 7)}`;
    const showAura = bgAura !== 'none';

    this.container.innerHTML = `
      <div class="vm2d-wrap${this.showPedestal ? '' : ' is-home-actor'}">
        <svg viewBox="0 0 216 296" class="vm2d-svg" role="img" aria-label="${this.label}">
          <defs>
            <radialGradient id="${gradId}" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stop-color="${auraA}" stop-opacity="${this.showPedestal ? '0.28' : '0.22'}"/>
              <stop offset="65%" stop-color="${auraB}" stop-opacity="0.09"/>
              <stop offset="100%" stop-color="#0b1214" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${pedId}" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stop-color="#4e4636"/>
              <stop offset="100%" stop-color="#191e20"/>
            </radialGradient>
          </defs>

          ${showAura ? `<ellipse cx="108" cy="148" rx="92" ry="120" fill="url(#${gradId})"/>` : ''}
          ${
            this.showPedestal
              ? `
                <ellipse cx="108" cy="272" rx="68" ry="15" fill="url(#${pedId})" stroke="#e2be6e" stroke-width="1.8" opacity="0.96"/>
                <ellipse cx="108" cy="270" rx="54" ry="9" fill="none" stroke="#ffdf8a" stroke-width="1" opacity="0.45"/>
                <ellipse cx="108" cy="270" rx="34" ry="6" fill="#090c0e" opacity="0.48"/>
              `
              : `<ellipse cx="108" cy="272" rx="46" ry="9" fill="#05080a" opacity="0.52"/>`
          }

          ${
            showAura
              ? `<circle class="vm2d-mote" cx="44" cy="116" r="2.2" fill="${auraA}"/>
                 <circle class="vm2d-mote m2" cx="174" cy="138" r="1.8" fill="${auraB}"/>
                 <circle class="vm2d-mote m3" cx="52" cy="206" r="1.6" fill="${auraA}"/>`
              : ''
          }

          <g transform="${flipTransform}">
            <g class="vm2d-breath">
              <!-- Back hair layer -->
              ${this.renderBackHair(hairColor, hairDark, hairHi, ink)}

              <!-- Legs -->
              <rect x="78" y="218" width="14" height="38" rx="6" fill="${skinShade}" stroke="${ink}" stroke-width="2.1"/>
              <rect x="114" y="218" width="14" height="38" rx="6" fill="${skinShade}" stroke="${ink}" stroke-width="2.1"/>
              ${this.renderShoes(shoeColor, shoeDark, ink)}

              <!-- Left Arm -->
              <path d="M77 148 C65 156, 56 178, 60 198 C64 202, 72 200, 74 194 L82 166 Z"
                    fill="${outDark}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
              <circle cx="65" cy="197" r="7.5" fill="${skinTone}" stroke="${ink}" stroke-width="2.1"/>

              <!-- Torso & Outfit -->
              ${this.renderOutfit(outfitColor, outDark, outHi, isFemale, ink)}

              <!-- Right Arm + Tool -->
              ${this.renderTool(ink)}
              <path d="M129 148 C142 154, 152 172, 150 189 C145 194, 138 193, 136 187 L126 164 Z"
                    fill="${outfitColor}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
              <circle cx="146" cy="190" r="8" fill="${skinTone}" stroke="${ink}" stroke-width="2.1"/>

              <!-- Neck -->
              <rect x="95" y="124" width="16" height="20" rx="6" fill="${skinTone}" stroke="${ink}" stroke-width="2.1"/>
              <path d="M95 130 Q103 136 111 130" fill="none" stroke="${skinShade}" stroke-width="2.2" opacity="0.7"/>

              <!-- Ears -->
              <ellipse cx="67" cy="99" rx="6" ry="8" fill="${skinTone}" stroke="${ink}" stroke-width="2"/>
              <ellipse cx="139" cy="99" rx="6" ry="8" fill="${skinTone}" stroke="${ink}" stroke-width="2"/>

              <!-- Head -->
              <path d="M68 88 C68 58, 84 44, 103 44 C122 44, 138 58, 138 88 C138 114, 121 131, 103 131 C85 131, 68 114, 68 88 Z"
                    fill="${skinTone}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>

              <!-- Cheek Blush -->
              ${this.renderBlush(isFemale)}

              <!-- Eyes (with subtle CSS blink) -->
              <g class="vm2d-eyes">
                ${this.renderOneEye(87, false, irisColor, irisDark, ink, isFemale)}
                ${this.renderOneEye(119, true, irisColor, irisDark, ink, isFemale)}
              </g>

              <!-- Brows -->
              ${this.renderBrows(hairDark)}

              <!-- Cute Nose & Expression Mouth -->
              <path d="M103 105 L102 109 L104.5 109.5" fill="none" stroke="${skinShade}" stroke-width="1.5" stroke-linecap="round"/>
              ${this.renderMouth()}

              <!-- Front Hair & Bangs -->
              ${this.renderFrontHair(hairColor, hairDark, hairHi, ink)}

              <!-- Face / Head Accessories -->
              ${this.renderFaceAccessory(ink)}
            </g>
          </g>
        </svg>
      </div>
    `;
  }
}
