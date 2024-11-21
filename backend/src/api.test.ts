import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { Server } from 'node:http';
import { createApp } from './app';
import { CITIES } from './cities';
import { findProblems } from './graph';

let server: Server;
let base: string;
let loads = 0;

before(async () => {
  const app = createApp(async () => { loads++; return CITIES; });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

const route = (body: unknown) =>
  fetch(`${base}/calculate-path`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('the seed data has no one-way roads or unknown neighbours', () => {
  assert.deepEqual(findProblems(CITIES), []);
});

test('GET /cities lists every city with coordinates, sorted', async () => {
  const cities = await (await fetch(`${base}/cities`)).json();
  assert.equal(cities.length, CITIES.length);
  assert.deepEqual(cities.map((c: { name: string }) => c.name), [...CITIES.map((c) => c.name)].sort());
  assert.ok(cities.every((c: { lat: number; lng: number }) => typeof c.lat === 'number' && typeof c.lng === 'number'));
});

test('POST /calculate-path returns the route and its length', async () => {
  const res = await route({ startCity: 'Chandigarh', endCity: 'Bangalore' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { path: ['Chandigarh', 'Delhi', 'Mumbai', 'Bangalore'], distanceKm: 2647, reachable: true });
});

test('city names ignore case and spaces', async () => {
  const res = await route({ startCity: '  delhi ', endCity: 'KOLKATA' });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.path[0], 'Delhi');
  assert.equal(body.path.at(-1), 'Kolkata');
});

test('missing cities are a 400, unknown ones a 404', async () => {
  assert.equal((await route({ startCity: 'Delhi' })).status, 400);
  assert.equal((await route({ startCity: 'Delhi', endCity: '  ' })).status, 400);
  const res = await route({ startCity: 'Delhi', endCity: 'Atlantis' });
  assert.equal(res.status, 404);
  assert.match((await res.json()).error, /Atlantis/);
});

test('cities are loaded once, not on every request', async () => {
  await route({ startCity: 'Delhi', endCity: 'Pune' });
  await route({ startCity: 'Surat', endCity: 'Chennai' });
  assert.equal(loads, 1);
});
