// routers/hotels.js  (replace entire file)
const express = require("express");
const router = express.Router();
const axios = require("axios");

router.get('/searchHotelsLiteAPI', async (req, res) => {
  const { city, checkIn, checkOut, adults = "2" } = req.query;

  if (!city || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'Missing city, checkIn or checkOut' });
  }

  try {
    const apiKey = process.env.LITEAPI_KEY;
    if (!apiKey) {
      console.error('❌ LITEAPI_KEY missing in .env');
      return res.status(500).json({ error: 'API key not configured' });
    }

    const payload = {
      checkin: checkIn,
      checkout: checkOut,
      currency: 'INR',
      occupancies: [
        {
          rooms: 1,
          adults: parseInt(adults),
          children: []  // correct empty array
        }
      ],
      countryCode: "IN",
      cityName: city.trim(),  // full name: "Hyderabad", "Mumbai", etc.
      limit: 6
    };

    console.log(`[LiteAPI Request] Sending for city: "${city}", dates: ${checkIn} → ${checkOut}`);

    const response = await axios.post(
      'https://api.liteapi.travel/v3.0/hotels/rates',
      payload,
      {
        headers: {
          'X-API-Key': apiKey,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      }
    );

    const rawHotels = response.data?.hotels || [];  // note: response.data.hotels (not data)

    const formatted = rawHotels.map(h => ({
      name:        h.name || `Hotel in ${city}`,
      imageUrl:    h.thumbnail || `https://picsum.photos/seed/${h.id || 'lite'}/800/600`,
      rating:      h.rating ? h.rating.toFixed(1) : "4.5",
      address:     h.address || `${city}, India`,
      price:       h.lowestRate ? `₹${Math.round(h.lowestRate)}` : "₹6,500",
      description: h.description || "Real hotel from LiteAPI (sandbox data)",
      mapsLink:    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + ', ' + city)}`
    }));

    console.log(`✅ LiteAPI SUCCESS → ${formatted.length} hotels for "${city}" (IN)`);
    if (formatted.length > 0) {
      console.log('First real hotel:', JSON.stringify(formatted[0], null, 2));
    } else {
      console.log('Empty hotels - full response:', JSON.stringify(response.data, null, 2));
    }

    res.json(formatted);

  } catch (err) {
    console.error('LiteAPI error for', city, ':', err.response?.data || err.message);
    res.json([]); 
  }
});

module.exports = router;