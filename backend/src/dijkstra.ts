import { MinHeap } from './minHeap';

/** City name → (neighbour name → road distance in km). */
export type Graph = Record<string, Record<string, number>>;

export interface Route {
  path: string[];
  distanceKm: number;
}

/**
 * Shortest route from start to end with Dijkstra's algorithm.
 *
 * A min-heap always hands out the closest unfinished city, so the whole search is
 * O((V + E) log V). A city is final the first time it comes off the heap; later,
 * longer entries for it are skipped (lazy deletion instead of decrease-key).
 * Distances must be non-negative.
 *
 * @returns the route and its length, or null if end can't be reached from start
 *          (or either city isn't in the graph)
 */
export function shortestPath(graph: Graph, start: string, end: string): Route | null {
  if (!(start in graph) || !(end in graph)) return null;

  const dist = new Map<string, number>([[start, 0]]);
  const previous = new Map<string, string>();
  const done = new Set<string>();
  const heap = new MinHeap<[number, string]>((a, b) => a[0] - b[0]);
  heap.push([0, start]);

  while (heap.size > 0) {
    const [d, city] = heap.pop()!;
    if (done.has(city)) continue; // an older, longer entry
    done.add(city);

    if (city === end) {
      const path = [end];
      for (let at = end; at !== start; ) {
        at = previous.get(at)!;
        path.unshift(at);
      }
      return { path, distanceKm: d };
    }

    for (const [next, km] of Object.entries(graph[city] ?? {})) {
      if (done.has(next)) continue;
      const candidate = d + km;
      if (candidate < (dist.get(next) ?? Infinity)) {
        dist.set(next, candidate);
        previous.set(next, city);
        heap.push([candidate, next]);
      }
    }
  }
  return null; // the heap ran out before reaching end: no route
}
