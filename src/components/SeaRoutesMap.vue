<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type * as LeafletNS from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { feature } from 'topojson-client';
import {
  Anchor,
  ArrowLeftRight,
  Compass,
  Crosshair,
  MapPin,
  Moon,
  Route as RouteIcon,
  Search,
  ShieldAlert,
  Shuffle,
  Target,
} from 'lucide-vue-next';
import {
  CHOKEPOINTS,
  OCEAN_LABELS,
  PORTS,
  PRESET_ROUTES,
  type ChokepointInfo,
  type PortCategory,
  type PortInfo,
} from '../data/portsAndRoutes';
import {
  computeSeaRoute,
  greatCirclePoint,
  haversineNm,
  initialBearingDeg,
  type RoutingVia,
} from '../utils/seaRouter';

type MapStyle = 'vector-ecdis' | 'esri-ocean' | 'osm-standard';
type MapMode = 'explore' | 'measure' | 'drill';

const fromPortId = ref<string>('vizhinjam');
const toPortId = ref<string>('rotterdam');
const routingVia = ref<RoutingVia>('auto');
const speedKnots = ref<number>(16);
const useGreatCircle = ref<boolean>(true);
const mapStyle = ref<MapStyle>('vector-ecdis');
const showAllPorts = ref<boolean>(true);
const showChokepoints = ref<boolean>(true);
const showOceanLabels = ref<boolean>(true);
const showDayNight = ref<boolean>(false);
const portFilter = ref<'all' | 'india' | 'india-private'>('all');
const mapMode = ref<MapMode>('explore');

// Search state
const searchQuery = ref<string>('');
const searchFocused = ref<boolean>(false);

// Measure mode state
const measurePts = ref<[number, number][]>([]);
const measureResult = computed(() => {
  if (measurePts.value.length < 2) return null;
  const a = measurePts.value[0]!;
  const b = measurePts.value[1]!;
  const nm = Math.round(haversineNm(a[0], a[1], b[0], b[1]));
  const km = Math.round(nm * 1.852);
  const bearing = initialBearingDeg(a[0], a[1], b[0], b[1]).toFixed(1);
  const days = (nm / (speedKnots.value * 24)).toFixed(1);
  return { nm, km, bearing, days };
});

// Port drill game state
const drillActive = ref<boolean>(false);
const drillRound = ref<number>(0);
const drillTotal = 10;
const drillScore = ref<number>(0);
const drillStreak = ref<number>(0);
const drillBestStreak = ref<number>(0);
const drillTarget = ref<PortInfo | null>(null);
const drillFeedback = ref<{ ok: boolean; text: string } | null>(null);
const drillSecondsLeft = ref<number>(20);
const drillDone = ref<boolean>(false);
let drillTimer: ReturnType<typeof setInterval> | null = null;

// Suez vs Cape compare box
const suezVsCape = ref<{
  suezNm: number;
  suezDays: string;
  capeNm: number;
  capeDays: string;
  diffNm: number;
  diffDays: string;
} | null>(null);

const selectedPort = ref<PortInfo | null>(
  PORTS.find((p) => p.id === 'vizhinjam') ?? null
);
const selectedChokepoint = ref<ChokepointInfo | null>(null);

const mapContainer = ref<HTMLElement | null>(null);
let L: typeof LeafletNS;
let map: LeafletNS.Map | null = null;
let tileLayer: LeafletNS.TileLayer | null = null;
let landLayer: LeafletNS.GeoJSON | null = null;
let graticuleLayer: LeafletNS.LayerGroup | null = null;
let nightLayer: LeafletNS.LayerGroup | null = null;
let routeLayerGroup: LeafletNS.LayerGroup | null = null;
let measureLayerGroup: LeafletNS.LayerGroup | null = null;
let portsLayerGroup: LeafletNS.LayerGroup | null = null;
let chokepointsLayerGroup: LeafletNS.LayerGroup | null = null;
let oceansLayerGroup: LeafletNS.LayerGroup | null = null;

const computedRoute = computed(() =>
  computeSeaRoute(fromPortId.value, toPortId.value, routingVia.value, useGreatCircle.value)
);

const searchSuggestions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return [];
  const portMatches = PORTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.region.toLowerCase().includes(q)
  )
    .slice(0, 6)
    .map((p) => ({ kind: 'port' as const, id: p.id, label: p.name, sub: `${p.country} · ${p.code}` }));

  const cpMatches = CHOKEPOINTS.filter(
    (c) => c.name.toLowerCase().includes(q) || c.connects.toLowerCase().includes(q)
  )
    .slice(0, 4)
    .map((c) => ({ kind: 'choke' as const, id: c.id, label: c.name, sub: `${c.type} · ${c.connects}` }));

  return [...cpMatches, ...portMatches].slice(0, 8);
});

const groupedPorts = computed(() => ({
  indiaMajor: PORTS.filter((p) => p.category === 'india-major'),
  indiaPrivate: PORTS.filter((p) => p.category === 'india-private'),
  indiaNotified: PORTS.filter((p) => p.category === 'india-notified'),
  worldHubs: PORTS.filter(
    (p) => p.category === 'world-hub' || p.category === 'bunkering-energy'
  ),
}));

const filteredDirectoryPorts = computed(() => {
  if (portFilter.value === 'india') return PORTS.filter((p) => p.country === 'India');
  if (portFilter.value === 'india-private')
    return PORTS.filter((p) => p.country === 'India' && p.category === 'india-private');
  return PORTS;
});

function swapPorts() {
  const tmp = fromPortId.value;
  fromPortId.value = toPortId.value;
  toPortId.value = tmp;
  suezVsCape.value = null;
}

function applyPreset(presetId: string) {
  const p = PRESET_ROUTES.find((r) => r.id === presetId);
  if (!p) return;
  fromPortId.value = p.fromPortId;
  toPortId.value = p.toPortId;
  routingVia.value = p.via;
  suezVsCape.value = null;
  selectedPort.value = PORTS.find((port) => port.id === p.fromPortId) ?? null;
  selectedChokepoint.value = null;
}

function compareSuezVsCape() {
  const rSuez = computeSeaRoute(fromPortId.value, toPortId.value, 'suez', useGreatCircle.value);
  const rCape = computeSeaRoute(fromPortId.value, toPortId.value, 'cape', useGreatCircle.value);
  if (!rSuez || !rCape) return;
  const diffNm = Math.abs(rCape.distanceNm - rSuez.distanceNm);
  suezVsCape.value = {
    suezNm: rSuez.distanceNm,
    suezDays: rSuez.daysAtSpeed(speedKnots.value).toFixed(1),
    capeNm: rCape.distanceNm,
    capeDays: rCape.daysAtSpeed(speedKnots.value).toFixed(1),
    diffNm,
    diffDays: (diffNm / (speedKnots.value * 24)).toFixed(1),
  };
}

function pickRandomPort() {
  const p = PORTS[Math.floor(Math.random() * PORTS.length)]!;
  selectedPort.value = p;
  selectedChokepoint.value = null;
  focusOnCoords(p.lat, p.lng, 6);
}

function onSearchBlur() {
  window.setTimeout(() => {
    searchFocused.value = false;
  }, 180);
}

