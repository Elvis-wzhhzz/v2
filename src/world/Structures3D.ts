import * as THREE from 'three';
import { GeometryBuilder, UV_QUAD, type BuiltLandmark } from './ProceduralGeo';

export type LandmarkVisualResult = BuiltLandmark & {
  dynamicRefs?: {
    rings?: THREE.Mesh[];
    crystalCore?: THREE.Mesh;
    craneArm?: THREE.Group;
  };
};

function addStorybookHouseBody(
  gb: GeometryBuilder,
  w: number,
  h: number,
  d: number,
  stoneHex: number,
  plasterHex: number,
  timberHex: number,
  roofHex: number,
  windowGlowHex = 0xffcf6e
) {
  // Stone plinth foundation
  gb.box(0, -0.35, 0, w + 0.34, 0.72, d + 0.34, stoneHex, UV_QUAD.STONE, 0.72, 0.94);
  // Main plaster wall mass
  gb.box(0, 0.37, 0, w, h, d, plasterHex, UV_QUAD.PLASTER, 0.84, 1.0);
  // Timber corner columns & horizontal belt courses
  const corners: Array<[number, number]> = [
    [-w * 0.5, d * 0.5],
    [w * 0.5, d * 0.5],
    [w * 0.5, -d * 0.5],
    [-w * 0.5, -d * 0.5]
  ];
  for (const [cx, cz] of corners) {
    gb.box(cx, 0.37, cz, 0.16, h + 0.04, 0.16, timberHex, UV_QUAD.TIMBER, 0.8, 0.98);
  }
  gb.box(0, 0.37 + h * 0.5, 0, w + 0.06, 0.11, d + 0.06, timberHex, UV_QUAD.TIMBER, 0.82, 0.96);
  gb.box(0, 0.37 + h - 0.06, 0, w + 0.08, 0.12, d + 0.08, timberHex, UV_QUAD.TIMBER, 0.82, 0.96);

  // Arched/Timber Front Door + Steps
  gb.box(0, 0.02, d * 0.5 + 0.24, 0.92, 0.35, 0.42, stoneHex - 0x090909, UV_QUAD.STONE, 0.78, 0.96);
  gb.box(0, 0.37, d * 0.5 + 0.04, 0.58, 0.86, 0.08, timberHex - 0x0c0907, UV_QUAD.TIMBER, 0.75, 0.9);

  // Warm lit windows front & sides
  const winW = Math.min(0.42, w * 0.18);
  const winH = Math.min(0.46, h * 0.32);
  if (w >= 2.1) {
    gb.window(-w * 0.28, 0.65, d * 0.5, winW, winH, timberHex, windowGlowHex);
    gb.window(w * 0.28, 0.65, d * 0.5, winW, winH, timberHex, windowGlowHex);
  }
  gb.pushFrame(w * 0.5, 0, 0, Math.PI * 0.5, () => {
    gb.window(0, 0.7, 0, winW, winH, timberHex, windowGlowHex);
  });
  gb.pushFrame(-w * 0.5, 0, 0, -Math.PI * 0.5, () => {
    gb.window(0, 0.7, 0, winW, winH, timberHex, windowGlowHex);
  });

  // Pitched shingle roof
  gb.pitchedRoof(0, 0.37 + h, 0, w, d, Math.max(1.05, w * 0.44), roofHex, timberHex, plasterHex, 0.26);
}

/**
 * 1. Quarry Vein Cliff & Timber Crane ("矿脉采掘")
 */
