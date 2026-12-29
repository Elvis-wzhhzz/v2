import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ExplorerHairStyle = 'tousled' | 'ponytail' | 'hood' | 'beret';
export type ExplorerPropKind = 'pickaxe' | 'lantern' | 'compass' | 'shield';

export interface ExplorerLookConfig {
  hairStyle: ExplorerHairStyle;
  hairColor: string;
  outfitKey: string;
  prop: ExplorerPropKind;
}

const LOOK_STORAGE_KEY = 'minerWildExplorerLook_v1';

export const HAIR_STYLES: Array<{ id: ExplorerHairStyle; label: string }> = [
  { id: 'tousled', label: '短发护目镜' },
  { id: 'ponytail', label: '高束马尾' },
  { id: 'hood', label: '旅者兜帽' },
  { id: 'beret', label: '星象贝雷帽' }
];

export const HAIR_COLORS: Array<{ id: string; label: string; hex: string }> = [
  { id: 'ebony', label: '乌墨', hex: '#232028' },
  { id: 'chestnut', label: '琥珀棕', hex: '#73472c' },
  { id: 'gold', label: '晨曦金', hex: '#deb157' },
  { id: 'crimson', label: '绯红铜', hex: '#a43d32' },
  { id: 'silver', label: '星夜银', hex: '#cfd9e6' }
];

export const OUTFIT_THEMES: Array<{
  id: string;
  label: string;
  coat: string;
  vest: string;
  trim: string;
  scarf: string;
  swatch: string;
}> = [
  { id: 'emerald', label: '翡翠巡林', coat: '#244f3f', vest: '#1b352c', trim: '#dfba68', scarf: '#377d63', swatch: '#2c6650' },
  { id: 'amber', label: '曜金先锋', coat: '#4b3722', vest: '#2f2217', trim: '#f0c86d', scarf: '#a8672b', swatch: '#8b5b2a' },
  { id: 'mithril', label: '深渊秘银', coat: '#25394f', vest: '#192534', trim: '#82d7ef', scarf: '#325d82', swatch: '#32597d' },
  { id: 'crimson', label: '赤焰狂沙', coat: '#5e2428', vest: '#3a171b', trim: '#e6b267', scarf: '#9e3838', swatch: '#8a3236' },
  { id: 'void', label: '虚空星袍', coat: '#33254c', vest: '#211834', trim: '#c7a2ff', scarf: '#583f88', swatch: '#523b7c' }
];

export const PROP_OPTIONS: Array<{ id: ExplorerPropKind; label: string }> = [
  { id: 'pickaxe', label: '秘银矿镐' },
  { id: 'lantern', label: '星辉提灯' },
  { id: 'compass', label: '星海罗盘' },
  { id: 'shield', label: '壁垒圆盾' }
];

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return true;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer)) return true;
    }
    const baseRenderer = String(gl.getParameter(gl.RENDERER) || '');
    if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(baseRenderer)) return true;
  } catch {
    return false;
  }
  return false;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  g.addColorStop(0.5, 'rgba(0, 0, 0, 0.22)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFabricBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? '#929292' : '#707070';
    ctx.fillRect(0, y, 64, 1);
  }
  for (let x = 0; x < 64; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, 0, 1, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function makeCurveTube(points: Array<[number, number, number]>, r: number, tubular = 24, radial = 12): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(curve, tubular, r, radial, false);
}

export class Explorer3DView {
  private rootEl: HTMLDivElement;
  private stageEl: HTMLDivElement;
  private controlsEl: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private statusBadge: HTMLSpanElement;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls | null = null;
  private pmremGenerator: THREE.PMREMGenerator | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private contactTex: THREE.CanvasTexture;
  private bumpTex: THREE.CanvasTexture;

  private explorerRoot = new THREE.Group();
  private bodyPivot = new THREE.Group();
  private torsoGroup = new THREE.Group();
  private headGroup = new THREE.Group();
  private hairGroup = new THREE.Group();
  private leftArmGroup = new THREE.Group();
  private rightArmGroup = new THREE.Group();
  private propGroup = new THREE.Group();
  private eyelidL!: THREE.Mesh;
  private eyelidR!: THREE.Mesh;
  private runeRingMat!: THREE.MeshStandardMaterial;
  private lanternLight!: THREE.PointLight;
  private compassRingInner: THREE.Mesh | null = null;
  private compassRingOuter: THREE.Mesh | null = null;