function pickSearchResult(item: { kind: 'port' | 'choke'; id: string }) {
  searchFocused.value = false;
  searchQuery.value = '';
  if (item.kind === 'port') {
    const p = PORTS.find((x) => x.id === item.id);
    if (p) {
      selectedPort.value = p;
      selectedChokepoint.value = null;
      focusOnCoords(p.lat, p.lng, 6);
    }
  } else {
    const c = CHOKEPOINTS.find((x) => x.id === item.id);
    if (c) {
      selectedChokepoint.value = c;
      selectedPort.value = null;
      focusOnCoords(c.lat, c.lng, 6);
    }
  }
}

function categoryBadge(cat: PortCategory) {
  switch (cat) {
    case 'india-major':
      return { label: 'India Major Port', cls: 'bg-sky-500/15 text-sky-300 border-sky-400/30', color: '#38bdf8' };
    case 'india-private':
      return { label: 'India Private / Adani', cls: 'bg-amber-500/15 text-amber-300 border-amber-400/30', color: '#f59e0b' };
    case 'india-notified':
      return { label: 'India 2026 Mega Project', cls: 'bg-violet-500/15 text-violet-300 border-violet-400/30', color: '#a78bfa' };
    case 'bunkering-energy':
      return { label: 'Bunkering / Oil Hub', cls: 'bg-rose-500/15 text-rose-300 border-rose-400/30', color: '#fb7185' };
    default:
      return { label: 'Global Maritime Hub', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30', color: '#34d399' };
  }
}

function focusOnCoords(lat: number, lng: number, zoom = 6) {
  if (!map) return;
  map.flyTo([lat, lng], zoom, { duration: 0.9 });
}

function shortPortLabel(port: PortInfo): string {
  return port.name
    .replace(/^Port of\s+/i, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+International Seaport$/i, '')
    .replace(/\s*&.*$/, '')
    .split(' / ')[0]!
    .trim();
}

function shortChokepointLabel(name: string): string {
  return name
    .replace(/^Strait of\s+/i, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+Strait$/i, '')
    .trim();
}

function shiftGeoJsonLng(geojson: any, offset: number) {
  const shiftCoords = (coords: any): any =>
    typeof coords[0] === 'number' ? [coords[0] + offset, coords[1]] : coords.map(shiftCoords);
  return {
    ...geojson,
    features: geojson.features.map((f: any) => ({
      ...f,
      geometry: { ...f.geometry, coordinates: shiftCoords(f.geometry.coordinates) },
    })),
  };
}

// --- Port Drill Logic ---
function setMapMode(mode: MapMode) {
  mapMode.value = mode;
  if (mode !== 'measure') {
    measurePts.value = [];
    renderMeasure();
  }
  if (mode === 'drill') {
    startPortDrill();
  } else {
    stopPortDrill();
  }
}

function startPortDrill() {
  drillActive.value = true;
  drillDone.value = false;
  drillRound.value = 0;
  drillScore.value = 0;
  drillStreak.value = 0;
  drillFeedback.value = null;
  if (map) map.setView([18, 42], 2, { animate: true });
  nextDrillRound();
  if (drillTimer) clearInterval(drillTimer);
  drillTimer = setInterval(() => {
    if (!drillActive.value || drillDone.value || drillFeedback.value) return;
    drillSecondsLeft.value--;
    if (drillSecondsLeft.value <= 0 && drillTarget.value) {
      drillStreak.value = 0;
      drillFeedback.value = {
        ok: false,
        text: `Time up! ${drillTarget.value.name} (${drillTarget.value.country})`,
      };
      setTimeout(nextDrillRound, 1500);
    }
  }, 1000);
}

function nextDrillRound() {
  drillFeedback.value = null;
  drillRound.value++;
  if (drillRound.value > drillTotal) {
    drillDone.value = true;
    try {
      const saved = Number(localStorage.getItem('dns_best_port_streak') || '0');
      if (drillBestStreak.value > saved) {
        localStorage.setItem('dns_best_port_streak', String(drillBestStreak.value));
      }
    } catch {}
    return;
  }
  drillSecondsLeft.value = 20;
  const pool = PORTS.filter((p) => p.category !== 'india-notified');
  drillTarget.value = pool[Math.floor(Math.random() * pool.length)]!;
}

function handleDrillPortClick(port: PortInfo) {
  if (!drillActive.value || drillDone.value || drillFeedback.value || !drillTarget.value) return;
  const ok = port.id === drillTarget.value.id;
  if (ok) {
    drillScore.value++;
    drillStreak.value++;
    drillBestStreak.value = Math.max(drillBestStreak.value, drillStreak.value);
    drillFeedback.value = { ok: true, text: `Correct! ${port.name} (${port.country})` };
  } else {
    drillStreak.value = 0;
    drillFeedback.value = {
      ok: false,
      text: `You clicked ${port.name}. Target was ${drillTarget.value.name} (${drillTarget.value.region})`,
    };
  }
  setTimeout(nextDrillRound, 1500);
}

function stopPortDrill() {
  drillActive.value = false;
  drillDone.value = false;
  drillTarget.value = null;
  if (drillTimer) {
    clearInterval(drillTimer);
    drillTimer = null;
  }
  renderPorts();
}

// --- Leaflet Rendering ---
function updateTileLayer() {
  if (!map) return;
  if (tileLayer) {
    map.removeLayer(tileLayer);
    tileLayer = null;
  }
  if (mapStyle.value === 'esri-ocean') {
    tileLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Tiles &copy; Esri &mdash; GEBCO, NOAA', maxZoom: 13 }
    ).addTo(map);
    if (landLayer) landLayer.setStyle({ fillOpacity: 0.08, opacity: 0.25 });
    if (graticuleLayer) graticuleLayer.eachLayer((l: any) => l.setStyle?.({ opacity: 0.15 }));
  } else if (mapStyle.value === 'osm-standard') {
    tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);
    if (landLayer) landLayer.setStyle({ fillOpacity: 0.03, opacity: 0.18 });
    if (graticuleLayer) graticuleLayer.eachLayer((l: any) => l.setStyle?.({ opacity: 0.1 }));
  } else {
    if (landLayer) landLayer.setStyle({ fillOpacity: 0.92, opacity: 0.85 });
    if (graticuleLayer) graticuleLayer.eachLayer((l: any) => l.setStyle?.({ opacity: 0.35 }));
  }
}

function renderNightTerminator() {
  if (!map || !nightLayer) return;
  nightLayer.clearLayers();
  if (!showDayNight.value) return;

  const now = new Date();
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const doy = (now.getTime() - start) / 864e5;
  const RAD = Math.PI / 180;
  const DEG = 180 / Math.PI;
  const decl = -23.44 * Math.cos((2 * Math.PI * (doy + 10)) / 365.24);
  const tanDecl = Math.tan(decl * RAD) || 1e-6;
  const subSolarLon = 180 - (now.getUTCHours() + now.getUTCMinutes() / 60) * 15;

  const poleLat = decl > 0 ? -85 : 85;
  for (const offset of [-360, 0, 360]) {
    const poly: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 4) {
      const lat = Math.max(
        -85,
        Math.min(85, Math.atan(-Math.cos((lon - subSolarLon) * RAD) / tanDecl) * DEG)
      );
      poly.push([lat, lon + offset]);
    }
    poly.push([poleLat, 180 + offset]);
    poly.push([poleLat, -180 + offset]);
    L.polygon(poly, {
      color: 'transparent',
      fillColor: '#020612',
      fillOpacity: 0.42,
      interactive: false,
    }).addTo(nightLayer);
  }
}

