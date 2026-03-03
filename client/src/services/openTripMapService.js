// src/services/openTripMapService.js
const OPENTRIPMAP_API_KEY = "5ae2e3f221c38a28845f05b6b764d637e9efb31f9a05be0b336668f3";

export async function fetchAccommodationsFromOpenTripMap(
  cityName,
  centerLat,
  centerLon,
  radiusMeters = 15000,   // 15 km around city center
  limit = 15,
  kinds = "accommodations"
) {
  if (!centerLat || !centerLon) {
    console.warn("No coordinates → cannot query OpenTripMap");
    return [];
  }

  const url = `https://api.opentripmap.com/0.1/en/places/radius?` +
    `lon=${centerLon.toFixed(6)}&lat=${centerLat.toFixed(6)}` +
    `&radius=${radiusMeters}&kinds=${kinds}&format=geojson&limit=${limit}&apikey=${OPENTRIPMAP_API_KEY}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OpenTripMap HTTP ${res.status}`);

    const data = await res.json();

    if (data.type !== "FeatureCollection" || !data.features) return [];

    return data.features
      .map(f => {
        const p = f.properties || {};
        const coords = f.geometry?.coordinates || [];

        return {
          name:        p.name || "Unnamed Accommodation",
          rating:      p.rate ? Number(p.rate).toFixed(1) : "–",
          kinds:       p.kinds ? p.kinds.split(",") : [],
          imageUrl:    p.preview?.source || `https://picsum.photos/seed/hotel-${encodeURIComponent(p.name || cityName)}/800/600`,
          address:     p.address || `${cityName} area`,
          description: p.info?.descr || p.wikipedia_extracts?.text?.slice(0, 160) || "Popular stay in the city",
          mapsLink:    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name)},${cityName}`,
          lat:         coords[1],
          lon:         coords[0],
        };
      })
      .filter(h => h.name && h.name.trim() !== "")
      .sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0)); // best rated first
  } catch (err) {
    console.error("OpenTripMap fetch failed:", err);
    return [];
  }
}

export async function getCityCoordinates(cityName) {
  const url = `https://api.opentripmap.com/0.1/en/places/geoname?name=${encodeURIComponent(cityName)}&apikey=${OPENTRIPMAP_API_KEY}`;
  
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === "OK" && data.lon && data.lat) {
      return { lat: data.lat, lon: data.lon };
    }
    return null;
  } catch {
    return null;
  }
}