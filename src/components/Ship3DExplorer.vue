<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type * as ThreeNS from 'three';
import type { OrbitControls as OrbitControlsType } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Compass,
  Eye,
  Lightbulb,
  RotateCcw,
  Ruler,
  Ship,
  Sparkles,
  Target,
} from 'lucide-vue-next';
import {
  SHIP_DIMENSIONS,
  SHIP_PARTS,
  SHIP_TYPES,
  type ShipHullType,
  type ShipPart,
} from '../data/shipData';

const canvasHost = ref<HTMLElement | null>(null);
const hullType = ref<ShipHullType>('container');
const loaMeters = ref<number>(294);
const beamMeters = ref<number>(32.3);
const draftMeters = ref<number>(11.5);
const channelDepthMeters = ref<number>(15.0);

const selectedPart = ref<ShipPart>(
  SHIP_PARTS.find((p) => p.id === 'bridge') ?? SHIP_PARTS[0]!
);
const activeCategory = ref<string>('All');
const showLabels = ref<boolean>(true);
const nightMode = ref<boolean>(false);
const cutawayMode = ref<boolean>(false);
const wireframeMode = ref<boolean>(false);
const explodePct = ref<number>(0);
const activeSubTab = ref<'parts' | 'types' | 'dimensions'>('parts');

// Point-at-part 3D drill state
const partDrillActive = ref<boolean>(false);
const partDrillTarget = ref<ShipPart | null>(null);
const partDrillRound = ref<number>(0);
const partDrillScore = ref<number>(0);
const partDrillMsg = ref<string>('');

const projectedPins = ref<
  { id: string; num: number; name: string; x: number; y: number; visible: boolean; isInternal: boolean }[]
>([]);

const categories = [
  'All',
  'Hull',
  'Deck',
  'Cargo',
  'Superstructure',
  'Navigation',
  'Safety',
  'Machinery',
  'Internal',
];

const ukcMeters = computed(() => Number((channelDepthMeters.value - draftMeters.value).toFixed(1)));

const canalFitBadges = computed(() => [
  {
    name: 'Panamax',
    ok: loaMeters.value <= 294.1 && beamMeters.value <= 32.3 && draftMeters.value <= 12.04,
    limit: '294×32.3×12 m',
  },
  {
    name: 'Neopanamax',
    ok: loaMeters.value <= 366 && beamMeters.value <= 51.25 && draftMeters.value <= 15.2,
    limit: '366×51.2×15.2 m',
  },
  {
    name: 'Suezmax',
    ok: draftMeters.value <= 20.1 && beamMeters.value <= 77.5,
    limit: 'Draft ≤20.1 m',
  },
  {
    name: 'Malaccamax',
    ok: draftMeters.value <= 20.5,
    limit: 'Draft ≤20.5 m',
  },
  {
    name: 'Vizhinjam',
    ok: draftMeters.value <= 20.0,
    limit: '18–20 m natural',
  },
]);

const visibleShipParts = computed(() =>
  SHIP_PARTS.filter(
    (p) => !p.applicableHulls || p.applicableHulls.includes(hullType.value)
  )
);

const filteredParts = computed(() =>
  activeCategory.value === 'All'
    ? visibleShipParts.value
    : visibleShipParts.value.filter((p) => p.category === activeCategory.value)
);

let THREE!: typeof ThreeNS;
let renderer: ThreeNS.WebGLRenderer | null = null;
let scene: ThreeNS.Scene | null = null;
let camera: ThreeNS.PerspectiveCamera | null = null;
let controls: OrbitControlsType | null = null;
let animFrame = 0;
let radarMesh: ThreeNS.Object3D | null = null;
let ambientLight: ThreeNS.AmbientLight | null = null;
let dirLight: ThreeNS.DirectionalLight | null = null;
let waterMesh: ThreeNS.Mesh | null = null;
let shipGroup: ThreeNS.Group | null = null;
let hullMeshes: ThreeNS.Mesh[] = [];
let superGroup: ThreeNS.Group | null = null;
let cargoGroup: ThreeNS.Group | null = null;
let navLightPoints: { parent: ThreeNS.Object3D; light: ThreeNS.PointLight }[] = [];
let hotspotMeshes: { part: ShipPart; mesh: ThreeNS.Mesh }[] = [];
let renderScheduled = false;
let scheduleRender: () => void = () => {};
let hostWidth = 800;
let hostHeight = 520;
let disposed = false;
const unmountCleanups: (() => void)[] = [];

const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

let camTween: {
  startPos: ThreeNS.Vector3;
  endPos: ThreeNS.Vector3;
  startTarget: ThreeNS.Vector3;
  endTarget: ThreeNS.Vector3;
  progress: number;
} | null = null;

function flyTo(pos: [number, number, number], target: [number, number, number]) {
  if (!camera || !controls || !THREE) return;
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...target),
    progress: 0,
  };
  scheduleRender();
}

function selectPart(part: ShipPart) {
  if (partDrillActive.value && partDrillTarget.value) {
    const ok = part.id === partDrillTarget.value.id;
    if (ok) {
      partDrillScore.value++;
      partDrillMsg.value = `Correct! ${part.name}`;
    } else {
      partDrillMsg.value = `That was ${part.name}. Target: ${partDrillTarget.value.name}`;
    }
    selectedPart.value = part;
    setTimeout(nextPartDrill, 1300);
    return;
  }
  selectedPart.value = part;
  const [px, py, pz] = part.position;
  const [ox, oy, oz] = part.cameraOffset;
  flyTo([px + ox, py + oy, pz + oz], [px, py, pz]);
}

function resetCamera() {
  const isMobile = hostWidth < 640;
  flyTo(isMobile ? [13.5, 6.2, 13.8] : [10.5, 5.2, 10.5], [0, 1.0, 0]);
}