function renderOceans() {
  if (!map || !oceansLayerGroup) return;
  oceansLayerGroup.clearLayers();
  if (!showOceanLabels.value) return;

  const isLight = mapStyle.value === 'osm-standard' || mapStyle.value === 'esri-ocean';
  for (const offset of [0, 360]) {
    for (const label of OCEAN_LABELS) {
      const lng = label.lng + offset;
      if (lng < -180 || lng > 360) continue;
      const icon = L.divIcon({
        className: 'ocean-label-icon',
        html: `<div style="pointer-events:none;white-space:nowrap;text-transform:uppercase;letter-spacing:${
          label.kind === 'ocean' ? '0.2em' : '0.12em'
        };font-size:${label.kind === 'ocean' ? '10.5px' : '9px'};font-weight:${
          label.kind === 'ocean' ? '700' : '600'
        };color:${
          isLight ? 'rgba(15,23,42,0.58)' : 'rgba(125,211,252,0.45)'
        };font-style:italic;text-shadow:${
          isLight ? '0 1px 2px rgba(255,255,255,0.65)' : '0 1px 4px rgba(0,0,0,0.45)'
        };transform:translate(-50%,-50%);">${label.name}</div>`,
        iconSize: [0, 0],
      });
      L.marker([label.lat, lng], { icon, interactive: false }).addTo(oceansLayerGroup);
    }
  }
}

function getUnwrappedEndpoints() {
  const seg = computedRoute.value?.segments[0];
  if (!seg || seg.length === 0) return null;
  return { origin: seg[0]!, dest: seg[seg.length - 1]! };
}

function alignLngToRoute(lat: number, lng: number): number {
  const seg = computedRoute.value?.segments[0];
  if (!seg || seg.length === 0) return lng;
  let bestLng = lng;
  let bestScore = Infinity;
  for (const pt of seg) {
    for (const candidate of [lng - 360, lng, lng + 360]) {
      const score = Math.hypot(pt[0] - lat, pt[1] - candidate);
      if (score < bestScore) {
        bestScore = score;
        bestLng = candidate;
      }
    }
  }
  return bestLng;
}

function renderChokepoints() {
  if (!map || !chokepointsLayerGroup) return;
  chokepointsLayerGroup.clearLayers();

  const route = computedRoute.value;
  const activeCpIds = new Set(route?.chokepoints.map((c) => c.id) ?? []);
  const endpoints = getUnwrappedEndpoints();
  const isCompactViewport = (mapContainer.value?.clientWidth ?? 800) < 640;

  let activeIdx = 0;
  for (const cp of CHOKEPOINTS) {
    const isOnRoute = activeCpIds.has(cp.id) && !drillActive.value;
    if (!showChokepoints.value && !isOnRoute) continue;

    const lng = isOnRoute ? alignLngToRoute(cp.lat, cp.lng) : cp.lng;
    const tooCloseToEndpoint =
      endpoints &&
      (Math.hypot(cp.lat - endpoints.origin[0], lng - endpoints.origin[1]) < 4.5 ||
        Math.hypot(cp.lat - endpoints.dest[0], lng - endpoints.dest[1]) < 4.5);

    const dir =
      cp.id === 'babel'
        ? 'right'
        : cp.id === 'suez'
        ? 'left'
        : activeIdx % 2 === 0
        ? 'top'
        : 'bottom';
    if (isOnRoute) activeIdx++;

    const icon = L.divIcon({
      className: 'chokepoint-marker',
      html: isOnRoute
        ? `<div style="transform:translate(-50%,-50%);cursor:pointer;">
            <span style="width:11px;height:11px;background:#f59e0b;border:2px solid #fff;transform:rotate(45deg);box-shadow:0 0 12px rgba(245,158,11,0.9);display:block;"></span>
          </div>`
        : `<div style="transform:translate(-50%,-50%);cursor:pointer;">
            <span style="width:8px;height:8px;background:rgba(245,158,11,0.72);border:1.5px solid #0f172a;transform:rotate(45deg);display:block;"></span>
          </div>`,
      iconSize: [0, 0],
    });

    const marker = L.marker([cp.lat, lng], {
      icon,
      alt: cp.name,
      title: cp.name,
      zIndexOffset: isOnRoute ? 700 : 200,
    });
    const showPerm =
      isOnRoute && !tooCloseToEndpoint && (!isCompactViewport || cp.id !== 'babel');
    if (showPerm) {
      marker.bindTooltip(
        `<span style="font-weight:700;color:#fde68a;font-size:10.5px;">${shortChokepointLabel(cp.name)}</span>`,
        {
          permanent: true,
          direction: dir,
          className: 'nautical-tooltip',
          offset: dir === 'top' ? [0, -8] : dir === 'bottom' ? [0, 8] : dir === 'left' ? [-8, 0] : [8, 0],
        }
      );
    } else {
      marker.bindTooltip(
        `<strong>${cp.name}</strong> (${cp.type})<br/><span style="color:#fbbf24">${cp.connects}</span>`,
        { direction: 'top', className: 'nautical-tooltip', offset: [0, -8] }
      );
    }
    marker.on('click', () => {
      selectedChokepoint.value = cp;
      selectedPort.value = null;
    });
    marker.addTo(chokepointsLayerGroup);
  }
}

