import {
  CHOKEPOINTS,
  PORT_APPROACHES,
  PORTS,
  SEA_EDGES,
  SEA_NODES,
  type ChokepointInfo,
  type PortInfo,
  type SeaNode,
} from '../data/portsAndRoutes';

export type RoutingVia = 'auto' | 'suez' | 'cape' | 'panama' | 'lombok' | 'nsr';

export interface RouteLeg {
  from: [number, number];
  to: [number, number];
  nm: number;
  seaBody: string;
  chokepoint?: ChokepointInfo;
}

export interface ComputedRoute {
  fromPort: PortInfo;
  toPort: PortInfo;
  via: RoutingVia;
  distanceNm: number;
  distanceKm: number;
  daysAtSpeed: (knots: number) => number;
  waypoints: SeaNode[];
  legs: RouteLeg[];
  segments: [number, number][][];
  seaBodies: string[];
  chokepoints: ChokepointInfo[];
  enroutePorts: PortInfo[];
}

const EARTH_RADIUS_NM = 3440.065;
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export function haversineNm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * RAD;
  let dLng = (lng2 - lng1) * RAD;
  if (Math.abs(lng2 - lng1) > 180) {
    const adjusted = lng2 > lng1 ? lng2 - 360 : lng2 + 360;
    dLng = (adjusted - lng1) * RAD;
  }
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function initialBearingDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const p1 = lat1 * RAD;
  const p2 = lat2 * RAD;
  let dLng = lng2 - lng1;
  if (Math.abs(dLng) > 180) dLng = dLng > 0 ? dLng - 360 : dLng + 360;
  const dl = dLng * RAD;
  return (
    (Math.atan2(
      Math.sin(dl) * Math.cos(p2),
      Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)
    ) *
      DEG +
      360) %
    360
  );
}

/**
 * Great-circle interpolation point at fraction t in [0, 1].
 */
export function greatCirclePoint(
  a: [number, number],
  b: [number, number],
  t: number
): [number, number] {
  const p1 = a[0] * RAD;
  const l1 = a[1] * RAD;
  const p2 = b[0] * RAD;
  const l2 = b[1] * RAD;
  const d =
    2 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          Math.sin((p2 - p1) / 2) ** 2 +
            Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2
        )
      )
    );
  if (d < 1e-8) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  const A = Math.sin((1 - t) * d) / Math.sin(d);
  const B = Math.sin(t * d) / Math.sin(d);
  const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2);
  const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2);
  const z = A * Math.sin(p1) + B * Math.sin(p2);
  return [Math.atan2(z, Math.sqrt(x * x + y * y)) * DEG, Math.atan2(y, x) * DEG];
}

const nodeMap = new Map<string, SeaNode>(SEA_NODES.map((n) => [n.id, n]));
const chokepointMap = new Map<string, ChokepointInfo>(CHOKEPOINTS.map((c) => [c.id, c]));

function buildContinuousTrack(points: [number, number][], useGreatCircle: boolean): [number, number][][] {
  if (points.length === 0) return [];
  const out: [number, number][] = [[points[0]![0], points[0]![1]]];

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const dist = haversineNm(a[0], a[1], b[0], b[1]);
    const steps = useGreatCircle ? Math.max(1, Math.ceil(dist / 120)) : 1;

    for (let s = 1; s <= steps; s++) {
      const pt = useGreatCircle ? greatCirclePoint(a, b, s / steps) : b;
      const prevLng = out[out.length - 1]![1];
      let lng = pt[1];
      while (lng - prevLng > 180) lng -= 360;
      while (lng - prevLng < -180) lng += 360;
      out.push([pt[0], lng]);
    }
  }
  return [out];
}

