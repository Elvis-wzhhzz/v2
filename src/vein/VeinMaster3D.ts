import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CharacterLook } from './veinMasterSystem';

/**
 * High-poly sculpted stylized RPG character renderer for 探脉长 (Vein Master).
 * Uses smooth organic LatheGeometry limbs/torso/boots, CatmullRomCurve3 TubeGeometry hair ribbons,
 * layered anime eyes with canvas iris gradient texture, tailored pleated skirt/coat tails,
 * RoomEnvironment PBR + warm-cool studio 3-point lighting, ambient golden motes, and drag turntable.
 */
export class VeinMaster3D {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private root: THREE.Group;
  private charGroup: THREE.Group;
  private motes: THREE.Points | null = null;
  private raf = 0;
  private clock = new THREE.Clock();
  private rotY = 0.22;
  private targetRotY = 0.22;
  private dragging = false;
  private dragX = 0;
  private isSoftwareGl = false;
  private resizeObs: ResizeObserver | null = null;
  private look: CharacterLook;
  private breathBone: THREE.Object3D | null = null;
  private baseUpperY = 0.9;
  private hairFlowGroup: THREE.Object3D | null = null;
  private toolGroup: THREE.Object3D | null = null;
  private disposed = false;

  constructor(container: HTMLElement, initialLook: CharacterLook) {
    this.container = container;
    this.look = { ...initialLook };

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    this.camera.position.set(0, 1.38, 3.85);
    this.camera.lookAt(0, 0.98, 0);

    this.root = new THREE.Group();
    this.charGroup = new THREE.Group();
    this.root.add(this.charGroup);
    this.scene.add(this.root);

    this.initRenderer();
    this.setupLightingAndStage();
    this.rebuildCharacter(this.look);
    this.bindEvents();
    this.animate();
  }