function renderPorts() {
  if (!map || !portsLayerGroup) return;
  portsLayerGroup.clearLayers();

  const route = computedRoute.value;
  const enrouteIds = new Set(route?.enroutePorts.map((p) => p.id) ?? []);
  const endpoints = getUnwrappedEndpoints();
  const originOnRight = endpoints ? endpoints.origin[1] >= endpoints.dest[1] : true;

  for (const port of PORTS) {
    const isOrigin = !drillActive.value && route?.fromPort.id === port.id;
    const isDest = !drillActive.value && route?.toPort.id === port.id;
    const isEnroute = !drillActive.value && enrouteIds.has(port.id);

    if (!drillActive.value && !showAllPorts.value && !isOrigin && !isDest && !isEnroute) continue;

    const badge = categoryBadge(port.category);
    const radius = isOrigin || isDest ? 8 : isEnroute ? 6 : port.id === 'vizhinjam' ? 6.5 : 4.5;
    const fill = isOrigin ? '#10b981' : isDest ? '#f97316' : badge.color;

    if (isOrigin || isDest) {
      const coords: [number, number] =
        isOrigin && endpoints
          ? endpoints.origin
          : isDest && endpoints
          ? endpoints.dest
          : [port.lat, port.lng];

      const tagColor = isOrigin ? '#10b981' : '#f97316';
      const dir = isOrigin
        ? originOnRight ? 'left' : 'right'
        : originOnRight ? 'right' : 'left';
      const tagText = `${isOrigin ? 'FROM' : 'TO'}: ${shortPortLabel(port)}`;

      const endpointIcon = L.divIcon({
        className: 'endpoint-pin',
        html: `<div style="transform:translate(-50%,-50%);cursor:pointer;">
          <span class="beacon-pulse" style="width:14px;height:14px;border-radius:9999px;background:${tagColor};border:2.5px solid #ffffff;box-shadow:0 0 16px ${tagColor};display:block;"></span>
        </div>`,
        iconSize: [0, 0],
      });
      const m = L.marker(coords, {
        icon: endpointIcon,
        alt: tagText,
        title: tagText,
        zIndexOffset: 900,
      });
      m.bindTooltip(
        `<span style="font-weight:700;color:#ffffff;font-size:11px;">${tagText}</span>`,
        {
          permanent: true,
          direction: dir,
          offset: dir === 'left' ? [-10, 0] : [10, 0],
          className: 'nautical-tooltip',
        }
      );
      m.on('click', () => {
        selectedPort.value = port;
        selectedChokepoint.value = null;
      });
      m.addTo(portsLayerGroup);
    } else {
      const circle = L.circleMarker([port.lat, port.lng], {
        radius: drillActive.value ? 6 : radius,
        color: port.id === 'vizhinjam' ? '#ffffff' : '#0b1628',
        weight: port.id === 'vizhinjam' ? 2 : 1.5,
        fillColor: fill,
        fillOpacity: 0.92,
      });

      if (!drillActive.value) {
        circle.bindTooltip(
          `<div style="min-width:160px;">
            <div style="font-weight:700;color:#fff;">${port.name} <span style="color:#38bdf8;font-family:monospace;">${port.code}</span></div>
            <div style="color:#cbd5e1;font-size:11px;">${port.country} · Draft: ${port.draftMeters}</div>
          </div>`,
          { direction: 'top', className: 'nautical-tooltip', offset: [0, -6] }
        );
      }

      circle.on('click', () => {
        if (drillActive.value) {
          handleDrillPortClick(port);
        } else {
          selectedPort.value = port;
          selectedChokepoint.value = null;
        }
      });
      circle.addTo(portsLayerGroup);
    }
  }
}

function renderMeasure() {
  if (!map || !measureLayerGroup) return;
  measureLayerGroup.clearLayers();
  if (measurePts.value.length === 0) return;

  for (const pt of measurePts.value) {
    L.circleMarker(pt, {
      radius: 6,
      color: '#0f172a',
      weight: 2,
      fillColor: '#a3e635',
      fillOpacity: 1,
    }).addTo(measureLayerGroup);
  }

  if (measurePts.value.length === 2) {
    const a = measurePts.value[0]!;
    const b = measurePts.value[1]!;
    const gcPts: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const p = greatCirclePoint(a, b, i / 48);
      const prevLng = gcPts.length ? gcPts[gcPts.length - 1]![1] : p[1];
      let lng = p[1];
      while (lng - prevLng > 180) lng -= 360;
      while (lng - prevLng < -180) lng += 360;
      gcPts.push([p[0], lng]);
    }
    L.polyline(gcPts, {
      color: '#a3e635',
      weight: 2.5,
      dashArray: '6 5',
    }).addTo(measureLayerGroup);
  }
}

