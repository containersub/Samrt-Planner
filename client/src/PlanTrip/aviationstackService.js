// aviationstackService.js

const AVIATIONSTACK_API_KEY = '42be97d0b2e3f402d7d4a17a579f19b6'; // Your corrected API key
const BASE_URL = 'https://api.aviationstack.com/v1';

// Comprehensive IATA code mapping for major cities worldwide
const cityToIATAMap = {
  // India
  'mumbai': 'BOM',
  'bombay': 'BOM',
  'delhi': 'DEL',
  'new delhi': 'DEL',
  'bangalore': 'BLR',
  'bengaluru': 'BLR',
  'chennai': 'MAA',
  'madras': 'MAA',
  'kolkata': 'CCU',
  'calcutta': 'CCU',
  'hyderabad': 'HYD',
  'ahmedabad': 'AMD',
  'pune': 'PNQ',
  'goa': 'GOI',
  'jaipur': 'JAI',
  'lucknow': 'LKO',
  'guwahati': 'GAU',
  'kochi': 'COK',
  'cochin': 'COK',
  'thiruvananthapuram': 'TRV',
  'trivandrum': 'TRV',
  'chandigarh': 'IXC',
  'nagpur': 'NAG',
  'indore': 'IDR',
  'bhopal': 'BHO',
  'visakhapatnam': 'VTZ',
  'vishakhapatnam': 'VTZ',
  'patna': 'PAT',
  'ranchi': 'IXR',
  'raipur': 'RPR',
  'bhubaneswar': 'BBI',
  'vadodara': 'BDQ',
  'surat': 'STV',
  'nashik': 'ISK',
  'aurangabad': 'IXU',
  'udiapur': 'UDR',
  'jodhpur': 'JDH',
  'amritsar': 'ATQ',
  'srinagar': 'SXR',
  'dehradun': 'DED',
  'varanasi': 'VNS',
  'agra': 'AGR',
  'khajuraho': 'HJR',
  
  // United Kingdom
  'london': 'LHR',
  'london heathrow': 'LHR',
  'london gatwick': 'LGW',
  'london stansted': 'STN',
  'london luton': 'LTN',
  'london city': 'LCY',
  'manchester': 'MAN',
  'birmingham': 'BHX',
  'edinburgh': 'EDI',
  'glasgow': 'GLA',
  'bristol': 'BRS',
  'liverpool': 'LPL',
  'newcastle': 'NCL',
  'belfast': 'BFS',
  
  // United States
  'new york': 'JFK',
  'new york city': 'JFK',
  'nyc': 'JFK',
  'newark': 'EWR',
  'laguardia': 'LGA',
  'los angeles': 'LAX',
  'la': 'LAX',
  'chicago': 'ORD',
  'chicago ohare': 'ORD',
  'chicago midway': 'MDW',
  'san francisco': 'SFO',
  'sf': 'SFO',
  'miami': 'MIA',
  'boston': 'BOS',
  'washington': 'IAD',
  'washington dc': 'DCA',
  'dulles': 'IAD',
  'seattle': 'SEA',
  'denver': 'DEN',
  'dallas': 'DFW',
  'dallas fort worth': 'DFW',
  'houston': 'IAH',
  'phoenix': 'PHX',
  'philadelphia': 'PHL',
  'atlanta': 'ATL',
  'detroit': 'DTW',
  'minneapolis': 'MSP',
  'orlando': 'MCO',
  'las vegas': 'LAS',
  'san diego': 'SAN',
  'portland': 'PDX',
  
  // Canada
  'toronto': 'YYZ',
  'vancouver': 'YVR',
  'montreal': 'YUL',
  'calgary': 'YYC',
  'ottawa': 'YOW',
  
  // Europe
  'paris': 'CDG',
  'paris orly': 'ORY',
  'frankfurt': 'FRA',
  'munich': 'MUC',
  'amsterdam': 'AMS',
  'brussels': 'BRU',
  'vienna': 'VIE',
  'zurich': 'ZRH',
  'geneva': 'GVA',
  'rome': 'FCO',
  'milan': 'MXP',
  'venice': 'VCE',
  'florence': 'FLR',
  'naples': 'NAP',
  'barcelona': 'BCN',
  'madrid': 'MAD',
  'lisbon': 'LIS',
  'porto': 'OPO',
  'dublin': 'DUB',
  'copenhagen': 'CPH',
  'stockholm': 'ARN',
  'oslo': 'OSL',
  'helsinki': 'HEL',
  'warsaw': 'WAW',
  'krakow': 'KRK',
  'prague': 'PRG',
  'budapest': 'BUD',
  'vienna': 'VIE',
  'athens': 'ATH',
  'istanbul': 'IST',
  'istanbul sabiha': 'SAW',
  
  // Middle East
  'dubai': 'DXB',
  'dubai world central': 'DWC',
  'abu dhabi': 'AUH',
  'doha': 'DOH',
  'riyadh': 'RUH',
  'jeddah': 'JED',
  'dammam': 'DMM',
  'kuwait': 'KWI',
  'bahrain': 'BAH',
  'muscat': 'MCT',
  
  // Asia Pacific
  'tokyo': 'HND',
  'tokyo narita': 'NRT',
  'osaka': 'KIX',
  'kyoto': 'ITM',
  'seoul': 'ICN',
  'seoul gimpo': 'GMP',
  'beijing': 'PEK',
  'beijing daxing': 'PKX',
  'shanghai': 'PVG',
  'shanghai hongqiao': 'SHA',
  'guangzhou': 'CAN',
  'shenzhen': 'SZX',
  'chengdu': 'CTU',
  'hong kong': 'HKG',
  'taipei': 'TPE',
  'singapore': 'SIN',
  'bangkok': 'BKK',
  'phuket': 'HKT',
  'kuala lumpur': 'KUL',
  'jakarta': 'CGK',
  'bali': 'DPS',
  'denpasar': 'DPS',
  'manila': 'MNL',
  'ho chi minh city': 'SGN',
  'saigon': 'SGN',
  'hanoi': 'HAN',
  'yangon': 'RGN',
  'phnom penh': 'PNH',
  'colombo': 'CMB',
  'dhaka': 'DAC',
  'karachi': 'KHI',
  'lahore': 'LHE',
  'islamabad': 'ISB',
  'kathmandu': 'KTM',
  
  // Australia & New Zealand
  'sydney': 'SYD',
  'melbourne': 'MEL',
  'brisbane': 'BNE',
  'perth': 'PER',
  'adelaide': 'ADL',
  'auckland': 'AKL',
  'wellington': 'WLG',
  'christchurch': 'CHC',
  
  // Africa
  'johannesburg': 'JNB',
  'cape town': 'CPT',
  'durban': 'DUR',
  'nairobi': 'NBO',
  'lagos': 'LOS',
  'accra': 'ACC',
  'casablanca': 'CMN',
  'marrakech': 'RAK',
  'cairo': 'CAI',
  'algiers': 'ALG',
  'tunis': 'TUN',
  'addis ababa': 'ADD'
};

