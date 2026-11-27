# Shortest Route: Dijkstra's algorithm on a map of India

![Flutter](https://img.shields.io/badge/Flutter-02569B?logo=flutter&logoColor=white) ![Dart](https://img.shields.io/badge/Dart-0175C2?logo=dart&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white) ![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-7EBC6F?logo=openstreetmap&logoColor=white)

A Flutter app that finds the shortest road route between Indian cities with Dijkstra's
algorithm, backed by a Node.js + TypeScript API and MongoDB. Pick two cities (or tap them on the
map) and it draws the route on an OpenStreetMap map with the total distance and every stop.

## Screenshots

<p>
  <img src="docs/screenshots/map.png" width="260" alt="All 18 cities and roads on the map">
  <img src="docs/screenshots/route.png" width="260" alt="Delhi to Kochi, 2954 km">
  <img src="docs/screenshots/route-kolkata.png" width="260" alt="Delhi to Kolkata, 1555 km">
</p>

## What it does

- **Shortest route** between any two of 18 cities (Delhi, Mumbai, Bangalore, Chennai, Kolkata,
  Hyderabad, Pune, Ahmedabad, Jaipur, Chandigarh, Lucknow, Varanasi, Surat, Bhopal, Patna, Goa, Kochi,
  Kanyakumari), using approximate road distances between neighbouring cities.
- **Map:** every city and road on OpenStreetMap (`flutter_map`); the route highlighted, start in
  green, destination in red. Pinch to zoom, drag to pan, tap a city to pick it.
- **Total distance and stops**, a swap button, and clear loading, error and "no road route" states.

## How it works

```
Flutter app  ──GET /cities──────────▶  Express API  ──(once at startup)──▶  MongoDB
             ──POST /calculate-path─▶  A* (Dijkstra + a straight-line estimate) on the in-memory graph
             ◀── { path, distanceKm, reachable }
```

- **Dijkstra with a binary min-heap**, O((V + E) log V): the closest unfinished city comes off the
  heap next; a city is final the first time it's popped (older, longer heap entries are skipped).
  The search stops as soon as the destination is popped, and returns no route if the heap runs out
  first.
- **A\* on top of it:** the heap is ordered by km so far **plus the straight-line (haversine) km
  left** to the destination, so cities in the right direction come out first. A road can't be
  shorter than the straight line between its ends (a test checks every road in the data), so the
  estimate never overestimates and A\* still returns the exact shortest route. With an estimate of
  0 it is plain Dijkstra; both share one search function.

  | Over all 306 routes between the 18 cities (`npm run compare`) | Dijkstra | A\* |
  |---|---|---|
  | Cities explored per route, average | 10.0 | **5.4** (46% fewer) |
  | Routes where A\* explored fewer cities | | 279 of 306, never more |
  | Delhi → Kolkata | 11 | 5 |
  | Chandigarh → Bangalore | 15 | 11 |
- **The road network is loaded once** and kept in memory, so a route request makes no database
  query.
- **Requests are validated:** missing cities → `400`, unknown cities → `404`; names ignore case and
  surrounding spaces. The seed script refuses data with one-way roads or roads to cities that
  don't exist.

## API

| Method | Path | Body / response |
|---|---|---|
| `GET` | `/cities` | `[{ name, lat, lng, neighbors: [{ name, distance }] }]`, sorted by name |
| `POST` | `/calculate-path` | `{ "startCity": "Chandigarh", "endCity": "Bangalore" }` → `{ "path": ["Chandigarh", "Delhi", "Mumbai", "Bangalore"], "distanceKm": 2647, "reachable": true }` |
| `GET` | `/health` | `{ "status": "ok" }` |

## Run it

**Backend** (Node.js 20+ and a MongoDB database, local or Atlas):

```bash
cd backend
cp .env.example .env      # then put your MongoDB connection string in .env
npm install
npm run build
npm run seed              # loads the 18 cities
npm start                 # http://localhost:3000
```

**App** (Flutter 3.24+):

```bash
cd frontend
flutter pub get
flutter run                                              # Android emulator (reaches your computer at 10.0.2.2)
flutter run --dart-define=API_URL=http://<your-PC-IP>:3000   # a phone on the same Wi-Fi
```

## Tests

```bash
cd backend && npm test        # Dijkstra (incl. a brute-force check), A* vs Dijkstra on every pair and on random maps, the heap, the API
cd backend && npm run compare # cities explored: Dijkstra vs A*
cd frontend && flutter test   # the route screen against a fake backend
```

## Project layout

```
backend/src/
  dijkstra.ts   minHeap.ts      Dijkstra and A* (one search, two estimates)
  geo.ts                         straight-line distance and the A* estimate
  app.ts                         Express routes, validation, in-memory graph
  cities.ts     graph.ts         the road network and its checks
  City.ts  db.ts  seed.ts  index.ts
frontend/lib/
  route_screen.dart              pickers, result, loading and error states
  route_map.dart                 OpenStreetMap with cities, roads and the route
  api.dart  models.dart  config.dart  main.dart
```

## Limits

- Distances are approximate road distances entered by hand for 18 cities, not live map data.
- Roads connect neighbouring cities only; there's no traffic, tolls or turn-by-turn directions.
- The API has no authentication; it's meant to run locally.
