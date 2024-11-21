import { CityData } from './cities';
import { Graph } from './dijkstra';

/** Builds the adjacency map Dijkstra needs from the city documents. */
export function buildGraph(cities: CityData[]): Graph {
  const graph: Graph = {};
  for (const city of cities) {
    graph[city.name] = {};
    for (const n of city.neighbors) graph[city.name][n.name] = n.distance;
  }
  return graph;
}

/** Problems in the data: roads to unknown cities, one-way roads, bad distances. */
export function findProblems(cities: CityData[]): string[] {
  const graph = buildGraph(cities);
  const problems: string[] = [];
  for (const [from, roads] of Object.entries(graph))
    for (const [to, km] of Object.entries(roads)) {
      if (!(to in graph)) problems.push(`${from} → ${to}: ${to} is not a city`);
      else if (graph[to][from] !== km) problems.push(`${from} → ${to}: ${km} km, but ${to} → ${from} is ${graph[to][from] ?? 'missing'}`);
      if (!(km > 0)) problems.push(`${from} → ${to}: distance must be positive`);
    }
  return problems;
}
