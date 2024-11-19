import 'dotenv/config';
import express from 'express';
import City, { ICity } from './City';
import { connect } from './db';
import { Graph, shortestPath } from './dijkstra';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get('/cities', async (req, res) => {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({ error: 'Failed to fetch cities' });
  }
});

app.post('/calculate-path', async (req, res) => {
  const { startCity, endCity } = req.body;

  const cities: ICity[] = await City.find();
  const graph: Graph = {};

  cities.forEach((city) => {
    graph[city.name] = {};
    city.neighbors.forEach((neighbor) => {
      graph[city.name][neighbor.name] = neighbor.distance;
    });
  });

  const route = shortestPath(graph, startCity, endCity);
  res.json(route ?? { path: [], distanceKm: null });
});

connect()
  .then(() => app.listen(PORT, () => console.log(`Server is running on port ${PORT}`)))
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });
