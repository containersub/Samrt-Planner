import axios from 'axios';

const RAPIDAPI_KEY = '683a445dc9msh48758cdc7c39008p104adfjsne2beaceda940';
const HOST = 'irctc1.p.rapidapi.com';

// In-memory cache
const cache = {
  stations: new Map(),
  trains: new Map(),
};

// Pending requests tracker to prevent duplicate simultaneous requests
const pendingRequests = new Map();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 2000; // 2 seconds minimum between requests

const api = axios.create({
  baseURL: `https://${HOST}`,
  timeout: 18000,
  headers: {
    'X-RapidAPI-Key': RAPIDAPI_KEY,
    'X-RapidAPI-Host': HOST,
  },
});

// Ensure only one request runs at a time
const requestQueue = [];
let isProcessing = false;

const processQueue = async () => {
  if (isProcessing || requestQueue.length === 0) return;
  
  isProcessing = true;
  
  while (requestQueue.length > 0) {
    const { fn, resolve, reject } = requestQueue.shift();
    
    try {
      // Ensure minimum time between requests
      const now = Date.now();
      const timeSinceLastRequest = now - lastRequestTime;
      if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
        await new Promise(r => setTimeout(r, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
      }
      
      const result = await fn();
      lastRequestTime = Date.now();
      resolve(result);
    } catch (error) {
      reject(error);
    }
    
    // Small delay between requests even if they fail
    await new Promise(r => setTimeout(r, 500));
  }
  
  isProcessing = false;
};

const queueRequest = (key, fn) => {
  // Check if there's already a pending request for this key
  if (pendingRequests.has(key)) {
    console.log(`Reusing pending request for: ${key}`);
    return pendingRequests.get(key);
  }
  
  const promise = new Promise((resolve, reject) => {
    requestQueue.push({ 
      fn: async () => {
        try {
          const result = await fn();
          return result;
        } finally {
          // Clean up pending request
          pendingRequests.delete(key);
        }
      }, 
      resolve, 
      reject 
    });
  });
  
  pendingRequests.set(key, promise);
  processQueue();
  
  return promise;
};

// Mock station data
const MOCK_STATIONS = {
  'hyderabad': 'HYB',
  'hyd': 'HYB',
  'secunderabad': 'SC',
  'vijayawada': 'BZA',
  'vga': 'BZA',
  'delhi': 'NDLS',
  'new delhi': 'NDLS',
  'mumbai': 'CSTM',
  'bombay': 'CSTM',
  'chennai': 'MAS',
  'madras': 'MAS',
  'kolkata': 'HWH',
  'calcutta': 'HWH',
  'bangalore': 'SBC',
  'bengaluru': 'SBC',
  'pune': 'PUNE',
  'ahmedabad': 'ADI',
  'jaipur': 'JP',
  'lucknow': 'LKO',
  'patna': 'PNBE',
  'bhopal': 'BPL',
  'indore': 'INDB',
  'nagpur': 'NGP',
  'goa': 'MAO',
  'vasco': 'VSG',
};

export const resolveStationCode = async (query) => {
  if (!query) return null;
  
  const normalizedQuery = query.trim().toLowerCase();
  const cacheKey = `station:${normalizedQuery}`;
  
  // Check cache first
  const cached = cache.stations.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log('Using cached station for:', query);
    return cached.data;
  }
  
  // Try mock data
  for (const [key, code] of Object.entries(MOCK_STATIONS)) {
    if (normalizedQuery.includes(key) || key.includes(normalizedQuery)) {
      console.log('Using mock station code:', code, 'for:', query);
      cache.stations.set(cacheKey, { data: code, timestamp: Date.now() });
      return code;
    }
  }
  
  try {
    const result = await queueRequest(cacheKey, async () => {
      const res = await api.get('/api/v1/searchStation', { 
        params: { query: query.trim() } 
      });
      return res.data;
    });
    
    const stations = result?.data || [];
    if (!stations.length) {
      // Fallback to mock
      for (const [key, code] of Object.entries(MOCK_STATIONS)) {
        if (normalizedQuery.includes(key) || key.includes(normalizedQuery)) {
          return code;
        }
      }
      return null;
    }

    const match = stations.find(s => 
      s.stationCode && 
      (s.stationCode.toUpperCase() === query.toUpperCase() || 
       s.stationName?.toLowerCase().includes(normalizedQuery))
    )?.stationCode || stations[0].stationCode;
    
    cache.stations.set(cacheKey, { data: match, timestamp: Date.now() });
    return match;
  } catch (err) {
    console.warn('Station resolve failed for', query, err.message);
    
    // Final fallback to mock
    for (const [key, code] of Object.entries(MOCK_STATIONS)) {
      if (normalizedQuery.includes(key) || key.includes(normalizedQuery)) {
        return code;
      }
    }
    return null;
  }
};

// Mock train data
const getMockTrains = (fromCode, toCode, date) => {
  const mockTrains = [
    {
      train_number: '12703',
      train_name: 'FALAKNUMA EXP',
      from_station: fromCode,
      to_station: toCode,
      departure_time: '15:15',
      arrival_time: '06:05',
      duration: '14h 50m',
      price: '₹845',
      classes: ['SL', '3A', '2A', '1A'],
      running_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    {
      train_number: '12705',
      train_name: 'GODAVARI EXP',
      from_station: fromCode,
      to_station: toCode,
      departure_time: '08:30',
      arrival_time: '21:15',
      duration: '12h 45m',
      price: '₹785',
      classes: ['SL', '3A', '2A'],
      running_days: ['Mon', 'Wed', 'Fri', 'Sun'],
    },
    {
      train_number: '12709',
      train_name: 'SIMHAPURI EXP',
      from_station: fromCode,
      to_station: toCode,
      departure_time: '21:15',
      arrival_time: '08:30',
      duration: '11h 15m',
      price: '₹765',
      classes: ['SL', '3A', '2A'],
      running_days: ['Tue', 'Thu', 'Sat'],
    },
  ];
  
  return mockTrains;
};

export const searchTrains = async (fromStationCode, toStationCode, dateOfJourney) => {
  if (!fromStationCode || !toStationCode || !dateOfJourney) {
    throw new Error('Missing required parameters');
  }
  
  const cacheKey = `trains:${fromStationCode}-${toStationCode}-${dateOfJourney}`;
  
  // Check cache first
  const cached = cache.trains.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log('Using cached trains for:', cacheKey);
    return cached.data;
  }
  
  try {
    const result = await queueRequest(cacheKey, async () => {
      const res = await api.get('/api/v3/trainBetweenStations', {
        params: { 
          fromStationCode: fromStationCode.toUpperCase(), 
          toStationCode: toStationCode.toUpperCase(), 
          dateOfJourney 
        },
      });
      return res.data;
    });
    
    const formattedResult = {
      status: result?.status || true,
      data: result?.data || [],
      isMock: false
    };
    
    cache.trains.set(cacheKey, { data: formattedResult, timestamp: Date.now() });
    return formattedResult;
  } catch (err) {
    console.warn('Train search failed, using mock data:', err.message);
    
    // Return mock data
    const mockResult = {
      status: true,
      data: getMockTrains(fromStationCode, toStationCode, dateOfJourney),
      isMock: true
    };
    
    // Cache mock data with shorter TTL
    cache.trains.set(cacheKey, { 
      data: mockResult, 
      timestamp: Date.now() + 60000 // 1 minute cache for mock
    });
    
    return mockResult;
  }
};