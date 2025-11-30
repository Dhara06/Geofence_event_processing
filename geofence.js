
const EARTH_RADIUS_M = 6371000;

function toRad(deg) { return deg * Math.PI / 180; }

function haversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const rLat1 = toRad(lat1);
  const rLat2 = toRad(lat2);
  const a = Math.sin(dLat/2)**2 + Math.cos(rLat1)*Math.cos(rLat2)*Math.sin(dLon/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return EARTH_RADIUS_M * c;
}

function detectZoneForPoint(lat, lon, zones) {
  for (const z of zones) {
    if (z.type === 'circle') {
      const d = haversineDistanceMeters(lat, lon, z.center.lat, z.center.lon);
      if (d <= z.radius_m) return z;
    }
  }
  return null;
}

module.exports = { detectZoneForPoint, haversineDistanceMeters };