function renderRoute(fitBounds = true) {
  if (!map || !routeLayerGroup) return;
  routeLayerGroup.clearLayers();
  const route = computedRoute.value;
  if (!route) return;

  const allCoords: [number, number][] = [];
  for (const segment of route.segments) {
    if (segment.length < 2) continue;
    allCoords.push(...segment);
    L.polyline(segment, {
      color: routingVia.value === 'cape' ? '#f59e0b' : '#0ea5e9',
      weight: 7,
      opacity: 0.28,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(routeLayerGroup);

    L.polyline(segment, {
      color: routingVia.value === 'cape' ? '#fbbf24' : '#38bdf8',
      weight: 3,
      opacity: 0.95,
      dashArray: '10 6',
      className: 'sea-route-animated',
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(routeLayerGroup);
  }

  for (const wp of route.waypoints) {
    if (wp.chokepointId) continue;
    const lng = alignLngToRoute(wp.lat, wp.lng);
    L.circleMarker([wp.lat, lng], {
      radius: 2.5,
      color: '#bae6fd',
      weight: 1,
      fillColor: '#0284c7',
      fillOpacity: 0.85,
    })
      .bindTooltip(`${wp.name} (${wp.seaBody})`, {
        direction: 'top',
        className: 'nautical-tooltip',
      })
      .addTo(routeLayerGroup);
  }

  if (fitBounds && allCoords.length >= 2) {
    const bounds = L.latLngBounds(allCoords);
    map.fitBounds(bounds, {
      paddingTopLeft: [70, 55],
      paddingBottomRight: [70, 55],
      maxZoom: 5,
      animate: true,
    });
  }

  renderChokepoints();
  renderPorts();
}

let wrapTimer: ReturnType<typeof setTimeout> | null = null;

onMounted(async () => {
  if (!mapContainer.value) return;
  try {
    drillBestStreak.value = Number(localStorage.getItem('dns_best_port_streak') || '0');
  } catch {}

  const leafletModule = await import('leaflet');
  L = (leafletModule.default ?? leafletModule) as typeof LeafletNS;

  map = L.map(mapContainer.value, {
    center: [16, 62],
    zoom: 3,
    minZoom: 1,
    maxZoom: 12,
    worldCopyJump: false,
    preferCanvas: true,
    zoomControl: true,
  });

  graticuleLayer = L.layerGroup().addTo(map);
  nightLayer = L.layerGroup().addTo(map);
  oceansLayerGroup = L.layerGroup().addTo(map);
  routeLayerGroup = L.layerGroup().addTo(map);
  measureLayerGroup = L.layerGroup().addTo(map);
  chokepointsLayerGroup = L.layerGroup().addTo(map);
  portsLayerGroup = L.layerGroup().addTo(map);

  map.on('click', (e: any) => {
    if (mapMode.value !== 'measure') return;
    if (measurePts.value.length >= 2) measurePts.value = [];
    measurePts.value = [...measurePts.value, [e.latlng.lat, e.latlng.lng]];
    renderMeasure();
  });

  const { default: worldAtlas } = await import('world-atlas/countries-110m.json');
  const countriesGeoJson = feature(worldAtlas as any, (worldAtlas as any).objects.countries);
  landLayer = L.geoJSON(countriesGeoJson as any, {
    style: { color: '#2563eb', weight: 0.7, fillColor: '#0f2744', fillOpacity: 0.92 },
    interactive: false,
  }).addTo(map);

  updateTileLayer();
  renderRoute(true);

  wrapTimer = setTimeout(() => {
    if (!map || !landLayer || !graticuleLayer) return;
    landLayer.addData(shiftGeoJsonLng(countriesGeoJson, -360) as any);
    landLayer.addData(shiftGeoJsonLng(countriesGeoJson, 360) as any);
    for (let lat = -60; lat <= 60; lat += 30) {
      L.polyline([[lat, -360], [lat, 540]], {
        color: lat === 0 ? '#38bdf8' : '#1e3a5f',
        weight: lat === 0 ? 1 : 0.6,
        dashArray: lat === 0 ? '6 4' : '2 4',
        opacity: 0.35,
        interactive: false,
      }).addTo(graticuleLayer);
    }
    for (let lng = -180; lng <= 360; lng += 30) {
      L.polyline([[-75, lng], [80, lng]], {
        color: '#1e3a5f',
        weight: 0.6,
        dashArray: '2 4',
        opacity: 0.35,
        interactive: false,
      }).addTo(graticuleLayer);
    }
    renderNightTerminator();
    renderOceans();
  }, 150);
});

onBeforeUnmount(() => {
  if (wrapTimer) clearTimeout(wrapTimer);
  stopPortDrill();
  if (map) {
    map.remove();
    map = null;
  }
});

watch([fromPortId, toPortId, routingVia, useGreatCircle], () => renderRoute(true));
watch([showAllPorts], () => renderPorts());
watch([showChokepoints], () => renderChokepoints());
watch([showOceanLabels], () => renderOceans());
watch([showDayNight], () => renderNightTerminator());
watch(mapStyle, () => {
  updateTileLayer();
  renderOceans();
});
</script>

<template>
  <div class="space-y-6">
    <!-- Top Route Control Bar -->
    <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-4 sm:p-5 shadow-xl space-y-4">
      <!-- Mode + Search + Quick Actions -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex rounded-xl border border-sky-400/25 bg-[#061020] p-1 gap-1">
          <button
            type="button"
            @click="setMapMode('explore')"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            :class="mapMode === 'explore' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'"
          >
            Explore
          </button>
          <button
            type="button"
            @click="setMapMode('measure')"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1"
            :class="mapMode === 'measure' ? 'bg-lime-400 text-slate-950' : 'text-slate-300 hover:text-white'"
          >
            <Crosshair class="w-3.5 h-3.5" />
            Measure GC
          </button>
          <button
            type="button"
            @click="setMapMode('drill')"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1"
            :class="mapMode === 'drill' ? 'bg-fuchsia-500 text-white' : 'text-slate-300 hover:text-white'"
          >
            <Target class="w-3.5 h-3.5" />
            Port Drill
          </button>
        </div>

        <!-- Port & Chokepoint Search -->
        <div class="relative flex-1 min-w-[210px] max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="searchQuery"
            @focus="searchFocused = true"
            @blur="onSearchBlur"
            type="search"
            placeholder="Search port, strait, canal (e.g. Vizhinjam, Hormuz)..."
            class="w-full rounded-xl border border-sky-400/25 bg-[#061020] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
          <div
            v-if="searchFocused && searchSuggestions.length > 0"
            class="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl border border-sky-400/30 bg-[#0b192e] shadow-2xl overflow-hidden"
          >
            <button
              v-for="item in searchSuggestions"
              :key="`${item.kind}-${item.id}`"
              type="button"
              @mousedown.prevent="pickSearchResult(item)"
              class="w-full text-left px-3 py-2 text-xs hover:bg-sky-500/20 border-b border-slate-800/80 last:border-b-0 flex items-center justify-between gap-2"
            >
              <div>
                <span class="font-bold text-white block">{{ item.label }}</span>
                <span class="text-[11px] text-slate-400">{{ item.sub }}</span>
              </div>
              <span class="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">
                {{ item.kind }}
              </span>
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="pickRandomPort"
            class="px-3 py-1.5 rounded-xl border border-sky-400/25 bg-[#061020] hover:bg-sky-500/15 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
          >
            <Shuffle class="w-3.5 h-3.5 text-sky-400" />
            Surprise Port
          </button>
          <button
            type="button"
            @click="compareSuezVsCape"
            class="px-3 py-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-200"
          >
            Suez vs Cape
          </button>
        </div>
      </div>

      <!-- Origin / Destination / Routing Constraint -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
        <div class="lg:col-span-4">
          <label for="origin-port" class="block text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-1">
            Origin Port (From)
          </label>
          <select
            id="origin-port"
            v-model="fromPortId"
            class="w-full rounded-xl border border-emerald-400/30 bg-[#061020] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
          >
            <optgroup label="India — Private / Adani Ports (2026)">
              <option v-for="p in groupedPorts.indiaPrivate" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.code }})
              </option>
            </optgroup>
            <optgroup label="India — 12 Operational Major Ports">
              <option v-for="p in groupedPorts.indiaMajor" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.code }})
              </option>
            </optgroup>
            <optgroup label="India — 2026 Notified Mega Ports">
              <option v-for="p in groupedPorts.indiaNotified" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.code }})
              </option>
            </optgroup>
            <optgroup label="World Major Ports &amp; Terminals">
              <option v-for="p in groupedPorts.worldHubs" :key="p.id" :value="p.id">
                {{ p.name }} — {{ p.country }} ({{ p.code }})
              </option>
            </optgroup>
          </select>
        </div>

        <div class="lg:col-span-1 flex justify-center">
          <button
            type="button"
            @click="swapPorts"
            title="Swap Origin and Destination"
            class="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-sky-400/25 bg-slate-900 text-sky-300 hover:bg-sky-500/20 hover:text-white transition-colors"
          >
            <ArrowLeftRight class="w-4 h-4" />
          </button>
        </div>

        <div class="lg:col-span-4">
          <label for="dest-port" class="block text-xs font-semibold uppercase tracking-wider text-orange-300 mb-1">
            Destination Port (To)
          </label>
          <select
            id="dest-port"
            v-model="toPortId"
            class="w-full rounded-xl border border-orange-400/30 bg-[#061020] px-3 py-2 text-sm text-white focus:border-orange-400 focus:outline-none"
          >
            <optgroup label="World Major Ports &amp; Terminals">
              <option v-for="p in groupedPorts.worldHubs" :key="p.id" :value="p.id">
                {{ p.name }} — {{ p.country }} ({{ p.code }})
              </option>
            </optgroup>
            <optgroup label="India — Private / Adani Ports (2026)">
              <option v-for="p in groupedPorts.indiaPrivate" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.code }})
              </option>
            </optgroup>
            <optgroup label="India — 12 Operational Major Ports">
              <option v-for="p in groupedPorts.indiaMajor" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.code }})
              </option>
            </optgroup>
            <optgroup label="India — 2026 Notified Mega Ports">
              <option v-for="p in groupedPorts.indiaNotified" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.code }})
              </option>
            </optgroup>
          </select>
        </div>

        <div class="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          <select
            v-model="routingVia"
            aria-label="Routing constraint"
            class="w-full rounded-lg border border-amber-400/30 bg-[#061020] px-2.5 py-2 text-xs text-amber-200 font-medium"
          >
            <option value="auto">Auto — Shortest sea path</option>
            <option value="suez">Force via Suez Canal</option>
            <option value="cape">Force via Cape of Good Hope</option>
            <option value="panama">Force via Panama Canal</option>
            <option value="lombok">Avoid Malacca — via Lombok</option>
            <option value="nsr">Force via Northern Sea Route</option>
          </select>

          <select
            v-model="mapStyle"
            aria-label="Map layer style"
            class="w-full rounded-lg border border-sky-400/20 bg-[#061020] px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="vector-ecdis">ECDIS Vector Chart (Instant)</option>
            <option value="esri-ocean">Esri World Ocean Bathymetry</option>
            <option value="osm-standard">OpenStreetMap (Detailed)</option>
          </select>
        </div>
      </div>

      <!-- Suez vs Cape Comparison Box -->
      <div
        v-if="suezVsCape"
        class="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs text-emerald-100 flex flex-wrap items-center justify-between gap-2"
      >
        <div>
          <strong class="text-emerald-300">Suez vs Cape Comparison (@ {{ speedKnots }} kn):</strong>
          Suez <strong>{{ suezVsCape.suezNm.toLocaleString() }} NM</strong> ({{ suezVsCape.suezDays }} d) ·
          Cape <strong>{{ suezVsCape.capeNm.toLocaleString() }} NM</strong> ({{ suezVsCape.capeDays }} d) ·
          <span class="text-amber-300 font-semibold">
            Difference: {{ suezVsCape.diffNm.toLocaleString() }} NM ({{ suezVsCape.diffDays }} days)
          </span>
        </div>
        <button type="button" @click="suezVsCape = null" class="text-slate-400 hover:text-white">✕</button>
      </div>

      <!-- Preset Classic DNS Exam Routes -->
      <div class="pt-3 border-t border-sky-400/10 flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold text-slate-400 mr-1">DNS Corridors:</span>
        <button
          v-for="preset in PRESET_ROUTES"
          :key="preset.id"
          type="button"
          @click="applyPreset(preset.id)"
          class="px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors"
          :class="
            fromPortId === preset.fromPortId &&
            toPortId === preset.toPortId &&
            routingVia === preset.via
              ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
              : 'bg-slate-900/70 border-slate-700/80 text-slate-300 hover:border-sky-400/40 hover:text-white'
          "
        >
          {{ preset.label }}
        </button>
      </div>
    </div>

    <!-- Main Map + Voyage Brief Grid -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <!-- Map Viewport -->
      <div class="xl:col-span-8 rounded-2xl border border-sky-400/20 bg-[#061325] overflow-hidden shadow-2xl relative">
        <!-- Map Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-sky-400/15 bg-[#081529] text-xs">
          <div class="flex flex-wrap items-center gap-3">
            <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input v-model="showAllPorts" type="checkbox" class="rounded bg-slate-900 text-sky-400" />
              <span>All Ports</span>
            </label>
            <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input v-model="showChokepoints" type="checkbox" class="rounded bg-slate-900 text-amber-400" />
              <span>Chokepoints</span>
            </label>
            <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input v-model="showOceanLabels" type="checkbox" class="rounded bg-slate-900 text-cyan-400" />
              <span>Oceans</span>
            </label>
            <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input v-model="useGreatCircle" type="checkbox" class="rounded bg-slate-900 text-emerald-400" />
              <span>Great-Circle</span>
            </label>
            <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input v-model="showDayNight" type="checkbox" class="rounded bg-slate-900 text-indigo-400" />
              <span class="inline-flex items-center gap-1"><Moon class="w-3 h-3" />Day/Night</span>
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-400">
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>From</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-orange-500"></span>To</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>Adani/Private</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-sky-400"></span>India Major</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rotate-45 bg-amber-400 inline-block"></span>Gate</span>
          </div>
        </div>

        <!-- Port Drill HUD Overlay -->
        <div
          v-if="drillActive"
          class="bg-[#091224]/95 border-b border-fuchsia-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div v-if="!drillDone && drillTarget">
            <span class="text-[10px] font-mono uppercase tracking-wider text-fuchsia-300">
              Port Drill · Round {{ drillRound }} / {{ drillTotal }} · {{ drillSecondsLeft }}s left
            </span>
            <h3 class="text-sm sm:text-base font-bold text-white">
              Click on the map: <span class="text-amber-300">{{ drillTarget.name }}</span>
            </h3>
            <p v-if="drillFeedback" class="text-xs mt-0.5" :class="drillFeedback.ok ? 'text-emerald-300' : 'text-rose-300'">
              {{ drillFeedback.text }}
            </p>
          </div>
          <div v-else>
            <span class="text-[10px] font-mono uppercase text-emerald-300">Drill Complete</span>
            <h3 class="text-base font-bold text-white">Final Score: {{ drillScore }} / {{ drillTotal }}</h3>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200">
              Score: <strong class="text-emerald-300">{{ drillScore }}</strong> · Streak: <strong class="text-amber-300">{{ drillStreak }}</strong> (Best {{ drillBestStreak }})
            </span>
            <button
              type="button"
              @click="setMapMode('explore')"
              class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600"
            >
              Exit Drill
            </button>
          </div>
        </div>

        <!-- Measure Mode Banner -->
        <div
          v-if="mapMode === 'measure'"
          class="bg-[#0e1f14]/95 border-b border-lime-400/35 px-4 py-2 text-xs text-lime-200 flex flex-wrap items-center justify-between gap-2"
        >
          <span v-if="measurePts.length === 0">Click any two points on the map to measure Great-Circle distance &amp; initial course.</span>
          <span v-else-if="measurePts.length === 1">Point A placed — click second point on the map.</span>
          <span v-else-if="measureResult">
            <strong>GREAT CIRCLE:</strong> {{ measureResult.nm.toLocaleString() }} NM ({{ measureResult.km.toLocaleString() }} km) ·
            <strong>Initial Course:</strong> {{ measureResult.bearing }}° ·
            <strong>{{ measureResult.days }} days</strong> @ {{ speedKnots }} kn
          </span>
          <button
            v-if="measurePts.length > 0"
            type="button"
            @click="measurePts = []; renderMeasure()"
            class="px-2 py-0.5 rounded bg-slate-900 border border-lime-400/30 text-lime-200"
          >
            Clear
          </button>
        </div>

        <div ref="mapContainer" class="w-full h-[460px] sm:h-[540px] lg:h-[600px] relative z-0"></div>
      </div>

      <!-- Right Sidebar: Voyage Analysis & Selected Entity -->
      <div class="xl:col-span-4 space-y-4">
        <div v-if="computedRoute" class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/95 p-4 sm:p-5 space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-[11px] uppercase tracking-wider font-semibold text-sky-400">Computed Sea Route</p>
              <h2 class="text-base sm:text-lg font-bold text-white mt-0.5">
                {{ computedRoute.fromPort.name }} → {{ computedRoute.toPort.name }}
              </h2>
            </div>
            <RouteIcon class="w-5 h-5 text-sky-400 shrink-0 mt-1" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div class="rounded-xl bg-[#061020] border border-sky-400/15 p-2.5">
              <span class="block text-[10px] uppercase text-slate-400">Distance</span>
              <span class="text-base font-bold text-sky-300 font-mono">{{ computedRoute.distanceNm.toLocaleString() }} NM</span>
            </div>
            <div class="rounded-xl bg-[#061020] border border-sky-400/15 p-2.5">
              <span class="block text-[10px] uppercase text-slate-400">Kilometres</span>
              <span class="text-base font-bold text-white font-mono">{{ computedRoute.distanceKm.toLocaleString() }}</span>
            </div>
            <div class="rounded-xl bg-[#061020] border border-sky-400/15 p-2.5">
              <span class="block text-[10px] uppercase text-slate-400">@ {{ speedKnots }} kn</span>
              <span class="text-base font-bold text-emerald-300 font-mono">{{ computedRoute.daysAtSpeed(speedKnots) }} d</span>
            </div>
          </div>

          <div>
            <label for="route-speed" class="flex justify-between text-[11px] text-slate-300 mb-1">
              <span>Service Speed</span>
              <strong class="font-mono text-sky-300">{{ speedKnots }} knots</strong>
            </label>
            <input id="route-speed" v-model.number="speedKnots" type="range" min="8" max="26" step="0.5" class="w-full accent-sky-400" />
          </div>

          <!-- Seas & Oceans Crossed -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
              <Compass class="w-3.5 h-3.5 text-cyan-400" />
              Oceans &amp; Seas in Order
            </h3>
            <div class="flex flex-wrap items-center gap-1.5">
              <template v-for="(sea, idx) in computedRoute.seaBodies" :key="`${sea}-${idx}`">
                <span class="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-[11px] font-medium text-cyan-200">
                  {{ sea }}
                </span>
                <span v-if="idx < computedRoute.seaBodies.length - 1" class="text-slate-500 text-xs">→</span>
              </template>
            </div>
          </div>

          <!-- Chokepoints Passed -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
              <ShieldAlert class="w-3.5 h-3.5 text-amber-400" />
              Chokepoints &amp; Canals ({{ computedRoute.chokepoints.length }})
            </h3>
            <div v-if="computedRoute.chokepoints.length === 0" class="text-xs text-slate-400 italic">
              Direct open-ocean passage (no major strait/canal gate).
            </div>
            <div v-else class="space-y-1.5">
              <button
                v-for="cp in computedRoute.chokepoints"
                :key="cp.id"
                type="button"
                @click="selectedChokepoint = cp; selectedPort = null; focusOnCoords(cp.lat, cp.lng, 6)"
                class="w-full text-left rounded-xl border border-amber-400/25 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 transition-colors"
              >
                <div class="flex items-center justify-between text-xs font-semibold text-amber-200">
                  <span>{{ cp.name }}</span>
                  <span class="text-[10px] uppercase px-1.5 py-0.5 rounded bg-amber-500/20">{{ cp.widthOrLength.split('·')[0] }}</span>
                </div>
                <p class="text-[11px] text-slate-300 mt-0.5">{{ cp.connects }}</p>
              </button>
            </div>
          </div>

          <!-- Clickable Passage Leg Itinerary -->
          <div v-if="computedRoute.legs.length > 0">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Passage Itinerary (Click leg to fly)
            </h3>
            <div class="max-h-44 overflow-y-auto rounded-xl border border-slate-800 bg-[#061020] divide-y divide-slate-800/70">
              <button
                v-for="(leg, i) in computedRoute.legs"
                :key="i"
                type="button"
                @click="focusOnCoords((leg.from[0] + leg.to[0]) / 2, (leg.from[1] + leg.to[1]) / 2, leg.chokepoint ? 6 : 4)"
                class="w-full text-left px-3 py-2 text-xs hover:bg-sky-500/10 flex items-center justify-between gap-2"
                :class="leg.chokepoint ? 'bg-amber-500/5' : ''"
              >
                <span class="truncate" :class="leg.chokepoint ? 'text-amber-300 font-semibold' : 'text-slate-200'">
                  {{ leg.chokepoint ? `◆ ${leg.chokepoint.name}` : `${i + 1}. ${leg.seaBody}` }}
                </span>
                <span class="font-mono text-[11px] text-sky-400 shrink-0">{{ Math.round(leg.nm).toLocaleString() }} NM</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Inspector Card -->
        <div
          v-if="selectedPort"
          class="rounded-2xl border border-sky-400/25 bg-[#0d1c33] p-4 sm:p-5 space-y-2.5"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <span
                class="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border mb-1.5"
                :class="categoryBadge(selectedPort.category).cls"
              >
                {{ categoryBadge(selectedPort.category).label }}
              </span>
              <h3 class="text-base font-bold text-white">{{ selectedPort.name }}</h3>
              <p class="text-xs text-slate-400">
                {{ selectedPort.region }} · {{ selectedPort.country }} ·
                <span class="font-mono text-sky-300">{{ selectedPort.code || '—' }}</span>
              </p>
            </div>
            <button
              type="button"
              @click="focusOnCoords(selectedPort.lat, selectedPort.lng, 7)"
              class="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/30 text-xs text-sky-300 hover:bg-sky-500/25 shrink-0"
            >
              Zoom
            </button>
          </div>
          <p class="text-xs text-slate-200"><strong class="text-sky-300">Max Draft:</strong> {{ selectedPort.draftMeters }}</p>
          <p class="text-xs text-slate-200"><strong class="text-sky-300">Specialty:</strong> {{ selectedPort.specialty }}</p>
          <div class="rounded-xl bg-[#061020] border border-sky-400/15 p-3 text-xs text-slate-300 leading-relaxed">
            <strong class="text-amber-300">DNS Exam Fact:</strong> {{ selectedPort.dnsFact }}
          </div>
          <div class="flex gap-2 pt-1">
            <button
              type="button"
              @click="fromPortId = selectedPort.id"
              class="flex-1 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              Set FROM
            </button>
            <button
              type="button"
              @click="toPortId = selectedPort.id"
              class="flex-1 py-1.5 rounded-lg bg-orange-500/15 border border-orange-400/30 text-xs font-semibold text-orange-300 hover:bg-orange-500/25"
            >
              Set TO
            </button>
          </div>
        </div>

        <div
          v-else-if="selectedChokepoint"
          class="rounded-2xl border border-amber-400/30 bg-[#181611]/90 p-4 sm:p-5 space-y-2"
        >
          <span class="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
            Strategic {{ selectedChokepoint.type }} · ~{{ selectedChokepoint.tradeSharePct }}% Sea Trade
          </span>
          <h3 class="text-base font-bold text-white">{{ selectedChokepoint.name }}</h3>
          <p class="text-xs text-amber-200"><strong>Connects:</strong> {{ selectedChokepoint.connects }}</p>
          <p class="text-xs text-slate-300"><strong>Dimensions:</strong> {{ selectedChokepoint.widthOrLength }}</p>
          <p class="text-xs text-slate-300"><strong>Bordering:</strong> {{ selectedChokepoint.bordering }}</p>
          <p class="text-xs text-slate-300"><strong>Bypass:</strong> {{ selectedChokepoint.bypass }}</p>
          <p class="text-xs text-slate-200 leading-relaxed">{{ selectedChokepoint.significance }}</p>
        </div>
      </div>
    </div>

    <!-- Canals Comparison Section (Suez vs Panama vs Kiel vs Corinth) -->
    <section class="rounded-2xl border border-amber-400/20 bg-[#0b1628]/90 p-4 sm:p-6 space-y-5">
      <div>
        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">Canals &amp; Artificial Waterways</span>
        <h2 class="text-lg sm:text-xl font-bold text-white mt-0.5">
          Suez Canal (Sea-Level) vs Panama Canal (Lock-Operated)
        </h2>
        <p class="text-xs text-slate-300 mt-0.5">
          Understanding sea-level vs lock elevation explains Suezmax, Panamax, Neopanamax, and why drought affects Panama draft.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="rounded-xl border border-sky-400/20 bg-[#061020] p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-white">Suez Canal · Egypt</h3>
            <span class="text-[11px] font-mono text-amber-300">193 km · Opened 17 Nov 1869</span>
          </div>
          <svg viewBox="0 0 420 120" class="w-full rounded-lg border border-slate-800 bg-[#040d1a]" role="img" aria-label="Suez sea-level canal profile">
            <rect x="0" y="55" width="420" height="45" fill="#0e4a6f" />
            <line x1="0" y1="55" x2="420" y2="55" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4" />
            <polygon points="30,50 75,50 70,58 35,58" fill="#f59e0b" />
            <rect x="44" y="42" width="14" height="8" fill="#f8fafc" />
            <text x="12" y="22" fill="#94a3b8" font-size="10" font-family="monospace">SEA LEVEL — NO LOCKS (12–16 h convoy)</text>
            <text x="275" y="22" fill="#34d399" font-size="10" font-family="monospace">~12% WORLD TRADE</text>
            <text x="12" y="114" fill="#64748b" font-size="9" font-family="monospace">PORT SAID (MED)</text>
            <text x="335" y="114" fill="#64748b" font-size="9" font-family="monospace">SUEZ (RED SEA)</text>
          </svg>
          <p class="text-xs text-slate-300">
            Sea-level, lock-free waterway joining the Mediterranean and Red Sea; saves 8–12 days vs the Cape of Good Hope. Exam note: <em>Ever Given</em> grounded 23–29 March 2021.
          </p>
        </div>

        <div class="rounded-xl border border-sky-400/20 bg-[#061020] p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-white">Panama Canal · Panama</h3>
            <span class="text-[11px] font-mono text-amber-300">82 km · Opened 15 Aug 1914</span>
          </div>
          <svg viewBox="0 0 420 120" class="w-full rounded-lg border border-slate-800 bg-[#040d1a]" role="img" aria-label="Panama 6-lock profile">
            <rect x="0" y="84" width="60" height="36" fill="#0e4a6f" />
            <rect x="360" y="84" width="60" height="36" fill="#0e4a6f" />
            <path d="M60 120V84h30V72h30V60h30V48h120v12h30v12h30v12h30v36z" fill="#0f2744" stroke="#1e4976" />
            <rect x="150" y="34" width="120" height="14" fill="#0ea5e9" opacity="0.65" />
            <text x="165" y="26" fill="#38bdf8" font-size="9.5" font-family="monospace">GATUN LAKE +26 m</text>
            <text x="60" y="79" fill="#fbbf24" font-size="8.5" font-family="monospace">GATUN ×3</text>
            <text x="242" y="66" fill="#fbbf24" font-size="8.5" font-family="monospace">MIGUEL/MIRAFLORES ×3</text>
            <text x="6" y="102" fill="#64748b" font-size="9" font-family="monospace">ATLANTIC</text>
            <text x="368" y="102" fill="#64748b" font-size="9" font-family="monospace">PACIFIC</text>
          </svg>
          <p class="text-xs text-slate-300">
            6 lock chambers lift ships 26 m into freshwater Gatun Lake (drought limits draft!). Neopanamax (2016 locks): 366 × 51.2 m × ~15.2 m draft. Trick fact: <strong>Pacific entrance (Balboa) lies EAST of Atlantic entrance (Colón)</strong>!
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div class="rounded-xl bg-[#061020] border border-slate-800 p-3.5">
          <strong class="text-white block mb-1">Suez vs Panama Quick Facts</strong>
          <p class="text-slate-300">Suez: 193 km · No locks · 12–16 h · Suezmax (~20.1 m draft)</p>
          <p class="text-slate-300 mt-1">Panama: 82 km · 6 locks · 8–10 h · Panamax / Neopanamax</p>
        </div>
        <div class="rounded-xl bg-[#061020] border border-slate-800 p-3.5 flex flex-col justify-between gap-2">
          <div>
            <strong class="text-white block mb-1">Kiel Canal · Germany (98 km)</strong>
            <p class="text-slate-300">Brunsbüttel (North Sea) to Kiel-Holtenau (Baltic). Saves ~250 NM around Jutland; busiest artificial waterway by ship count.</p>
          </div>
          <button type="button" @click="focusOnCoords(54.15, 9.6, 6)" class="self-start text-sky-400 font-semibold hover:underline">
            Locate on chart →
          </button>
        </div>
        <div class="rounded-xl bg-[#061020] border border-slate-800 p-3.5 flex flex-col justify-between gap-2">
          <div>
            <strong class="text-white block mb-1">Corinth Canal · Greece (6.4 km)</strong>
            <p class="text-slate-300">Only 21 m wide (1893)—suitable for small craft/coasters, NOT large merchant ships. Saves ~320 NM around Peloponnese.</p>
          </div>
          <button type="button" @click="focusOnCoords(37.93, 22.98, 7)" class="self-start text-sky-400 font-semibold hover:underline">
            Locate on chart →
          </button>
        </div>
      </div>
    </section>

    <!-- India 2026 & Global Ports Quick Reference Directory -->
    <section class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/80 p-4 sm:p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 class="text-lg font-bold text-white flex items-center gap-2">
            <MapPin class="w-5 h-5 text-sky-400" />
            2026 Verified Ports Directory ({{ PORTS.length }} Ports · Incl. Complete Adani Network)
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            Includes Vizhinjam (Kerala), Mundra, Hazira, Kattupalli, Karaikal, Krishnapatnam, Gangavaram, Gopalpur, Dhamra, all 12 Major Ports + Vadhavan &amp; Galathea Bay.
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            @click="portFilter = 'india'"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
            :class="portFilter === 'india' ? 'bg-sky-500/20 border-sky-400/40 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
          >
            All India ({{ PORTS.filter((p) => p.country === 'India').length }})
          </button>
          <button
            type="button"
            @click="portFilter = 'india-private'"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
            :class="portFilter === 'india-private' ? 'bg-amber-500/20 border-amber-400/40 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
          >
            Adani / Private ({{ PORTS.filter((p) => p.country === 'India' && p.category === 'india-private').length }})
          </button>
          <button
            type="button"
            @click="portFilter = 'all'"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
            :class="portFilter === 'all' ? 'bg-sky-500/20 border-sky-400/40 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
          >
            Global ({{ PORTS.length }})
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        <button
          v-for="port in filteredDirectoryPorts"
          :key="port.id"
          type="button"
          @click="selectedPort = port; selectedChokepoint = null; focusOnCoords(port.lat, port.lng, 7)"
          class="text-left rounded-xl border border-sky-400/15 bg-[#061020]/90 hover:border-sky-400/50 hover:bg-[#0d1c33] p-3.5 transition-all flex flex-col justify-between gap-2"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-1">
              <span
                class="text-[10px] font-semibold px-1.5 py-0.5 rounded border"
                :class="categoryBadge(port.category).cls"
              >
                {{ categoryBadge(port.category).label }}
              </span>
              <span class="font-mono text-[11px] text-sky-400">{{ port.code || '—' }}</span>
            </div>
            <h3 class="text-sm font-bold text-white leading-snug">{{ port.name }}</h3>
            <p class="text-[11px] text-slate-400 mt-0.5">{{ port.region }}, {{ port.country }}</p>
            <p class="text-xs text-slate-300 mt-2 line-clamp-2">{{ port.specialty }}</p>
          </div>
          <div class="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Draft: <strong class="text-slate-200">{{ port.draftMeters }}</strong></span>
            <span class="text-sky-400 font-medium">Focus →</span>
          </div>
        </button>
      </div>
    </section>
  </div>
</template>
