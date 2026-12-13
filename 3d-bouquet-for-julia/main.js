import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================================
// Configuration & Palettes
// ============================================================================
const PALETTES = {
  romance: {
    name: 'Classic Romance',
    primary: [0xc81d4e, 0xd6285a, 0xb51745],    // Deep crimson roses
    secondary: [0xf497b6, 0xf7b2c7, 0xe87a9e],  // Blush pink roses & peonies
    accent: [0xfff1e6, 0xfde2e4, 0xfad2e1],     // Champagne ivory blooms
    paperOuter: 0xf7ebe3,
    paperInner: 0xfdf7f3,
    ribbon: 0x9e1b42,
    petalParticles: [0xd6285a, 0xf497b6, 0xfde2e4],
  },
  sunset: {
    name: 'Sunset Peony',
    primary: [0xe85d4a, 0xf07154, 0xd9483b],    // Coral sunset
    secondary: [0xf7a072, 0xffb997, 0xf48c6c],  // Warm peach
    accent: [0xffe8c2, 0xfff3d9, 0xffd6a5],     // Champagne gold
    paperOuter: 0xf5e5d8,
    paperInner: 0xfff8f0,
    ribbon: 0xc8553d,
    petalParticles: [0xf07154, 0xffb997, 0xffe8c2],
  },
  moonlight: {
    name: 'Moonlight Garden',
    primary: [0x7b5ea7, 0x9374c2, 0x6a4c93],    // Royal lavender
    secondary: [0xc7b1e8, 0xd8c6f2, 0xb89ad9],  // Soft lilac
    accent: [0xf7f2ff, 0xede6f8, 0xf2d9e6],     // Moonlit ivory & dusty rose
    paperOuter: 0xeae4f2,
    paperInner: 0xf8f5fc,
    ribbon: 0x5c4382,
    petalParticles: [0x9374c2, 0xd8c6f2, 0xf7f2ff],
  },
};

const WISHES_FOR_JULIA = [
  'May your days always be as radiant as your smile, Yuliia.',
  'A timeless bloom for someone truly unforgettable.',
  'Wishing you endless warmth, laughter, and gentle mornings.',
  'You bring quiet magic to every room you enter.',
  'Here is to all the beautiful chapters waiting ahead of you.',
  'May kindness always find its way back to you tenfold.',
  'Never forget how deeply appreciated and admired you are.',
  'Like these petals, may your joy keep unfolding every day.',
  'Sending you calm skies, soft light, and happy surprises.',
  'You deserve flowers not just on special days, but every day.',
  'May every dream you carry bloom in its own perfect season.',
  'Thank you for being so effortlessly wonderful, Yuliia.',
  'Wishing you moments that take your breath away.',
  'Stay luminous, fearless, and wonderfully yourself.',
  'A little reminder that you are thought of with great warmth.',
];

// ============================================================================
// Scene, Camera, Renderer
// ============================================================================
const container = document.getElementById('scene-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0.2, 2.35, 6.2);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = false;
controls.target.set(0, 0.55, 0);
controls.minDistance = 3.2;
controls.maxDistance = 10.5;
controls.minPolarAngle = 0.25;
controls.maxPolarAngle = Math.PI * 0.72;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.75;

function fitCameraToViewport(initial = false) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / h;
  camera.aspect = aspect;

  if (aspect < 0.78) {
    // Portrait phone framing: pull camera back so full bouquet sits cleanly between top bar & bottom dock
    camera.fov = 44;
    if (initial) {
      camera.position.set(0.15, 2.05, 7.65);
      controls.target.set(0, 0.32, 0);
    }
  } else {
    camera.fov = 38;
    if (initial) {
      camera.position.set(0.2, 2.35, 6.2);
      controls.target.set(0, 0.55, 0);
    }
  }

  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  controls.update();
}
fitCameraToViewport(true);

// ============================================================================
// Lighting Setup (Daylight & Twilight)
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0xfff7f2, 0xd9b8b0, 1.15);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff6eb, 2.1);
keyLight.position.set(4.5, 7.5, 5.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 20;
keyLight.shadow.camera.left = -4;
keyLight.shadow.camera.right = 4;
keyLight.shadow.camera.top = 4;
keyLight.shadow.camera.bottom = -4;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffd6e0, 1.15);
rimLight.position.set(-5.0, 4.2, -4.5);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0xffeedd, 0.9, 14);
fillLight.position.set(-3.0, 1.2, 3.8);
scene.add(fillLight);

const twilightGlow = new THREE.PointLight(0xffb478, 0.0, 12);
twilightGlow.position.set(0.4, 1.8, 2.5);
scene.add(twilightGlow);

// ============================================================================
// Procedural Botanical Geometry Helpers
// ============================================================================

/**
 * Creates a lush, rounded, softly-curled garden rose / peony petal BufferGeometry.
 * Base sits at (0, 0, 0) and extends upward along +Y with a broad rounded top edge.
 */
function createPetalGeometry({
  width = 0.36,
  height = 0.42,
  cup = 0.11,
  curl = 0.14,
  ruffle = 0.0,
  tipNotch = 0.0,
  segU = 14,
  segV = 16,
} = {}) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = rounded top edge

    // Broad, organic rose-petal silhouette (tapered base, full rounded dome top)
    let widthProfile;
    if (v < 0.64) {
      const t = v / 0.64;
      widthProfile = 0.16 + 0.84 * Math.sin(t * Math.PI * 0.5);
    } else {
      const t = (v - 0.64) / 0.36;
      widthProfile = Math.sqrt(Math.max(0, 1 - t * t * 0.96));
    }

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0..1 across width
      const uCentered = (u - 0.5) * 2; // -1..1

      const x = uCentered * (width * 0.5) * widthProfile;

      // Subtle rose-petal heart dip & soft edge wave
      const notchOffset =
        tipNotch * Math.pow(v, 3.2) * (1 - uCentered * uCentered) * -0.028;
      const ruffleY =
        ruffle * Math.pow(v, 2.2) * Math.sin(uCentered * Math.PI * 3.0) * 0.022;

      const y = v * height + notchOffset + ruffleY;

      // Deep velvety cupping hugging the bud center
      const cupZ =
        -(1 - uCentered * uCentered) * cup * Math.sin(Math.pow(v, 0.85) * Math.PI);

      // Graceful outward lip roll near the top edge
      const curlZ =
        Math.pow(v, 2.8) * curl +
        ruffle * Math.pow(v, 2.0) * Math.cos(uCentered * Math.PI * 2.5) * 0.018;

      const z = cupZ + curlZ;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a pointed, slightly arched leaf geometry with a subtle center crease.
 */
function createLeafGeometry(width = 0.28, length = 0.62) {
  const segU = 8;
  const segV = 12;
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const profile = Math.sin(Math.pow(v, 0.75) * Math.PI);
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const uc = (u - 0.5) * 2;
      const x = uc * (width * 0.5) * profile;
      const y = v * length;
      // Gentle downward arch + center vein V-crease
      const archZ = -Math.pow(v, 1.8) * 0.14;
      const creaseZ = Math.abs(uc) * 0.035 * profile;
      positions.push(x, y, archZ + creaseZ);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// Shared reusable geometries
const roseInnerPetalGeo = createPetalGeometry({
  width: 0.24,
  height: 0.32,
  cup: 0.09,
  curl: 0.06,
  tipNotch: 0.4,
});
const roseMidPetalGeo = createPetalGeometry({
  width: 0.34,
  height: 0.4,
  cup: 0.1,
  curl: 0.15,
  tipNotch: 0.6,
});
const roseOuterPetalGeo = createPetalGeometry({
  width: 0.42,
  height: 0.44,
  cup: 0.08,
  curl: 0.25,
  tipNotch: 0.5,
});
const peonyPetalGeo = createPetalGeometry({
  width: 0.36,
  height: 0.42,
  cup: 0.13,
  curl: 0.08,
  ruffle: 0.75,
});
const tulipPetalGeo = createPetalGeometry({
  width: 0.34,
  height: 0.62,
  cup: 0.14,
  curl: -0.02,
});
const roseLeafGeo = createLeafGeometry(0.32, 0.72);
const sepalGeo = createLeafGeometry(0.11, 0.28);

// Shared foliage materials
const stemMaterial = new THREE.MeshStandardMaterial({
  color: 0x3b6238,
  roughness: 0.65,
  metalness: 0.02,
});

const roseLeafMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x2c5630,
  roughness: 0.34,
  metalness: 0.04,
  clearcoat: 0.35,
  clearcoatRoughness: 0.3,
  side: THREE.DoubleSide,
});

const eucalyptusMaterial = new THREE.MeshStandardMaterial({
  color: 0x6c8e7b,
  roughness: 0.62,
  metalness: 0.02,
  side: THREE.DoubleSide,
});

const babysBreathMaterial = new THREE.MeshStandardMaterial({
  color: 0xfffdfb,
  roughness: 0.5,
  emissive: 0xfff5f0,
  emissiveIntensity: 0.12,
});

const stamenMaterial = new THREE.MeshStandardMaterial({
  color: 0xf4c44e,
  roughness: 0.45,
  emissive: 0x8a5a00,
  emissiveIntensity: 0.15,
});

// ============================================================================
// Bouquet Tracking for Palette Updates & Interaction
// ============================================================================
const bouquetGroup = new THREE.Group();
scene.add(bouquetGroup);

// Interactive flowers registry
const interactiveFlowers = [];
// Materials tagged by palette role ('primary' | 'secondary' | 'accent')
const paletteMaterials = {
  primary: [],
  secondary: [],
  accent: [],
};

function createPetalMaterial(role, baseHex, shadeFactor = 1.0) {
  const color = new THREE.Color(baseHex);
  // Subtle depth shift (inner petals slightly richer, outer petals lighter)
  const hsl = {};
  color.getHSL(hsl);
  color.setHSL(
    hsl.h,
    THREE.MathUtils.clamp(hsl.s * (shadeFactor < 1 ? 1.08 : 0.96), 0, 1),
    THREE.MathUtils.clamp(hsl.l * shadeFactor, 0.08, 0.95)
  );

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.44,
    metalness: 0.0,
    sheen: 0.65,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.55,
    side: THREE.DoubleSide,
  });
  mat.userData.shadeFactor = shadeFactor;
  paletteMaterials[role].push(mat);
  return mat;
}

/**
 * Builds a multi-layered sculpted 3D Rose with golden-angle phyllotaxis.
 */
function createRose(role, baseHex, scale = 1.0, wishText = '') {
  const flower = new THREE.Group();
  const goldenAngle = 2.39996323; // ~137.5°

  const innerMat = createPetalMaterial(role, baseHex, 0.82);
  const midMat = createPetalMaterial(role, baseHex, 0.98);
  const outerMat = createPetalMaterial(role, baseHex, 1.08);

  const totalPetals = 26;
  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1); // 0 = center bud, 1 = outer ring
    let geo, mat;
    if (i < 7) {
      geo = roseInnerPetalGeo;
      mat = innerMat;
    } else if (i < 16) {
      geo = roseMidPetalGeo;
      mat = midMat;
    } else {
      geo = roseOuterPetalGeo;
      mat = outerMat;
    }

    const petal = new THREE.Mesh(geo, mat);
    petal.castShadow = true;
    petal.receiveShadow = true;

    const angle = i * goldenAngle;
    const radius = 0.025 + Math.pow(t, 1.15) * 0.16;
    const tiltOut = 0.14 + Math.pow(t, 1.1) * 1.08;
    const petalScale = 0.62 + t * 0.58;

    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.position.y = (1 - t) * 0.055;

    petal.position.set(0, 0, radius);
    petal.rotation.x = tiltOut;
    petal.scale.setScalar(petalScale);

    pivot.add(petal);
    flower.add(pivot);
  }

  // Green calyx sepals underneath
  for (let s = 0; s < 5; s++) {
    const sepal = new THREE.Mesh(sepalGeo, roseLeafMaterial);
    const pivot = new THREE.Group();
    pivot.rotation.y = (s / 5) * Math.PI * 2 + 0.3;
    sepal.position.set(0, -0.02, 0.06);
    sepal.rotation.x = 1.85;
    pivot.add(sepal);
    flower.add(pivot);
  }

  // Receptacle bulb
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    stemMaterial
  );
  bulb.position.y = -0.05;
  bulb.scale.set(1, 1.2, 1);
  flower.add(bulb);

  flower.scale.setScalar(scale);
  registerInteractiveFlower(flower, wishText);
  return flower;
}

/**
 * Builds a lush, ruffled 3D Peony with golden stamen center.
 */
function createPeony(role, baseHex, scale = 1.0, wishText = '') {
  const flower = new THREE.Group();
  const goldenAngle = 2.39996323;

  const innerMat = createPetalMaterial(role, baseHex, 0.88);
  const outerMat = createPetalMaterial(role, baseHex, 1.06);

  // Golden stamen cluster at core
  const stamenGroup = new THREE.Group();
  const stamenGeo = new THREE.SphereGeometry(0.024, 6, 6);
  for (let i = 0; i < 14; i++) {
    const a = i * goldenAngle;
    const r = 0.02 + (i / 14) * 0.075;
    const dot = new THREE.Mesh(stamenGeo, stamenMaterial);
    dot.position.set(Math.cos(a) * r, 0.14 + Math.random() * 0.04, Math.sin(a) * r);
    stamenGroup.add(dot);
  }
  flower.add(stamenGroup);

  const totalPetals = 34;
  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1);
    const petal = new THREE.Mesh(peonyPetalGeo, i < 15 ? innerMat : outerMat);
    petal.castShadow = true;
    petal.receiveShadow = true;

    const pivot = new THREE.Group();
    pivot.rotation.y = i * goldenAngle;
    pivot.position.y = (1 - t) * 0.04;

    const radius = 0.05 + Math.pow(t, 1.05) * 0.17;
    const tiltOut = 0.28 + Math.pow(t, 1.0) * 0.92;
    const petalScale = 0.65 + t * 0.56;

    petal.position.set(0, 0, radius);
    petal.rotation.x = tiltOut;
    petal.scale.setScalar(petalScale);

    pivot.add(petal);
    flower.add(pivot);
  }

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 10, 8),
    stemMaterial
  );
  bulb.position.y = -0.05;
  flower.add(bulb);

  flower.scale.setScalar(scale);
  registerInteractiveFlower(flower, wishText);
  return flower;
}

/**
 * Builds a sleek, sculptural 3D Tulip.
 */
function createTulip(role, baseHex, scale = 1.0, wishText = '') {
  const flower = new THREE.Group();
  const innerMat = createPetalMaterial(role, baseHex, 0.92);
  const outerMat = createPetalMaterial(role, baseHex, 1.04);

  // 3 inner + 3 outer cupped petals
  for (let tier = 0; tier < 2; tier++) {
    for (let i = 0; i < 3; i++) {
      const petal = new THREE.Mesh(
        tulipPetalGeo,
        tier === 0 ? innerMat : outerMat
      );
      petal.castShadow = true;
      petal.receiveShadow = true;

      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 3) * Math.PI * 2 + (tier === 1 ? Math.PI / 3 : 0);

      petal.position.set(0, 0, tier === 0 ? 0.065 : 0.095);
      petal.rotation.x = tier === 0 ? 0.18 : 0.34;
      petal.scale.setScalar(tier === 0 ? 0.9 : 1.0);

      pivot.add(petal);
      flower.add(pivot);
    }
  }

  flower.scale.setScalar(scale);
  registerInteractiveFlower(flower, wishText);
  return flower;
}

/**
 * Builds a delicate airy Baby's Breath (Gypsophila) sprig.
 */
function createBabysBreath() {
  const sprig = new THREE.Group();
  const floretGeo = new THREE.IcosahedronGeometry(0.036, 0);

  const branches = 5;
  for (let b = 0; b < branches; b++) {
    const angle = (b / branches) * Math.PI * 2 + Math.random() * 0.4;
    const spread = 0.14 + Math.random() * 0.16;
    const height = 0.28 + Math.random() * 0.22;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(
        Math.cos(angle) * spread * 0.5,
        height * 0.55,
        Math.sin(angle) * spread * 0.5
      ),
      new THREE.Vector3(
        Math.cos(angle) * spread,
        height,
        Math.sin(angle) * spread
      ),
    ]);
    const stemMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, 0.006, 5, false),
      stemMaterial
    );
    sprig.add(stemMesh);

    const tip = curve.getPoint(1);
    for (let f = 0; f < 4; f++) {
      const floret = new THREE.Mesh(floretGeo, babysBreathMaterial);
      floret.position.set(
        tip.x + (Math.random() - 0.5) * 0.09,
        tip.y + (Math.random() - 0.5) * 0.08,
        tip.z + (Math.random() - 0.5) * 0.09
      );
      floret.scale.setScalar(0.75 + Math.random() * 0.55);
      sprig.add(floret);
    }
  }
  return sprig;
}

/**
 * Builds a silvery-sage Eucalyptus foliage sprig.
 */
function createEucalyptusSprig(length = 0.95) {
  const sprig = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, length * 0.5, 0.06),
    new THREE.Vector3(0.02, length, 0.16),
  ]);
  const twig = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 10, 0.009, 5, false),
    stemMaterial
  );
  sprig.add(twig);

  const leafGeo = new THREE.CircleGeometry(0.11, 10);
  const pairs = 6;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.5);
    const pt = curve.getPoint(t);
    const size = 1.05 - t * 0.45;
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(leafGeo, eucalyptusMaterial);
      leaf.position.copy(pt);
      leaf.position.x += side * 0.065 * size;
      leaf.rotation.set(
        0.5 + Math.random() * 0.3,
        side * 0.55,
        side * 0.35
      );
      leaf.scale.set(size * 0.95, size * 1.12, 1);
      leaf.castShadow = true;
      sprig.add(leaf);
    }
  }
  return sprig;
}

function registerInteractiveFlower(flowerGroup, wishText) {
  flowerGroup.userData.baseScale = flowerGroup.scale.x;
  flowerGroup.userData.pulse = 0;
  flowerGroup.userData.wish = wishText;
  flowerGroup.traverse((child) => {
    if (child.isMesh) {
      child.userData.flowerRoot = flowerGroup;
    }
  });
  interactiveFlowers.push(flowerGroup);
}

/**
 * Connects a flower head position to the bouquet's bound stem waist and lower bundle.
 */
function addCurvedStem(headPos, waistY = -0.35, bottomY = -1.65) {
  // Stems cross slightly through the waist for realistic hand-tied spiral
  const waistOffset = new THREE.Vector3(
    headPos.x * 0.09,
    waistY,
    headPos.z * 0.09
  );
  const bottomOffset = new THREE.Vector3(
    -headPos.x * 0.18,
    bottomY - Math.random() * 0.15,
    -headPos.z * 0.18
  );

  const curve = new THREE.CatmullRomCurve3([
    headPos.clone().add(new THREE.Vector3(0, -0.05, 0)),
    headPos.clone().lerp(waistOffset, 0.52).add(new THREE.Vector3(0, -0.08, 0)),
    waistOffset,
    bottomOffset,
  ]);

  const stemMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 16, 0.026, 7, false),
    stemMaterial
  );
  stemMesh.castShadow = true;
  bouquetGroup.add(stemMesh);
}

// ============================================================================
// Assemble the Bouquet Composition
// ============================================================================
const currentPaletteKey = { value: 'romance' };
const initialPalette = PALETTES.romance;

const flowerLayout = [
  // Crown / Centerpiece blooms
  { type: 'rose', role: 'primary', pos: [0.0, 1.56, 0.02], rot: [0.08, 0.2, 0.0], scale: 1.18 },
  { type: 'peony', role: 'secondary', pos: [-0.46, 1.44, 0.28], rot: [0.28, 0.8, 0.24], scale: 1.05 },
  { type: 'rose', role: 'accent', pos: [0.48, 1.42, 0.26], rot: [0.28, -0.6, -0.26], scale: 1.06 },
  { type: 'peony', role: 'primary', pos: [0.08, 1.38, -0.46], rot: [-0.32, 1.4, -0.08], scale: 1.08 },
  { type: 'rose', role: 'secondary', pos: [-0.42, 1.34, -0.34], rot: [-0.26, 2.2, 0.28], scale: 1.02 },

  // Middle lush ring
  { type: 'rose', role: 'primary', pos: [0.02, 1.16, 0.66], rot: [0.54, 0.1, 0.0], scale: 1.08 },
  { type: 'tulip', role: 'accent', pos: [-0.76, 1.24, -0.06], rot: [0.06, 0.5, 0.52], scale: 0.98 },
  { type: 'rose', role: 'primary', pos: [0.76, 1.22, -0.14], rot: [-0.1, -1.1, -0.52], scale: 1.04 },
  { type: 'peony', role: 'accent', pos: [-0.56, 1.06, 0.66], rot: [0.56, 0.4, 0.38], scale: 0.96 },
  { type: 'rose', role: 'secondary', pos: [0.58, 1.08, 0.62], rot: [0.54, -0.4, -0.36], scale: 1.0 },
  { type: 'tulip', role: 'secondary', pos: [0.46, 1.26, -0.62], rot: [-0.48, 0.9, -0.34], scale: 0.96 },

  // Outer framing blooms
  { type: 'rose', role: 'accent', pos: [-0.96, 0.96, 0.34], rot: [0.35, 0.2, 0.68], scale: 0.92 },
  { type: 'peony', role: 'primary', pos: [0.96, 0.94, 0.32], rot: [0.35, -0.3, -0.68], scale: 0.92 },
  { type: 'rose', role: 'secondary', pos: [-0.18, 1.08, -0.82], rot: [-0.62, 1.1, 0.15], scale: 0.96 },
  { type: 'tulip', role: 'primary', pos: [0.22, 0.88, 0.94], rot: [0.78, -0.2, -0.18], scale: 0.92 },
];

flowerLayout.forEach((spec, idx) => {
  const colors = initialPalette[spec.role];
  const hex = colors[idx % colors.length];
  const wish = WISHES_FOR_JULIA[idx % WISHES_FOR_JULIA.length];

  let flower;
  if (spec.type === 'rose') {
    flower = createRose(spec.role, hex, spec.scale, wish);
  } else if (spec.type === 'peony') {
    flower = createPeony(spec.role, hex, spec.scale, wish);
  } else {
    flower = createTulip(spec.role, hex, spec.scale, wish);
  }

  const pos = new THREE.Vector3(...spec.pos);
  flower.position.copy(pos);
  flower.rotation.set(...spec.rot);
  bouquetGroup.add(flower);

  addCurvedStem(pos);
});

// Add Baby's Breath sprigs nestled between blooms
const babysBreathSpots = [
  [-0.25, 1.28, 0.48, 0.35, 0.2, 0.2],
  [0.32, 1.26, 0.45, 0.32, -0.3, -0.22],
  [-0.68, 1.12, 0.32, 0.25, 0.8, 0.48],
  [0.68, 1.1, 0.28, 0.22, -0.9, -0.48],
  [0.0, 1.32, -0.24, -0.22, 0.5, 0.0],
  [-0.48, 1.18, -0.58, -0.45, 1.2, 0.35],
  [0.52, 1.16, -0.46, -0.42, -1.1, -0.35],
  [-0.86, 0.88, -0.26, -0.15, 1.5, 0.65],
  [0.86, 0.88, -0.32, -0.18, -1.4, -0.65],
];
babysBreathSpots.forEach(([x, y, z, rx, ry, rz]) => {
  const sprig = createBabysBreath();
  sprig.position.set(x, y, z);
  sprig.rotation.set(rx, ry, rz);
  bouquetGroup.add(sprig);
});

// Add Rose Leaves collar around the perimeter
const leafCount = 14;
for (let i = 0; i < leafCount; i++) {
  const angle = (i / leafCount) * Math.PI * 2 + 0.15;
  const leaf = new THREE.Mesh(roseLeafGeo, roseLeafMaterial);
  leaf.castShadow = true;
  leaf.receiveShadow = true;

  const pivot = new THREE.Group();
  pivot.position.set(
    Math.cos(angle) * 0.48,
    0.72 + (i % 2) * 0.12,
    Math.sin(angle) * 0.48
  );
  pivot.rotation.y = -angle + Math.PI / 2;
  leaf.rotation.x = 0.88 + (i % 3) * 0.12;
  leaf.scale.setScalar(0.95 + (i % 2) * 0.2);

  pivot.add(leaf);
  bouquetGroup.add(pivot);
}

// Add silvery-sage Eucalyptus sprigs radiating gracefully
const eucCount = 8;
for (let i = 0; i < eucCount; i++) {
  const angle = (i / eucCount) * Math.PI * 2 + 0.38;
  const sprig = createEucalyptusSprig(0.95 + (i % 2) * 0.22);
  sprig.position.set(
    Math.cos(angle) * 0.36,
    0.66,
    Math.sin(angle) * 0.36
  );
  sprig.rotation.set(
    Math.sin(angle) * 0.55,
    -angle,
    -Math.cos(angle) * 0.55
  );
  bouquetGroup.add(sprig);
}

