import * as THREE from 'three';

export const UV_QUAD = {
  STONE: 0,
  PLASTER: 1,
  SHINGLE: 2,
  TIMBER: 3
} as const;

export type UvQuad = (typeof UV_QUAD)[keyof typeof UV_QUAD];

function makeRng(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cachedAtlasTex: THREE.DataTexture | null = null;
let cachedSharedSolidMat: THREE.MeshStandardMaterial | null = null;
let cachedSharedEmissiveMat: THREE.MeshBasicMaterial | null = null;

/**
 * Generates a neutral high-detail 4-quadrant procedural architectural texture atlas:
 * - TL (0): Ashlar stone blocks & mortar joints
 * - TR (1): Weathered plaster & subtle stucco grain
 * - BL (2): Layered roof shingles / slate tiles
 * - BR (3): Aged horizontal timber planks & grain
 */
export function getSharedArchitecturalMaterials(): {
  atlas: THREE.DataTexture;
  solidMat: THREE.MeshStandardMaterial;
  emissiveMat: THREE.MeshBasicMaterial;
} {
  if (cachedAtlasTex && cachedSharedSolidMat && cachedSharedEmissiveMat) {
    return {
      atlas: cachedAtlasTex,
      solidMat: cachedSharedSolidMat,
      emissiveMat: cachedSharedEmissiveMat
    };
  }

  const half = 256;
  const size = half * 2;
  const data = new Uint8Array(size * size * 4);
  const rand = makeRng('deepvein-quarry-atlas-v2');

  const putGray = (x: number, y: number, v: number) => {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const clamped = Math.max(0, Math.min(255, Math.round(v)));
    const idx = 4 * (x + y * size);
    data[idx] = clamped;
    data[idx + 1] = clamped;
    data[idx + 2] = clamped;
    data[idx + 3] = 255;
  };

  // Top-left (0) & Top-right (1): Ashlar stone masonry & plaster
  for (let quad = 0; quad < 2; quad++) {
    const ox = quad * half;
    const rows = 32;
    const rowH = half / rows;
    for (let r = 0; r < rows; r++) {
      let cx = -Math.floor(rand() * 14);
      while (cx < half) {
        const bw = quad === 0 ? 12 + Math.floor(rand() * 18) : 24 + Math.floor(rand() * 20);
        const base = quad === 0 ? 212 + rand() * 32 : 232 + rand() * 18;
        for (let dx = 0; dx < bw; dx++) {
          const px = ox + cx + dx;
          if (px < ox || px >= ox + half) continue;
          for (let dy = 0; dy < rowH; dy++) {
            const py = r * rowH + dy;
            const seam = quad === 0 && (dx === 0 || dy === 0);
            const bevel = quad === 0 ? (dy === 1 || dx === 1 ? 14 : dx === bw - 1 || dy === rowH - 1 ? -14 : 0) : 0;
            const noise = (rand() - 0.5) * (quad === 0 ? 18 : 12);
            putGray(px, py, base + noise + (seam ? -56 : bevel));
          }
        }
        cx += bw;
      }
    }
  }

  // Bottom-left (2): Layered roof shingles / slate
  const plankJitter = Float32Array.from({ length: half }, () => (rand() - 0.5) * 32);
  for (let y = 0; y < half; y++) {
    const wave = Math.floor(Math.sin(y * 0.14) * 2 + Math.cos(y * 0.05) * 2);
    const tileRowEdge = y % 12 === 0;
    for (let x = 0; x < half; x++) {
      const noise = (rand() - 0.5) * 20;
      const seamX = (x + (Math.floor(y / 12) % 2) * 8) % 16 === 0;
      const shade = 216 + noise + plankJitter[(x + wave + half) % half] * 0.35 - (tileRowEdge ? 44 : 0) - (seamX ? 28 : 0);
      putGray(x, y + half, shade);
    }
  }

  // Bottom-right (3): Aged horizontal timber beams & planks
  for (let y = 0; y < half; y++) {
    const plankEdge = y % 16 === 0;
    const grainBand = Math.sin(y * 0.45) * 8;
    for (let x = 0; x < half; x++) {
      const streak = Math.sin(x * 0.07 + y * 0.3) * 9;
      const noise = (rand() - 0.5) * 16;
      const val = 228 + grainBand + streak + noise - (plankEdge ? 50 : 0);
      putGray(x + half, y + half, val);
    }
  }

  const atlas = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.magFilter = THREE.LinearFilter;
  atlas.generateMipmaps = true;
  atlas.anisotropy = 4;
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.needsUpdate = true;

  const solidMat = new THREE.MeshStandardMaterial({
    map: atlas,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.06,
    side: THREE.DoubleSide
  });

  const emissiveMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    toneMapped: false
  });

  cachedAtlasTex = atlas;
  cachedSharedSolidMat = solidMat;
  cachedSharedEmissiveMat = emissiveMat;
  return { atlas, solidMat, emissiveMat };
}

