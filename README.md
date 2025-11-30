# Geofence Event Processor

A compact solution for the **Geofence Event Processing Challenge**.

## What it does
- Accepts real-time GPS location events via HTTP: `POST /location`
- Detects whether a vehicle is inside a defined geofence zone (simple circles)
- Detects transitions (enter / exit / move) compared to last known zone
- Exposes `GET /vehicle/:id/zone` to query current zone status
- Exposes `GET /zones` to list configured zones

## Tech stack
- Node.js + Express
- In-memory store with best-effort file persistence
- Zones defined in `zones.json` as circles

## Files
- `index.js` - main server
- `geofence.js` - geospatial helpers (haversine distance)
- `store.js` - in-memory store with simple persistence
- `zones.json` - geofence definitions
- `README.md` - this file

## How to run
1. Install Node (>=14) and npm.
2. From project root:
```bash
npm install
npm start
```
Server runs on port 3000 by default.

## API

### POST /location
Accepts JSON:
```json
{
  "vehicleId": "veh-123",
  "timestamp": "2025-11-29T10:00:00Z",   // optional, ISO string
  "lat": 26.9124,
  "lon": 75.7873
}
```
Response:
```json
{
  "vehicleId":"veh-123",
  "zoneId":"airport",    // or null
  "zoneName":"Airport Zone",
  "transition": {"type":"enter","from":null,"to":"airport"}  // or null
}
```

### GET /vehicle/:id/zone
Return current stored status for vehicle or 404 if unknown.

### GET /zones
List configured zones.

## Design decisions & tradeoffs
- **Circle-based zones**: Simple and fast for this challenge; polygon support can be added later.
- **In-memory store**: Fast for challenge/demo. 
- **Persistence**: Best-effort write to `store.json` to make demo easier.
- **Scaling**: For high throughput, run multiple Node instances behind a load balancer and use Redis for shared state and pub/sub for cross-instance transition notifications.


## Example curl
```bash
curl -X POST http://localhost:3000/location -H "Content-Type: application/json" -d '{"vehicleId":"veh-1","lat":26.9124,"lon":75.7873}'
curl http://localhost:3000/vehicle/veh-1/zone
```