function setPresetView(view: 'full' | 'bow' | 'bridge' | 'stern' | 'under') {
  if (view === 'full') resetCamera();
  if (view === 'bow') flyTo([10.2, 3.0, 4.8], [5.2, 0.7, 0]);
  if (view === 'bridge') flyTo([-0.4, 4.8, 5.5], [-3.6, 2.7, 0]);
  if (view === 'stern') flyTo([-10.2, 2.5, 4.8], [-5.2, 0.6, 0]);
  if (view === 'under') flyTo([4.0, -2.5, 7.5], [0, -0.3, 0]);
}

function syncNightLights() {
  for (const item of navLightPoints) {
    if (nightMode.value) {
      if (item.light.parent !== item.parent) item.parent.add(item.light);
      item.light.intensity = 4.8;
    } else if (item.light.parent) {
      item.parent.remove(item.light);
    }
  }
}

function toggleNightMode() {
  nightMode.value = !nightMode.value;
  if (!scene || !ambientLight || !dirLight || !waterMesh || !THREE) return;
  if (nightMode.value) {
    scene.background = new THREE.Color(0x020712);
    scene.fog = new THREE.FogExp2(0x020712, 0.025);
    ambientLight.intensity = 0.32;
    dirLight.intensity = 0.42;
    (waterMesh.material as ThreeNS.MeshBasicMaterial).color.setHex(0x031124);
  } else {
    scene.background = new THREE.Color(0x071529);
    scene.fog = new THREE.FogExp2(0x071529, 0.02);
    ambientLight.intensity = 0.85;
    dirLight.intensity = 1.5;
    (waterMesh.material as ThreeNS.MeshBasicMaterial).color.setHex(0x0a2e52);
  }
  syncNightLights();
  scheduleRender();
}

function startPartDrill() {
  partDrillActive.value = true;
  partDrillRound.value = 0;
  partDrillScore.value = 0;
  partDrillMsg.value = '';
  resetCamera();
  nextPartDrill();
}

function nextPartDrill() {
  partDrillMsg.value = '';
  partDrillRound.value++;
  if (partDrillRound.value > 8) {
    partDrillActive.value = false;
    try {
      const prev = Number(localStorage.getItem('dns_best_ship_drill') || '0');
      if (partDrillScore.value > prev) {
        localStorage.setItem('dns_best_ship_drill', String(partDrillScore.value));
      }
    } catch {}
    return;
  }
  const pool = visibleShipParts.value.filter((p) => p.category !== 'Internal');
  partDrillTarget.value = pool[Math.floor(Math.random() * pool.length)]!;
}

function applyHullVisualFlags() {
  if (!THREE) return;
  for (const m of hullMeshes) {
    const mat = m.material as ThreeNS.MeshLambertMaterial;
    mat.transparent = cutawayMode.value;
    mat.opacity = cutawayMode.value ? 0.25 : 1;
    mat.depthWrite = !cutawayMode.value;
    mat.wireframe = wireframeMode.value;
    mat.needsUpdate = true;
  }
  if (shipGroup) {
    const lenScale = loaMeters.value / 294;
    const beamScale = beamMeters.value / 32.3;
    const draftOffset = -(draftMeters.value - 11.5) * 0.035;
    shipGroup.scale.set(
      THREE.MathUtils.clamp(lenScale, 0.72, 1.25),
      1,
      THREE.MathUtils.clamp(beamScale, 0.75, 1.45)
    );
    shipGroup.position.y = draftOffset;
  }
  if (superGroup) superGroup.position.y = explodePct.value * 0.018;
  if (cargoGroup) cargoGroup.position.y = explodePct.value * 0.012;
}

function rebuildShipGeometry() {
  if (!shipGroup || !THREE) return;
  while (shipGroup.children.length > 0) {
    shipGroup.remove(shipGroup.children[0]!);
  }
  hullMeshes = [];
  navLightPoints = [];
  hotspotMeshes = [];
  radarMesh = null;

  const hullDarkMat = new THREE.MeshLambertMaterial({
    color: hullType.value === 'tanker' ? 0x28131a : 0x16243b,
  });
  const antifoulRedMat = new THREE.MeshLambertMaterial({ color: 0x9e2a2b });
  const deckMat = new THREE.MeshLambertMaterial({
    color: hullType.value === 'tanker' ? 0x6b2c2c : 0x2a5c4e,
  });
  const whiteSuperMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
  const glassMat = new THREE.MeshLambertMaterial({
    color: 0x38bdf8,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.4,
  });
  const craneYellowMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
  const brassMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const orangeSafetyMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });

  // 1. Main Hull
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-6.2, -1.05);
  hullShape.lineTo(3.6, -1.25);
  hullShape.quadraticCurveTo(5.8, -1.1, 7.0, 0);
  hullShape.quadraticCurveTo(5.8, 1.1, 3.6, 1.25);
  hullShape.lineTo(-6.2, 1.05);
  hullShape.quadraticCurveTo(-6.75, 0.6, -6.75, 0);
  hullShape.quadraticCurveTo(-6.75, -0.6, -6.2, -1.05);

  const lowerHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.75,
    curveSegments: 5,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 1,
  });
  lowerHullGeo.rotateX(-Math.PI / 2);
  const lowerHull = new THREE.Mesh(lowerHullGeo, antifoulRedMat);
  lowerHull.position.y = -0.75;
  shipGroup.add(lowerHull);
  hullMeshes.push(lowerHull);

  const upperDepth = hullType.value === 'car' ? 1.85 : 0.9;
  const upperHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: upperDepth,
    curveSegments: 5,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 1,
  });
  upperHullGeo.rotateX(-Math.PI / 2);
  const upperHull = new THREE.Mesh(
    upperHullGeo,
    hullType.value === 'car' ? whiteSuperMat.clone() : hullDarkMat
  );
  upperHull.position.y = 0.02;
  shipGroup.add(upperHull);
  hullMeshes.push(upperHull);

  const deckGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.05, curveSegments: 5, bevelEnabled: false });
  deckGeo.rotateX(-Math.PI / 2);
  const mainDeck = new THREE.Mesh(deckGeo, deckMat);
  mainDeck.position.y = hullType.value === 'car' ? 1.9 : 0.94;
  mainDeck.scale.set(0.97, 1, 0.95);
  shipGroup.add(mainDeck);
  hullMeshes.push(mainDeck);

  // Bulbous bow
  const bulbGeo = new THREE.SphereGeometry(0.42, 14, 10);
  bulbGeo.scale(2.1, 0.85, 0.75);
  const bulb = new THREE.Mesh(bulbGeo, antifoulRedMat);
  bulb.position.set(6.85, -0.38, 0);
  shipGroup.add(bulb);
  hullMeshes.push(bulb);

  // Forecastle
  const focsleShape = new THREE.Shape();
  focsleShape.moveTo(4.2, -1.05);
  focsleShape.quadraticCurveTo(5.9, -0.85, 6.95, 0);
  focsleShape.quadraticCurveTo(5.9, 0.85, 4.2, 1.05);
  focsleShape.closePath();
  const focsleGeo = new THREE.ExtrudeGeometry(focsleShape, { depth: 0.35, curveSegments: 5, bevelEnabled: false });
  focsleGeo.rotateX(-Math.PI / 2);
  const focsle = new THREE.Mesh(focsleGeo, hullDarkMat);
  focsle.position.y = hullType.value === 'car' ? 1.9 : 0.95;
  shipGroup.add(focsle);
  hullMeshes.push(focsle);

  // Windlass & Anchors
  const windlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.9, 12), craneYellowMat);
  windlass.rotation.x = Math.PI / 2;
  windlass.position.set(5.35, hullType.value === 'car' ? 2.4 : 1.45, 0);
  shipGroup.add(windlass);

  for (const zSign of [-1, 1]) {
    const anchor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.1), brassMat);
    anchor.position.set(5.75, 0.72, zSign * 0.88);
    anchor.rotation.z = -0.3;
    shipGroup.add(anchor);
  }

  // Foremast + Forward Masthead Light
  const foremast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.5, 10), whiteSuperMat);
  foremast.position.set(4.6, hullType.value === 'car' ? 2.95 : 2.0, 0);
  shipGroup.add(foremast);
  const fwdLightBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  fwdLightBulb.position.set(4.6, hullType.value === 'car' ? 3.7 : 2.75, 0);
  shipGroup.add(fwdLightBulb);
  const fwdPoint = new THREE.PointLight(0xffffff, 4.8, 5);
  fwdPoint.position.copy(fwdLightBulb.position);
  navLightPoints.push({ parent: shipGroup, light: fwdPoint });

  // --- CARGO CONFIG PER SHIP TYPE ---
  cargoGroup = new THREE.Group();
  const holdXs = [2.9, 1.3, -0.3, -1.7];

  if (hullType.value === 'container') {
    const cColors = [0x0284c7, 0xdc2626, 0x059669, 0xd97706, 0x475569];
    const containerMats = cColors.map((color) => new THREE.MeshLambertMaterial({ color }));
    const hatchGeo = new THREE.BoxGeometry(1.25, 0.25, 1.75);
    const hatchMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const boxGeo = new THREE.BoxGeometry(1.12, 0.34, 0.48);
    holdXs.forEach((hx, idx) => {
      const hatch = new THREE.Mesh(hatchGeo, hatchMat);
      hatch.position.set(hx, 1.08, 0);
      cargoGroup!.add(hatch);
      for (let row = -1; row <= 1; row++) {
        const tiers = idx === 1 ? 3 : 2;
        for (let l = 0; l < tiers; l++) {
          const box = new THREE.Mesh(
            boxGeo,
            containerMats[(idx + row + l + 5) % containerMats.length]!
          );
          box.position.set(hx, 1.38 + l * 0.35, row * 0.54);
          cargoGroup!.add(box);
        }
      }
    });
  } else if (hullType.value === 'bulker' || hullType.value === 'general') {
    const hatchGeo = new THREE.BoxGeometry(1.3, 0.42, 1.75);
    const hatchMat = new THREE.MeshLambertMaterial({ color: 0x7c2d12 });
    holdXs.forEach((hx) => {
      const hatch = new THREE.Mesh(hatchGeo, hatchMat);
      hatch.position.set(hx, 1.15, 0);
      cargoGroup!.add(hatch);
    });
    for (const cx of [2.1, 0.5, -1.0]) {
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.9, 12), craneYellowMat);
      pedestal.position.set(cx, 1.4, 0);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.32, 0.32), craneYellowMat);
      cab.position.set(cx, 1.9, 0);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 0.1), craneYellowMat);
      jib.position.set(cx + 0.55, 2.25, 0);
      jib.rotation.z = 0.42;
      cargoGroup!.add(pedestal, cab, jib);
    }
  } else if (hullType.value === 'tanker') {
    // Catwalk + manifold + deck pipelines
    const catwalk = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.12, 0.36),
      new THREE.MeshLambertMaterial({ color: 0xcbd5e1 })
    );
    catwalk.position.set(0.8, 1.25, 0);
    const pipe1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 6.4, 8),
      new THREE.MeshLambertMaterial({ color: 0x94a3b8 })
    );
    pipe1.rotation.z = Math.PI / 2;
    pipe1.position.set(0.8, 1.05, 0.42);
    const manifold = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 1.85), craneYellowMat);
    manifold.position.set(0.0, 1.2, 0);
    cargoGroup.add(catwalk, pipe1, manifold);
  } else if (hullType.value === 'lng') {
    // 4 Moss spherical domes
    const sphereGeo = new THREE.SphereGeometry(0.74, 20, 14);
    const sphereMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const skirtGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.25, 18);
    const skirtMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    for (const mx of [2.9, 1.3, -0.3, -1.7]) {
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.position.set(mx, 1.38, 0);
      const skirt = new THREE.Mesh(skirtGeo, skirtMat);
      skirt.position.set(mx, 1.02, 0);
      cargoGroup.add(sphere, skirt);
    }
  } else if (hullType.value === 'car') {
    // Stern quarter ramp
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.85), craneYellowMat);
    ramp.position.set(-6.3, 1.15, 0.95);
    ramp.rotation.z = -0.35;
    cargoGroup.add(ramp);
  }
  shipGroup.add(cargoGroup);

  // --- SUPERSTRUCTURE / BRIDGE / MONKEY ISLAND / FUNNEL ---
  superGroup = new THREE.Group();
  const baseY = hullType.value === 'car' ? 0.95 : 0;

  const acc1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 2.0), whiteSuperMat);
  acc1.position.set(-3.7, 1.3 + baseY, 0);
  const acc2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.85), whiteSuperMat);
  acc2.position.set(-3.6, 1.88 + baseY, 0);
  const acc3 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.52, 1.72), whiteSuperMat);
  acc3.position.set(-3.5, 2.4 + baseY, 0);
  const wheelhouse = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 1.7), whiteSuperMat);
  wheelhouse.position.set(-3.4, 2.92 + baseY, 0);
  const bridgeWindows = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.24, 1.62), glassMat);
  bridgeWindows.position.set(-3.38, 2.98 + baseY, 0);
  const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 2.85), whiteSuperMat);
  bridgeWings.position.set(-3.3, 2.75 + baseY, 0);

  const stbdLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  stbdLamp.position.set(-3.2, 2.92 + baseY, 1.42);
  const stbdLight = new THREE.PointLight(0x10b981, 4.8, 4.5);
  stbdLight.position.copy(stbdLamp.position);

  const portLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  portLamp.position.set(-3.2, 2.92 + baseY, -1.42);
  const portLight = new THREE.PointLight(0xef4444, 4.8, 4.5);
  portLight.position.copy(portLamp.position);

  const monkeyDeck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 1.68), whiteSuperMat);
  monkeyDeck.position.set(-3.4, 3.23 + baseY, 0);
  const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.25, 10), whiteSuperMat);
  mainMast.position.set(-3.55, 3.85 + baseY, 0);
  const aftLightBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  aftLightBulb.position.set(-3.55, 4.48 + baseY, 0);
  const aftPoint = new THREE.PointLight(0xffffff, 4.8, 5);
  aftPoint.position.copy(aftLightBulb.position);

  const radarGroup = new THREE.Group();
  radarGroup.position.set(-3.2, 3.55 + baseY, 0);
  const radarPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 8), whiteSuperMat);
  const radarBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.72), whiteSuperMat);
  radarBar.position.y = 0.2;
  radarGroup.add(radarPedestal, radarBar);
  radarMesh = radarGroup;

  const funnelBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 0.7), orangeSafetyMat);
  funnelBase.position.set(-4.75, 2.75 + baseY, 0);
  funnelBase.rotation.z = 0.14;
  const funnelTop = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.72), hullDarkMat);
  funnelTop.position.set(-4.84, 3.45 + baseY, 0);
  funnelTop.rotation.z = 0.14;

  superGroup.add(
    acc1, acc2, acc3, wheelhouse, bridgeWindows, bridgeWings,
    stbdLamp, portLamp,
    monkeyDeck, mainMast, aftLightBulb, radarGroup,
    funnelBase, funnelTop
  );
  navLightPoints.push(
    { parent: superGroup, light: stbdLight },
    { parent: superGroup, light: portLight },
    { parent: superGroup, light: aftPoint }
  );
  syncNightLights();

  for (const zSign of [-1, 1]) {
    const boat = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.55, 6, 10), orangeSafetyMat);
    boat.rotation.z = Math.PI / 2;
    boat.position.set(-4.2, 1.72 + baseY, zSign * 1.18);
    superGroup.add(boat);
  }
  shipGroup.add(superGroup);

  // --- INTERNAL CUTAWAY COMPARTMENTS (Visible through ghost hull) ---
  const engineBlock = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.85, 1.1),
    new THREE.MeshLambertMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.45 })
  );
  engineBlock.position.set(-4.2, 0.2, 0);
  const cargoInternal = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.65, 1.35),
    new THREE.MeshLambertMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35, transparent: true, opacity: 0.55 })
  );
  cargoInternal.position.set(1.2, 0.05, 0);
  const dbTank = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.2, 1.5),
    new THREE.MeshLambertMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.35 })
  );
  dbTank.position.set(0.2, -0.62, 0);
  const thrusterCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 1.15, 12),
    craneYellowMat
  );
  thrusterCyl.rotation.x = Math.PI / 2;
  thrusterCyl.position.set(5.2, -0.42, 0);
  shipGroup.add(engineBlock, cargoInternal, dbTank, thrusterCyl);

  // Poop deck, Propeller, Rudder, Plimsoll
  const poopDeck = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 1.8), hullDarkMat);
  poopDeck.position.set(-5.85, 1.05, 0);
  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 12), brassMat);
  propHub.rotation.z = Math.PI / 2;
  propHub.position.set(-6.35, -0.42, 0);
  shipGroup.add(poopDeck, propHub);
  const bladeGeo = new THREE.BoxGeometry(0.05, 0.36, 0.12);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(bladeGeo, brassMat);
    blade.position.set(-6.35, -0.42, 0);
    blade.rotation.x = (b * Math.PI) / 2;
    shipGroup.add(blade);
  }
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.08), antifoulRedMat);
  rudder.position.set(-6.68, -0.42, 0);
  shipGroup.add(rudder);

  const plimsollMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const plimsollDiscGeo = new THREE.RingGeometry(0.11, 0.15, 16);
  const plimsollBarGeo = new THREE.PlaneGeometry(0.42, 0.045);
  for (const zSign of [-1, 1]) {
    const disc = new THREE.Mesh(plimsollDiscGeo, plimsollMat);
    disc.position.set(0, 0.16, zSign * 1.26);
    const bar = new THREE.Mesh(plimsollBarGeo, plimsollMat);
    bar.position.set(0, 0.16, zSign * 1.265);
    shipGroup.add(disc, bar);
  }

  // Hotspots (shared geometry & invisible material for raycasting)
  const hotspotGeo = new THREE.SphereGeometry(0.28, 10, 8);
  const hotspotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
  hotspotMeshes = visibleShipParts.value.map((part) => {
    const sphere = new THREE.Mesh(hotspotGeo, hotspotMat);
    sphere.position.set(...part.position);
    shipGroup!.add(sphere);
    return { part, mesh: sphere };
  });

  applyHullVisualFlags();
}

