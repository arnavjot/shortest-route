import { CityData } from './cities';
import { Heuristic } from './dijkstra';

const EARTH_RADIUS_KM = 6371;

/** Great-circle ("as the crow flies") distance between two points, in km. */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * A* estimate: straight-line km from a city to the destination. A road can't be
 * shorter than the straight line between its ends, so this never overestimates.
 */
export function straightLineTo(cities: CityData[], end: string): Heuristic {
  const byName = new Map(cities.map((c) => [c.name, c]));
  const goal = byName.get(end);
  return (city) => {
    const c = byName.get(city);
    return goal && c ? haversineKm(c.lat, c.lng, goal.lat, goal.lng) : 0;
  };
}

/** Roads in the data that are shorter than the straight line (would break A*). */
export function roadsShorterThanStraightLine(cities: CityData[]): string[] {
  const byName = new Map(cities.map((c) => [c.name, c]));
  const problems: string[] = [];
  for (const c of cities)
    for (const n of c.neighbors) {
      const o = byName.get(n.name);
      if (!o) continue;
      const straight = haversineKm(c.lat, c.lng, o.lat, o.lng);
      if (n.distance < straight) problems.push(`${c.name} → ${n.name}: road ${n.distance} km < straight line ${Math.round(straight)} km`);
    }
  return problems;
}
