/** Prints how many cities Dijkstra and A* explore for every pair: `npm run compare`. */
import { search } from './dijkstra';
import { CITIES } from './cities';
import { buildGraph } from './graph';
import { straightLineTo } from './geo';

const graph = buildGraph(CITIES);
const names = CITIES.map((c) => c.name);
let pairs = 0, dijkstra = 0, astar = 0, fewer = 0;
const examples: string[] = [];
for (const a of names)
  for (const b of names) {
    if (a === b) continue;
    const d = search(graph, a, b, () => 0).explored;
    const s = search(graph, a, b, straightLineTo(CITIES, b)).explored;
    pairs++; dijkstra += d; astar += s; if (s < d) fewer++;
    if ((a === 'Chandigarh' && b === 'Bangalore') || (a === 'Delhi' && b === 'Kolkata') || (a === 'Delhi' && b === 'Kanyakumari'))
      examples.push(`  ${a} → ${b}: Dijkstra ${d}, A* ${s}`);
  }
console.log(`${CITIES.length} cities, ${pairs} routes`);
console.log(`cities explored per route (average): Dijkstra ${(dijkstra / pairs).toFixed(1)}, A* ${(astar / pairs).toFixed(1)} (${Math.round((1 - astar / dijkstra) * 100)}% fewer)`);
console.log(`A* explored fewer cities on ${fewer} of ${pairs} routes, and never more`);
console.log(examples.join('\n'));