onBeforeUnmount(() => {
  disposed = true;
  cancelAnimationFrame(animFrame);
  for (const cleanup of unmountCleanups) cleanup();
  unmountCleanups.length = 0;
  controls?.dispose();
  renderer?.dispose();
  controls = null;
  renderer = null;
  scene = null;
  camera = null;
});

onMounted(async () => {
  if (!canvasHost.value) return;
  const host = canvasHost.value;
  hostWidth = host.clientWidth || 800;
  hostHeight = host.clientHeight || 520;

  // Yield before evaluating Three.js so Vue hydration finishes cleanly without a long task
  await yieldToMain();
  if (disposed || !canvasHost.value) return;

  const threeMod = await import('../utils/shipThreeBundle');
  THREE = threeMod as unknown as typeof ThreeNS;
  const { OrbitControls } = threeMod;
  if (disposed || !canvasHost.value) return;

  await yieldToMain();
  if (disposed) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071529);
  scene.fog = new THREE.FogExp2(0x071529, 0.02);

  camera = new THREE.PerspectiveCamera(44, hostWidth / hostHeight, 0.1, 120);
  if (hostWidth < 640) {
    camera.position.set(13.5, 6.2, 13.8);
  } else {
    camera.position.set(10.5, 5.2, 10.5);
  }

  renderer = new THREE.WebGLRenderer({ antialias: hostWidth >= 768, powerPreference: 'default' });
  renderer.setSize(hostWidth, hostHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  host.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;
  controls.minDistance = 3.2;
  controls.maxDistance = 24;
  controls.maxPolarAngle = Math.PI / 2 + 0.35;
  controls.target.set(0, 1.0, 0);
  controls.addEventListener('change', () => scheduleRender());

  ambientLight = new THREE.AmbientLight(0xdbeafe, 0.85);
  scene.add(ambientLight);
  dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(12, 18, 10);
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
  rimLight.position.set(-10, 8, -12);
  scene.add(rimLight);

  const waterGeo = new THREE.PlaneGeometry(90, 90, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  waterMesh = new THREE.Mesh(
    waterGeo,
    new THREE.MeshBasicMaterial({
      color: 0x0a2e52,
      transparent: true,
      opacity: 0.85,
    })
  );
  waterMesh.position.y = -0.05;
  scene.add(waterMesh);

  const grid = new THREE.GridHelper(32, 20, 0x1e4976, 0x0f2744);
  grid.position.y = -0.03;
  scene.add(grid);

  shipGroup = new THREE.Group();
  scene.add(shipGroup);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  const onPointerDown = (e: PointerEvent) => {
    downPos = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (moved > 6 || !renderer || !camera) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hotspotMeshes.map((h) => h.mesh));
    if (hits.length > 0) {
      const hitMesh = hits[0]!.object;
      const found = hotspotMeshes.find((h) => h.mesh === hitMesh);
      if (found) selectPart(found.part);
    }
  };
  const canvasDom = renderer.domElement;
  canvasDom.addEventListener('pointerdown', onPointerDown, { passive: true });
  canvasDom.addEventListener('pointerup', onPointerUp, { passive: true });

  const onResize = () => {
    if (!canvasHost.value || !renderer || !camera) return;
    hostWidth = canvasHost.value.clientWidth || hostWidth;
    hostHeight = canvasHost.value.clientHeight || hostHeight;
    camera.aspect = hostWidth / hostHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(hostWidth, hostHeight);
    scheduleRender();
  };
  window.addEventListener('resize', onResize, { passive: true });

  unmountCleanups.push(() => {
    window.removeEventListener('resize', onResize);
    canvasDom.removeEventListener('pointerdown', onPointerDown);
    canvasDom.removeEventListener('pointerup', onPointerUp);
  });

  const tempVec = new THREE.Vector3();
  const clock = new THREE.Clock();
  const prevVisibleIds = new Set<string>();

  const renderFrame = () => {
    renderScheduled = false;
    const dt = Math.min(clock.getDelta(), 0.1);
    let keepAnimating = false;

    if (camTween && camera && controls) {
      camTween.progress = Math.min(1, camTween.progress + dt * 1.8);
      const ease = 1 - Math.pow(1 - camTween.progress, 3);
      camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
      controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
      if (camTween.progress >= 1) {
        camTween = null;
      } else {
        keepAnimating = true;
      }
    }

    if (controls?.update()) {
      keepAnimating = true;
    }

    if (radarMesh && keepAnimating) {
      radarMesh.rotation.y += dt * 2.2;
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
      if (showLabels.value && shipGroup) {
        const w = hostWidth;
        const h = hostHeight;
        const rawPins = visibleShipParts.value.map((p, idx) => {
          tempVec.set(
            p.position[0] * shipGroup!.scale.x,
            p.position[1] + shipGroup!.position.y,
            p.position[2] * shipGroup!.scale.z
          );
          tempVec.project(camera!);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const isInternal = p.category === 'Internal';
          const visible =
            (!isInternal || cutawayMode.value) &&
            tempVec.z < 1 &&
            tempVec.z > -1 &&
            x > 24 &&
            x < w - 24 &&
            y > 22 &&
            y < h - 22;
          return {
            id: p.id,
            num: idx + 1,
            name: p.name.split(' (')[0]!,
            x,
            y,
            visible,
            isInternal,
          };
        });

        // Prevent overlapping 2D overlay buttons with hysteresis so boundary pins do not flicker
        const accepted: { x: number; y: number; hw: number; hh: number }[] = [];
        const selectedPin = rawPins.find((pin) => pin.visible && pin.id === selectedPart.value.id);
        if (selectedPin) {
          accepted.push({ x: selectedPin.x, y: selectedPin.y, hw: 86, hh: 16 });
        }
        for (const pin of rawPins) {
          if (!pin.visible || pin.id === selectedPart.value.id) continue;
          const pad = prevVisibleIds.has(pin.id) ? 10 : 18;
          const collides = accepted.some(
            (a) => Math.abs(pin.x - a.x) < a.hw + pad && Math.abs(pin.y - a.y) < a.hh + pad
          );
          if (collides) {
            pin.visible = false;
          } else {
            accepted.push({ x: pin.x, y: pin.y, hw: 14, hh: 14 });
          }
        }
        prevVisibleIds.clear();
        for (const pin of rawPins) {
          if (pin.visible) prevVisibleIds.add(pin.id);
        }
        projectedPins.value = rawPins;
      }
    }

    if (keepAnimating) scheduleRender();
  };

  scheduleRender = () => {
    if (renderScheduled || disposed) return;
    renderScheduled = true;
    animFrame = requestAnimationFrame(renderFrame);
  };

  await yieldToMain();
  if (disposed) return;
  rebuildShipGeometry();

  await yieldToMain();
  if (disposed) return;
  scheduleRender();
});