// ============================================================================
// Artisanal Boutique Wrapping Paper & Satin Ribbon Bow
// ============================================================================
const paperOuterMat = new THREE.MeshPhysicalMaterial({
  color: initialPalette.paperOuter,
  roughness: 0.82,
  metalness: 0.0,
  sheen: 0.25,
  side: THREE.DoubleSide,
});

const paperInnerMat = new THREE.MeshPhysicalMaterial({
  color: initialPalette.paperInner,
  roughness: 0.72,
  metalness: 0.0,
  transparent: true,
  opacity: 0.88,
  side: THREE.DoubleSide,
});

const ribbonMat = new THREE.MeshPhysicalMaterial({
  color: initialPalette.ribbon,
  roughness: 0.26,
  metalness: 0.12,
  clearcoat: 0.45,
  clearcoatRoughness: 0.25,
  sheen: 0.85,
  sheenColor: new THREE.Color(0xffd6e0),
  side: THREE.DoubleSide,
});

/**
 * Builds a single fan-folded bouquet paper sheet wrapping around the waist.
 */
function createWrapSheet(radiusTop, radiusBottom, height, arcAngle, mat) {
  const geo = new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    height,
    22,
    8,
    true,
    -arcAngle / 2,
    arcAngle
  );

  // Add subtle natural crinkle & flare to the upper edge
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = (y + height / 2) / height; // 0 bottom, 1 top
    const angle = Math.atan2(x, z);
    const flare = 1 + Math.pow(v, 2.2) * 0.22;
    const wave = Math.sin(angle * 5.0) * 0.045 * Math.pow(v, 1.5);
    pos.setX(i, x * flare + Math.sin(angle) * wave);
    pos.setZ(i, z * flare + Math.cos(angle) * wave);
    // Softly scalloped peak at center of each sheet
    pos.setY(i, y + Math.cos(angle * 1.4) * 0.14 * Math.pow(v, 2));
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const wrappingGroup = new THREE.Group();
// Back tall framing sheets (boutique florist fan)
const sheetConfigs = [
  { rTop: 1.25, rBot: 0.22, h: 2.35, arc: 1.65, rotY: Math.PI, y: 0.48, mat: paperOuterMat },
  { rTop: 1.18, rBot: 0.21, h: 2.22, arc: 1.45, rotY: Math.PI + 0.72, y: 0.42, mat: paperOuterMat },
  { rTop: 1.18, rBot: 0.21, h: 2.22, arc: 1.45, rotY: Math.PI - 0.72, y: 0.42, mat: paperOuterMat },
  // Soft translucent inner vellum collar
  { rTop: 1.12, rBot: 0.20, h: 2.02, arc: 1.55, rotY: Math.PI + 0.32, y: 0.36, mat: paperInnerMat },
  { rTop: 1.12, rBot: 0.20, h: 2.02, arc: 1.55, rotY: Math.PI - 0.32, y: 0.36, mat: paperInnerMat },
  // Lower front wrap hugging below the front blooms
  { rTop: 0.92, rBot: 0.22, h: 1.38, arc: 2.25, rotY: 0.0, y: 0.08, mat: paperOuterMat },
];

sheetConfigs.forEach((cfg) => {
  const sheet = createWrapSheet(cfg.rTop, cfg.rBot, cfg.h, cfg.arc, cfg.mat);
  sheet.rotation.y = cfg.rotY;
  sheet.position.y = cfg.y;
  wrappingGroup.add(sheet);
});

// Lower handle skirt below the ribbon waist
const lowerSkirtGeo = new THREE.CylinderGeometry(0.24, 0.56, 1.05, 24, 4, true);
const lowerSkirt = new THREE.Mesh(lowerSkirtGeo, paperOuterMat);
lowerSkirt.position.y = -0.88;
lowerSkirt.castShadow = true;
lowerSkirt.receiveShadow = true;
wrappingGroup.add(lowerSkirt);

bouquetGroup.add(wrappingGroup);

// Satin Ribbon Collar & Sculpted 3D Bow at waist (y = -0.35)
const ribbonGroup = new THREE.Group();
ribbonGroup.position.y = -0.35;

const collarGeo = new THREE.CylinderGeometry(0.265, 0.255, 0.2, 32, 1, true);
const collarMesh = new THREE.Mesh(collarGeo, ribbonMat);
collarMesh.castShadow = true;
ribbonGroup.add(collarMesh);

// Bow knot in front (+Z)
const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), ribbonMat);
knot.position.set(0, 0, 0.275);
knot.scale.set(1.15, 0.9, 0.85);
ribbonGroup.add(knot);

// Two sculpted satin bow loops
function createBowLoop(side) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.27),
    new THREE.Vector3(side * 0.24, 0.16, 0.36),
    new THREE.Vector3(side * 0.44, 0.05, 0.31),
    new THREE.Vector3(side * 0.28, -0.14, 0.33),
    new THREE.Vector3(0, -0.02, 0.27),
  ]);
  const tube = new THREE.TubeGeometry(curve, 24, 0.068, 8, false);
  // Flatten into a satin ribbon look
  tube.scale(1.0, 1.0, 0.42);
  const mesh = new THREE.Mesh(tube, ribbonMat);
  mesh.position.z = 0.16;
  mesh.castShadow = true;
  return mesh;
}
ribbonGroup.add(createBowLoop(-1));
ribbonGroup.add(createBowLoop(1));

// Two gracefully flowing ribbon tails
function createRibbonTail(side, len) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.04, -0.02, 0.27),
    new THREE.Vector3(side * 0.16, -len * 0.35, 0.36),
    new THREE.Vector3(side * 0.11, -len * 0.72, 0.31),
    new THREE.Vector3(side * 0.22, -len, 0.39),
  ]);
  const geo = new THREE.TubeGeometry(curve, 20, 0.052, 6, false);
  geo.scale(1.0, 1.0, 0.22);
  const mesh = new THREE.Mesh(geo, ribbonMat);
  mesh.position.z = 0.21;
  mesh.castShadow = true;
  return mesh;
}
ribbonGroup.add(createRibbonTail(-1, 0.92));
ribbonGroup.add(createRibbonTail(1, 1.08));