interface GeoBuf {
  pos: number[];
  colors: number[];
  uv: number[];
  indices: number[];
}

export interface BuiltLandmark {
  group: THREE.Group;
  solidMesh: THREE.Mesh;
  emissiveMesh: THREE.Mesh | null;
  lanterns: THREE.Vector3[];
  smokeVents: THREE.Vector3[];
}

export class GeometryBuilder {
  private solid: GeoBuf = { pos: [], colors: [], uv: [], indices: [] };
  private emissive: GeoBuf = { pos: [], colors: [], uv: [], indices: [] };
  private lanterns: THREE.Vector3[] = [];
  private smokeVents: THREE.Vector3[] = [];
  private scratchColor = new THREE.Color();
  public rand: () => number;

  private cx = 0;
  private cy = 0;
  private cz = 0;
  private cosR = 1;
  private sinR = 0;

  constructor(seed: string) {
    this.rand = makeRng(seed);
  }

  public pushFrame(lx: number, ly: number, lz: number, rotY: number, fn: () => void) {
    const px = this.cx;
    const py = this.cy;
    const pz = this.cz;
    const pCos = this.cosR;
    const pSin = this.sinR;

    this.cx += lx * pCos - lz * pSin;
    this.cy += ly;
    this.cz += lx * pSin + lz * pCos;
    this.cosR = pCos * Math.cos(rotY) - pSin * Math.sin(rotY);
    this.sinR = pSin * Math.cos(rotY) + pCos * Math.sin(rotY);

    fn();

    this.cx = px;
    this.cy = py;
    this.cz = pz;
    this.cosR = pCos;
    this.sinR = pSin;
  }

  private toWorld(p: [number, number, number]): [number, number, number] {
    return [
      this.cx + this.cosR * p[0] - this.sinR * p[2],
      this.cy + p[1],
      this.cz + this.sinR * p[0] + this.cosR * p[2]
    ];
  }

  public addLanternLocal(lx: number, ly: number, lz: number) {
    const [wx, wy, wz] = this.toWorld([lx, ly, lz]);
    this.lanterns.push(new THREE.Vector3(wx, wy, wz));
  }

  public addSmokeVentLocal(lx: number, ly: number, lz: number) {
    const [wx, wy, wz] = this.toWorld([lx, ly, lz]);
    this.smokeVents.push(new THREE.Vector3(wx, wy, wz));
  }

