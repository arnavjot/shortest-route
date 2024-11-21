import 'dotenv/config';
import City from './City';
import { CITIES } from './cities';
import { connect, disconnect } from './db';
import { findProblems } from './graph';

async function seed() {
  const problems = findProblems(CITIES);
  if (problems.length) throw new Error(`Fix the city data first:\n${problems.join('\n')}`);
  await connect();
  await City.deleteMany();
  await City.insertMany(CITIES);
  console.log(`Inserted ${CITIES.length} cities.`);
  await disconnect();
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
