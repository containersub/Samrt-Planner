// server.js - Node.js Express backend proxy for Amadeus API
require('dotenv').config(); // Load environment variables from .env file

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3001;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
const authRouter = require('./routers/auth');
app.use('/', authRouter); // Authentication routes (register, login, OTP verification)

// ─── Amadeus credentials ─────────────────────────────────────
const AMADEUS_TEST_BASE = 'https://test.api.amadeus.com';
const AMADEUS_API_KEY    = 'ssRnFq6T3Usv4iea1CRJXvNPvZYP7TTU';
const AMADEUS_API_SECRET = 'pz3YclWfG3v6fGhZ';

let accessToken = null;
let tokenExpiresAt = null;

// Token helper
const getAccessToken = async () => {
  if (accessToken && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  try {
    const res = await axios.post(
      `${AMADEUS_TEST_BASE}/v1/security/oauth2/token`,
      new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: AMADEUS_API_KEY,
        client_secret: AMADEUS_API_SECRET,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    accessToken = res.data.access_token;
    tokenExpiresAt = Date.now() + (res.data.expires_in * 1000) - 30000; // 30s buffer
    return accessToken;
  } catch (err) {
    console.error('Amadeus token request failed:', err.response?.data || err.message);
    throw err;
  }
};

// ─── Airport search ──────────────────────────────────────────
app.get('/api/searchAirports', async (req, res) => {
  try {
    const { keyword } = req.query;
    if (!keyword?.trim()) return res.status(400).json({ error: 'Missing keyword' });

    const token = await getAccessToken();

    const response = await axios.get(
      `${AMADEUS_TEST_BASE}/v1/reference-data/locations`,
      {
        params: {
          subType: 'CITY,AIRPORT',
          keyword: keyword.trim(),
          'page[limit]': 10,
        },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error('Airport search error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Airport search failed' });
  }
});

// ─── Flight offers ───────────────────────────────────────────
app.post('/api/searchFlights', async (req, res) => {
  try {
    const params = req.body;
    const token = await getAccessToken();

    const response = await axios.get(
      `${AMADEUS_TEST_BASE}/v2/shopping/flight-offers`,
      {
        params,
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    res.json(response.data);
  } catch (err) {
    if (err.response?.status === 400) {
      return res.json({ data: [] });
    }
    console.error('Flight search error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Flight search failed' });
  }
});

// ─── Hotels router ───────── ──────────────────────────────────
const hotelsRouter = require('./routers/hotels');           // ← file must be hotels.js in same folder
app.use('/api', hotelsRouter);                      // now /api/searchHotelsByCity

// Start server
app.listen(port, () => {
  console.log(`Proxy server running → http://localhost:${port}`);
  console.log('Available endpoints:');
  console.log('  GET  /api/searchAirports?keyword=hyd');
  console.log('  POST /api/searchFlights          (body = flight params)');
  console.log('  GET  /api/searchHotelsByCity?cityCode=DEL&checkIn=2025-04-10&checkOut=2025-04-15');
});