export function buildQuarryVeinLandmark(
  rockHex: number,
  highlightHex: number,
  crystalHex: number,
  emissiveHex: number,
  isSoftwareGl: boolean
): LandmarkVisualResult {
  const gb = new GeometryBuilder('quarry-vein');
  // Terraced cliff face
  gb.taperBox(0, -0.4, -0.6, 5.2, 3.6, 2.2, 4.1, 2.8, rockHex, UV_QUAD.STONE, 0.74, 0.98);
  gb.taperBox(-0.6, 1.5, -0.9, 3.4, 2.4, 2.1, 2.2, 1.7, highlightHex, UV_QUAD.STONE, 0.82, 1.05);
  gb.taperBox(1.2, 0.2, 0.4, 2.1, 1.9, 1.5, 1.4, 1.3, rockHex + 0x0c0c0c, UV_QUAD.STONE, 0.8, 0.98);

  // Embedded glowing ore/crystal veins on rock shelf
  gb.crystalCluster(-0.4, 1.4, 0.35, crystalHex, emissiveHex, 1.25, 5);
  gb.crystalCluster(1.2, 1.35, 0.55, crystalHex, emissiveHex, 0.92, 4);
  gb.crystalCluster(-1.6, 0.5, 0.8, crystalHex, emissiveHex, 0.75, 3);

  // Heavy Timber Hoist Frame & Quarry Archway
  gb.box(-1.55, 0.0, 1.35, 0.24, 2.4, 0.24, 0x4b3320, UV_QUAD.TIMBER, 0.82, 0.98);
  gb.box(0.55, 0.0, 1.35, 0.24, 2.4, 0.24, 0x4b3320, UV_QUAD.TIMBER, 0.82, 0.98);
  gb.box(-0.5, 2.25, 1.35, 2.55, 0.22, 0.28, 0x3b2718, UV_QUAD.TIMBER, 0.84, 1.0);
  gb.lanternPost(-1.72, 0, 1.65, 0x3d2a1c, emissiveHex, 0.95);
  gb.lanternPost(0.85, 0, 1.65, 0x3d2a1c, emissiveHex, 0.95);

  const built = gb.finalize('landmark-tap', isSoftwareGl);

  // Animated swinging crane arm + suspended ore bucket
  const craneArm = new THREE.Group();
  craneArm.position.set(-0.5, 2.38, 1.35);
  const boom = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.16, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.85 })
  );
  boom.position.set(0, 0.1, 0.55);
  boom.rotation.x = -0.22;
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6),
    new THREE.MeshStandardMaterial({ color: 0xaa926a, roughness: 0.9 })
  );
  rope.position.set(0, -0.35, 1.45);
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.36, 8),
    new THREE.MeshStandardMaterial({ color: 0x524c48, roughness: 0.65, metalness: 0.4 })
  );
  bucket.position.set(0, -0.95, 1.45);
  const oreChunk = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: crystalHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.65,
      roughness: 0.35
    })
  );
  oreChunk.position.set(0, -0.78, 1.45);
  craneArm.add(boom, rope, bucket, oreChunk);
  built.group.add(craneArm);

  return { ...built, dynamicRefs: { craneArm } };
}

/**
 * 2. Guild Trading Hall ("矿区商店")
 */
export function buildTradingHallLandmark(isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('guild-shop');
  addStorybookHouseBody(gb, 2.7, 1.75, 2.2, 0x67655e, 0xd8cdb4, 0x4b3320, 0x8b4632, 0xffd272);
  // Side wing warehouse annex
  gb.pushFrame(1.65, 0, -0.1, 0, () => {
    gb.box(0, -0.25, 0, 1.35, 0.45, 1.65, 0x5c5b55, UV_QUAD.STONE, 0.75, 0.9);
    gb.box(0, 0.2, 0, 1.2, 1.2, 1.45, 0xcabca0, UV_QUAD.PLASTER, 0.85, 0.98);
    gb.pitchedRoof(0, 1.4, 0, 1.2, 1.45, 0.75, 0x6a4332, 0x452d1a, 0xcabca0, 0.18);
  });
  // Striped market awning + supply barrels
  gb.quad([-1.1, 1.15, 1.14], [1.1, 1.15, 1.14], [1.1, 0.84, 1.74], [-1.1, 0.84, 1.74], 0xb84635, UV_QUAD.TIMBER, 0.92, 1.0);
  gb.cylinder(-0.92, 0.02, 1.45, 0.18, 0.19, 0.42, 8, 0x6c4829, UV_QUAD.TIMBER, 0.82, 0.98);
  gb.box(0.88, 0.02, 1.48, 0.38, 0.34, 0.38, 0x7d5833, UV_QUAD.TIMBER, 0.84, 0.98);
  gb.chimney(-0.78, 1.9, -0.45, 0.42, 1.15, 0x655f59, true);
  gb.lanternPost(-1.35, 0, 1.42, 0x3b2a1c, 0xffcb5c, 0.95);

  return gb.finalize('landmark-shop', isSoftwareGl);
}

/**
 * 3. Forge Smithy ("装备锻造")
 */