watch(hullType, () => {
  rebuildShipGeometry();
  scheduleRender();
});
watch([loaMeters, beamMeters, draftMeters, cutawayMode, wireframeMode, explodePct], () => {
  applyHullVisualFlags();
  scheduleRender();
});
watch(showLabels, () => scheduleRender());
</script>

<template>
  <div class="space-y-8">
    <!-- Top Section Tabs -->
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-3">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="activeSubTab = 'parts'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeSubTab === 'parts' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Compass class="w-4 h-4" />
          3D Ship Anatomy ({{ visibleShipParts.length }} Parts)
        </button>
        <button
          type="button"
          @click="activeSubTab = 'types'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeSubTab === 'types' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Ship class="w-4 h-4" />
          10 Major Ship Types
        </button>
        <button
          type="button"
          @click="activeSubTab = 'dimensions'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeSubTab === 'dimensions' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Ruler class="w-4 h-4" />
          Dimensions, UKC &amp; Tonnage
        </button>
      </div>

      <button
        v-if="activeSubTab === 'parts'"
        type="button"
        @click="partDrillActive ? (partDrillActive = false) : startPartDrill()"
        class="px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors inline-flex items-center gap-1.5"
        :class="partDrillActive ? 'bg-fuchsia-500 text-white border-fuchsia-400' : 'bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-200 hover:bg-fuchsia-500/25'"
      >
        <Target class="w-4 h-4" />
        {{ partDrillActive ? 'Exit Point-at-Part Drill' : 'Point-at-the-Part Drill' }}
      </button>
    </div>

    <!-- TAB 1: INTERACTIVE 3D SHIP -->
    <div v-show="activeSubTab === 'parts'" class="space-y-6">
      <!-- Vessel Type, Dimensions & UKC Simulator Strip -->
      <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 items-center">
        <div>
          <label for="hull-type" class="block text-[11px] font-semibold uppercase tracking-wider text-sky-300 mb-1">
            3D Hull Type
          </label>
          <select
            id="hull-type"
            v-model="hullType"
            class="w-full rounded-xl border border-sky-400/30 bg-[#061020] px-3 py-2 text-xs text-white"
          >
            <option value="container">Container Ship (ULCV)</option>
            <option value="bulker">Bulk Carrier (Geared)</option>
            <option value="tanker">Crude Tanker (VLCC)</option>
            <option value="lng">LNG Carrier (Moss Spheres)</option>
            <option value="car">Car Carrier (PCTC)</option>
            <option value="general">General Cargo + Cranes</option>
          </select>
        </div>

        <div>
          <label for="ship-loa" class="flex justify-between text-[11px] text-slate-300 mb-1">
            <span>LOA</span>
            <strong class="font-mono text-sky-300">{{ loaMeters }} m</strong>
          </label>
          <input id="ship-loa" v-model.number="loaMeters" type="range" min="120" max="400" step="2" class="w-full accent-sky-400" />
        </div>

        <div>
          <label for="ship-beam" class="flex justify-between text-[11px] text-slate-300 mb-1">
            <span>Beam</span>
            <strong class="font-mono text-sky-300">{{ beamMeters }} m</strong>
          </label>
          <input id="ship-beam" v-model.number="beamMeters" type="range" min="18" max="62" step="0.5" class="w-full accent-sky-400" />
        </div>

        <div>
          <label for="ship-draft" class="flex justify-between text-[11px] text-slate-300 mb-1">
            <span>Draft</span>
            <strong class="font-mono text-amber-300">{{ draftMeters }} m</strong>
          </label>
          <input id="ship-draft" v-model.number="draftMeters" type="range" min="4" max="23" step="0.1" class="w-full accent-amber-400" />
        </div>

        <div>
          <label for="ship-depth" class="flex justify-between text-[11px] text-slate-300 mb-1">
            <span>Channel Depth</span>
            <strong class="font-mono text-emerald-300">{{ channelDepthMeters }} m</strong>
          </label>
          <input id="ship-depth" v-model.number="channelDepthMeters" type="range" min="5" max="30" step="0.5" class="w-full accent-emerald-400" />
        </div>

        <div class="rounded-xl bg-[#061020] border p-2.5 text-xs" :class="ukcMeters <= 0 ? 'border-rose-500/60' : ukcMeters < 1.5 ? 'border-amber-400/50' : 'border-emerald-400/35'">
          <span class="block text-[10px] uppercase text-slate-400">Under-Keel Clearance (UKC)</span>
          <strong class="text-lg font-mono" :class="ukcMeters <= 0 ? 'text-rose-400' : ukcMeters < 1.5 ? 'text-amber-300' : 'text-emerald-300'">
            {{ ukcMeters }} m
          </strong>
          <span class="block text-[10px] text-slate-400">
            {{ ukcMeters <= 0 ? 'Aground! Increase depth' : ukcMeters < 1.5 ? 'Watch squat allowance' : 'Safe channel transit' }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <!-- 3D Canvas Viewport -->
        <div class="xl:col-span-8 rounded-2xl border border-sky-400/20 bg-[#071529] overflow-hidden shadow-2xl">
          <!-- Controls Bar -->
          <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-sky-400/15 bg-[#0a182e] text-xs">
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" @click="setPresetView('full')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-200 border border-slate-700">
                Full
              </button>
              <button type="button" @click="setPresetView('bow')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-200 border border-slate-700">
                Bow
              </button>
              <button type="button" @click="setPresetView('bridge')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-200 border border-slate-700">
                Bridge
              </button>
              <button type="button" @click="setPresetView('stern')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-200 border border-slate-700">
                Stern
              </button>
              <button type="button" @click="setPresetView('under')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-200 border border-slate-700">
                Underwater
              </button>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                @click="cutawayMode = !cutawayMode"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium"
                :class="cutawayMode ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-300'"
              >
                Cutaway Hull
              </button>
              <button
                type="button"
                @click="wireframeMode = !wireframeMode"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium"
                :class="wireframeMode ? 'bg-violet-500/20 border-violet-400/50 text-violet-200' : 'bg-slate-800 border-slate-700 text-slate-300'"
              >
                Wireframe
              </button>
              <button
                type="button"
                @click="showLabels = !showLabels"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1"
                :class="showLabels ? 'bg-sky-500/20 border-sky-400/40 text-sky-200' : 'bg-slate-800 border-slate-700 text-slate-400'"
              >
                <Eye class="w-3.5 h-3.5" />
                Pins
              </button>
              <button
                type="button"
                @click="toggleNightMode"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1"
                :class="nightMode ? 'bg-amber-500/20 border-amber-400/40 text-amber-200' : 'bg-slate-800 border-slate-700 text-slate-300'"
              >
                <Lightbulb class="w-3.5 h-3.5" />
                {{ nightMode ? 'Night Lights ON' : 'Night Mode' }}
              </button>
              <button
                type="button"
                @click="resetCamera"
                class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                title="Reset 3D View"
              >
                <RotateCcw class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Point at Part Drill HUD -->
          <div
            v-if="partDrillActive && partDrillTarget"
            class="px-4 py-2.5 bg-fuchsia-950/60 border-b border-fuchsia-500/40 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div>
              <span class="font-mono text-fuchsia-300 uppercase">3D Ship Drill · {{ partDrillRound }}/8 · Score {{ partDrillScore }}</span>
              <p class="text-sm font-bold text-white">Click pin for: <span class="text-amber-300">{{ partDrillTarget.name }}</span></p>
              <p v-if="partDrillMsg" class="text-xs text-emerald-300">{{ partDrillMsg }}</p>
            </div>
            <button type="button" @click="partDrillActive = false" class="px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-600">
              Stop
            </button>
          </div>

          <!-- 3D Host + Overlay Pins -->
          <div style="contain: layout style paint;" class="relative w-full h-[380px] sm:h-[470px] lg:h-[520px] select-none overflow-hidden">
            <div ref="canvasHost" class="w-full h-full cursor-grab active:cursor-grabbing"></div>

            <template v-if="showLabels">
              <div
                v-for="pin in projectedPins"
                v-show="pin.visible"
                :key="pin.id"
                :style="{ transform: `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0) translate(-50%, -50%)` }"
                class="absolute left-0 top-0 pointer-events-none"
                :class="selectedPart.id === pin.id && !partDrillActive ? 'z-20' : 'z-10'"
              >
                <button
                  type="button"
                  :title="pin.name"
                  @click="selectPart(visibleShipParts.find((p) => p.id === pin.id)!)"
                  class="pointer-events-auto rounded-full font-bold whitespace-nowrap border transition-[transform,background-color,border-color] duration-150 hover:scale-110 shadow-lg"
                  :class="
                    selectedPart.id === pin.id && !partDrillActive
                      ? 'px-2.5 py-1 text-[11px] bg-sky-500 text-slate-950 border-white'
                      : pin.isInternal
                      ? 'w-6 h-6 flex items-center justify-center text-[10px] bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                      : 'w-6 h-6 flex items-center justify-center text-[10px] bg-[#050c17]/90 text-sky-200 border-sky-400/50'
                  "
                >
                  {{ selectedPart.id === pin.id && !partDrillActive ? `${pin.num} · ${pin.name}` : pin.num }}
                </button>
              </div>
            </template>
          </div>

          <!-- Canal Fit Badges + Explode Slider + Legend -->
          <div class="px-4 py-2.5 border-t border-sky-400/15 bg-[#0a182e] space-y-2 text-[11px]">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="fit in canalFitBadges"
                  :key="fit.name"
                  class="px-2 py-0.5 rounded border font-mono"
                  :class="fit.ok ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-300' : 'bg-rose-500/10 border-rose-400/35 text-rose-300'"
                >
                  {{ fit.name }}: {{ fit.ok ? 'FIT' : 'NO-FIT' }} ({{ fit.limit }})
                </span>
              </div>
              <div class="flex items-center gap-2 min-w-[170px]">
                <label for="ship-explode" class="text-slate-400">Explode:</label>
                <input id="ship-explode" v-model.number="explodePct" type="range" min="0" max="100" class="w-24 accent-sky-400" />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-slate-400">
              <span>Drag to Orbit · Scroll/Pinch to Zoom · Enable Cutaway Hull for internal tanks/engine</span>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-red-950/80 border border-red-500/40 text-red-300">Port = Left (Red)</span>
                <span class="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">Starboard = Right (Green)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Selected Ship Area DNS Viva Card + Parts List -->
        <div class="xl:col-span-4 space-y-4">
          <div class="rounded-2xl border border-sky-400/25 bg-[#0b1628] p-5 space-y-3 shadow-xl">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/30">
                {{ selectedPart.category }}
              </span>
              <Sparkles class="w-4 h-4 text-amber-400" />
            </div>
            <h2 class="text-xl font-bold text-white">{{ selectedPart.name }}</h2>
            <p class="text-sm text-slate-300">{{ selectedPart.summary }}</p>

            <div class="rounded-xl bg-[#061020] border border-amber-400/25 p-3.5">
              <p class="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                DNS Sponsorship Interview Answer
              </p>
              <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {{ selectedPart.dnsInterviewAnswer }}
              </p>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-1">
              <span
                v-for="term in selectedPart.keyTerms"
                :key="term"
                class="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] text-sky-200"
              >
                {{ term }}
              </span>
            </div>
          </div>

          <div class="rounded-2xl border border-sky-400/15 bg-[#0b1628]/80 p-4 space-y-3">
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="cat in categories"
                :key="cat"
                type="button"
                @click="activeCategory = cat"
                class="px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors"
                :class="activeCategory === cat ? 'bg-sky-500/20 border-sky-400/40 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'"
              >
                {{ cat }}
              </button>
            </div>
            <div class="max-h-[260px] overflow-y-auto space-y-1.5 pr-1">
              <button
                v-for="part in filteredParts"
                :key="part.id"
                type="button"
                @click="part.category === 'Internal' ? ((cutawayMode = true), selectPart(part)) : selectPart(part)"
                class="w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2"
                :class="
                  selectedPart.id === part.id
                    ? 'bg-sky-500/20 border-sky-400/50 text-white font-semibold'
                    : 'bg-[#061020] border-slate-800 text-slate-300 hover:border-sky-400/35'
                "
              >
                <span>
                  <strong class="text-sky-400 font-mono mr-1.5">{{ visibleShipParts.findIndex((x) => x.id === part.id) + 1 }}.</strong>
                  {{ part.name }}
                </span>
                <span class="text-[10px] text-sky-400 shrink-0">Inspect →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: 10 SHIP TYPES -->
    <div v-show="activeSubTab === 'types'" style="content-visibility: auto; contain-intrinsic-size: 1px 700px;" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <article
        v-for="ship in SHIP_TYPES"
        :key="ship.id"
        class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-5 flex flex-col justify-between gap-4 hover:border-sky-400/45 transition-colors"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">
              {{ ship.category }}
            </span>
            <span class="text-xs font-mono text-emerald-300 font-semibold">{{ ship.capacityRange }}</span>
          </div>
          <h3 class="text-lg font-bold text-white">{{ ship.name }}</h3>
          <p class="text-xs text-slate-300"><strong class="text-sky-300">Cargo:</strong> {{ ship.cargoCarried }}</p>
          <p class="text-xs text-slate-300"><strong class="text-sky-300">Visual ID:</strong> {{ ship.identifyingFeatures }}</p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="sz in ship.sizeClasses"
              :key="sz"
              class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200"
            >
              {{ sz }}
            </span>
          </div>
        </div>
        <div class="rounded-xl bg-[#061020] border border-amber-400/20 p-3 text-xs text-amber-100">
          <strong class="text-amber-300">DNS Viva Tip:</strong> {{ ship.dnsVivaTip }}
        </div>
      </article>
    </div>

    <!-- TAB 3: DIMENSIONS & TONNAGE -->
    <div v-show="activeSubTab === 'dimensions'" style="content-visibility: auto; contain-intrinsic-size: 1px 420px;" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <article
        v-for="dim in SHIP_DIMENSIONS"
        :key="dim.abbr"
        class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-4 space-y-2"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-white">{{ dim.term }}</h3>
          <span class="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/30 font-mono text-xs font-bold text-sky-300">
            {{ dim.abbr }}
          </span>
        </div>
        <p class="text-xs text-slate-300 leading-relaxed">{{ dim.meaning }}</p>
        <p class="text-[11px] text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-lg p-2">
          {{ dim.examNote }}
        </p>
      </article>
    </div>
  </div>
</template>
