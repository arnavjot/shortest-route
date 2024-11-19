import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shortestPath, Graph } from './dijkstra';
import { MinHeap } from './minHeap';

const graph: Graph = {
  A: { B: 4, C: 1 },
  B: { A: 4, C: 2, D: 5 },
  C: { A: 1, B: 2, D: 8 },
  D: { B: 5, C: 8 },
  Island: {},
};

test('finds the shortest route, not the one with fewest stops', () => {
  // A→B→D = 9, A→C→D = 9, A→C→B→D = 8
  assert.deepEqual(shortestPath(graph, 'A', 'D'), { path: ['A', 'C', 'B', 'D'], distanceKm: 8 });
});

test('a city to itself is a zero-length route', () => {
  assert.deepEqual(shortestPath(graph, 'B', 'B'), { path: ['B'], distanceKm: 0 });
});

test('an unreachable city has no route', () => {
  assert.equal(shortestPath(graph, 'A', 'Island'), null);
  assert.equal(shortestPath(graph, 'Island', 'A'), null);
});

test('unknown cities have no route', () => {
  assert.equal(shortestPath(graph, 'A', 'Atlantis'), null);
  assert.equal(shortestPath(graph, 'Atlantis', 'A'), null);
});

test('one-way roads are respected', () => {
  const oneWay: Graph = { X: { Y: 1 }, Y: {} };
  assert.deepEqual(shortestPath(oneWay, 'X', 'Y'), { path: ['X', 'Y'], distanceKm: 1 });
  assert.equal(shortestPath(oneWay, 'Y', 'X'), null);
});

test('matches brute force on random graphs', () => {
  let seed = 42;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let round = 0; round < 50; round++) {
    const n = 7;
    const g: Graph = {};
    for (let i = 0; i < n; i++) g[`c${i}`] = {};
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (i !== j && rand() < 0.35) g[`c${i}`][`c${j}`] = 1 + Math.floor(rand() * 20);
    // Floyd–Warshall as the reference answer
    const ref = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 0 : g[`c${i}`][`c${j}`] ?? Infinity)));
    for (let k = 0; k < n; k++)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) ref[i][j] = Math.min(ref[i][j], ref[i][k] + ref[k][j]);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const route = shortestPath(g, `c${i}`, `c${j}`);
        if (ref[i][j] === Infinity) {
          assert.equal(route, null);
        } else {
          assert.equal(route!.distanceKm, ref[i][j]);
          let sum = 0; // the returned path really has that length
          for (let s = 1; s < route!.path.length; s++) sum += g[route!.path[s - 1]][route!.path[s]];
          assert.equal(sum, ref[i][j]);
        }
      }
  }
});

test('the heap pops in ascending order', () => {
  const heap = new MinHeap<number>((a, b) => a - b);
  for (const x of [5, 3, 9, 1, 7, 1, 8]) heap.push(x);
  const out: number[] = [];
  while (heap.size > 0) out.push(heap.pop()!);
  assert.deepEqual(out, [1, 1, 3, 5, 7, 8, 9]);
});