bouquetGroup.add(ribbonGroup);

// Soft ground shadow receiver beneath bouquet
const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12),
  new THREE.ShadowMaterial({ opacity: 0.14 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -1.85;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// ============================================================================
// Floating Ambient Sparkles / Pollen Motes & Falling 3D Petals
// ============================================================================
const moteCount = 90;
const moteGeo = new THREE.BufferGeometry();
const motePositions = new Float32Array(moteCount * 3);
const motePhases = new Float32Array(moteCount);

for (let i = 0; i < moteCount; i++) {
  const r = 1.4 + Math.random() * 3.4;
  const theta = Math.random() * Math.PI * 2;
  motePositions[i * 3] = Math.cos(theta) * r;
  motePositions[i * 3 + 1] = -1.2 + Math.random() * 4.5;
  motePositions[i * 3 + 2] = Math.sin(theta) * r;
  motePhases[i] = Math.random() * Math.PI * 2;
}
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));

// Soft circular glow texture for motes
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 245, 225, 1)');
  grad.addColorStop(0.35, 'rgba(255, 225, 195, 0.65)');
  grad.addColorStop(1, 'rgba(255, 210, 190, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

const moteMat = new THREE.PointsMaterial({
  size: 0.11,
  map: createGlowTexture(),
  transparent: true,
  opacity: 0.55,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const motes = new THREE.Points(moteGeo, moteMat);
scene.add(motes);

// Falling 3D Petals system
const fallingPetals = [];
const fallingPetalGeo = createPetalGeometry({
  width: 0.16,
  height: 0.21,
  cup: 0.04,
  curl: 0.08,
  segU: 6,
  segV: 6,
});

function spawnFallingPetals(count = 28, burst = false) {
  const palette = PALETTES[currentPaletteKey.value];
  for (let i = 0; i < count; i++) {
    const color =
      palette.petalParticles[
        Math.floor(Math.random() * palette.petalParticles.length)
      ];
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.45,
      sheen: 0.6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const mesh = new THREE.Mesh(fallingPetalGeo, mat);
    const radius = burst ? 0.3 + Math.random() * 2.5 : 0.8 + Math.random() * 2.8;
    const angle = Math.random() * Math.PI * 2;
    mesh.position.set(
      Math.cos(angle) * radius,
      burst ? 2.6 + Math.random() * 2.4 : -1.0 + Math.random() * 5.0,
      Math.sin(angle) * radius
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    const s = 0.7 + Math.random() * 0.65;
    mesh.scale.setScalar(s);
    scene.add(mesh);

    fallingPetals.push({
      mesh,
      vy: 0.0065 + Math.random() * 0.0085,
      swayAmp: 0.004 + Math.random() * 0.008,
      swayFreq: 0.8 + Math.random() * 1.4,
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 0.025,
        (Math.random() - 0.5) * 0.03,
        (Math.random() - 0.5) * 0.02
      ),
      phase: Math.random() * Math.PI * 2,
      loop: !burst,
    });
  }
}

// Start with 14 gentle ambient drifting petals
spawnFallingPetals(14, false);

// ============================================================================
// Palette Switching & Lighting Modes
// ============================================================================
function applyPalette(key) {
  const palette = PALETTES[key];
  if (!palette) return;
  currentPaletteKey.value = key;

  ['primary', 'secondary', 'accent'].forEach((role) => {
    const colors = palette[role];
    paletteMaterials[role].forEach((mat, idx) => {
      const hex = colors[idx % colors.length];
      const targetColor = new THREE.Color(hex);
      const hsl = {};
      targetColor.getHSL(hsl);
      const sf = mat.userData.shadeFactor ?? 1.0;
      targetColor.setHSL(
        hsl.h,
        THREE.MathUtils.clamp(hsl.s * (sf < 1 ? 1.08 : 0.96), 0, 1),
        THREE.MathUtils.clamp(hsl.l * sf, 0.08, 0.95)
      );
      mat.color.copy(targetColor);
    });
  });

  paperOuterMat.color.setHex(palette.paperOuter);
  paperInnerMat.color.setHex(palette.paperInner);
  ribbonMat.color.setHex(palette.ribbon);

  // Update looping ambient petals to match new palette
  fallingPetals.forEach((p, idx) => {
    if (p.loop) {
      p.mesh.material.color.setHex(
        palette.petalParticles[idx % palette.petalParticles.length]
      );
    }
  });
}

let isTwilight = false;
function toggleLightingMode() {
  isTwilight = !isTwilight;
  document.body.classList.toggle('theme-twilight', isTwilight);
  document.body.classList.toggle('theme-day', !isTwilight);

  const label = document.getElementById('label-lighting');
  const icon = document.getElementById('icon-lighting');

  if (isTwilight) {
    label.textContent = 'Daylight';
    icon.innerHTML =
      '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
    hemiLight.intensity = 0.42;
    hemiLight.color.setHex(0x6b5b95);
    hemiLight.groundColor.setHex(0x1b1224);
    keyLight.intensity = 1.15;
    keyLight.color.setHex(0xffc99e);
    rimLight.intensity = 1.65;
    rimLight.color.setHex(0xb49cff);
    fillLight.intensity = 0.55;
    twilightGlow.intensity = 2.4;
    moteMat.opacity = 0.95;
    moteMat.size = 0.16;
  } else {
    label.textContent = 'Twilight';
    icon.innerHTML =
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    hemiLight.intensity = 1.15;
    hemiLight.color.setHex(0xfff7f2);
    hemiLight.groundColor.setHex(0xd9b8b0);
    keyLight.intensity = 2.1;
    keyLight.color.setHex(0xfff6eb);
    rimLight.intensity = 1.15;
    rimLight.color.setHex(0xffd6e0);
    fillLight.intensity = 0.9;
    twilightGlow.intensity = 0.0;
    moteMat.opacity = 0.55;
    moteMat.size = 0.11;
  }
}

// ============================================================================
// Raycasting: Click a Flower for a Wish
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

const wishToast = document.getElementById('wish-toast');
const wishTextEl = document.getElementById('wish-text');
let wishTimeout = null;

function showWish(text) {
  wishTextEl.textContent = text;
  wishToast.classList.add('visible');
  if (wishTimeout) clearTimeout(wishTimeout);
  wishTimeout = setTimeout(() => {
    wishToast.classList.remove('visible');
  }, 4600);
}

function getIntersectedFlower(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveFlowers, true);
  if (hits.length > 0) {
    return hits[0].object.userData.flowerRoot || null;
  }
  return null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  const flower = getIntersectedFlower(e.clientX, e.clientY);
  container.classList.toggle('hovering-flower', Boolean(flower));
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  // Ignore drags; trigger only on deliberate taps/clicks
  if (Math.hypot(dx, dy) > 6) return;

  const flower = getIntersectedFlower(e.clientX, e.clientY);
  if (flower) {
    flower.userData.pulse = 1.0;
    showWish(flower.userData.wish);
  }
});

// ============================================================================
// UI Controls Wiring
// ============================================================================
document.querySelectorAll('.pill[data-palette]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document
      .querySelectorAll('.pill[data-palette]')
      .forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyPalette(btn.dataset.palette);
  });
});