  public quad(
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number] | null,
    hex: number,
    uvQuad: UvQuad = UV_QUAD.STONE,
    shadeA = 1,
    shadeB = shadeA,
    isEmissive = false
  ) {
    const buf = isEmissive ? this.emissive : this.solid;
    const baseIdx = buf.pos.length / 3;
    const u0 = 0.02 + (uvQuad % 2) * 0.5;
    const v0 = 0.02 + (uvQuad >= 2 ? 0.5 : 0);

    const dx1 = p1[0] - p0[0];
    const dy1 = p1[1] - p0[1];
    const dz1 = p1[2] - p0[2];
    const lenU = Math.min(0.45, Math.hypot(dx1, dy1, dz1) * 0.09);

    const ref = p3 || p2;
    const dx2 = ref[0] - p0[0];
    const dy2 = ref[1] - p0[1];
    const dz2 = ref[2] - p0[2];
    const lenV = Math.min(0.45, Math.hypot(dx2, dy2, dz2) * 0.09);

    this.scratchColor.setHex(hex);
    const pushVert = (pt: [number, number, number], u: number, v: number, shade: number) => {
      buf.pos.push(
        this.cx + this.cosR * pt[0] - this.sinR * pt[2],
        this.cy + pt[1],
        this.cz + this.sinR * pt[0] + this.cosR * pt[2]
      );
      buf.colors.push(
        this.scratchColor.r * shade,
        this.scratchColor.g * shade,
        this.scratchColor.b * shade
      );
      buf.uv.push(u0 + u, v0 + v);
    };

    pushVert(p0, 0, 0, shadeA);
    pushVert(p1, lenU, 0, shadeA);
    pushVert(p2, p3 ? lenU : lenU * 0.5, lenV, shadeB);
    buf.indices.push(baseIdx, baseIdx + 1, baseIdx + 2);

    if (p3) {
      pushVert(p3, 0, lenV, shadeB);
      buf.indices.push(baseIdx, baseIdx + 2, baseIdx + 3);
    }
  }

  public box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    hex: number,
    uvQuad: UvQuad = UV_QUAD.STONE,
    shadeBot = 0.78,
    shadeTop = 1.0,
    withTop = true,
    isEmissive = false
  ) {
    const x0 = x - w * 0.5;
    const x1 = x + w * 0.5;
    const z0 = z - d * 0.5;
    const z1 = z + d * 0.5;
    const y1 = y + h;

    const b0: [number, number, number] = [x0, y, z1];
    const b1: [number, number, number] = [x1, y, z1];
    const b2: [number, number, number] = [x1, y, z0];
    const b3: [number, number, number] = [x0, y, z0];

    const t0: [number, number, number] = [x0, y1, z1];
    const t1: [number, number, number] = [x1, y1, z1];
    const t2: [number, number, number] = [x1, y1, z0];
    const t3: [number, number, number] = [x0, y1, z0];

    this.quad(b0, b1, t1, t0, hex, uvQuad, shadeBot, shadeTop, isEmissive);
    this.quad(b1, b2, t2, t1, hex, uvQuad, shadeBot * 0.94, shadeTop * 0.95, isEmissive);
    this.quad(b2, b3, t3, t2, hex, uvQuad, shadeBot * 0.88, shadeTop * 0.9, isEmissive);
    this.quad(b3, b0, t0, t3, hex, uvQuad, shadeBot * 0.94, shadeTop * 0.95, isEmissive);
    if (withTop) {
      this.quad(t0, t1, t2, t3, hex, uvQuad, shadeTop * 1.04, shadeTop * 1.04, isEmissive);
    }
  }

  public taperBox(
    x: number,
    y: number,
    z: number,
    wBot: number,
    dBot: number,
    h: number,
    wTop: number,
    dTop: number,
    hex: number,
    uvQuad: UvQuad = UV_QUAD.STONE,
    shadeBot = 0.8,
    shadeTop = 1.02
  ) {
    const xb0 = x - wBot * 0.5;
    const xb1 = x + wBot * 0.5;
    const zb0 = z - dBot * 0.5;
    const zb1 = z + dBot * 0.5;
    const xt0 = x - wTop * 0.5;
    const xt1 = x + wTop * 0.5;
    const zt0 = z - dTop * 0.5;
    const zt1 = z + dTop * 0.5;
    const y1 = y + h;

    const b0: [number, number, number] = [xb0, y, zb1];
    const b1: [number, number, number] = [xb1, y, zb1];
    const b2: [number, number, number] = [xb1, y, zb0];
    const b3: [number, number, number] = [xb0, y, zb0];

    const t0: [number, number, number] = [xt0, y1, zt1];
    const t1: [number, number, number] = [xt1, y1, zt1];
    const t2: [number, number, number] = [xt1, y1, zt0];
    const t3: [number, number, number] = [xt0, y1, zt0];

    this.quad(b0, b1, t1, t0, hex, uvQuad, shadeBot, shadeTop);
    this.quad(b1, b2, t2, t1, hex, uvQuad, shadeBot * 0.94, shadeTop * 0.96);
    this.quad(b2, b3, t3, t2, hex, uvQuad, shadeBot * 0.88, shadeTop * 0.92);
    this.quad(b3, b0, t0, t3, hex, uvQuad, shadeBot * 0.94, shadeTop * 0.96);
    if (wTop > 0.02 && dTop > 0.02) {
      this.quad(t0, t1, t2, t3, hex, uvQuad, shadeTop * 1.03, shadeTop * 1.03);
    }
  }

  public cylinder(
    x: number,
    y: number,
    z: number,
    rBot: number,
    rTop: number,
    h: number,
    segs: number,
    hex: number,
    uvQuad: UvQuad = UV_QUAD.STONE,
    shadeBot = 0.82,
    shadeTop = 1.02,
    capTop = true,
    isEmissive = false
  ) {
    const step = (Math.PI * 2) / segs;
    for (let i = 0; i < segs; i++) {
      const a0 = i * step;
      const a1 = (i + 1) * step;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);
      const p0: [number, number, number] = [x + c0 * rBot, y, z + s0 * rBot];
      const p1: [number, number, number] = [x + c1 * rBot, y, z + s1 * rBot];
      const p2: [number, number, number] = [x + c1 * rTop, y + h, z + s1 * rTop];
      const p3: [number, number, number] = [x + c0 * rTop, y + h, z + s0 * rTop];
      const sunDot = 0.86 + 0.14 * (c0 * 0.6 + s0 * 0.4);
      this.quad(p0, p1, p2, rTop > 0.01 ? p3 : null, hex, uvQuad, shadeBot * sunDot, shadeTop * sunDot, isEmissive);
      if (capTop && rTop > 0.01) {
        this.quad(p3, p2, [x, y + h, z], null, hex, uvQuad, shadeTop, shadeTop, isEmissive);
      }
    }
  }

  /**
   * Sloped eaves pitched roof along Z or X axis with timber bargeboards & overhanging eaves
   */
  public pitchedRoof(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    ridgeH: number,
    roofHex: number,
    trimHex: number,
    wallHex: number,
    overhang = 0.24
  ) {
    const rw = w * 0.5 + overhang;
    const rd = d * 0.5 + overhang;
    const yEave = y - overhang * 0.22;
    const yPeak = y + ridgeH;

    // Gable wall triangles (front + back)
    this.quad([x - w * 0.5, y, z + d * 0.5], [x + w * 0.5, y, z + d * 0.5], [x, yPeak, z + d * 0.5], null, wallHex, UV_QUAD.PLASTER, 0.92, 0.98);
    this.quad([x + w * 0.5, y, z - d * 0.5], [x - w * 0.5, y, z - d * 0.5], [x, yPeak, z - d * 0.5], null, wallHex, UV_QUAD.PLASTER, 0.84, 0.9);

    // Two pitched shingle slopes
    this.quad(
      [x - rw, yEave, z + rd],
      [x - rw, yEave, z - rd],
      [x, yPeak, z - rd],
      [x, yPeak, z + rd],
      roofHex,
      UV_QUAD.SHINGLE,
      0.86,
      1.04
    );
    this.quad(
      [x + rw, yEave, z - rd],
      [x + rw, yEave, z + rd],
      [x, yPeak, z + rd],
      [x, yPeak, z - rd],
      roofHex,
      UV_QUAD.SHINGLE,
      0.9,
      1.08
    );

    // Ridge beam & timber bargeboard trim
    this.box(x, yPeak - 0.05, z, 0.14, 0.11, rd * 2.02, trimHex, UV_QUAD.TIMBER, 0.88, 1.0);
  }

  /**
   * Warm lit gothic/arched or framed window on +Z wall face
   */
  public window(x: number, y: number, z: number, w: number, h: number, frameHex = 0x3b2a1c, glowHex = 0xffcf70) {
    this.box(x, y - 0.04, z + 0.02, w + 0.11, 0.06, 0.09, frameHex, UV_QUAD.TIMBER, 0.85, 0.95);
    this.box(x, y, z + 0.015, w + 0.07, h + 0.06, 0.05, frameHex, UV_QUAD.TIMBER, 0.85, 0.95);
    this.box(x, y + 0.02, z + 0.025, w * 0.84, h * 0.84, 0.045, glowHex, UV_QUAD.PLASTER, 1, 1, true, true);
    // Cross muntin bars
    this.box(x, y + 0.02, z + 0.045, 0.035, h * 0.86, 0.03, frameHex, UV_QUAD.TIMBER, 0.9, 0.95);
    this.box(x, y + h * 0.44, z + 0.045, w * 0.88, 0.035, 0.03, frameHex, UV_QUAD.TIMBER, 0.9, 0.95);
  }

  /**
   * Warm post lantern that registers a point light halo sprite
   */
  public lanternPost(x: number, y: number, z: number, postHex = 0x3b2b1d, glowHex = 0xffcc62, scale = 1) {
    this.box(x, y, z, 0.14 * scale, 0.24 * scale, 0.14 * scale, 0x5c5b56, UV_QUAD.STONE, 0.78, 0.9);
    this.cylinder(x, y + 0.22 * scale, z, 0.055 * scale, 0.04 * scale, 1.05 * scale, 6, postHex, UV_QUAD.TIMBER, 0.85, 0.96);
    this.box(x + 0.16 * scale, y + 1.24 * scale, z, 0.36 * scale, 0.06 * scale, 0.06 * scale, postHex, UV_QUAD.TIMBER, 0.85, 0.95);
    this.box(x + 0.28 * scale, y + 0.97 * scale, z, 0.15 * scale, 0.2 * scale, 0.15 * scale, glowHex, UV_QUAD.PLASTER, 1, 1, true, true);
    this.taperBox(x + 0.28 * scale, y + 1.16 * scale, z, 0.22 * scale, 0.22 * scale, 0.1 * scale, 0.04 * scale, 0.04 * scale, 0x2c2a29, UV_QUAD.TIMBER);
    this.addLanternLocal(x + 0.28 * scale, y + 1.07 * scale, z);
  }

  public chimney(x: number, y: number, z: number, w: number, h: number, stoneHex = 0x6f685e, addSmoke = true) {
    this.box(x, y, z, w, h, w, stoneHex, UV_QUAD.STONE, 0.78, 0.96);
    this.box(x, y + h, z, w * 1.22, 0.12, w * 1.22, stoneHex - 0x0b0b0b, UV_QUAD.STONE, 0.88, 1.0);
    if (addSmoke) {
      this.addSmokeVentLocal(x, y + h + 0.22, z);
    }
  }

  public crystalCluster(x: number, y: number, z: number, colorHex: number, emissiveHex: number, scale = 1, count = 4) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + this.rand() * 0.6;
      const tilt = i === 0 ? 0.05 : 0.22 + this.rand() * 0.25;
      const h = (i === 0 ? 1.15 : 0.55 + this.rand() * 0.45) * scale;
      const r = (i === 0 ? 0.26 : 0.16 + this.rand() * 0.08) * scale;
      const ox = i === 0 ? 0 : Math.cos(ang) * 0.22 * scale;
      const oz = i === 0 ? 0 : Math.sin(ang) * 0.22 * scale;
      this.pushFrame(x + ox, y, z + oz, ang, () => {
        // Faceted hex spire
        this.cylinder(0, 0, 0, r, r * 0.62, h * 0.7, 6, colorHex, UV_QUAD.PLASTER, 0.78, 1.05, false, false);
        this.cylinder(0, h * 0.7, 0, r * 0.62, 0.01, h * 0.34, 6, emissiveHex, UV_QUAD.PLASTER, 1, 1, false, true);
        void tilt;
      });
    }
  }

  private toGeometry(buf: GeoBuf): THREE.BufferGeometry | null {
    if (!buf.pos.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.colors, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
    geo.setIndex(buf.indices);
    geo.computeVertexNormals();
    return geo;
  }

  public finalize(name: string, isSoftwareGl: boolean): BuiltLandmark {
    const { solidMat, emissiveMat } = getSharedArchitecturalMaterials();
    const group = new THREE.Group();
    group.name = name;

    const solidGeo = this.toGeometry(this.solid) || new THREE.BufferGeometry();
    const solidMesh = new THREE.Mesh(solidGeo, solidMat);
    solidMesh.castShadow = !isSoftwareGl;
    solidMesh.receiveShadow = !isSoftwareGl;
    group.add(solidMesh);

    let emissiveMesh: THREE.Mesh | null = null;
    const emGeo = this.toGeometry(this.emissive);
    if (emGeo) {
      emissiveMesh = new THREE.Mesh(emGeo, emissiveMat);
      group.add(emissiveMesh);
    }

    return {
      group,
      solidMesh,
      emissiveMesh,
      lanterns: this.lanterns,
      smokeVents: this.smokeVents
    };
  }
}
