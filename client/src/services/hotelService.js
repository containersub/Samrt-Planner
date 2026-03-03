// services/hotelService.js
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

export const fetchHotelsForTrip = async (cityName, checkIn, checkOut, adults = 2) => {
  try {
    const params = new URLSearchParams({
      city: cityName,
      checkIn,
      checkOut,
      adults
    });

    const res = await fetch(`${API_BASE}/searchHotelsLiteAPI?${params}`);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();

    console.log(`✅ Frontend received ${data.length} real hotels from LiteAPI`);
    return data;

  } catch (err) {
    console.error("LiteAPI fetch failed:", err.message);
    return []; // will trigger fallback hotels
  }
};