document.getElementById('btn-petals').addEventListener('click', () => {
  spawnFallingPetals(34, true);
});

document.getElementById('btn-lighting').addEventListener('click', () => {
  toggleLightingMode();
});

const btnSpin = document.getElementById('btn-spin');
btnSpin.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  btnSpin.classList.toggle('active-toggle', controls.autoRotate);
  btnSpin.setAttribute('aria-pressed', String(controls.autoRotate));
});

// ============================================================================
// TV Girl — Lovers Rock Native HTML5 Audio Player (iOS / Android / Vercel Ready)
// ============================================================================
const bgAudio = document.getElementById('bg-audio');
const btnMusicToggle = document.getElementById('btn-music-toggle');
const iconMusicPlay = document.getElementById('icon-music-play');
const iconMusicPause = document.getElementById('icon-music-pause');

bgAudio.volume = 0.75;

function updateMusicUI(playing) {
  btnMusicToggle.classList.toggle('playing', playing);
  iconMusicPlay.hidden = playing;
  iconMusicPause.hidden = !playing;
  btnMusicToggle.setAttribute(
    'aria-label',
    playing ? 'Pause Lovers Rock by TV Girl' : 'Play Lovers Rock by TV Girl'
  );
}

async function toggleMusic() {
  if (bgAudio.paused) {
    try {
      await bgAudio.play();
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  } else {
    bgAudio.pause();
    updateMusicUI(false);
  }
}

bgAudio.addEventListener('play', () => updateMusicUI(true));
bgAudio.addEventListener('pause', () => updateMusicUI(false));
btnMusicToggle.addEventListener('click', toggleMusic);

// ============================================================================
// 4-Photo Polaroid Gallery Lightbox
// ============================================================================
const GALLERY_PHOTOS = [
  { src: 'us1.jpg', caption: 'partners in crime ♡' },
  { src: 'us2.jpg', caption: 'late night vibes ♡' },
  { src: 'us3.jpg', caption: 'cozy together ♡' },
  { src: 'us4.jpg', caption: 'my favorite person ♡' },
];

let galleryIdx = 0;
const polaroidStack = document.getElementById('polaroid-stack');
const photoLightbox = document.getElementById('photo-lightbox');
const btnCloseLightbox = document.getElementById('btn-close-lightbox');
const btnGalleryPrev = document.getElementById('btn-gallery-prev');
const btnGalleryNext = document.getElementById('btn-gallery-next');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxDots = document.getElementById('lightbox-dots');

GALLERY_PHOTOS.forEach((_, idx) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'lightbox-dot';
  dot.setAttribute('aria-label', `View photo ${idx + 1}`);
  dot.addEventListener('click', () => setGalleryIndex(idx));
  lightboxDots.appendChild(dot);
});

function setGalleryIndex(idx) {
  galleryIdx = (idx + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
  const item = GALLERY_PHOTOS[galleryIdx];
  lightboxImg.src = item.src;
  lightboxCaption.textContent = item.caption;
  lightboxDots.querySelectorAll('.lightbox-dot').forEach((d, i) => {
    d.classList.toggle('active', i === galleryIdx);
  });
}

function openLightbox(startIdx = 0) {
  setGalleryIndex(startIdx);
  photoLightbox.hidden = false;
  requestAnimationFrame(() => photoLightbox.classList.add('open'));
}

function closeLightbox() {
  photoLightbox.classList.remove('open');
  setTimeout(() => {
    photoLightbox.hidden = true;
  }, 280);
}

polaroidStack.addEventListener('click', () => openLightbox(0));
btnCloseLightbox.addEventListener('click', closeLightbox);
btnGalleryPrev.addEventListener('click', () => setGalleryIndex(galleryIdx - 1));
btnGalleryNext.addEventListener('click', () => setGalleryIndex(galleryIdx + 1));
photoLightbox.addEventListener('click', (e) => {
  if (e.target === photoLightbox) closeLightbox();
});

// Touch swipe support for phone photo gallery
let touchStartX = 0;
photoLightbox.addEventListener(
  'touchstart',
  (e) => {
    touchStartX = e.changedTouches[0].clientX;
  },
  { passive: true }
);
photoLightbox.addEventListener(
  'touchend',
  (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) {
      setGalleryIndex(galleryIdx + (dx < 0 ? 1 : -1));
    }
  },
  { passive: true }
);

// ============================================================================
// Couple Memory Mini-Game ("Match Us ♡")
// ============================================================================
const GAME_PAIRS = [
  { id: 'us1', type: 'photo', src: 'us1.jpg', label: 'Us 1' },
  { id: 'us2', type: 'photo', src: 'us2.jpg', label: 'Us 2' },
  { id: 'us3', type: 'photo', src: 'us3.jpg', label: 'Us 3' },
  { id: 'us4', type: 'photo', src: 'us4.jpg', label: 'Us 4' },
  { id: 'music', type: 'symbol', emoji: '🎵', label: 'Lovers Rock' },
  { id: 'rose', type: 'symbol', emoji: '🌹', label: 'For Yuliia' },
];

const gameModal = document.getElementById('game-modal');
const btnGame = document.getElementById('btn-game');
const btnCloseGame = document.getElementById('btn-close-game');
const btnGameRestart = document.getElementById('btn-game-restart');
const btnPlayAgain = document.getElementById('btn-play-again');
const gameGrid = document.getElementById('game-grid');
const gamePairsEl = document.getElementById('game-pairs');
const gameMovesEl = document.getElementById('game-moves');
const gameTimeEl = document.getElementById('game-time');
const gameWinEl = document.getElementById('game-win');
const winSummaryEl = document.getElementById('win-summary');

