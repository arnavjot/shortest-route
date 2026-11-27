import { MinHeap } from './minHeap';

/** City name → (neighbour name → road distance in km). */
export type Graph = Record<string, Record<string, number>>;

export interface Route {
  path: string[];
  distanceKm: number;
}

/** Estimated km left from a city to the destination. Must never overestimate. */
export type Heuristic = (city: string) => number;

export interface SearchResult {
  route: Route | null;
  /** How many cities were finalised (popped and settled) before the answer was known. */
  explored: number;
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
  return search(graph, start, end, () => 0).route;
}

/**
 * A*: Dijkstra that also looks ahead. The heap is ordered by
 * (km travelled so far) + (estimated km left), so cities in the direction of the
 * destination come out first and far-off ones are often never explored.
 *
 * The result is still the true shortest route as long as the estimate never
 * overestimates and obeys the triangle inequality (straight-line distance to the
 * destination does both when no road is shorter than the straight line).
 * With an estimate of 0 it is exactly Dijkstra.
 */
export function aStar(graph: Graph, start: string, end: string, heuristic: Heuristic): Route | null {
  return search(graph, start, end, heuristic).route;
}

/** The shared search, also reporting how much work it did (for comparing Dijkstra and A*). */
export function search(graph: Graph, start: string, end: string, heuristic: Heuristic): SearchResult {
  if (!(start in graph) || !(end in graph)) return { route: null, explored: 0 };

  const dist = new Map<string, number>([[start, 0]]);
  const previous = new Map<string, string>();
  const done = new Set<string>();
  // Ordered by f = g + h; g (km so far) is stored alongside.
  const heap = new MinHeap<[number, number, string]>((a, b) => a[0] - b[0]);
  heap.push([heuristic(start), 0, start]);

  while (heap.size > 0) {
    const [, d, city] = heap.pop()!;
    if (done.has(city)) continue; // an older, longer entry
    done.add(city);

    if (city === end) {
      const path = [end];
      for (let at = end; at !== start; ) {
        at = previous.get(at)!;
        path.unshift(at);
      }
      return { route: { path, distanceKm: d }, explored: done.size };
    }

    for (const [next, km] of Object.entries(graph[city] ?? {})) {
      if (done.has(next)) continue;
      const candidate = d + km;
      if (candidate < (dist.get(next) ?? Infinity)) {
        dist.set(next, candidate);
        previous.set(next, city);
        heap.push([candidate + heuristic(next), candidate, next]);
      }
    }
  }
  return { route: null, explored: done.size }; // the heap ran out before reaching end: no route
}
