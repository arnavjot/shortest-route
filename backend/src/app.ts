import express, { NextFunction, Request, Response } from 'express';
import { CityData } from './cities';
import { Graph, aStar } from './dijkstra';
import { straightLineTo } from './geo';
import { buildGraph } from './graph';

/**
 * The HTTP API. Cities are loaded once and kept in memory: the road network rarely
 * changes, so every route request is answered without a database query (restart the
 * server after re-seeding).
 */
export function createApp(loadCities: () => Promise<CityData[]>) {
  let cache: Promise<{ cities: CityData[]; graph: Graph; byKey: Map<string, string> }> | null = null;
  const data = () => {
    cache ??= loadCities().then((cities) => {
      const sorted = [...cities].sort((a, b) => a.name.localeCompare(b.name));
      return {
        cities: sorted,
        graph: buildGraph(sorted),
        byKey: new Map(sorted.map((c) => [c.name.trim().toLowerCase(), c.name])),
      };
    }).catch((error) => { cache = null; throw error; }); // retry on the next request
    return cache;
  };

  const app = express();
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/cities', async (_req, res, next) => {
    try {
      const { cities } = await data();
      res.json(cities.map(({ name, lat, lng, neighbors }) => ({ name, lat, lng, neighbors })));
    } catch (error) {
      next(error);
    }
  });

  app.post('/calculate-path', async (req, res, next) => {
    try {
      const { startCity, endCity } = req.body ?? {};
      if (typeof startCity !== 'string' || typeof endCity !== 'string' || !startCity.trim() || !endCity.trim()) {
        res.status(400).json({ error: 'startCity and endCity are required' });
        return;
      }
      const { cities, graph, byKey } = await data();
      const start = byKey.get(startCity.trim().toLowerCase());
      const end = byKey.get(endCity.trim().toLowerCase());
      const unknown = [!start && startCity, !end && endCity].filter(Boolean);
      if (unknown.length) {
        res.status(404).json({ error: `Unknown city: ${unknown.join(', ')}` });
        return;
      }
      const route = aStar(graph, start!, end!, straightLineTo(cities, end!));
      res.json(route ? { ...route, reachable: true } : { path: [], distanceKm: null, reachable: false });
    } catch (error) {
      next(error);
    }
  });

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  });

  return app;
}