export function buildForgeSmithyLandmark(isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('forge-smithy');
  addStorybookHouseBody(gb, 2.35, 1.55, 2.05, 0x565450, 0x7b756b, 0x3a2618, 0x3d4854, 0xff8c3b);
  // Tall brick forge chimney
  gb.chimney(0.68, 1.75, -0.48, 0.56, 1.6, 0x593d35, true);
  // Outdoor stone hearth + glowing furnace arch
  gb.box(-1.32, 0.02, 0.35, 0.95, 1.05, 0.95, 0x4c4844, UV_QUAD.STONE, 0.78, 0.96);
  gb.box(-1.32, 0.25, 0.84, 0.48, 0.45, 0.08, 0xff7024, UV_QUAD.PLASTER, 1, 1, true, true);
  // Anvil pedestal
  gb.box(-0.72, 0.02, 1.38, 0.36, 0.28, 0.36, 0x4e4439, UV_QUAD.TIMBER);
  gb.taperBox(-0.72, 0.3, 1.38, 0.24, 0.18, 0.2, 0.44, 0.22, 0x30363d, UV_QUAD.STONE);
  gb.lanternPost(1.22, 0, 1.25, 0x382518, 0xff9a42, 0.9);

  return gb.finalize('landmark-equip', isSoftwareGl);
}

/**
 * 4. Miners Barracks ("矿工团队")
 */
export function buildMinersBarracksLandmark(isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('miners-barracks');
  addStorybookHouseBody(gb, 2.55, 1.5, 2.0, 0x625f57, 0xc3b497, 0x4d341f, 0x386153, 0xffd272);
  gb.chimney(0.75, 1.7, 0.1, 0.38, 1.05, 0x67615a, true);
  // Dormer gable on front roof
  gb.pushFrame(0, 1.65, 0.55, 0, () => {
    gb.box(0, 0, 0, 0.76, 0.56, 0.65, 0xc3b497, UV_QUAD.PLASTER);
    gb.window(0, 0.08, 0.33, 0.32, 0.32, 0x4d341f, 0xffe084);
    gb.pitchedRoof(0, 0.56, 0, 0.76, 0.65, 0.44, 0x386153, 0x4d341f, 0xc3b497, 0.14);
  });
  gb.lanternPost(-1.35, 0, 1.28, 0x3c291b, 0xffcf64, 0.9);
  return gb.finalize('landmark-crew', isSoftwareGl);
}

/**
 * 5. Crystal Geode Shrine ("宝石工坊")
 */
export function buildCrystalShrineLandmark(
  crystalHex: number,
  emissiveHex: number,
  isSoftwareGl: boolean
): LandmarkVisualResult {
  const gb = new GeometryBuilder('gem-shrine');
  // Octagonal stepped plinth
  gb.cylinder(0, -0.3, 0, 1.85, 1.65, 0.42, 8, 0x4f5560, UV_QUAD.STONE, 0.78, 0.96);
  gb.cylinder(0, 0.12, 0, 1.42, 1.32, 0.25, 8, 0x69707d, UV_QUAD.STONE, 0.84, 1.02);
  // 4 stone rune pillars framing shrine
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const px = Math.cos(a) * 1.05;
    const pz = Math.sin(a) * 1.05;
    gb.box(px, 0.37, pz, 0.26, 1.45, 0.26, 0x5c6472, UV_QUAD.STONE, 0.82, 0.98);
    gb.box(px, 1.82, pz, 0.32, 0.16, 0.32, 0xd4b26a, UV_QUAD.PLASTER, 0.9, 1.05);
    gb.addLanternLocal(px, 1.92, pz);
  }
  gb.crystalCluster(0, 0.37, 0, crystalHex, emissiveHex, 1.2, 5);
  const built = gb.finalize('landmark-gem', isSoftwareGl);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe6c373,
    emissive: emissiveHex,
    emissiveIntensity: 0.45,
    metalness: 0.82,
    roughness: 0.24
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 36), ringMat);
  ring1.position.set(0, 1.55, 0);
  ring1.rotation.x = Math.PI * 0.38;
  built.group.add(ring1);

  return { ...built, dynamicRefs: { rings: [ring1] } };
}

/**
 * 6. Oracle Astrolabe Altar ("信吗预言")
 */
