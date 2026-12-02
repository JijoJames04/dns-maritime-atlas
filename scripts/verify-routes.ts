import { PORTS } from '../src/data/portsAndRoutes';
import { computeSeaRoute } from '../src/utils/seaRouter';

let failures = 0;
for (const origin of PORTS) {
  for (const dest of PORTS) {
    if (origin.id === dest.id) continue;
    const route = computeSeaRoute(origin.id, dest.id, 'auto');
    if (!route || route.distanceNm <= 0 || route.legs.length < 1) {
      console.error(`Route check failed: ${origin.id} -> ${dest.id}`);
      failures++;
    }
  }
}

const checks = [
  { name: 'Vizhinjam -> Rotterdam (Suez)', route: computeSeaRoute('vizhinjam', 'rotterdam', 'suez') },
  { name: 'Vizhinjam -> Rotterdam (Cape)', route: computeSeaRoute('vizhinjam', 'rotterdam', 'cape') },
  { name: 'Shanghai -> New York (Panama)', route: computeSeaRoute('shanghai', 'new-york', 'panama') },
  { name: 'Murmansk -> Yokohama (NSR)', route: computeSeaRoute('murmansk', 'yokohama', 'nsr') },
  { name: 'Port Hedland -> Shanghai (Lombok)', route: computeSeaRoute('port-hedland', 'shanghai', 'lombok') },
];

for (const c of checks) {
  if (!c.route || c.route.distanceNm <= 0) {
    console.error(`Preset check failed: ${c.name}`);
    failures++;
  }
}

if (failures > 0) {
  console.error(`Verification failed with ${failures} route error(s).`);
  process.exit(1);
}

console.log(`Verified ${PORTS.length} ports (${PORTS.length * (PORTS.length - 1)} pairs) and ${checks.length} constraint modes with 0 failures.`);
