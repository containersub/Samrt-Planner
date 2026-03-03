// src/services/busDataService.js
import Papa from 'papaparse'; // npm install papaparse

const BUS_STOPS_CSV_URL = '/data/hyderabad-bus-stops.csv'; // or full https URL in production

let cachedStops = null;

export const loadHyderabadBusStops = async () => {
  if (cachedStops) return cachedStops;

  try {
    const response = await fetch(BUS_STOPS_CSV_URL);
    if (!response.ok) throw new Error('Failed to load bus stops');

    const text = await response.text();
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    if (parsed.errors.length > 0) {
      console.error('CSV parse errors:', parsed.errors);
    }

    cachedStops = parsed.data
      .filter(row => row.latitude && row.longitude && row['stop_name']) // adjust column names
      .map(row => ({
        name: row['stop_name'] || row.name || 'Unknown Stop',
        lat: parseFloat(row.latitude || row.lat),
        lng: parseFloat(row.longitude || row.lon),
        // Add other fields if present: route_numbers, etc.
      }));

    return cachedStops;
  } catch (err) {
    console.error('Bus stops loading failed:', err);
    return [];
  }
};

// Very basic haversine distance (km)
export const getDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Find stops within radius (km) of a point
export const findNearbyStops = (stops, lat, lng, radiusKm = 5) => {
  return stops
    .map(stop => ({
      ...stop,
      distance: getDistanceKm(lat, lng, stop.lat, stop.lng)
    }))
    .filter(s => s.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);
};