function dijkstraNodes(
  startId: string,
  endId: string,
  banned: Set<string>
): { nodeIds: string[]; edgeSeas: string[] } | null {
  const adj = new Map<string, { to: string; weight: number; seaBody: string }[]>();
  for (const n of SEA_NODES) adj.set(n.id, []);

  for (const edge of SEA_EDGES) {
    const a = nodeMap.get(edge.from);
    const b = nodeMap.get(edge.to);
    if (!a || !b) continue;
    if (
      (banned.has(a.id) && a.id !== startId && a.id !== endId) ||
      (banned.has(b.id) && b.id !== startId && b.id !== endId)
    ) {
      continue;
    }
    const dist = haversineNm(a.lat, a.lng, b.lat, b.lng);
    adj.get(edge.from)?.push({ to: edge.to, weight: dist, seaBody: edge.seaBody });
    adj.get(edge.to)?.push({ to: edge.from, weight: dist, seaBody: edge.seaBody });
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, { id: string; seaBody: string } | null>();
  const unvisited = new Set<string>();

  for (const n of SEA_NODES) {
    dist.set(n.id, Infinity);
    prev.set(n.id, null);
    unvisited.add(n.id);
  }
  dist.set(startId, 0);

  while (unvisited.size > 0) {
    let currId: string | null = null;
    let best = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < best) {
        best = d;
        currId = id;
      }
    }
    if (!currId || best === Infinity || currId === endId) break;
    unvisited.delete(currId);

    for (const edge of adj.get(currId) ?? []) {
      if (!unvisited.has(edge.to)) continue;
      const alt = best + edge.weight;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        prev.set(edge.to, { id: currId, seaBody: edge.seaBody });
      }
    }
  }

  if ((dist.get(endId) ?? Infinity) === Infinity) return null;

  const nodeIds: string[] = [];
  const edgeSeas: string[] = [];
  let cursor: string | null = endId;
  while (cursor) {
    nodeIds.unshift(cursor);
    const p = prev.get(cursor);
    if (p) {
      edgeSeas.unshift(p.seaBody);
      cursor = p.id;
    } else {
      cursor = null;
    }
  }
  return { nodeIds, edgeSeas };
}