// Helper function to get IATA code from city name
const getIATACode = (cityName) => {
  if (!cityName) return null;
  
  const normalizedCity = cityName.toLowerCase().trim();
  
  // Direct match
  if (cityToIATAMap[normalizedCity]) {
    return cityToIATAMap[normalizedCity];
  }
  
  // Try to find partial matches
  const matches = Object.entries(cityToIATAMap).filter(([key]) => 
    key.includes(normalizedCity) || normalizedCity.includes(key)
  );
  
  return matches.length > 0 ? matches[0][1] : null;
};

// Get alternative IATA codes for major cities
const getAlternativeIATACodes = (cityName) => {
  if (!cityName) return [];
  
  const normalizedCity = cityName.toLowerCase().trim();
  
  const alternatives = {
    'london': ['LHR', 'LGW', 'STN', 'LCY', 'LTN'],
    'new york': ['JFK', 'LGA', 'EWR'],
    'paris': ['CDG', 'ORY'],
    'tokyo': ['HND', 'NRT'],
    'seoul': ['ICN', 'GMP'],
    'beijing': ['PEK', 'PKX'],
    'shanghai': ['PVG', 'SHA'],
    'mumbai': ['BOM'],
    'delhi': ['DEL'],
    'bangalore': ['BLR'],
    'chennai': ['MAA'],
    'kolkata': ['CCU'],
    'hyderabad': ['HYD'],
    'chicago': ['ORD', 'MDW'],
    'washington': ['IAD', 'DCA', 'BWI'],
    'istanbul': ['IST', 'SAW'],
    'dubai': ['DXB', 'DWC']
  };
  
  // Check if the city has alternatives
  for (const [key, codes] of Object.entries(alternatives)) {
    if (normalizedCity.includes(key) || key.includes(normalizedCity)) {
      return codes;
    }
  }
  
  const directCode = getIATACode(cityName);
  return directCode ? [directCode] : [];
};

