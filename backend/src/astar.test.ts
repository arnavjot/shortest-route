import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aStar, search, shortestPath, Graph } from './dijkstra';
import { CITIES, CityData } from './cities';
import { buildGraph } from './graph';
import { haversineKm, roadsShorterThanStraightLine, straightLineTo } from './geo';

const graph = buildGraph(CITIES);
const names = CITIES.map((c) => c.name);

test('no road in the data is shorter than the straight line (so A* stays exact)', () => {
  assert.deepEqual(roadsShorterThanStraightLine(CITIES), []);
});

test('A* gives the same distance as Dijkstra for every pair of cities', () => {
  for (const a of names)
    for (const b of names) {
      const d = shortestPath(graph, a, b);
      const s = aStar(graph, a, b, straightLineTo(CITIES, b));
      assert.equal(s?.distanceKm, d?.distanceKm, `${a} → ${b}`);
    }
});

test('A* never explores more cities than Dijkstra, and fewer in total', () => {
  let dijkstra = 0, astar = 0;
  for (const a of names)
    for (const b of names) {
      if (a === b) continue;
      const d = search(graph, a, b, () => 0).explored;
      const s = search(graph, a, b, straightLineTo(CITIES, b)).explored;
      assert.ok(s <= d, `${a} → ${b}: A* explored ${s}, Dijkstra ${d}`);
      dijkstra += d; astar += s;
    }
  assert.ok(astar < dijkstra);
});

test('A* matches Dijkstra on random maps', () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let round = 0; round < 30; round++) {
    const n = 12 + Math.floor(rand() * 10);
    const cities: CityData[] = Array.from({ length: n }, (_, i) => ({ name: `c${i}`, lat: 8 + rand() * 25, lng: 68 + rand() * 25, neighbors: [] }));
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (rand() < 0.25) {
          const [a, b] = [cities[i], cities[j]];
          // Roads wind: 1.0–1.6× the straight line, never shorter.
          const km = Math.round(haversineKm(a.lat, a.lng, b.lat, b.lng) * (1 + rand() * 0.6)) + 1;
          a.neighbors.push({ name: b.name, distance: km });
          b.neighbors.push({ name: a.name, distance: km });
        }
    const g: Graph = buildGraph(cities);
    for (const a of cities)
      for (const b of cities)
        assert.equal(aStar(g, a.name, b.name, straightLineTo(cities, b.name))?.distanceKm, shortestPath(g, a.name, b.name)?.distanceKm);
  }
});
