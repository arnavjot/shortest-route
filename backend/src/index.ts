import 'dotenv/config';
import express from 'express';
import City, { ICity } from './City';
import { connect } from './db';
import dijkstrafun from './dijkstras';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

interface Neighbors {
  [name: string]: number;
}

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
  const graph: Record<string, Neighbors> = {};

  cities.forEach((city) => {
    graph[city.name] = {};
    city.neighbors.forEach((neighbor) => {
      graph[city.name][neighbor.name] = neighbor.distance;
    });
  });

  const shortestPath = dijkstrafun(graph, startCity, endCity);
  res.json({ shortestPath });
});

connect()
  .then(() => app.listen(PORT, () => console.log(`Server is running on port ${PORT}`)))
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });
