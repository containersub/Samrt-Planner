// services/flightSearchService.js
const PROXY_BASE = 'http://localhost:3001/api'; // Change to your production backend URL later

// Helper to parse ISO duration
const parseDuration = (duration) => {
  if (!duration) return 0;
  const hours = parseInt(duration.match(/(\d+)H/)?.[1] || 0);
  const minutes = parseInt(duration.match(/(\d+)M/)?.[1] || 0);
  return hours * 60 + minutes;
};

export const searchAirports = async (keyword) => {
  if (!keyword || keyword.length < 2) {
    return {
      status: true,
      data: []
    };
  }

  try {
    const response = await fetch(`${PROXY_BASE}/searchAirports?keyword=${encodeURIComponent(keyword)}`);
    if (!response.ok) {
      throw new Error(`Airport search failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.data || data.data.length === 0) {
      return {
        status: true,
        data: []
      };
    }

    return {
      status: true,
      data: data.data.map(loc => ({
        code: loc.iataCode,
        presentation: {
          title: loc.name,
          subtitle: loc.address ? 
            `${loc.address.cityName || ''}, ${loc.address.countryName || ''}` : 
            loc.detailedName || ''
        }
      })).filter(item => item.code)
    };
  } catch (err) {
    console.error('Airport search failed:', err);
    return {
      status: false,
      data: [],
      error: err.message
    };
  }
};

export const searchFlights = async (params) => {
  const {
    originCode,
    destinationCode,
    date,
    returnDate,
    adults = 1,
    currency = 'INR',
    max = 15
  } = params;

  if (!originCode || !destinationCode || !date) {
    return {
      status: false,
      error: 'Missing required parameters',
      data: { itineraries: [] }
    };
  }

  try {
    const response = await fetch(`${PROXY_BASE}/searchFlights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        originLocationCode: originCode,
        destinationLocationCode: destinationCode,
        departureDate: date,
        returnDate,
        adults,
        currencyCode: currency,
        max
      })
    });

    if (!response.ok) {
      throw new Error(`Flight search failed: ${response.status}`);
    }

    const raw = await response.json();

    if (!raw.data || raw.data.length === 0) {
      return {
        status: true,
        data: { itineraries: [] }
      };
    }

    const dictionaries = raw.dictionaries || {};

    const itineraries = raw.data.map(offer => {
      const firstItin = offer.itineraries?.[0] || {};
      const firstSegment = firstItin.segments?.[0] || {};
      const lastSegment = firstItin.segments?.[firstItin.segments.length - 1] || {};

      const marketingCarrier = firstSegment.carrierCode 
        ? dictionaries.carriers?.[firstSegment.carrierCode] || firstSegment.carrierCode
        : "Unknown";

      const logoCode = firstSegment.carrierCode || "ZZ";

      return {
        price: {
          raw: parseFloat(offer.price?.total || 0),
          formatted: offer.price?.total 
            ? `₹${parseFloat(offer.price.total).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
            : "—"
        },
        legs: [{
          departure: firstSegment.departure?.at || "",
          arrival: lastSegment.arrival?.at || "",
          origin: { 
            displayCode: firstSegment.departure?.iataCode || originCode,
            city: firstSegment.departure?.iataCode
          },
          destination: { 
            displayCode: lastSegment.arrival?.iataCode || destinationCode,
            city: lastSegment.arrival?.iataCode
          },
          durationInMinutes: parseDuration(firstItin.duration),
          stopCount: (firstItin.segments?.length || 1) - 1,
          carriers: {
            marketing: [{
              name: marketingCarrier,
              logoUrl: `https://pics.avs.io/99/36/${logoCode}.png`
            }]
          },
          segments: (firstItin.segments || []).map(s => ({
            flightNumber: s.number || "?",
            departure: s.departure?.at,
            arrival: s.arrival?.at,
            origin: { displayCode: s.departure?.iataCode },
            destination: { displayCode: s.arrival?.iataCode },
          }))
        }]
      };
    });

    return {
      status: true,
      data: { itineraries }
    };
  } catch (err) {
    console.error('Flight search failed:', err);
    return { 
      status: false, 
      error: err.message, 
      data: { itineraries: [] } 
    };
  }
};