  private initRenderer() {
    const w = Math.max(200, this.container.clientWidth || 320);
    const h = Math.max(260, this.container.clientHeight || 420);

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      this.isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rName);
    }

    const r = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance'
    });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isSoftwareGl ? 1 : 2));
    r.setSize(w, h);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.14;
    if (!this.isSoftwareGl) {
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.renderer = r;
    this.container.innerHTML = '';
    this.container.appendChild(r.domElement);
    r.domElement.style.display = 'block';
    r.domElement.style.width = '100%';
    r.domElement.style.height = '100%';
    r.domElement.style.cursor = 'grab';
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private setupLightingAndStage() {
    const hemi = new THREE.HemisphereLight('#dceeff', '#3a2c22', 0.9);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff2da', 2.0);
    key.position.set(2.4, 4.4, 3.2);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 12;
      key.shadow.camera.left = -2;
      key.shadow.camera.right = 2;
      key.shadow.camera.top = 2.6;
      key.shadow.camera.bottom = -0.5;
      key.shadow.bias = -0.0005;
    }
    this.scene.add(key);

    const rimCool = new THREE.DirectionalLight('#86ceff', 1.25);
    rimCool.position.set(-2.6, 2.7, -2.2);
    this.scene.add(rimCool);

    const rimWarm = new THREE.DirectionalLight('#ffd08a', 0.65);
    rimWarm.position.set(2.1, 1.5, -2.4);
    this.scene.add(rimWarm);

    // Ornate carved stone-and-brass pedestal
    const pedGroup = new THREE.Group();
    const baseStone = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, -0.18),
          new THREE.Vector2(1.02, -0.18),
          new THREE.Vector2(0.96, -0.08),
          new THREE.Vector2(0.86, -0.03),
          new THREE.Vector2(0.84, 0.0),
          new THREE.Vector2(0.0, 0.0)
        ],
        64
      ),
      new THREE.MeshStandardMaterial({ color: '#19212a', roughness: 0.44, metalness: 0.34 })
    );
    baseStone.receiveShadow = true;
    pedGroup.add(baseStone);

    const goldRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.86, 0.017, 16, 72),
      new THREE.MeshStandardMaterial({ color: '#e9c474', roughness: 0.22, metalness: 0.9 })
    );
    goldRingOuter.rotation.x = Math.PI / 2;
    goldRingOuter.position.y = 0.004;
    pedGroup.add(goldRingOuter);

    const goldRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.009, 12, 72),
      new THREE.MeshStandardMaterial({
        color: '#f7dc9b',
        roughness: 0.2,
        metalness: 0.92,
        emissive: '#b48632',
        emissiveIntensity: 0.36
      })
    );
    goldRingInner.rotation.x = Math.PI / 2;
    goldRingInner.position.y = 0.006;
    pedGroup.add(goldRingInner);

    // Contact shadow decal
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 128;
    shCanvas.height = 128;
    const sctx = shCanvas.getContext('2d')!;
    const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, 'rgba(4,7,11,0.68)');
    grad.addColorStop(0.55, 'rgba(4,7,11,0.22)');
    grad.addColorStop(1, 'rgba(4,7,11,0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);
    const shTex = new THREE.CanvasTexture(shCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.003;
    pedGroup.add(shadowPlane);

    // Subtle floating golden motes around the pedestal
    const moteCount = 34;
    const positions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.58 + Math.random() * 0.55;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = 0.1 + Math.random() * 1.95;
      positions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#f5d98e',
      size: 0.032,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    this.motes = new THREE.Points(moteGeo, moteMat);
    pedGroup.add(this.motes);

    this.scene.add(pedGroup);
  }

  public updateLook(look: CharacterLook) {
    this.look = { ...look };
    this.rebuildCharacter(this.look);
  }

  private clearGroup(g: THREE.Group) {
    while (g.children.length) {
      const child = g.children[0];
      g.remove(child);
      child.traverse((obj: any) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m: any) => {
            if (m.map && typeof m.map.dispose === 'function') m.map.dispose();
            m.dispose();
          });
        }
      });
    }
  }

  private makeEyeTexture(baseHex: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);

    // Sclera oval
    ctx.fillStyle = '#fcfbfd';
    ctx.beginPath();
    ctx.ellipse(64, 68, 46, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft upper eyelid shadow
    const sh = ctx.createLinearGradient(0, 16, 0, 56);
    sh.addColorStop(0, 'rgba(65,55,80,0.28)');
    sh.addColorStop(1, 'rgba(65,55,80,0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(64, 68, 46, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich gradient anime iris
    const base = new THREE.Color(baseHex);
    const dark = base.clone().multiplyScalar(0.32);
    const light = base.clone().lerp(new THREE.Color('#fff5d6'), 0.58);
    const irisGrad = ctx.createLinearGradient(0, 32, 0, 108);
    irisGrad.addColorStop(0, `#${dark.getHexString()}`);
    irisGrad.addColorStop(0.55, `#${base.getHexString()}`);
    irisGrad.addColorStop(1, `#${light.getHexString()}`);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(64, 68, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark iris rim
    ctx.strokeStyle = `#${dark.getHexString()}`;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Pupil
    ctx.fillStyle = '#141926';
    ctx.beginPath();
    ctx.ellipse(64, 66, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual crisp catchlights
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.ellipse(48, 48, 10, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(82, 84, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Curved dark upper eyelash
    ctx.strokeStyle = '#1f191c';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, 42);
    ctx.quadraticCurveTo(64, 14, 110, 44);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private makeHairRibbon(
    pts: THREE.Vector3[],
    baseRadius: number,
    mat: THREE.Material,
    taperEnd = 0.16,
    radialSegs = 12,
    tubularSegs = 20
  ): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, tubularSegs, baseRadius, radialSegs, false);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      const center = curve.getPointAt(t);
      const scale = (1 - t) + t * taperEnd;
      const swell = Math.sin(t * Math.PI) * 0.18 + 1;
      const s = Math.max(0.08, scale * swell);
      for (let j = 0; j <= radialSegs; j++) {
        const idx = i * (radialSegs + 1) + j;
        v.fromBufferAttribute(pos, idx).sub(center);
        // Slightly flatten hair ribbons so they look like silky anime locks
        v.x *= s * 1.15;
        v.y *= s * 0.72;
        v.z *= s * 0.72;
        v.add(center);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  private rebuildCharacter(look: CharacterLook) {
    this.clearGroup(this.charGroup);

    const isFemale = look.gender === 'female';
    const baseColor = new THREE.Color(look.outfitColor);
    const darkTrim = baseColor.clone().multiplyScalar(0.5);
    const lightAccent = baseColor.clone().lerp(new THREE.Color('#f7efe0'), 0.48);

    const skinMat = new THREE.MeshPhysicalMaterial({
      color: look.skinTone,
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.25,
      sheenColor: new THREE.Color('#ffe0d2'),
      sheenRoughness: 0.65
    });
    const hairMat = new THREE.MeshPhysicalMaterial({
      color: look.hairColor,
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.28,
      clearcoatRoughness: 0.42
    });
    const hairHiMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(look.hairColor).lerp(new THREE.Color('#fff5e0'), 0.34),
      roughness: 0.26,
      metalness: 0.22
    });
    const outfitMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: look.outfitStyle === 'scholar' ? 0.52 : 0.64,
      metalness: look.outfitStyle === 'warden' ? 0.32 : 0.06,
      sheen: look.outfitStyle === 'warden' ? 0.05 : 0.32,
      sheenColor: lightAccent
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: darkTrim,
      roughness: 0.5,
      metalness: 0.18
    });
    const lightMat = new THREE.MeshStandardMaterial({
      color: lightAccent,
      roughness: 0.56,
      metalness: 0.08
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#ebca77',
      roughness: 0.2,
      metalness: 0.9
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: look.shoeColor,
      roughness: 0.46,
      metalness: 0.16
    });
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f4f0e8',
      roughness: 0.62,
      metalness: 0.0,
      sheen: 0.22
    });
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: '#6ce0ff',
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      emissive: '#2287bf',
      emissiveIntensity: 0.72
    });

    const hipW = isFemale ? 0.112 : 0.104;
    const legH = isFemale ? 0.88 : 0.91;
    const shoulderW = isFemale ? 0.198 : 0.238;
    const waistR = isFemale ? 0.098 : 0.128;
    const chestR = isFemale ? 0.132 : 0.158;
    const legY0 = legH;

    // --- SCULPTED ANATOMICAL LEGS & BOOTS ---
    const buildLeg = (side: -1 | 1) => {
      const leg = new THREE.Group();
      leg.position.set(side * hipW, legY0, 0);

      // Single continuous smooth Lathe leg (hip → thigh swell → knee → calf curve → ankle)
      const kScale = isFemale ? 1.0 : 1.06;
      const legPts = [
        new THREE.Vector2(0.036 * kScale, -legH + 0.06), // ankle
        new THREE.Vector2(0.044 * kScale, -legH + 0.16), // lower shin
        new THREE.Vector2(0.056 * kScale, -legH + 0.30), // calf swell
        new THREE.Vector2(0.048 * kScale, -legH + 0.43), // knee
        new THREE.Vector2(0.062 * kScale, -legH + 0.60), // mid thigh
        new THREE.Vector2(0.072 * kScale, -legH + 0.78), // upper thigh
        new THREE.Vector2(0.068 * kScale, -0.02)
      ];
      const legGeo = new THREE.LatheGeometry(legPts, 32);
      const legMesh = new THREE.Mesh(
        legGeo,
        look.outfitStyle === 'adventurer' && isFemale ? skinMat : trimMat
      );
      legMesh.castShadow = true;
      leg.add(legMesh);

      // Stocking / Thigh-high boot overlay
      const bootH = look.shoeStyle === 'boots' ? 0.36 : look.shoeStyle === 'greaves' ? 0.46 : 0.13;
      const bootPts = [
        new THREE.Vector2(0.043 * kScale, -legH + 0.04),
        new THREE.Vector2(0.052 * kScale, -legH + bootH * 0.45),
        new THREE.Vector2(0.061 * kScale, -legH + bootH * 0.85),
        new THREE.Vector2(0.064 * kScale, -legH + bootH)
      ];
      const bootMesh = new THREE.Mesh(new THREE.LatheGeometry(bootPts, 28), shoeMat);
      bootMesh.castShadow = true;
      leg.add(bootMesh);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.064 * kScale, 0.0085, 12, 32), goldMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -legH + bootH;
      leg.add(cuff);

      if (look.shoeStyle === 'greaves') {
        const guard = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 14), goldMat);
        guard.scale.set(0.88, 1.25, 0.68);
        guard.position.set(0, -legH + 0.45, 0.044);
        leg.add(guard);
      }

      // Sculpted Shoe with Rounded Toe Box & Low Heel
      const toeShape = new THREE.Shape();
      toeShape.moveTo(-0.042, -0.04);
      toeShape.quadraticCurveTo(-0.048, 0.06, -0.036, 0.12);
      toeShape.quadraticCurveTo(0, 0.165, 0.036, 0.12);
      toeShape.quadraticCurveTo(0.048, 0.06, 0.042, -0.04);
      toeShape.quadraticCurveTo(0, -0.06, -0.042, -0.04);

      const shoeGeo = new THREE.ExtrudeGeometry(toeShape, {
        depth: 0.052,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.011,
        bevelThickness: 0.012
      });
      shoeGeo.rotateX(Math.PI / 2);
      const shoeFoot = new THREE.Mesh(shoeGeo, shoeMat);
      shoeFoot.position.set(0, -legH + 0.065, 0.02);
      shoeFoot.castShadow = true;
      leg.add(shoeFoot);

      const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.029, 0.026, 18), trimMat);
      heel.position.set(0, -legH + 0.013, -0.012);
      leg.add(heel);

      return leg;
    };

    this.charGroup.add(buildLeg(-1));
    this.charGroup.add(buildLeg(1));

    // --- UPPER BODY (breathing bone) ---
    const upper = new THREE.Group();
    upper.position.set(0, legY0, 0);
    this.baseUpperY = legY0;
    this.breathBone = upper;
    this.charGroup.add(upper);

    // Smooth continuous organic torso (pelvis → tapered waist → ribcage → bust/chest → shoulders)
    const torsoPts = isFemale
      ? [
          new THREE.Vector2(0.0, -0.04),
          new THREE.Vector2(hipW * 1.32, 0.0),
          new THREE.Vector2(hipW * 1.26, 0.08),
          new THREE.Vector2(waistR * 0.96, 0.21),
          new THREE.Vector2(chestR * 1.05, 0.35),
          new THREE.Vector2(chestR * 1.0, 0.45),
          new THREE.Vector2(shoulderW * 0.62, 0.51),
          new THREE.Vector2(0.052, 0.545)
        ]
      : [
          new THREE.Vector2(0.0, -0.04),
          new THREE.Vector2(hipW * 1.22, 0.0),
          new THREE.Vector2(waistR * 1.04, 0.17),
          new THREE.Vector2(chestR * 1.08, 0.38),
          new THREE.Vector2(shoulderW * 0.72, 0.50),
          new THREE.Vector2(0.058, 0.55)
        ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 40), outfitMat);
    torso.scale.set(1.06, 1, 0.78);
    torso.castShadow = true;
    upper.add(torso);

    // Tailored Inner Shirt & Lapel Gold Piping
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.062, 0.26, 24), whiteMat);
    shirt.scale.set(1.1, 1, 0.42);
    shirt.position.set(0, 0.36, chestR * 0.62);
    shirt.rotation.x = -0.1;
    upper.add(shirt);

    // Sash Belt + Ornate Gem Buckle
    const belt = new THREE.Mesh(new THREE.TorusGeometry(waistR * 1.15, 0.022, 16, 48), trimMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.05, 0.82, 1);
    belt.position.y = 0.125;
    upper.add(belt);

    const buckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), goldMat);
    buckle.scale.set(1, 1.22, 0.42);
    buckle.position.set(0, 0.125, waistR * 1.0);
    upper.add(buckle);

    const visionOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 1), gemMat);
    visionOrb.position.set(waistR * 1.18, 0.085, 0.06);
    upper.add(visionOrb);
    const visionRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 12, 28), goldMat);
    visionRing.position.copy(visionOrb.position);
    visionRing.rotation.y = Math.PI / 2.2;
    upper.add(visionRing);

    // Pleated Layered Skirt / Flowing Coat Tails
    if (isFemale && look.outfitStyle !== 'warden') {
      const pleatCount = 12;
      const skirtGeo = new THREE.CylinderGeometry(waistR * 1.06, hipW * 2.58, 0.35, 64, 4, true);
      const sp = skirtGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sp.count; i++) {
        const x = sp.getX(i);
        const y = sp.getY(i);
        const z = sp.getZ(i);
        const t = Math.max(0, (0.175 - y) / 0.35);
        const ang = Math.atan2(z, x);
        const wave = 1 + Math.sin(ang * pleatCount) * 0.095 * t;
        sp.setXYZ(i, x * wave, y, z * wave * 0.88);
      }
      skirtGeo.computeVertexNormals();
      const sMat = outfitMat.clone();
      sMat.side = THREE.DoubleSide;
      const skirt = new THREE.Mesh(skirtGeo, sMat);
      skirt.position.y = -0.05;
      skirt.castShadow = true;
      upper.add(skirt);

      const underMat = whiteMat.clone();
      underMat.side = THREE.DoubleSide;
      const under = new THREE.Mesh(new THREE.CylinderGeometry(waistR * 1.0, hipW * 2.34, 0.37, 40, 1, true), underMat);
      under.scale.set(1, 1, 0.88);
      under.position.y = -0.065;
      upper.add(under);

      const hem = new THREE.Mesh(new THREE.TorusGeometry(hipW * 2.52, 0.009, 10, 56), goldMat);
      hem.rotation.x = Math.PI / 2;
      hem.scale.set(1, 0.88, 1);
      hem.position.y = -0.22;
      upper.add(hem);
    } else {
      for (const side of [-1, 1]) {
        const tailShape = new THREE.Shape();
        tailShape.moveTo(-0.075, 0);
        tailShape.lineTo(0.075, 0);
        tailShape.quadraticCurveTo(0.11, -0.25, 0.095, -0.44);
        tailShape.lineTo(-0.055, -0.39);
        tailShape.closePath();
        const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
          depth: 0.016,
          bevelEnabled: true,
          bevelSegments: 2,
          bevelSize: 0.004,
          bevelThickness: 0.004
        });
        const flap = new THREE.Mesh(tailGeo, outfitMat);
        flap.position.set(side * 0.082, 0.1, -0.085);
        flap.rotation.x = 0.2;
        flap.rotation.y = side * -0.18;
        flap.rotation.z = side * 0.14;
        flap.castShadow = true;
        upper.add(flap);
      }
    }

    // Flowing Sculpted Cape
    const capeLayers = look.outfitStyle === 'scholar' ? 2 : 1;
    for (let c = 0; c < capeLayers; c++) {
      const cGeo = new THREE.CylinderGeometry(
        0.13 + c * 0.03,
        0.31 + c * 0.07,
        0.58 - c * 0.16,
        36,
        4,
        true,
        Math.PI * 0.64,
        Math.PI * 0.72
      );
      const cp = cGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cp.count; i++) {
        const y = cp.getY(i);
        const x = cp.getX(i);
        const z = cp.getZ(i);
        const t = Math.max(0, (0.29 - y) / 0.58);
        cp.setZ(i, z - Math.sin(x * 16) * 0.018 * t);
      }
      cGeo.computeVertexNormals();
      const cMat = (c === 0 ? (look.outfitStyle === 'azure' ? lightMat : trimMat) : outfitMat).clone();
      cMat.side = THREE.DoubleSide;
      const cape = new THREE.Mesh(cGeo, cMat);
      cape.position.set(0, 0.24 + c * 0.06, -0.025);
      cape.rotation.x = 0.24;
      cape.castShadow = true;
      upper.add(cape);
    }

    // Collar + Star Gem Brooch
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.019, 14, 36), lightMat);
    collar.rotation.x = Math.PI / 2 - 0.18;
    collar.position.set(0, 0.505, 0.01);
    upper.add(collar);
    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.031, 1), gemMat);
    brooch.position.set(0, 0.455, 0.112);
    upper.add(brooch);
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0055, 10, 24), goldMat);
    bRing.position.copy(brooch.position);
    upper.add(bRing);

    if (look.outfitStyle === 'warden' || look.outfitStyle === 'adventurer') {
      for (const side of [-1, 1]) {
        const pld = new THREE.Mesh(
          new THREE.SphereGeometry(0.072, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
          look.outfitStyle === 'warden' ? goldMat : lightMat
        );
        pld.position.set(side * (shoulderW + 0.008), 0.46, 0);
        pld.rotation.z = side * -0.48;
        pld.castShadow = true;
        upper.add(pld);
      }
    }

    // --- SMOOTH ARMS & HANDS ---
    const buildArm = (side: -1 | 1, holdingTool: boolean) => {
      const arm = new THREE.Group();
      arm.position.set(side * shoulderW, 0.455, 0);

      const sleevePts = [
        new THREE.Vector2(look.outfitStyle === 'scholar' ? 0.068 : 0.041, -0.23),
        new THREE.Vector2(0.043, -0.14),
        new THREE.Vector2(0.046, -0.05),
        new THREE.Vector2(0.039, 0.0)
      ];
      const sleeve = new THREE.Mesh(new THREE.LatheGeometry(sleevePts, 24), outfitMat);
      sleeve.castShadow = true;
      arm.add(sleeve);

      const forearmPts = [
        new THREE.Vector2(0.025, -0.21),
        new THREE.Vector2(0.031, -0.12),
        new THREE.Vector2(0.037, -0.02)
      ];
      const forearm = new THREE.Mesh(new THREE.LatheGeometry(forearmPts, 20), trimMat);
      forearm.position.set(0, -0.22, 0.014);
      forearm.rotation.x = holdingTool ? -0.36 : -0.1;
      forearm.castShadow = true;
      arm.add(forearm);

      const wristCuff = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0055, 10, 20), goldMat);
      wristCuff.rotation.x = Math.PI / 2;
      wristCuff.position.set(0, holdingTool ? -0.39 : -0.42, holdingTool ? 0.06 : 0.028);
      arm.add(wristCuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.031, 18, 14), skinMat);
      hand.scale.set(0.9, 1.08, 0.85);
      hand.position.set(0, holdingTool ? -0.41 : -0.44, holdingTool ? 0.072 : 0.032);
      arm.add(hand);

      if (holdingTool) {
        arm.rotation.z = -0.26;
        arm.rotation.x = -0.26;
        const toolWrap = new THREE.Group();
        toolWrap.position.copy(hand.position);
        toolWrap.rotation.set(0.35, 0, -0.18);
        this.toolGroup = toolWrap;
        this.attachTool(toolWrap, look.toolStyle, goldMat, gemMat, trimMat);
        arm.add(toolWrap);
      } else {
        arm.rotation.z = side * -0.15;
      }
      return arm;
    };

    upper.add(buildArm(-1, false));
    upper.add(buildArm(1, true));

    // --- NECK & SCULPTED ANIME HEAD ---
    const neck = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.052, 0.51),
          new THREE.Vector2(0.043, 0.56),
          new THREE.Vector2(0.042, 0.62)
        ],
        24
      ),
      skinMat
    );
    upper.add(neck);

    const head = new THREE.Group();
    head.position.set(0, 0.725, 0.012);
    upper.add(head);

    // Smooth sculpted face profile (gentle anime jaw taper)
    const headGeo = new THREE.SphereGeometry(0.152, 40, 32);
    const hp = headGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < hp.count; i++) {
      let x = hp.getX(i);
      let y = hp.getY(i);
      let z = hp.getZ(i);
      if (y < 0) {
        const chinT = Math.min(1, -y / 0.152);
        x *= 1 - chinT * 0.24;
        if (z > 0) z *= 1 - chinT * 0.06;
      }
      hp.setXYZ(i, x * 0.96, y * 1.04, z * 0.95);
    }
    headGeo.computeVertexNormals();
    const face = new THREE.Mesh(headGeo, skinMat);
    face.castShadow = true;
    head.add(face);

    // Subtle nose tip
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), skinMat);
    nose.scale.set(0.8, 0.95, 1.3);
    nose.position.set(0, -0.028, 0.145);
    head.add(nose);

    // High-res Canvas Texture Anime Eyes
    const irisColor = new THREE.Color(look.hairColor).lerp(new THREE.Color('#3b9eff'), 0.45);
    const eyeTex = this.makeEyeTexture(`#${irisColor.getHexString()}`);
    const eyeMat = new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.068), eyeMat);
      eye.position.set(side * 0.056, -0.004, 0.132);
      eye.rotation.y = side * 0.22;
      head.add(eye);

      const blush = new THREE.Mesh(
        new THREE.CircleGeometry(0.02, 16),
        new THREE.MeshBasicMaterial({ color: '#f3999b', transparent: true, opacity: 0.26 })
      );
      blush.scale.set(1.45, 0.58, 1);
      blush.position.set(side * 0.066, -0.044, 0.125);
      blush.rotation.y = side * 0.28;
      head.add(blush);
    }

    // Gentle smile curve
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.015, 0.0021, 8, 20, Math.PI),
      new THREE.MeshBasicMaterial({ color: '#b56a62' })
    );
    mouth.position.set(0, -0.072, 0.136);
    mouth.rotation.z = Math.PI;
    head.add(mouth);

    // Hair Cap + Halo Specular Ring
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.167, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.64),
      hairMat
    );
    hairCap.position.set(0, 0.018, -0.006);
    hairCap.castShadow = true;
    head.add(hairCap);

    const sheen = new THREE.Mesh(
      new THREE.TorusGeometry(0.148, 0.011, 10, 40, Math.PI * 0.72),
      hairHiMat
    );
    sheen.position.set(0, 0.076, 0.036);
    sheen.rotation.x = Math.PI / 2 - 0.54;
    sheen.rotation.z = Math.PI * 0.14;
    head.add(sheen);

    // Curved TubeGeometry Bangs (silky overlapping locks)
    const bangSpecs: Array<[number, number, number]> = [
      [-0.11, -0.01, -0.01],
      [-0.055, 0.01, -0.01],
      [0.0, 0.015, 0.0],
      [0.055, 0.01, 0.01],
      [0.11, -0.01, 0.01]
    ];
    bangSpecs.forEach(([bx, yOff, sway]) => {
      const lock = this.makeHairRibbon(
        [
          new THREE.Vector3(bx * 0.55, 0.15, 0.06),
          new THREE.Vector3(bx * 0.9, 0.08 + yOff, 0.148),
          new THREE.Vector3(bx + sway, 0.012 + yOff, 0.162 - Math.abs(bx) * 0.25)
        ],
        0.029,
        hairMat,
        0.12,
        10,
        14
      );
      head.add(lock);
    });

    // Side framing cheek locks
    for (const side of [-1, 1]) {
      head.add(
        this.makeHairRibbon(
          [
            new THREE.Vector3(side * 0.12, 0.1, 0.04),
            new THREE.Vector3(side * 0.155, -0.03, 0.075),
            new THREE.Vector3(side * 0.132, -0.18, 0.068),
            new THREE.Vector3(side * 0.11, -0.27, 0.045)
          ],
          0.032,
          hairMat,
          0.1,
          10,
          18
        )
      );
    }

    // Flowing Hair Styles via Curved Ribbons
    const hairFlow = new THREE.Group();
    this.hairFlowGroup = hairFlow;
    head.add(hairFlow);

    if (look.hairStyle === 'ponytail') {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.013, 12, 24), goldMat);
      tie.position.set(0, 0.055, -0.172);
      hairFlow.add(tie);
      [-0.04, 0, 0.04].forEach((ox) => {
        hairFlow.add(
          this.makeHairRibbon(
            [
              new THREE.Vector3(0, 0.06, -0.16),
              new THREE.Vector3(ox * 1.6, -0.06, -0.27),
              new THREE.Vector3(ox * 2.2, -0.32, -0.3),
              new THREE.Vector3(ox * 1.1, -0.58, -0.24)
            ],
            ox === 0 ? 0.056 : 0.036,
            hairMat,
            0.12,
            12,
            24
          )
        );
      });
    } else if (look.hairStyle === 'twintail') {
      for (const side of [-1, 1]) {
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 12, 24), goldMat);
        tie.position.set(side * 0.168, 0.065, -0.075);
        hairFlow.add(tie);
        hairFlow.add(
          this.makeHairRibbon(
            [
              new THREE.Vector3(side * 0.165, 0.06, -0.075),
              new THREE.Vector3(side * 0.24, -0.12, -0.14),
              new THREE.Vector3(side * 0.26, -0.36, -0.15),
              new THREE.Vector3(side * 0.19, -0.58, -0.11)
            ],
            0.052,
            hairMat,
            0.12,
            12,
            24
          )
        );
      }
    } else if (look.hairStyle === 'longbraid') {
      [-0.09, -0.035, 0.035, 0.09].forEach((ox) => {
        hairFlow.add(
          this.makeHairRibbon(
            [
              new THREE.Vector3(ox, 0.06, -0.12),
              new THREE.Vector3(ox * 1.15, -0.18, -0.19),
              new THREE.Vector3(ox * 1.25, -0.45, -0.21),
              new THREE.Vector3(ox * 0.8, -0.66, -0.17)
            ],
            0.044,
            hairMat,
            0.15,
            12,
            22
          )
        );
      });
    } else if (look.hairStyle === 'bob') {
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.34;
        hairFlow.add(
          this.makeHairRibbon(
            [
              new THREE.Vector3(Math.sin(ang) * 0.15, 0.06, -Math.cos(ang) * 0.12),
              new THREE.Vector3(Math.sin(ang) * 0.175, -0.08, -Math.cos(ang) * 0.155),
              new THREE.Vector3(Math.sin(ang) * 0.148, -0.2, -Math.cos(ang) * 0.128)
            ],
            0.042,
            hairMat,
            0.45,
            10,
            14
          )
        );
      }
    } else if (look.hairStyle === 'spiky') {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        hairFlow.add(
          this.makeHairRibbon(
            [
              new THREE.Vector3(Math.sin(ang) * 0.06, 0.12, Math.cos(ang) * 0.05 - 0.02),
              new THREE.Vector3(Math.sin(ang) * 0.15, 0.18, Math.cos(ang) * 0.14 - 0.04),
              new THREE.Vector3(Math.sin(ang) * 0.19, 0.11, Math.cos(ang) * 0.18 - 0.06)
            ],
            0.036,
            hairMat,
            0.1,
            10,
            12
          )
        );
      }
    } else {
      [-0.08, -0.025, 0.025, 0.08].forEach((ox) => {
        hairFlow.add(
          this.makeHairRibbon(
            [
              new THREE.Vector3(ox, 0.1, -0.08),
              new THREE.Vector3(ox * 1.15, -0.04, -0.17),
              new THREE.Vector3(ox * 0.9, -0.2, -0.14)
            ],
            0.044,
            hairMat,
            0.25,
            10,
            14
          )
        );
      });
    }

    // Gold Vein Master Circlet & Forehead Star Gem
    const circlet = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.0085, 10, 44, Math.PI * 0.9),
      goldMat
    );
    circlet.position.set(0, 0.075, 0.042);
    circlet.rotation.x = Math.PI / 2 - 0.35;
    circlet.rotation.z = Math.PI * 0.05;
    head.add(circlet);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.023, 1), gemMat);
    crest.position.set(0, 0.125, 0.155);
    head.add(crest);
  }

  private attachTool(
    grp: THREE.Group,
    toolStyle: CharacterLook['toolStyle'],
    goldMat: THREE.Material,
    gemMat: THREE.Material,
    woodMat: THREE.Material
  ) {
    if (toolStyle === 'pickaxe') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.94, 14), woodMat);
      handle.position.set(0, 0.2, 0.05);
      handle.castShadow = true;
      grp.add(handle);
      const blade = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.024, 12, 32, Math.PI * 0.95), goldMat);
      blade.position.set(0, 0.56, 0.05);
      blade.rotation.z = Math.PI * 0.02;
      grp.add(blade);
      const tipGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 1), gemMat);
      tipGem.position.set(0, 0.65, 0.05);
      grp.add(tipGem);
    } else if (toolStyle === 'lantern') {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.72, 12), goldMat);
      rod.position.set(0, 0.14, 0.04);
      grp.add(rod);
      const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.074, 0.22, 6), goldMat);
      cage.material = (goldMat as THREE.MeshStandardMaterial).clone();
      (cage.material as THREE.MeshStandardMaterial).wireframe = true;
      cage.position.set(0, 0.44, 0.14);
      grp.add(cage);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.052, 20, 16), gemMat);
      core.position.copy(cage.position);
      grp.add(core);
    } else if (toolStyle === 'staff') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 1.5, 14), woodMat);
      shaft.position.set(0, 0.12, 0.04);
      grp.add(shaft);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.016, 12, 32), goldMat);
      ring.position.set(0, 0.88, 0.04);
      grp.add(ring);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 1), gemMat);
      orb.position.copy(ring.position);
      grp.add(orb);
    } else {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.28, 12), woodMat);
      handle.position.set(0, 0.06, 0.04);
      grp.add(handle);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 14, 36), goldMat);
      ring.position.set(0, 0.22, 0.06);
      grp.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.098, 28), gemMat);
      disc.position.copy(ring.position);
      grp.add(disc);
    }
  }

  private bindEvents() {
    const el = this.renderer?.domElement;
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.dragX = e.clientX;
      el.style.cursor = 'grabbing';
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.dragX;
      this.dragX = e.clientX;
      this.targetRotY += dx * 0.012;
    });
    const end = () => {
      this.dragging = false;
      el.style.cursor = 'grab';
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    this.resizeObs = new ResizeObserver(() => {
      if (!this.renderer || this.disposed) return;
      const w = Math.max(200, this.container.clientWidth || 320);
      const h = Math.max(260, this.container.clientHeight || 420);
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    });
    this.resizeObs.observe(this.container);
  }

  private animate = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();

    if (!this.dragging) {
      this.targetRotY += 0.0022;
    }
    this.rotY += (this.targetRotY - this.rotY) * 0.1;
    this.root.rotation.y = this.rotY;

    if (this.breathBone) {
      this.breathBone.position.y = this.baseUpperY + Math.sin(t * 1.9) * 0.012;
    }
    if (this.hairFlowGroup) {
      this.hairFlowGroup.rotation.x = Math.sin(t * 1.5) * 0.035;
    }
    if (this.toolGroup) {
      this.toolGroup.rotation.z = -0.18 + Math.sin(t * 1.35) * 0.028;
    }
    if (this.motes) {
      this.motes.rotation.y = t * 0.12;
    }

    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs?.disconnect();
    this.clearGroup(this.charGroup);
    if (this.motes) {
      this.motes.geometry.dispose();
      (this.motes.material as THREE.Material).dispose();
      this.motes = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}