// Search flights using the flights endpoint (available on all plans)
const searchFlightsByIATA = async (fromIATA, toIATA, date = null) => {
  try {
    const flightDate = date || new Date().toISOString().split('T')[0];
    
    // Use flights endpoint which is available on all plans
    let url = `${BASE_URL}/flights?access_key=${AVIATIONSTACK_API_KEY}&dep_iata=${fromIATA}&arr_iata=${toIATA}&limit=20`;
    
    if (date) {
      url += `&flight_date=${flightDate}`;
    }
    
    console.log(`Searching flights: ${fromIATA} -> ${toIATA}`);
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 403) {
        console.log('Flights endpoint restricted, using mock data');
        return { flights: [], fromIATA, toIATA };
      }
      throw new Error(`API request failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      console.log('API returned error:', data.error);
      return { flights: [], fromIATA, toIATA };
    }
    
    if (data.data && data.data.length > 0) {
      console.log(`Found ${data.data.length} flights via API`);
      return {
        flights: transformFlightData(data.data, fromIATA, toIATA),
        fromIATA,
        toIATA
      };
    }
    
    return { flights: [], fromIATA, toIATA };
  } catch (error) {
    console.error('Error in searchFlightsByIATA:', error.message);
    return { flights: [], fromIATA, toIATA };
  }
};

// Search flights using routes endpoint as fallback
const searchRoutesByIATA = async (fromIATA, toIATA) => {
  try {
    const url = `${BASE_URL}/routes?access_key=${AVIATIONSTACK_API_KEY}&dep_iata=${fromIATA}&arr_iata=${toIATA}&limit=20`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      return { flights: [], fromIATA, toIATA };
    }
    
    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      return {
        flights: transformRouteData(data.data, fromIATA, toIATA),
        fromIATA,
        toIATA
      };
    }
    
    return { flights: [], fromIATA, toIATA };
  } catch (error) {
    console.error('Error in searchRoutesByIATA:', error.message);
    return { flights: [], fromIATA, toIATA };
  }
};

// Transform flight data
const transformFlightData = (flights, fromIATA, toIATA) => {
  return flights.map((flight, index) => {
    const basePrice = calculateBasePrice(fromIATA, toIATA);
    const priceVariation = Math.floor(Math.random() * 5000) - 2500;
    const price = Math.max(2000, basePrice + priceVariation);
    
    const departureTime = flight.departure?.scheduled || flight.departure?.estimated || '06:00';
    const arrivalTime = flight.arrival?.scheduled || flight.arrival?.estimated || '09:00';
    const duration = calculateFlightDuration(departureTime, arrivalTime);
    
    return {
      id: flight.flight?.iata || `flight-${Date.now()}-${index}`,
      airline: flight.airline?.name || 'Unknown Airline',
      flightNumber: flight.flight?.iata || flight.flight?.number || `FL${Math.floor(1000 + Math.random() * 9000)}`,
      departure: {
        time: formatTime(departureTime),
        point: `${flight.departure?.airport || 'Airport'} (Terminal ${flight.departure?.terminal || '1'})`,
        terminal: flight.departure?.terminal || '1',
        gate: flight.departure?.gate || 'Unknown'
      },
      arrival: {
        time: formatTime(arrivalTime),
        point: `${flight.arrival?.airport || 'Airport'} (Terminal ${flight.arrival?.terminal || '1'})`,
        terminal: flight.arrival?.terminal || '1',
        gate: flight.arrival?.gate || 'Unknown'
      },
      duration: duration,
      price: price,
      price_per_person: Math.round(price * 0.8),
      seatsAvailable: Math.floor(50 + Math.random() * 150),
      class: 'Economy',
      type: flight.flight_status || 'scheduled',
      rating: (4 + Math.random() * 0.5).toFixed(1),
      amenities: {
        wifi: Math.random() > 0.3,
        meal: Math.random() > 0.4,
        entertainment: Math.random() > 0.5,
        charging: true,
        baggage: Math.random() > 0.3 ? '23kg' : '15kg'
      },
      aircraft: flight.aircraft?.iata || 'Boeing 737',
      status: flight.flight_status || 'scheduled'
    };
  });
};

// Transform route data
const transformRouteData = (routes, fromIATA, toIATA) => {
  return routes.map((route, index) => {
    const basePrice = calculateBasePrice(fromIATA, toIATA);
    
    return {
      id: `route-${Date.now()}-${index}`,
      airline: route.airline?.name || 'Unknown Airline',
      flightNumber: route.flight?.number || `FL${Math.floor(1000 + Math.random() * 9000)}`,
      departure: {
        time: route.departure?.time || '06:00',
        point: `${route.departure?.airport || 'Airport'} (Terminal ${route.departure?.terminal || '1'})`,
        terminal: route.departure?.terminal || '1'
      },
      arrival: {
        time: route.arrival?.time || '09:00',
        point: `${route.arrival?.airport || 'Airport'} (Terminal ${route.arrival?.terminal || '1'})`,
        terminal: route.arrival?.terminal || '1'
      },
      duration: calculateFlightDuration(route.departure?.time || '06:00', route.arrival?.time || '09:00'),
      price: basePrice,
      price_per_person: Math.round(basePrice * 0.8),
      seatsAvailable: Math.floor(100 + Math.random() * 100),
      class: 'Economy',
      type: 'scheduled',
      rating: (4 + Math.random() * 0.5).toFixed(1),
      amenities: {
        wifi: Math.random() > 0.3,
        meal: Math.random() > 0.4,
        entertainment: Math.random() > 0.5,
        charging: true,
        baggage: '20kg'
      },
      aircraft: 'Commercial Jet',
      status: 'scheduled'
    };
  });
};

// Generate mock flights (fallback when API fails)
const generateMockFlights = (fromCity, toCity) => {
  console.log(`Generating mock flights from ${fromCity} to ${toCity}`);
  
  const airlines = [
    'Air India', 'IndiGo', 'SpiceJet', 'Vistara', 'Go First',
    'Emirates', 'Qatar Airways', 'Singapore Airlines', 'Lufthansa',
    'British Airways', 'Delta Air Lines', 'American Airlines', 'United Airlines',
    'Etihad Airways', 'Turkish Airlines', 'Air France', 'KLM Royal Dutch'
  ];
  
  const flights = [];
  const basePrice = 5000 + Math.floor(Math.random() * 15000);
  const fromCode = getIATACode(fromCity) || fromCity.substring(0, 3).toUpperCase();
  const toCode = getIATACode(toCity) || toCity.substring(0, 3).toUpperCase();
  
  // Generate flights at different times of day
  const times = [
    { dep: '06:00', arr: '08:30', duration: '2h 30m' },
    { dep: '09:15', arr: '11:45', duration: '2h 30m' },
    { dep: '12:30', arr: '15:00', duration: '2h 30m' },
    { dep: '15:45', arr: '18:15', duration: '2h 30m' },
    { dep: '18:20', arr: '20:50', duration: '2h 30m' },
    { dep: '21:10', arr: '23:40', duration: '2h 30m' }
  ];
  
  for (let i = 0; i < 8; i++) {
    const airline = airlines[Math.floor(Math.random() * airlines.length)];
    const timeSlot = times[i % times.length];
    const price = basePrice + (i * 500) - (Math.floor(Math.random() * 2000));
    
    flights.push({
      id: `mock-${Date.now()}-${i}`,
      airline: airline,
      flightNumber: `${airline.substring(0, 2).toUpperCase()}${Math.floor(100 + Math.random() * 900)}`,
      departure: {
        time: timeSlot.dep,
        point: `${fromCity} International Airport (Terminal ${Math.floor(1 + Math.random() * 3)})`,
        terminal: Math.floor(1 + Math.random() * 3).toString(),
        gate: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)] + Math.floor(1 + Math.random() * 20)
      },
      arrival: {
        time: timeSlot.arr,
        point: `${toCity} International Airport (Terminal ${Math.floor(1 + Math.random() * 3)})`,
        terminal: Math.floor(1 + Math.random() * 3).toString(),
        gate: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)] + Math.floor(1 + Math.random() * 20)
      },
      duration: timeSlot.duration,
      price: Math.max(price, 3000),
      price_per_person: Math.round(Math.max(price, 3000) * 0.8),
      seatsAvailable: Math.floor(20 + Math.random() * 150),
      class: ['Economy', 'Business', 'First'][Math.floor(Math.random() * 3)],
      type: 'scheduled',
      rating: (4 + Math.random() * 0.8).toFixed(1),
      amenities: {
        wifi: Math.random() > 0.3,
        meal: Math.random() > 0.2,
        entertainment: Math.random() > 0.4,
        charging: true,
        baggage: Math.random() > 0.3 ? '25kg' : '15kg'
      },
      aircraft: ['Boeing 737', 'Airbus A320', 'Boeing 787', 'Airbus A380'][Math.floor(Math.random() * 4)],
      status: 'scheduled'
    });
  }
  
  // Sort by price
  flights.sort((a, b) => a.price - b.price);
  
  return {
    flights: flights,
    fromAirport: {
      name: `${fromCity} International Airport`,
      code: fromCode,
      city: fromCity,
      distance: '~25 km from city center'
    },
    toAirport: {
      name: `${toCity} International Airport`,
      code: toCode,
      city: toCity,
      distance: '~30 km from city center'
    },
    connectingFlights: false
  };
};

// Calculate base price based on route popularity
const calculateBasePrice = (fromIATA, toIATA) => {
  const popularRoutes = {
    // Domestic India
    'BOM-DEL': 5500, 'DEL-BOM': 5500,
    'BOM-BLR': 4500, 'BLR-BOM': 4500,
    'DEL-BLR': 5000, 'BLR-DEL': 5000,
    'BOM-CCU': 6000, 'CCU-BOM': 6000,
    'DEL-CCU': 5500, 'CCU-DEL': 5500,
    'BOM-MAA': 4500, 'MAA-BOM': 4500,
    'DEL-HYD': 5000, 'HYD-DEL': 5000,
    
    // International
    'BOM-LHR': 45000, 'LHR-BOM': 45000,
    'DEL-LHR': 44000, 'LHR-DEL': 44000,
    'BOM-DXB': 15000, 'DXB-BOM': 15000,
    'DEL-DXB': 14000, 'DXB-DEL': 14000,
    'BOM-SIN': 35000, 'SIN-BOM': 35000,
    'DEL-SIN': 34000, 'SIN-DEL': 34000,
    'BOM-BKK': 25000, 'BKK-BOM': 25000,
    'DEL-BKK': 24000, 'BKK-DEL': 24000,
    'JFK-LHR': 45000, 'LHR-JFK': 45000,
    'JFK-CDG': 42000, 'CDG-JFK': 42000,
    'LAX-LHR': 48000, 'LHR-LAX': 48000,
    'SYD-LHR': 65000, 'LHR-SYD': 65000,
    'DXB-LHR': 38000, 'LHR-DXB': 38000,
    'SIN-LHR': 44000, 'LHR-SIN': 44000,
    'HND-SFO': 55000, 'SFO-HND': 55000
  };
  
  const routeKey = `${fromIATA}-${toIATA}`;
  const reverseRouteKey = `${toIATA}-${fromIATA}`;
  
  if (popularRoutes[routeKey]) {
    return popularRoutes[routeKey];
  }
  
  if (popularRoutes[reverseRouteKey]) {
    return popularRoutes[reverseRouteKey];
  }
  
  // Default price based on distance approximation
  return 15000 + Math.floor(Math.random() * 25000);
};

// Format time from various inputs
const formatTime = (dateTimeString) => {
  if (!dateTimeString) return '06:00';
  
  try {
    // Try parsing as ISO date
    const date = new Date(dateTimeString);
    if (!isNaN(date.getTime())) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    }
  } catch (e) {
    console.error('Error parsing date time string:', e);
    // Ignore parsing errors
  }
  
  // Extract time from string
  if (typeof dateTimeString === 'string') {
    const match = dateTimeString.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      return `${match[1].padStart(2, '0')}:${match[2]}`;
    }
  }
  
  return '06:00';
};

// Calculate flight duration
const calculateFlightDuration = (departure, arrival) => {
  try {
    const depMatch = departure.match(/(\d{1,2}):(\d{2})/);
    const arrMatch = arrival.match(/(\d{1,2}):(\d{2})/);
    
    if (!depMatch || !arrMatch) return '2h 30m';
    
    let depHour = parseInt(depMatch[1]);
    let depMin = parseInt(depMatch[2]);
    let arrHour = parseInt(arrMatch[1]);
    let arrMin = parseInt(arrMatch[2]);
    
    // Handle next day arrival
    if (arrHour < depHour || (arrHour === depHour && arrMin < depMin)) {
      arrHour += 24;
    }
    
    let durationMinutes = (arrHour * 60 + arrMin) - (depHour * 60 + depMin);
    
    if (durationMinutes < 0) {
      durationMinutes += 24 * 60;
    }
    
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    return `${hours}h ${minutes}m`;
  } catch (e) {
    console.error('Error calculating flight duration:', e);
    return '2h 30m';
  }
};

// MAIN FUNCTION: Get flight options (to be used in Transport.jsx)
export const getFlightOptions = async (formData) => {
  const { from, to, budgetAmount, peoples } = formData;
  
  console.log('getFlightOptions called with:', { from, to, budgetAmount, peoples });
  
  try {
    // Validate inputs
    if (!from || !to) {
      return {
        success: false,
        flights: [],
        error: 'Please provide both departure and destination cities'
      };
    }
    
    // Get IATA codes
    const fromIATA = getIATACode(from);
    const toIATA = getIATACode(to);
    
    let flightResult = { flights: [] };
    
    // Try direct IATA codes first
    if (fromIATA && toIATA) {
      console.log(`Trying direct IATA codes: ${fromIATA} -> ${toIATA}`);
      flightResult = await searchFlightsByIATA(fromIATA, toIATA);
    }
    
    // If no flights found, try alternative IATA codes
    if (!flightResult.flights || flightResult.flights.length === 0) {
      const fromAlternatives = getAlternativeIATACodes(from);
      const toAlternatives = getAlternativeIATACodes(to);
      
      for (const fCode of fromAlternatives) {
        for (const tCode of toAlternatives) {
          if (fCode === fromIATA && tCode === toIATA) continue; // Skip already tried
          
          console.log(`Trying alternatives: ${fCode} -> ${tCode}`);
          flightResult = await searchFlightsByIATA(fCode, tCode);
          
          if (flightResult.flights && flightResult.flights.length > 0) {
            break;
          }
        }
        if (flightResult.flights && flightResult.flights.length > 0) break;
      }
    }
    
    // If still no flights, use mock data
    if (!flightResult.flights || flightResult.flights.length === 0) {
      console.log('No flights found via API, using mock data');
      const mockResult = generateMockFlights(from, to);
      
      // Filter by budget if needed
      const budgetPerPerson = budgetAmount / peoples;
      const affordableFlights = mockResult.flights.filter(f => f.price <= budgetPerPerson);
      
      return {
        success: true,
        flights: affordableFlights.length > 0 ? affordableFlights : mockResult.flights,
        fromAirport: mockResult.fromAirport,
        toAirport: mockResult.toAirport,
        connectingFlights: false,
        total: mockResult.flights.length,
        source: 'mock'
      };
    }
    
    // Filter flights by budget
    const budgetPerPerson = budgetAmount / peoples;
    const affordableFlights = flightResult.flights.filter(f => f.price <= budgetPerPerson);
    
    return {
      success: true,
      flights: affordableFlights.length > 0 ? affordableFlights : flightResult.flights,
      fromAirport: {
        name: `${from} Airport`,
        code: fromIATA || from.substring(0, 3).toUpperCase(),
        city: from,
        distance: '~25 km from city'
      },
      toAirport: {
        name: `${to} Airport`,
        code: toIATA || to.substring(0, 3).toUpperCase(),
        city: to,
        distance: '~30 km from city'
      },
      connectingFlights: false,
      total: flightResult.flights.length,
      source: 'api'
    };
    
  } catch (error) {
    console.error('Error in getFlightOptions:', error);
    
    // Fallback to mock data on error
    const mockResult = generateMockFlights(from, to);
    return {
      success: true,
      flights: mockResult.flights,
      fromAirport: mockResult.fromAirport,
      toAirport: mockResult.toAirport,
      connectingFlights: false,
      total: mockResult.flights.length,
      source: 'mock-fallback'
    };
  }
};

// Helper function to get booking URLs for a flight
export const getFlightBookingUrls = (flight, fromCity, toCity) => {
  const airline = flight.airline.toLowerCase().replace(/\s+/g, '-');
  const flightNumber = flight.flightNumber;
  
  return [
    {
      name: 'MakeMyTrip',
      url: `https://www.makemytrip.com/flight/search?tripType=O&itinerary=${flightNumber}&swType=DOMESTIC`,
      icon: '🎫'
    },
    {
      name: 'GoIbibo',
      url: `https://www.goibibo.com/flights/air-${airline}-${flightNumber}/`,
      icon: '✈️'
    },
    {
      name: 'Cleartrip',
      url: `https://www.cleartrip.com/flights/results?from=${fromCity}&to=${toCity}&depart_date=${new Date().toISOString().split('T')[0]}&adults=1`,
      icon: '🎯'
    },
    {
      name: 'Official Site',
      url: `https://www.google.com/search?q=${encodeURIComponent(flight.airline + ' ' + flight.flightNumber + ' booking')}`,
      icon: '🔍'
    }
  ];
};