  private config: ExplorerLookConfig;
  private resizeObs: ResizeObserver | null = null;
  private isSoftwareGl = false;
  private rafId = 0;
  private swTimer = 0;
  private disposed = false;
  private startedAt = performance.now();
  private statusMode: 'ready' | 'away' | 'coma' | 'none' = 'ready';

  constructor() {
    this.config = this.loadConfig();

    this.rootEl = document.createElement('div');
    this.rootEl.className = 'explorer-3d-shell';

    this.stageEl = document.createElement('div');
    this.stageEl.className = 'explorer-3d-stage';
    this.stageEl.title = '拖拽可 360° 旋转查看探险者立体造型';

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'explorer-3d-canvas';
    this.stageEl.appendChild(this.canvas);

    this.statusBadge = document.createElement('span');
    this.statusBadge.className = 'explorer-3d-status';
    this.statusBadge.textContent = '待命整装';
    this.stageEl.appendChild(this.statusBadge);

    const dragHint = document.createElement('span');
    dragHint.className = 'explorer-3d-hint';
    dragHint.textContent = '↻ 拖拽旋转';
    this.stageEl.appendChild(dragHint);

    this.controlsEl = document.createElement('div');
    this.controlsEl.className = 'explorer-3d-customizer';

    this.rootEl.appendChild(this.stageEl);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    this.camera.position.set(0.55, 1.56, 3.35);

    this.contactTex = makeContactShadowTexture();
    this.bumpTex = makeFabricBumpTexture();

    this.initRendererAndLights();
    this.buildStaticPedestal();
    this.rebuildExplorer();
    this.renderCustomizerUi();

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(this.stageEl);
    this.scheduleLoop();
  }

  private loadConfig(): ExplorerLookConfig {
    const fallback: ExplorerLookConfig = {
      hairStyle: 'tousled',
      hairColor: 'chestnut',
      outfitKey: 'emerald',
      prop: 'pickaxe'
    };
    try {
      const raw = localStorage.getItem(LOOK_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        hairStyle: HAIR_STYLES.some((x) => x.id === parsed?.hairStyle) ? parsed.hairStyle : fallback.hairStyle,
        hairColor: HAIR_COLORS.some((x) => x.id === parsed?.hairColor) ? parsed.hairColor : fallback.hairColor,
        outfitKey: OUTFIT_THEMES.some((x) => x.id === parsed?.outfitKey) ? parsed.outfitKey : fallback.outfitKey,
        prop: PROP_OPTIONS.some((x) => x.id === parsed?.prop) ? parsed.prop : fallback.prop
      };
    } catch {
      return fallback;
    }
  }

  private saveConfig() {
    try {
      localStorage.setItem(LOOK_STORAGE_KEY, JSON.stringify(this.config));
    } catch {
      // ignore
    }
  }