export function buildOracleAltarLandmark(isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('oracle-bet');
  gb.cylinder(0, -0.3, 0, 1.55, 1.38, 0.45, 8, 0x464552, UV_QUAD.STONE, 0.78, 0.96);
  gb.cylinder(0, 0.15, 0, 1.05, 0.96, 0.22, 8, 0x5c5b6e, UV_QUAD.STONE, 0.85, 1.0);
  // 3 curved brass/stone arches
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3;
    gb.pushFrame(0, 0.36, 0, ang, () => {
      gb.box(0.84, 0, 0, 0.2, 1.35, 0.2, 0x4b4c60, UV_QUAD.STONE);
      gb.box(0.62, 1.32, 0, 0.6, 0.15, 0.2, 0xd4ae64, UV_QUAD.PLASTER);
    });
  }
  gb.cylinder(0, 0.36, 0, 0.35, 0.28, 0.52, 8, 0x353344, UV_QUAD.STONE);
  gb.cylinder(0, 0.92, 0, 0.24, 0.04, 0.24, 8, 0x93d8ff, UV_QUAD.PLASTER, 1, 1, true, true);
  gb.addLanternLocal(0, 1.05, 0);

  const built = gb.finalize('landmark-bet', isSoftwareGl);
  const astrolabeMat = new THREE.MeshStandardMaterial({
    color: 0xe6c370,
    metalness: 0.86,
    roughness: 0.22
  });
  const rA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.038, 10, 32), astrolabeMat);
  rA.position.set(0, 1.28, 0);
  const rB = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 10, 28), astrolabeMat);
  rB.position.set(0, 1.28, 0);
  rB.rotation.y = Math.PI / 2;
  built.group.add(rA, rB);

  return { ...built, dynamicRefs: { rings: [rA, rB] } };
}

/**
 * 7. Ascension Obelisk Spire ("转生·飞升·返璞归真")
 */
export function buildAscensionSpireLandmark(accentHex: number, isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('ascend-spire');
  gb.box(0, -0.4, 0, 2.5, 0.65, 2.5, 0x3c374b, UV_QUAD.STONE, 0.76, 0.95);
  gb.box(0, 0.25, 0, 1.85, 0.4, 1.85, 0x4e4862, UV_QUAD.STONE, 0.82, 1.0);
  gb.taperBox(0, 0.65, 0, 1.15, 1.15, 2.65, 0.62, 0.62, 0x2e2a3c, UV_QUAD.STONE, 0.82, 1.04);
  gb.taperBox(0, 3.3, 0, 0.68, 0.68, 0.9, 0.05, 0.05, accentHex, UV_QUAD.PLASTER, 0.95, 1.1);
  // Rune trim glowing slits
  gb.box(0, 1.6, 0.54, 0.14, 1.35, 0.06, accentHex, UV_QUAD.PLASTER, 1, 1, true, true);
  gb.box(0, 1.6, -0.54, 0.14, 1.35, 0.06, accentHex, UV_QUAD.PLASTER, 1, 1, true, true);
  gb.addLanternLocal(0, 3.5, 0);

  const built = gb.finalize('landmark-ascend', isSoftwareGl);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe8c884,
    emissive: accentHex,
    emissiveIntensity: 0.55,
    metalness: 0.84,
    roughness: 0.22
  });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 10, 36), ringMat);
  r1.position.set(0, 2.9, 0);
  r1.rotation.x = Math.PI * 0.42;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.036, 10, 32), ringMat);
  r2.position.set(0, 3.3, 0);
  r2.rotation.z = Math.PI * 0.28;
  built.group.add(r1, r2);

  return { ...built, dynamicRefs: { rings: [r1, r2] } };
}

/**
 * 8. Wild Explorer Lodge ("探险者档案")
 */