let flippedCards = [];
let matchedPairs = 0;
let movesCount = 0;
let lockBoard = false;
let gameSeconds = 0;
let gameTimer = null;

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function stopGameTimer() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
}

function startGameTimer() {
  stopGameTimer();
  gameTimer = setInterval(() => {
    gameSeconds += 1;
    gameTimeEl.textContent = formatTime(gameSeconds);
  }, 1000);
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initMemoryGame() {
  stopGameTimer();
  flippedCards = [];
  matchedPairs = 0;
  movesCount = 0;
  lockBoard = false;
  gameSeconds = 0;

  gamePairsEl.textContent = `0 / ${GAME_PAIRS.length}`;
  gameMovesEl.textContent = '0';
  gameTimeEl.textContent = '0:00';
  gameWinEl.hidden = true;
  gameGrid.innerHTML = '';

  const deck = shuffleArray([...GAME_PAIRS, ...GAME_PAIRS]);

  deck.forEach((item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'mem-card';
    card.dataset.pairId = item.id;
    card.setAttribute('aria-label', 'Memory card');

    const frontContent =
      item.type === 'photo'
        ? `<img src="${item.src}" alt="${item.label}" />`
        : `<div class="mem-card-symbol"><span class="emoji">${item.emoji}</span><span class="label">${item.label}</span></div>`;

    card.innerHTML = `
      <span class="mem-card-inner">
        <span class="mem-card-face mem-card-back">♡</span>
        <span class="mem-card-face mem-card-front">${frontContent}</span>
      </span>
    `;

    card.addEventListener('click', () => handleCardFlip(card));
    gameGrid.appendChild(card);
  });
}

function handleCardFlip(card) {
  if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) {
    return;
  }

  if (movesCount === 0 && flippedCards.length === 0 && !gameTimer) {
    startGameTimer();
  }

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    movesCount += 1;
    gameMovesEl.textContent = String(movesCount);
    lockBoard = true;

    const [first, second] = flippedCards;
    if (first.dataset.pairId === second.dataset.pairId) {
      first.classList.add('matched');
      second.classList.add('matched');
      matchedPairs += 1;
      gamePairsEl.textContent = `${matchedPairs} / ${GAME_PAIRS.length}`;
      flippedCards = [];
      lockBoard = false;

      if (matchedPairs === GAME_PAIRS.length) {
        stopGameTimer();
        winSummaryEl.textContent = `Matched all ${GAME_PAIRS.length} pairs in ${movesCount} moves (${formatTime(gameSeconds)}) — best duo ever.`;
        gameWinEl.hidden = false;
        spawnFallingPetals(42, true);
      }
    } else {
      setTimeout(() => {
        first.classList.remove('flipped');
        second.classList.remove('flipped');
        flippedCards = [];
        lockBoard = false;
      }, 780);
    }
  }
}

function openGameModal() {
  initMemoryGame();
  gameModal.hidden = false;
  requestAnimationFrame(() => gameModal.classList.add('open'));
}

function closeGameModal() {
  stopGameTimer();
  gameModal.classList.remove('open');
  setTimeout(() => {
    gameModal.hidden = true;
  }, 280);
}

btnGame.addEventListener('click', openGameModal);
btnCloseGame.addEventListener('click', closeGameModal);
btnGameRestart.addEventListener('click', initMemoryGame);
btnPlayAgain.addEventListener('click', initMemoryGame);
gameModal.addEventListener('click', (e) => {
  if (e.target === gameModal) closeGameModal();
});

window.addEventListener('keydown', (e) => {
  if (!photoLightbox.hidden) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') setGalleryIndex(galleryIdx - 1);
    if (e.key === 'ArrowRight') setGalleryIndex(galleryIdx + 1);
  } else if (!gameModal.hidden && e.key === 'Escape') {
    closeGameModal();
  }
});

// ============================================================================
// Animation Loop & Resize Handling
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Subtle organic floating & gentle breeze sway of the whole bouquet
  bouquetGroup.position.y = Math.sin(elapsed * 0.9) * 0.055;
  bouquetGroup.rotation.z = Math.sin(elapsed * 0.55) * 0.02;
  bouquetGroup.rotation.x = Math.cos(elapsed * 0.45) * 0.014;

  // Individual flower click pulse animation
  for (const flower of interactiveFlowers) {
    if (flower.userData.pulse > 0.001) {
      flower.userData.pulse = Math.max(0, flower.userData.pulse - dt * 2.2);
      const bounce = Math.sin(flower.userData.pulse * Math.PI) * 0.16;
      flower.scale.setScalar(flower.userData.baseScale * (1 + bounce));
    }
  }

  // Drift glowing motes / fireflies
  const posAttr = moteGeo.attributes.position;
  for (let i = 0; i < moteCount; i++) {
    const phase = motePhases[i];
    let y = posAttr.getY(i) + 0.0032;
    if (y > 3.5) y = -1.2;
    posAttr.setY(i, y);
    posAttr.setX(i, posAttr.getX(i) + Math.sin(elapsed * 0.6 + phase) * 0.0015);
  }
  posAttr.needsUpdate = true;

  // Update falling 3D petals
  for (let i = fallingPetals.length - 1; i >= 0; i--) {
    const p = fallingPetals[i];
    p.mesh.position.y -= p.vy;
    p.mesh.position.x += Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
    p.mesh.position.z += Math.cos(elapsed * p.swayFreq * 0.8 + p.phase) * p.swayAmp;
    p.mesh.rotation.x += p.rotSpeed.x;
    p.mesh.rotation.y += p.rotSpeed.y;
    p.mesh.rotation.z += p.rotSpeed.z;

    if (p.mesh.position.y < -2.2) {
      if (p.loop) {
        p.mesh.position.y = 3.8 + Math.random() * 1.4;
      } else {
        scene.remove(p.mesh);
        p.mesh.material.dispose();
        fallingPetals.splice(i, 1);
      }
    }
  }

  // Subtle candle flicker in twilight mode
  if (isTwilight) {
    twilightGlow.intensity = 2.3 + Math.sin(elapsed * 3.2) * 0.25;
  }

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  fitCameraToViewport(false);
});

// Hide loader smoothly once first frame renders
requestAnimationFrame(() => {
  animate();
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 350);
});