  private initRendererAndLights() {
    const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: true })
      || this.canvas.getContext('webgl', { alpha: true, antialias: true });
    this.isSoftwareGl = detectSoftwareWebGL(gl);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.72;

    const hemi = new THREE.HemisphereLight('#b8e2dc', '#18241e', 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffdfb0', 2.05);
    key.position.set(2.4, 3.8, 2.8);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(512, 512);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 10;
      key.shadow.bias = -0.001;
    }
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#6fe3d0', 1.1);
    rim.position.set(-2.5, 2.2, -2.2);
    this.scene.add(rim);

    this.lanternLight = new THREE.PointLight('#ffba59', 0, 2.4, 1.8);
    this.scene.add(this.lanternLight);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.set(0, 0.94, 0);
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minPolarAngle = Math.PI * 0.25;
    this.controls.maxPolarAngle = Math.PI * 0.54;
    this.controls.autoRotate = false;
    this.controls.update();

    this.scene.add(this.explorerRoot);
    this.explorerRoot.add(this.bodyPivot);
  }

  private buildStaticPedestal() {
    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#1b2823',
      roughness: 0.78,
      metalness: 0.14
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d4af5f',
      roughness: 0.3,
      metalness: 0.85
    });
    this.runeRingMat = new THREE.MeshStandardMaterial({
      color: '#80e598',
      emissive: '#4dd688',
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.4
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.11, 48), stoneMat);
    base.position.y = -0.055;
    base.receiveShadow = !this.isSoftwareGl;
    this.explorerRoot.add(base);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.65, 0.06, 48), stoneMat);
    upper.position.y = 0.015;
    upper.receiveShadow = !this.isSoftwareGl;
    this.explorerRoot.add(upper);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.575, 0.016, 16, 48), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.044;
    this.explorerRoot.add(rim);

    const rune = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.008, 12, 48), this.runeRingMat);
    rune.rotation.x = Math.PI / 2;
    rune.position.y = 0.046;
    this.explorerRoot.add(rune);

    const shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({
        map: this.contactTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.047;
    this.explorerRoot.add(shadowDisc);
  }

  private clearGroup(g: THREE.Group) {
    while (g.children.length > 0) {
      const ch = g.children[0];
      g.remove(ch);
      ch.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material?.dispose();
        }
      });
    }
  }

  private rebuildExplorer() {
    this.clearGroup(this.bodyPivot);
    this.torsoGroup = new THREE.Group();
    this.headGroup = new THREE.Group();
    this.hairGroup = new THREE.Group();
    this.leftArmGroup = new THREE.Group();
    this.rightArmGroup = new THREE.Group();
    this.propGroup = new THREE.Group();
    this.compassRingInner = null;
    this.compassRingOuter = null;

    const theme = OUTFIT_THEMES.find((o) => o.id === this.config.outfitKey) || OUTFIT_THEMES[0];
    const hairColorHex = HAIR_COLORS.find((h) => h.id === this.config.hairColor)?.hex || '#73472c';

    const skinMat = new THREE.MeshStandardMaterial({ color: '#f2cbb0', roughness: 0.56, metalness: 0.02 });
    const blushMat = new THREE.MeshStandardMaterial({ color: '#e69b88', roughness: 0.65, metalness: 0 });
    const coatMat = new THREE.MeshStandardMaterial({
      color: theme.coat,
      roughness: 0.68,
      metalness: 0.08,
      bumpMap: this.bumpTex,
      bumpScale: 0.015
    });
    const vestMat = new THREE.MeshStandardMaterial({ color: theme.vest, roughness: 0.55, metalness: 0.14 });
    const trimMat = new THREE.MeshStandardMaterial({ color: theme.trim, roughness: 0.28, metalness: 0.82 });
    const scarfMat = new THREE.MeshStandardMaterial({
      color: theme.scarf,
      roughness: 0.72,
      bumpMap: this.bumpTex,
      bumpScale: 0.018
    });
    const leatherMat = new THREE.MeshStandardMaterial({ color: '#452b1c', roughness: 0.62, metalness: 0.1 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: '#242b29', roughness: 0.74, metalness: 0.06 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColorHex, roughness: 0.48, metalness: 0.12 });

    // Sit cleanly at top of pedestal (y = 0.045)
    this.bodyPivot.position.y = 0.045;

    // Legs & sculpted expedition boots
    [-0.105, 0.105].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.24, 12, 24), pantsMat);
      leg.position.set(lx, 0.34, 0);
      leg.castShadow = !this.isSoftwareGl;
      this.bodyPivot.add(leg);

      const bootProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.082, 0.0),
        new THREE.Vector2(0.084, 0.035),
        new THREE.Vector2(0.070, 0.11),
        new THREE.Vector2(0.074, 0.21),
        new THREE.Vector2(0.064, 0.23)
      ];
      const bootShaft = new THREE.Mesh(new THREE.LatheGeometry(bootProfile, 28), leatherMat);
      bootShaft.position.set(lx, 0.0, 0);
      bootShaft.castShadow = !this.isSoftwareGl;
      this.bodyPivot.add(bootShaft);

      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 24, 18), leatherMat);
      toeCap.scale.set(1.0, 0.56, 1.38);
      toeCap.position.set(lx, 0.042, 0.055);
      this.bodyPivot.add(toeCap);

      const bootBuckle = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.008, 10, 24), trimMat);
      bootBuckle.rotation.x = Math.PI / 2;
      bootBuckle.position.set(lx, 0.205, 0);
      this.bodyPivot.add(bootBuckle);
    });

    // Sculpted Flared Expedition Coat Torso (LatheGeometry)
    this.torsoGroup.position.y = 0.45;
    this.bodyPivot.add(this.torsoGroup);

    const coatProfile = [
      new THREE.Vector2(0.0, 0.04),
      new THREE.Vector2(0.245, 0.03),
      new THREE.Vector2(0.215, 0.16),
      new THREE.Vector2(0.168, 0.29),
      new THREE.Vector2(0.195, 0.46),
      new THREE.Vector2(0.175, 0.58),
      new THREE.Vector2(0.085, 0.63),
      new THREE.Vector2(0.0, 0.63)
    ];
    const coat = new THREE.Mesh(new THREE.LatheGeometry(coatProfile, 36), coatMat);
    coat.scale.set(1.06, 1.0, 0.82);
    coat.castShadow = !this.isSoftwareGl;
    this.torsoGroup.add(coat);

    // Coat Gold Hem & Chest Vest Placket
    const coatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.244, 0.011, 12, 36), trimMat);
    coatTrim.rotation.x = Math.PI / 2;
    coatTrim.scale.set(1.06, 0.82, 1);
    coatTrim.position.y = 0.035;
    this.torsoGroup.add(coatTrim);

    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.15, 0.34, 28), vestMat);
    vest.scale.set(0.95, 1, 0.78);
    vest.position.set(0, 0.42, 0.025);
    this.torsoGroup.add(vest);

    // Leather Belt + Beveled Gold Buckle + Satchel Pouch
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.176, 0.062, 32), leatherMat);
    belt.scale.set(1.06, 1, 0.84);
    belt.position.set(0, 0.285, 0);
    this.torsoGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 12, 24), trimMat);
    buckle.position.set(0, 0.285, 0.148);
    this.torsoGroup.add(buckle);

    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.105, 0.065), leatherMat);
    pouch.position.set(-0.185, 0.24, 0.05);
    pouch.rotation.z = 0.14;
    this.torsoGroup.add(pouch);

    // Flowing Expedition Scarf & Shoulder Epaulettes
    const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.044, 18, 36), scarfMat);
    scarfCollar.rotation.x = Math.PI / 2 + 0.1;
    scarfCollar.position.set(0, 0.60, 0.01);
    this.torsoGroup.add(scarfCollar);

    const scarfTail = new THREE.Mesh(
      makeCurveTube([[0.05, 0.58, 0.11], [0.10, 0.46, 0.155], [0.13, 0.30, 0.15]], 0.026, 20, 12),
      scarfMat
    );
    this.torsoGroup.add(scarfTail);

    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
        coatMat
      );
      pauldron.position.set(side * 0.21, 0.54, 0);
      pauldron.rotation.z = -side * 0.42;
      this.torsoGroup.add(pauldron);

      const pauldronRim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 10, 24), trimMat);
      pauldronRim.rotation.x = Math.PI / 2;
      pauldronRim.rotation.y = -side * 0.42;
      pauldronRim.position.set(side * 0.21, 0.54, 0);
      this.torsoGroup.add(pauldronRim);
    });

    // Explorer Backpack with Bedroll on Back
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.12), leatherMat);
    pack.position.set(0, 0.44, -0.17);
    pack.castShadow = !this.isSoftwareGl;
    this.torsoGroup.add(pack);

    const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.26, 20), scarfMat);
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.60, -0.17);
    this.torsoGroup.add(bedroll);

    // Neck + Head Group
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.09, 24), skinMat);
    neck.position.y = 0.635;
    this.torsoGroup.add(neck);

    this.headGroup.position.set(0, 0.785, 0.01);
    this.torsoGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.168, 36, 28), skinMat);
    skull.scale.set(0.98, 1.04, 0.96);
    skull.castShadow = !this.isSoftwareGl;
    this.headGroup.add(skull);

    // Ears, Nose, Cheeks, Eyes & Eyelids
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), skinMat);
      ear.scale.set(0.55, 1.15, 0.75);
      ear.position.set(s * 0.162, -0.01, -0.01);
      this.headGroup.add(ear);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), blushMat);
      cheek.scale.set(1.2, 0.65, 0.5);
      cheek.position.set(s * 0.092, -0.035, 0.132);
      this.headGroup.add(cheek);

      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.027, 18, 14),
        new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.2 })
      );
      sclera.scale.set(0.95, 1.15, 0.6);
      sclera.position.set(s * 0.058, 0.008, 0.145);
      this.headGroup.add(sclera);

      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.017, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#2b4f45', roughness: 0.18 })
      );
      iris.scale.set(1, 1.15, 0.6);
      iris.position.set(s * 0.058, 0.008, 0.155);
      this.headGroup.add(iris);

      const catchlight = new THREE.Mesh(
        new THREE.SphereGeometry(0.005, 10, 8),
        new THREE.MeshBasicMaterial({ color: '#ffffff' })
      );
      catchlight.position.set(s * 0.053, 0.016, 0.166);
      this.headGroup.add(catchlight);

      const brow = new THREE.Mesh(makeCurveTube([[s * 0.032, 0.044, 0.153], [s * 0.084, 0.048, 0.142]], 0.006, 10, 8), hairMat);
      this.headGroup.add(brow);
    });

    const eyelidMat = new THREE.MeshStandardMaterial({ color: '#eabca1', roughness: 0.55 });
    this.eyelidL = new THREE.Mesh(new THREE.SphereGeometry(0.029, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), eyelidMat);
    this.eyelidL.scale.set(0.96, 0.12, 0.68);
    this.eyelidL.position.set(-0.058, 0.016, 0.147);
    this.eyelidR = this.eyelidL.clone();
    this.eyelidR.position.x = 0.058;
    this.headGroup.add(this.eyelidL, this.eyelidR);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), skinMat);
    nose.scale.set(0.85, 1.1, 1.2);
    nose.position.set(0, -0.018, 0.164);
    this.headGroup.add(nose);

    const smile = new THREE.Mesh(
      makeCurveTube([[-0.028, -0.055, 0.152], [0, -0.062, 0.158], [0.028, -0.055, 0.152]], 0.0045, 12, 8),
      new THREE.MeshStandardMaterial({ color: '#9c4c48', roughness: 0.5 })
    );
    this.headGroup.add(smile);

    // Hair / Hat Geometry
    this.headGroup.add(this.hairGroup);
    this.buildHairStyle(this.config.hairStyle, hairMat, coatMat, trimMat, leatherMat);

    // Arms & Sculpted Gloves
    this.leftArmGroup.position.set(-0.225, 0.52, 0);
    this.rightArmGroup.position.set(0.225, 0.52, 0);
    this.torsoGroup.add(this.leftArmGroup, this.rightArmGroup);

    const buildArm = (group: THREE.Group, isRight: boolean) => {
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.14, 10, 20), coatMat);
      upper.position.set(0, -0.09, 0);
      group.add(upper);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.13, 10, 20), coatMat);
      forearm.position.set(0, -0.22, isRight ? 0.065 : 0.02);
      forearm.rotation.x = isRight ? -0.58 : -0.22;
      group.add(forearm);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.009, 10, 20), trimMat);
      cuff.rotation.x = Math.PI / 2 + (isRight ? -0.58 : -0.22);
      cuff.position.set(0, -0.275, isRight ? 0.10 : 0.032);
      group.add(cuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 20, 16), leatherMat);
      hand.position.set(0, -0.305, isRight ? 0.125 : 0.042);
      group.add(hand);
    };

    buildArm(this.leftArmGroup, false);
    buildArm(this.rightArmGroup, true);
    this.leftArmGroup.rotation.set(0.1, 0, 0.14);
    this.rightArmGroup.rotation.set(-0.18, 0, -0.1);

    this.propGroup.position.set(0, -0.305, 0.13);
    this.rightArmGroup.add(this.propGroup);
    this.buildProp(this.config.prop, trimMat, leatherMat, scarfMat);
  }

  private buildHairStyle(
    style: ExplorerHairStyle,
    hairMat: THREE.Material,
    coatMat: THREE.Material,
    trimMat: THREE.Material,
    leatherMat: THREE.Material
  ) {
    // Base crown hair cap shared across styles
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.178, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    crown.rotation.x = -0.18;
    crown.position.set(0, 0.012, -0.008);
    this.hairGroup.add(crown);

    // Side locks
    [-1, 1].forEach((s) => {
      const lock = new THREE.Mesh(
        makeCurveTube([[s * 0.14, 0.07, 0.05], [s * 0.155, -0.01, 0.07], [s * 0.13, -0.09, 0.06]], 0.025, 16, 10),
        hairMat
      );
      this.hairGroup.add(lock);
    });

    if (style === 'tousled') {
      // Swept sculpted bangs + Brass Explorer Goggles
      const bangOffsets = [-0.08, -0.02, 0.04, 0.09];
      bangOffsets.forEach((bx, idx) => {
        const strand = new THREE.Mesh(
          makeCurveTube([[bx, 0.13, 0.08], [bx * 1.1, 0.085, 0.145], [bx * 1.18 + (idx % 2 ? 0.02 : -0.02), 0.04, 0.158]], 0.023, 14, 10),
          hairMat
        );
        this.hairGroup.add(strand);
      });

      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.014, 12, 32), leatherMat);
      strap.rotation.x = Math.PI / 2 - 0.15;
      strap.position.set(0, 0.088, -0.01);
      this.hairGroup.add(strap);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#88e8ff',
        roughness: 0.1,
        metalness: 0.2,
        transmission: 0.45,
        transparent: true,
        opacity: 0.85
      });
      [-0.058, 0.058].forEach((gx) => {
        const gRim = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.026, 24), trimMat);
        gRim.rotation.x = Math.PI / 2 - 0.28;
        gRim.position.set(gx, 0.105, 0.145);
        this.hairGroup.add(gRim);

        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.03, 20), glassMat);
        lens.rotation.x = Math.PI / 2 - 0.28;
        lens.position.set(gx, 0.105, 0.147);
        this.hairGroup.add(lens);
      });
    } else if (style === 'ponytail') {
      [-0.06, 0.06].forEach((bx) => {
        const bang = new THREE.Mesh(
          makeCurveTube([[0, 0.145, 0.08], [bx * 0.9, 0.09, 0.145], [bx * 1.6, 0.01, 0.125]], 0.024, 16, 10),
          hairMat
        );
        this.hairGroup.add(bang);
      });
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 12, 24), trimMat);
      tie.rotation.x = Math.PI / 2 - 0.4;
      tie.position.set(0, 0.11, -0.175);
      this.hairGroup.add(tie);

      const tailMain = new THREE.Mesh(
        makeCurveTube([[0, 0.11, -0.18], [0.02, 0.02, -0.25], [-0.01, -0.14, -0.23], [0.02, -0.27, -0.21]], 0.048, 24, 14),
        hairMat
      );
      this.hairGroup.add(tailMain);
    } else if (style === 'hood') {
      const hoodGeo = new THREE.SphereGeometry(0.208, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.72);
      const hood = new THREE.Mesh(hoodGeo, coatMat);
      hood.rotation.x = -0.35;
      hood.position.set(0, 0.01, -0.02);
      this.hairGroup.add(hood);

      const hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.016, 12, 32), trimMat);
      hoodTrim.position.set(0, 0.02, 0.085);
      this.hairGroup.add(hoodTrim);

      const bang = new THREE.Mesh(
        makeCurveTube([[-0.06, 0.10, 0.12], [0, 0.075, 0.148], [0.07, 0.09, 0.12]], 0.02, 14, 10),
        hairMat
      );
      this.hairGroup.add(bang);
    } else if (style === 'beret') {
      const beretGeo = new THREE.SphereGeometry(0.195, 32, 20);
      const beret = new THREE.Mesh(beretGeo, coatMat);
      beret.scale.set(1.08, 0.44, 1.08);
      beret.position.set(0.02, 0.145, -0.01);
      beret.rotation.z = -0.18;
      this.hairGroup.add(beret);

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.015, 12, 32), leatherMat);
      band.rotation.x = Math.PI / 2;
      band.rotation.y = -0.16;
      band.position.set(0.01, 0.105, 0);
      this.hairGroup.add(band);

      const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 1), trimMat);
      badge.position.set(-0.08, 0.125, 0.148);
      this.hairGroup.add(badge);
    }
  }

  private buildProp(
    prop: ExplorerPropKind,
    trimMat: THREE.Material,
    leatherMat: THREE.Material,
    scarfMat: THREE.Material
  ) {
    this.lanternLight.intensity = 0;

    if (prop === 'pickaxe') {
      const woodMat = new THREE.MeshStandardMaterial({ color: '#5c3b24', roughness: 0.72, metalness: 0.05 });
      const mithrilMat = new THREE.MeshStandardMaterial({
        color: '#a9dfee',
        emissive: '#1e5b6e',
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.88
      });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.72, 20), woodMat);
      shaft.position.set(0, 0.14, 0.05);
      shaft.rotation.x = 0.28;
      this.propGroup.add(shaft);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 20), trimMat);
      collar.position.set(0, 0.44, 0.14);
      collar.rotation.x = 0.28;
      this.propGroup.add(collar);

      const headArc = new THREE.Mesh(
        makeCurveTube([[-0.22, 0.41, 0.20], [0, 0.46, 0.15], [0.22, 0.41, 0.20]], 0.024, 24, 12),
        mithrilMat
      );
      this.propGroup.add(headArc);
    } else if (prop === 'lantern') {
      const glassGlowMat = new THREE.MeshStandardMaterial({
        color: '#ffe8a3',
        emissive: '#ffaa38',
        emissiveIntensity: 1.5,
        roughness: 0.15
      });
      const pole = new THREE.Mesh(
        makeCurveTube([[0, -0.05, 0], [0, 0.24, 0.06], [0, 0.34, 0.18], [0, 0.28, 0.22]], 0.016, 22, 10),
        trimMat
      );
      this.propGroup.add(pole);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.075, 8), trimMat);
      cap.position.set(0, 0.25, 0.22);
      this.propGroup.add(cap);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.13, 12), glassGlowMat);
      core.position.set(0, 0.16, 0.22);
      this.propGroup.add(core);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.03, 8), trimMat);
      base.position.set(0, 0.085, 0.22);
      this.propGroup.add(base);

      this.lanternLight.intensity = 1.65;
      this.lanternLight.position.set(0.24, 0.85, 0.36);
    } else if (prop === 'compass') {
      const coreMat = new THREE.MeshStandardMaterial({
        color: '#7ef7c9',
        emissive: '#35d69c',
        emissiveIntensity: 1.1,
        roughness: 0.2
      });
      const outer = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 14, 32), trimMat);
      outer.position.set(-0.02, 0.08, 0.12);
      outer.rotation.y = 0.2;
      this.propGroup.add(outer);
      this.compassRingOuter = outer;

      const inner = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 12, 28), trimMat);
      inner.position.copy(outer.position);
      this.propGroup.add(inner);
      this.compassRingInner = inner;

      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 1), coreMat);
      orb.position.copy(outer.position);
      this.propGroup.add(orb);
    } else if (prop === 'shield') {
      const shieldBody = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.034, 32), scarfMat);
      shieldBody.rotation.z = Math.PI / 2;
      shieldBody.rotation.y = 0.48;
      shieldBody.position.set(0.09, 0.02, 0.06);
      this.propGroup.add(shieldBody);

      const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 14, 32), trimMat);
      shieldRim.rotation.y = Math.PI / 2 + 0.48;
      shieldRim.position.copy(shieldBody.position);
      this.propGroup.add(shieldRim);

      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), trimMat);
      boss.scale.set(1, 1, 0.6);
      boss.position.set(0.11, 0.02, 0.075);
      this.propGroup.add(boss);

      void leatherMat;
    }
  }

  private renderCustomizerUi() {
    const buildChipGroup = <T extends string>(
      title: string,
      items: Array<{ id: T; label: string; swatch?: string }>,
      activeId: T,
      onPick: (id: T) => void,
      isSwatch = false
    ) => {
      const row = document.createElement('div');
      row.className = 'exp-cust-row';
      const lbl = document.createElement('span');
      lbl.className = 'exp-cust-label';
      lbl.textContent = title;
      row.appendChild(lbl);

      const opts = document.createElement('div');
      opts.className = isSwatch ? 'exp-cust-swatches' : 'exp-cust-chips';
      items.forEach((it) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = (isSwatch ? 'exp-swatch-btn' : 'exp-chip-btn') + (it.id === activeId ? ' active' : '');
        btn.title = it.label;
        if (isSwatch && it.swatch) {
          btn.style.setProperty('--sw', it.swatch);
        } else {
          btn.textContent = it.label;
        }
        btn.addEventListener('click', () => {
          onPick(it.id);
        });
        opts.appendChild(btn);
      });
      row.appendChild(opts);
      return row;
    };

    this.controlsEl.innerHTML = '';
    this.controlsEl.appendChild(
      buildChipGroup('发型', HAIR_STYLES, this.config.hairStyle, (id) => {
        this.config.hairStyle = id;
        this.applyLookChange();
      })
    );
    this.controlsEl.appendChild(
      buildChipGroup(
        '发色',
        HAIR_COLORS.map((x) => ({ id: x.id, label: x.label, swatch: x.hex })),
        this.config.hairColor,
        (id) => {
          this.config.hairColor = id;
          this.applyLookChange();
        },
        true
      )
    );
    this.controlsEl.appendChild(
      buildChipGroup(
        '服饰',
        OUTFIT_THEMES.map((x) => ({ id: x.id, label: x.label, swatch: x.swatch })),
        this.config.outfitKey,
        (id) => {
          this.config.outfitKey = id;
          this.applyLookChange();
        },
        true
      )
    );
    this.controlsEl.appendChild(
      buildChipGroup('手持', PROP_OPTIONS, this.config.prop, (id) => {
        this.config.prop = id;
        this.applyLookChange();
      })
    );
  }

  private applyLookChange() {
    this.saveConfig();
    this.rebuildExplorer();
    this.renderCustomizerUi();
    this.renderFrame();
  }

  public setStatus(mode: 'ready' | 'away' | 'coma' | 'none') {
    if (this.statusMode === mode) return;
    this.statusMode = mode;
    if (mode === 'away') {
      this.statusBadge.textContent = '出征中';
      this.statusBadge.dataset.state = 'away';
      this.runeRingMat.color.set('#ffd46b');
      this.runeRingMat.emissive.set('#ff9b38');
    } else if (mode === 'coma') {
      this.statusBadge.textContent = '休养中';
      this.statusBadge.dataset.state = 'coma';
      this.runeRingMat.color.set('#b895f0');
      this.runeRingMat.emissive.set('#6a45b0');
    } else if (mode === 'none') {
      this.statusBadge.textContent = '造型预览';
      this.statusBadge.dataset.state = 'none';
      this.runeRingMat.color.set('#80c4b8');
      this.runeRingMat.emissive.set('#468a80');
    } else {
      this.statusBadge.textContent = '待命整装';
      this.statusBadge.dataset.state = 'ready';
      this.runeRingMat.color.set('#80e598');
      this.runeRingMat.emissive.set('#4dd688');
    }
  }

  public mountInto(stageAnchor: HTMLElement | null, customizerAnchor: HTMLElement | null) {
    if (stageAnchor && this.rootEl.parentNode !== stageAnchor) {
      stageAnchor.appendChild(this.rootEl);
      requestAnimationFrame(() => this.resize());
    }
    if (customizerAnchor && this.controlsEl.parentNode !== customizerAnchor) {
      customizerAnchor.appendChild(this.controlsEl);
    }
  }

  public resize() {
    if (!this.renderer || !this.stageEl) return;
    const w = Math.max(120, Math.round(this.stageEl.clientWidth));
    const h = Math.max(120, Math.round(this.stageEl.clientHeight));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.renderFrame();
  }

  private updateAnimation(t: number) {
    const breath = Math.sin(t * 2.1);
    this.torsoGroup.position.y = 0.45 + breath * 0.008;
    this.headGroup.rotation.y = Math.sin(t * 0.85) * 0.08;
    this.headGroup.rotation.x = Math.sin(t * 1.1) * 0.03;
    this.leftArmGroup.rotation.x = 0.1 + breath * 0.03;
    this.rightArmGroup.rotation.x = -0.18 - breath * 0.03;

    // Gentle blink every ~4.2s
    const blinkCycle = t % 4.2;
    const blink = blinkCycle > 4.02 ? Math.sin(((blinkCycle - 4.02) / 0.18) * Math.PI) : 0;
    const lidScaleY = 0.12 + blink * 0.92;
    if (this.eyelidL && this.eyelidR) {
      this.eyelidL.scale.y = lidScaleY;
      this.eyelidR.scale.y = lidScaleY;
    }

    if (this.compassRingOuter && this.compassRingInner) {
      this.compassRingOuter.rotation.z = t * 0.9;
      this.compassRingInner.rotation.x = t * 1.4;
    }
  }

  private renderFrame() {
    if (this.disposed || !this.renderer) return;
    const t = (performance.now() - this.startedAt) / 1000;
    this.updateAnimation(t);
    this.controls?.update();
    this.renderer.render(this.scene, this.camera);
  }

  private scheduleLoop() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.renderFrame();
      this.swTimer = window.setTimeout(() => {
        if (!this.disposed) this.scheduleLoop();
      }, 95);
      return;
    }
    const tick = () => {
      if (this.disposed) return;
      if (document.body.contains(this.rootEl) && document.body.classList.contains('archive-open')) {
        this.renderFrame();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.swTimer);
    this.resizeObs?.disconnect();
    this.controls?.dispose();
    this.clearGroup(this.explorerRoot);
    this.contactTex.dispose();
    this.bumpTex.dispose();
    this.envRT?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();
  }
}