export function buildExplorerLodgeLandmark(roofHex: number, isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('wild-lodge');
  addStorybookHouseBody(gb, 2.85, 1.8, 2.3, 0x676359, 0xeadfca, 0x4f351e, roofHex, 0xffd578);
  // Porch deck + wooden steps
  gb.box(0, 0.05, 1.48, 2.5, 0.32, 0.72, 0x5c3e24, UV_QUAD.TIMBER, 0.82, 0.96);
  gb.box(-1.05, 0.37, 1.72, 0.14, 1.25, 0.14, 0x4f351e, UV_QUAD.TIMBER);
  gb.box(1.05, 0.37, 1.72, 0.14, 1.25, 0.14, 0x4f351e, UV_QUAD.TIMBER);
  gb.quad([-1.2, 1.62, 1.15], [1.2, 1.62, 1.15], [1.2, 1.38, 1.85], [-1.2, 1.38, 1.85], roofHex, UV_QUAD.SHINGLE, 0.86, 1.0);
  // Chimney + Warm campfire pit beside lodge
  gb.chimney(-0.85, 2.0, -0.55, 0.44, 1.25, 0x67615a, true);
  gb.cylinder(1.85, 0.04, 1.25, 0.48, 0.46, 0.14, 8, 0x5a5751, UV_QUAD.STONE);
  gb.cylinder(1.85, 0.16, 1.25, 0.24, 0.02, 0.36, 6, 0xff8c36, UV_QUAD.PLASTER, 1, 1, false, true);
  gb.addLanternLocal(1.85, 0.35, 1.25);
  gb.lanternPost(-1.55, 0, 1.65, 0x3b2919, 0xffcc64, 0.95);

  return gb.finalize('landmark-wildProfile', isSoftwareGl);
}

/**
 * 9. Expedition Supply Pavilion ("矿野之笈")
 */
export function buildSupplyPavilionLandmark(bannerHex: number, isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('wild-kit');
  gb.box(0, -0.25, 0, 2.8, 0.48, 2.3, 0x5f5a51, UV_QUAD.STONE, 0.78, 0.96);
  // Wooden posts & crossbeams
  const posts: Array<[number, number]> = [
    [-1.15, 0.9],
    [1.15, 0.9],
    [-1.15, -0.9],
    [1.15, -0.9]
  ];
  for (const [px, pz] of posts) {
    gb.box(px, 0.22, pz, 0.16, 1.65, 0.16, 0x4b331d, UV_QUAD.TIMBER);
  }
  // Striped pavilion canopy tent roof
  gb.pitchedRoof(0, 1.85, 0, 2.4, 1.9, 0.92, bannerHex, 0x4b331d, 0xead8b5, 0.26);
  // Gear rack + crates + barrels
  gb.box(-0.55, 0.22, 0.25, 0.78, 0.48, 0.65, 0x7c5733, UV_QUAD.TIMBER);
  gb.box(0.58, 0.22, 0.35, 0.56, 0.62, 0.56, 0x69482a, UV_QUAD.TIMBER);
  gb.cylinder(0.65, 0.22, -0.45, 0.22, 0.24, 0.52, 8, 0x5a3e25, UV_QUAD.TIMBER);
  gb.lanternPost(1.38, 0, 1.05, 0x3b2919, 0xffcc64, 0.9);

  return gb.finalize('landmark-wildKit', isSoftwareGl);
}

/**
 * 10. Crossroads Milestone Gazebo ("探险路线设定")
 */
export function buildMilestoneGazeboLandmark(accentHex: number, isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('wild-map');
  gb.cylinder(0, -0.22, 0, 1.45, 1.25, 0.38, 8, 0x625f57, UV_QUAD.STONE);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    gb.box(Math.cos(a) * 0.78, 0.16, Math.sin(a) * 0.78, 0.14, 1.5, 0.14, 0x4c331e, UV_QUAD.TIMBER);
  }
  gb.cylinder(0, 1.65, 0, 1.22, 0.05, 0.85, 8, 0x456054, UV_QUAD.SHINGLE, 0.84, 1.04);
  // Central map pedestal + glowing compass spire
  gb.box(0, 0.16, 0, 0.44, 0.72, 0.44, 0x595750, UV_QUAD.STONE);
  gb.box(0, 0.88, 0, 0.54, 0.12, 0.54, accentHex, UV_QUAD.PLASTER, 1, 1, true, true);
  gb.addLanternLocal(0, 1.05, 0);

  return gb.finalize('landmark-wildMap', isSoftwareGl);
}

/**
 * 11. Arched Cobblestone River Bridge
 */