export function computeSeaRoute(
  fromPortId: string,
  toPortId: string,
  via: RoutingVia | boolean = 'auto',
  useGreatCircle = true
): ComputedRoute | null {
  const resolvedVia: RoutingVia =
    typeof via === 'boolean' ? (via ? 'cape' : 'auto') : via;

  const fromPort = PORTS.find((p) => p.id === fromPortId);
  const toPort = PORTS.find((p) => p.id === toPortId);
  if (!fromPort || !toPort) return null;

  if (fromPort.id === toPort.id) {
    return {
      fromPort,
      toPort,
      via: resolvedVia,
      distanceNm: 0,
      distanceKm: 0,
      daysAtSpeed: () => 0,
      waypoints: [],
      legs: [],
      segments: [[[fromPort.lat, fromPort.lng]]],
      seaBodies: [fromPort.region],
      chokepoints: [],
      enroutePorts: [],
    };
  }

  const banned = new Set<string>();
  let requiredMid: string | null = null;

  if (resolvedVia === 'cape') {
    for (const n of SEA_NODES) if (n.isSuezCorridor) banned.add(n.id);
  } else if (resolvedVia === 'lombok') {
    for (const n of SEA_NODES) if (n.isMalaccaCorridor) banned.add(n.id);
  } else if (resolvedVia === 'suez') {
    requiredMid = 'wp-suez-mid';
  } else if (resolvedVia === 'panama') {
    requiredMid = 'wp-panama-atlantic';
  } else if (resolvedVia === 'nsr') {
    requiredMid = 'wp-laptev-sea';
  }

  // Ban Arctic NSR unless explicitly requested or either port is Murmansk
  if (resolvedVia !== 'nsr' && fromPort.id !== 'murmansk' && toPort.id !== 'murmansk') {
    for (const n of SEA_NODES) if (n.isArcticNsr) banned.add(n.id);
  }

  const startId = fromPort.nodeId;
  const endId = toPort.nodeId;

  let combined: { nodeIds: string[]; edgeSeas: string[] } | null = null;
  if (requiredMid && startId !== requiredMid && endId !== requiredMid) {
    const leg1 = dijkstraNodes(startId, requiredMid, banned);
    const leg2 = dijkstraNodes(requiredMid, endId, banned);
    if (leg1 && leg2) {
      combined = {
        nodeIds: [...leg1.nodeIds, ...leg2.nodeIds.slice(1)],
        edgeSeas: [...leg1.edgeSeas, ...leg2.edgeSeas],
      };
    }
  } else {
    combined = dijkstraNodes(startId, endId, banned);
  }

  if (!combined) {
    combined = dijkstraNodes(startId, endId, new Set());
  }
  if (!combined) return null;

  const nodePath = combined.nodeIds
    .map((id) => nodeMap.get(id))
    .filter((n): n is SeaNode => Boolean(n));

  const fromApproach = PORT_APPROACHES[fromPort.id] ?? [];
  const toApproach = [...(PORT_APPROACHES[toPort.id] ?? [])].reverse();

  const fullPoints: [number, number][] = [
    [fromPort.lat, fromPort.lng],
    ...fromApproach,
    ...nodePath.map((n): [number, number] => [n.lat, n.lng]),
    ...toApproach,
    [toPort.lat, toPort.lng],
  ];

  // Build legs
  const legs: RouteLeg[] = [];
  let totalNm = 0;
  const nodeStartIdx = 1 + fromApproach.length;
  const nodeEndIdx = nodeStartIdx + nodePath.length;
  for (let i = 1; i < fullPoints.length; i++) {
    const a = fullPoints[i - 1]!;
    const b = fullPoints[i]!;
    const nm = haversineNm(a[0], a[1], b[0], b[1]);
    totalNm += nm;

    const isOriginApproach = i <= nodeStartIdx;
    const isDestApproach = i >= nodeEndIdx;
    const wp = !isOriginApproach && !isDestApproach ? nodePath[i - nodeStartIdx] : undefined;
    const seaBody = isOriginApproach
      ? `Approach ${fromPort.name}`
      : isDestApproach
      ? `Approach ${toPort.name}`
      : wp?.seaBody ?? combined.edgeSeas[i - nodeStartIdx - 1] ?? 'Open Ocean';

    const cp = wp?.chokepointId ? chokepointMap.get(wp.chokepointId) : undefined;
    legs.push({ from: a, to: b, nm, seaBody, chokepoint: cp });
  }

  // Sea bodies crossed (deduplicate consecutive)
  const seaBodies: string[] = [];
  for (const wp of nodePath) {
    if (seaBodies[seaBodies.length - 1] !== wp.seaBody) {
      seaBodies.push(wp.seaBody);
    }
  }

  // Chokepoints passed in order
  const seenCp = new Set<string>();
  const chokepoints: ChokepointInfo[] = [];
  for (const wp of nodePath) {
    if (wp.chokepointId && !seenCp.has(wp.chokepointId)) {
      const cp = chokepointMap.get(wp.chokepointId);
      if (cp) {
        seenCp.add(wp.chokepointId);
        chokepoints.push(cp);
      }
    }
  }

  const wpNodeIds = new Set(nodePath.map((n) => n.id));
  const enroutePorts = PORTS.filter(
    (p) => p.id !== fromPort.id && p.id !== toPort.id && wpNodeIds.has(p.nodeId)
  );

  const roundedNm = Math.round(totalNm);
  return {
    fromPort,
    toPort,
    via: resolvedVia,
    distanceNm: roundedNm,
    distanceKm: Math.round(totalNm * 1.852),
    daysAtSpeed: (knots: number) => Number((roundedNm / (knots * 24)).toFixed(1)),
    waypoints: nodePath,
    legs,
    segments: buildContinuousTrack(fullPoints, useGreatCircle),
    seaBodies,
    chokepoints,
    enroutePorts,
  };
}