export function buildStoneBridge(isSoftwareGl: boolean): BuiltLandmark {
  const gb = new GeometryBuilder('stone-bridge');
  const len = 5.6;
  const halfW = 1.1;
  // Main stone deck arch segments
  const segs = 10;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const x0 = (t0 - 0.5) * len;
    const x1 = (t1 - 0.5) * len;
    const y0 = 0.28 + Math.sin(t0 * Math.PI) * 0.78;
    const y1 = 0.28 + Math.sin(t1 * Math.PI) * 0.78;
    // Deck surface
    gb.quad([x0, y0, halfW], [x1, y1, halfW], [x1, y1, -halfW], [x0, y0, -halfW], 0x9e9582, UV_QUAD.STONE, 0.94, 0.94);
    // Side walls
    gb.quad([x0, y0 - 0.42, halfW], [x1, y1 - 0.42, halfW], [x1, y1 + 0.34, halfW], [x0, y0 + 0.34, halfW], 0x746d60, UV_QUAD.STONE, 0.84, 0.96);
    gb.quad([x1, y1 - 0.42, -halfW], [x0, y0 - 0.42, -halfW], [x0, y0 + 0.34, -halfW], [x1, y1 + 0.34, -halfW], 0x676156, UV_QUAD.STONE, 0.8, 0.92);
  }
  // End piers & bridge lanterns
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      gb.box(sx * (len * 0.48), 0.1, sz * (halfW + 0.08), 0.46, 1.05, 0.46, 0x686256, UV_QUAD.STONE);
      if (sz === 1) {
        gb.box(sx * (len * 0.48), 1.15, sz * (halfW + 0.08), 0.2, 0.22, 0.2, 0xffcc62, UV_QUAD.PLASTER, 1, 1, true, true);
        gb.addLanternLocal(sx * (len * 0.48), 1.26, sz * (halfW + 0.08));
      }
    }
  }
  return gb.finalize('bridge', isSoftwareGl);
}

/**
 * 12. Wild Watchtower ("野径重塔 / 巨龙秘库")
 */
export function buildWatchtowerLandmark(
  accentHex: number,
  dragonVault: boolean,
  isSoftwareGl: boolean
): LandmarkVisualResult {
  const gb = new GeometryBuilder('wild-tower');
  const wallHex = dragonVault ? 0x452c36 : 0x5c5b63;
  const trimHex = dragonVault ? 0xd9a84e : 0x4a3420;
  const roofHex = dragonVault ? 0x852e32 : 0x354d63;

  // Heavy battered stone base
  gb.cylinder(0, -0.5, 0, 2.15, 1.72, 1.25, 10, wallHex - 0x0b0b0b, UV_QUAD.STONE, 0.78, 0.96);
  // Main stone tower shaft
  gb.cylinder(0, 0.75, 0, 1.56, 1.38, 2.85, 10, wallHex, UV_QUAD.STONE, 0.84, 1.02);
  // Timber-corbeled upper observatory deck
  gb.cylinder(0, 3.6, 0, 1.76, 1.82, 0.35, 10, trimHex, UV_QUAD.TIMBER, 0.86, 0.98);
  gb.cylinder(0, 3.95, 0, 1.68, 1.68, 0.95, 10, 0xd8cdb4, UV_QUAD.PLASTER, 0.88, 1.0);
  // Conical slate spire roof
  gb.cylinder(0, 4.9, 0, 1.98, 0.06, 1.65, 10, roofHex, UV_QUAD.SHINGLE, 0.86, 1.06);
  // Glowing beacon windows
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    gb.pushFrame(0, 0, 0, a, () => {
      gb.window(0, 2.45, 1.46, 0.34, 0.56, trimHex, accentHex);
      gb.window(0, 4.2, 1.68, 0.36, 0.42, trimHex, accentHex);
    });
  }
  gb.addLanternLocal(0, 5.2, 0);

  const built = gb.finalize('landmark-wildTower', isSoftwareGl);

  // Orbiting brass & crystal beacon rings
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe6c478,
    emissive: accentHex,
    emissiveIntensity: dragonVault ? 0.85 : 0.45,
    metalness: 0.84,
    roughness: 0.24
  });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.048, 10, 36), ringMat);
  r1.position.set(0, 6.25, 0);
  r1.rotation.x = Math.PI * 0.4;
  const beacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.25,
      roughness: 0.2
    })
  );
  beacon.position.set(0, 6.25, 0);
  built.group.add(r1, beacon);

  return { ...built, dynamicRefs: { rings: [r1], crystalCore: beacon } };
}

/**
 * 13. Expedition Camp Clearing ("探险路线与日志")
 */
export function buildCampClearingLandmark(accentHex: number, isSoftwareGl: boolean): LandmarkVisualResult {
  const gb = new GeometryBuilder('wild-camp');
  gb.cylinder(0, -0.15, 0, 1.55, 1.45, 0.24, 8, 0x625747, UV_QUAD.STONE);
  // Expedition tent
  gb.pushFrame(-0.55, 0.08, -0.2, 0.35, () => {
    gb.pitchedRoof(0, 0.1, 0, 1.15, 1.25, 0.9, 0x3b6352, 0x4b331e, 0xd8c8a8, 0.1);
  });
  // Glowing campfire & flagpole banner
  gb.cylinder(0.62, 0.09, 0.45, 0.38, 0.36, 0.14, 8, 0x58554f, UV_QUAD.STONE);
  gb.cylinder(0.62, 0.22, 0.45, 0.2, 0.02, 0.35, 6, 0xff9238, UV_QUAD.PLASTER, 1, 1, false, true);
  gb.addLanternLocal(0.62, 0.4, 0.45);
  // Flagpole
  gb.cylinder(0.85, 0.09, -0.65, 0.05, 0.04, 2.0, 6, 0x4b331d, UV_QUAD.TIMBER);
  gb.quad([0.85, 1.98, -0.65], [1.55, 1.85, -0.65], [1.55, 1.45, -0.65], [0.85, 1.45, -0.65], accentHex, UV_QUAD.PLASTER);

  return gb.finalize('landmark-wildControl', isSoftwareGl);
}

/**
 * Stylized multi-part 3D Tiny Miner (helmet + headlamp + jacket + swinging pickaxe)
 */
export function buildStylizedMiner(jacketHex: number, helmetHex: number, isSoftwareGl: boolean): {
  group: THREE.Group;
  armGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: jacketHex, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a6, roughness: 0.62 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: helmetHex, roughness: 0.35, metalness: 0.45 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffe488 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.42, 10), coatMat);
  body.position.y = 0.34;
  body.castShadow = !isSoftwareGl;
  group.add(body);

  const boots = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 10), bootMat);
  boots.position.y = 0.08;
  group.add(boots);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skinMat);
  head.position.y = 0.64;
  head.castShadow = !isSoftwareGl;
  group.add(head);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), helmetMat);
  helmet.position.y = 0.66;
  group.add(helmet);

  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.06), lampMat);
  lamp.position.set(0, 0.73, 0.15);
  group.add(lamp);

  const armGroup = new THREE.Group();
  armGroup.position.set(0.18, 0.48, 0);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.48, 6),
    new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.8 })
  );
  shaft.rotation.x = Math.PI * 0.42;
  shaft.position.set(0, 0.06, 0.18);
  const pickHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.045, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xbcd4e6, metalness: 0.78, roughness: 0.25 })
  );
  pickHead.position.set(0, 0.13, 0.38);
  armGroup.add(shaft, pickHead);
  group.add(armGroup);

  return { group, armGroup };
}

/**
 * Stylized multi-part 3D Wild Explorer figurine
 */
export function buildWorldExplorerFigurine(isSoftwareGl: boolean): {
  group: THREE.Group;
  cape: THREE.Mesh;
  lanternOrb: THREE.Mesh;
} {
  const group = new THREE.Group();
  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x265c48, roughness: 0.72 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xdca84a, roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4ccb0, roughness: 0.56 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x453020, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 12), cloakMat);
  body.position.y = 0.32;
  body.castShadow = !isSoftwareGl;
  group.add(body);

  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.08), scarfMat);
  cape.position.set(0, 0.38, -0.14);
  cape.rotation.x = 0.25;
  group.add(cape);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), skinMat);
  head.position.y = 0.68;
  head.castShadow = !isSoftwareGl;
  group.add(head);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.035, 14), hatMat);
  hatBrim.position.y = 0.78;
  const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 12), hatMat);
  hatCrown.position.y = 0.89;
  group.add(hatBrim, hatCrown);

  const staff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 0.92, 6),
    new THREE.MeshStandardMaterial({ color: 0x5d3d23, roughness: 0.78 })
  );
  staff.position.set(0.22, 0.48, 0.08);
  group.add(staff);

  const lanternOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.08, 0),
    new THREE.MeshBasicMaterial({ color: 0xffde78 })
  );
  lanternOrb.position.set(0.22, 0.96, 0.08);
  group.add(lanternOrb);

  return { group, cape, lanternOrb };
}
