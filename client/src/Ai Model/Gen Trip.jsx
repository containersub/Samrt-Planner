// Gen Trip.jsx
const SERP_API_KEY = 'a7b46bfa31b950daced74bb227d30d280b7454d939901296435ba026701d3494'; // Your key

// Helper function to extract price from string
const extractPrice = (priceStr) => {
  if (!priceStr) return 'N/A';
  const match = priceStr.match(/\d+/g);
  return match ? match.join('') : 'N/A';
};

// Helper to format hotel data
const formatHotel = (hotel) => ({
  name: hotel.name || hotel.title || 'Hotel Name N/A',
  address: hotel.address || hotel.description || 'Address not available',
  price: hotel.rate_per_night?.lowest || hotel.price || 'Contact for price',
  imageUrl: hotel.images?.[0]?.thumbnail || hotel.thumbnail || 'https://via.placeholder.com/400x300?text=Hotel+Image',
  rating: hotel.rating || hotel.overall_rating || 4.0,
  coordinates: hotel.gps_coordinates || { lat: 0, lng: 0 },
  description: hotel.description || 'No description available',
  amenities: hotel.amenities || [],
  reviews: hotel.reviews || 0
});

// Helper to format place data
const formatPlace = (place) => ({
  name: place.title || place.name || 'Attraction',
  details: place.snippet || place.description || 'Popular local attraction',
  imageUrl: place.thumbnail || 'https://via.placeholder.com/400x200?text=Attraction',
  ticketPrice: place.price || 'Check official website',
  timeToVisit: place.hours || 'Best during daylight hours',
  duration: place.duration || '2-3 hours',
  coordinates: place.gps_coordinates || { lat: 0, lng: 0 },
  rating: place.rating || 4.0,
  reviews: place.reviews || 0,
  type: place.type || 'attraction'
});

// Helper to format transport data
const formatTransport = (transport, type) => ({
  type: type,
  name: transport.name || transport.airline || `${type} to destination`,
  departure: transport.departure_time || transport.departure,
  arrival: transport.arrival_time || transport.arrival,
  duration: transport.duration || 'Varies',
  price: transport.price || 'Contact for price',
  provider: transport.airline || transport.provider || 'Multiple providers',
  booking_link: transport.booking_token || transport.link || '#',
  stops: transport.stops || 0,
  emissions: transport.carbon_emissions || 'N/A'
});

export const generateTrip = async (formData) => {
  const { from, to, days, peoples, budgetAmount } = formData;
  const numDays = parseInt(days) || 3;
  const numPeople = parseInt(peoples) || 2;
  
  // Budget calculations
  const totalBudget = parseFloat(budgetAmount) || 50000;
  const budgetPerPerson = totalBudget / numPeople;
  const budgetPerDay = totalBudget / numDays;
  const budgetPerPersonPerDay = budgetPerPerson / numDays;

  try {
    console.log(`🔍 Searching for complete trip details from ${from} to ${to}...`);

    // 1. Fetch Transportation Options (Flights, Trains, Buses)
    console.log('🚗 Fetching transportation options...');
    
    // Search for flights
    const flightResponse = await fetch(
      `https://serpapi.com/search.json?` +
      `engine=google_flights&` +
      `departure_id=${encodeURIComponent(from)}&` +
      `arrival_id=${encodeURIComponent(to)}&` +
      `outbound_date=${new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]}&` +
      `currency=INR&` +
      `hl=en&` +
      `api_key=${SERP_API_KEY}`
    );

    // Search for general transport info
    const transportResponse = await fetch(
      `https://serpapi.com/search.json?` +
      `engine=google&` +
      `q=how+to+travel+from+${encodeURIComponent(from)}+to+${encodeURIComponent(to)}+by+train+bus+flight&` +
      `location=India&` +
      `hl=en&` +
      `gl=in&` +
      `api_key=${SERP_API_KEY}`
    );

    // Search for local transport
    const localTransportResponse = await fetch(
      `https://serpapi.com/search.json?` +
      `engine=google&` +
      `q=local+transport+in+${encodeURIComponent(to)}+bus+taxi+metro&` +
      `location=India&` +
      `hl=en&` +
      `gl=in&` +
      `api_key=${SERP_API_KEY}`
    );

    const flightData = await flightResponse.json();
    const transportData = await transportResponse.json();
    const localTransportData = await localTransportResponse.json();

    // Process transportation options
    const transportation = {
      to_destination: [],
      local: []
    };

    // Process flights
    if (flightData.best_flights) {
      flightData.best_flights.slice(0, 3).forEach(flight => {
        transportation.to_destination.push(formatTransport({
          name: `${flight.airline} ${flight.flight_number || ''}`,
          departure_time: flight.departure_time,
          arrival_time: flight.arrival_time,
          duration: flight.duration,
          price: `₹${flight.price}`,
          airline: flight.airline,
          stops: flight.stops,
          booking_token: flight.booking_token
        }, 'flight'));
      });
    }

    // Process other transport from search results
    if (transportData.answer_box) {
      const answer = transportData.answer_box;
      if (answer.travel_tips) {
        transportation.to_destination.push({
          type: 'info',
          title: answer.title || 'Travel Information',
          tips: answer.travel_tips,
          description: answer.snippet
        });
      }
    }

    // Process organic results for more transport options
    if (transportData.organic_results) {
      transportData.organic_results.slice(0, 3).forEach(result => {
        if (result.title.toLowerCase().includes('train')) {
          transportation.to_destination.push(formatTransport({
            name: result.title,
            price: 'Check IRCTC website',
            provider: 'Indian Railways',
            link: result.link
          }, 'train'));
        } else if (result.title.toLowerCase().includes('bus')) {
          transportation.to_destination.push(formatTransport({
            name: result.title,
            price: 'Check redBus website',
            provider: 'Private operators',
            link: result.link
          }, 'bus'));
        }
      });
    }

    // Process local transport
    if (localTransportData.organic_results) {
      localTransportData.organic_results.slice(0, 4).forEach(result => {
        if (result.title.toLowerCase().includes('metro')) {
          transportation.local.push(formatTransport({
            name: result.title,
            price: '₹10-50 per ride',
            provider: 'Metro Rail',
            link: result.link
          }, 'metro'));
        } else if (result.title.toLowerCase().includes('bus')) {
          transportation.local.push(formatTransport({
            name: result.title,
            price: '₹5-30 per ride',
            provider: 'City Bus Service',
            link: result.link
          }, 'bus'));
        } else if (result.title.toLowerCase().includes('taxi') || result.title.toLowerCase().includes('cab')) {
          transportation.local.push(formatTransport({
            name: result.title,
            price: '₹100-500 per ride',
            provider: 'Taxi/Cab Service',
            link: result.link
          }, 'taxi'));
        } else if (result.title.toLowerCase().includes('auto')) {
          transportation.local.push(formatTransport({
            name: result.title,
            price: '₹30-200 per ride',
            provider: 'Auto Rickshaw',
            link: result.link
          }, 'auto'));
        }
      });
    }

    // 2. Fetch Hotels
    console.log('🏨 Fetching hotels...');
    const hotelResponse = await fetch(
      `https://serpapi.com/search.json?` + 
      `engine=google_hotels&` +
      `q=hotels+in+${encodeURIComponent(to)}&` +
      `check_in_date=${new Date(Date.now() + 86400000).toISOString().split('T')[0]}&` +
      `check_out_date=${new Date(Date.now() + (numDays + 1) * 86400000).toISOString().split('T')[0]}&` +
      `adults=${numPeople}&` +
      `currency=INR&` +
      `api_key=${SERP_API_KEY}`
    );

    const hotelData = await hotelResponse.json();

    // 3. Fetch Attractions
    console.log('🏛️ Fetching attractions...');
    const attractionsResponse = await fetch(
      `https://serpapi.com/search.json?` +
      `engine=google_local&` +
      `q=top+attractions+things+to+do+in+${encodeURIComponent(to)}&` +
      `google_domain=google.co.in&` +
      `hl=en&` +
      `gl=in&` +
      `api_key=${SERP_API_KEY}`
    );

    const attractionsData = await attractionsResponse.json();

    // 4. Fetch famous places and reviews
    const placesResponse = await fetch(
      `https://serpapi.com/search.json?` +
      `engine=google&` +
      `q=famous+places+to+visit+in+${encodeURIComponent(to)}+tourist+attractions&` +
      `location=India&` +
      `hl=en&` +
      `gl=in&` +
      `api_key=${SERP_API_KEY}`
    );

    const placesData = await placesResponse.json();

    // Format Hotels
    const allHotels = (hotelData.properties || [])
      .filter(hotel => hotel.name)
      .map(formatHotel);

    // Filter hotels by budget
    let filteredHotels = allHotels;
    if (budgetAmount) {
      filteredHotels = allHotels.filter(hotel => {
        const price = parseInt(extractPrice(hotel.price));
        return !isNaN(price) && price <= budgetPerDay * 0.4; // Hotel should be <= 40% of daily budget
      });
    }

    const formattedHotels = (filteredHotels.length > 0 ? filteredHotels : allHotels).slice(0, 6);

    // Format Attractions from multiple sources
    const allAttractions = [
      ...(attractionsData.local_results || []).map(formatPlace),
      ...(placesData.organic_results || []).slice(0, 5).map(result => ({
        name: result.title,
        details: result.snippet,
        imageUrl: result.thumbnail || 'https://via.placeholder.com/400x200?text=Attraction',
        ticketPrice: extractPrice(result.snippet) ? `₹${extractPrice(result.snippet)}` : 'Check website',
        timeToVisit: 'Best during daytime',
        duration: '2-3 hours',
        coordinates: { lat: 0, lng: 0 },
        rating: 4.0,
        type: 'attraction'
      }))
    ].filter(Boolean);

    // Create Day-by-Day Itinerary
    const formattedItinerary = [];
    const attractionsPerDay = Math.ceil(allAttractions.length / numDays);
    
    // Categorize attractions by type for better distribution
    const morningAttractions = allAttractions.filter((_, i) => i % 3 === 0);
    const afternoonAttractions = allAttractions.filter((_, i) => i % 3 === 1);
    const eveningAttractions = allAttractions.filter((_, i) => i % 3 === 2);

    for (let i = 0; i < numDays; i++) {
      const dayPlaces = [];
      
      // Morning activity
      if (morningAttractions[i % morningAttractions.length]) {
        dayPlaces.push({
          ...morningAttractions[i % morningAttractions.length],
          timeOfDay: 'Morning',
          timeSlot: '9:00 AM - 12:00 PM'
        });
      }
      
      // Afternoon activity
      if (afternoonAttractions[i % afternoonAttractions.length]) {
        dayPlaces.push({
          ...afternoonAttractions[i % afternoonAttractions.length],
          timeOfDay: 'Afternoon',
          timeSlot: '1:00 PM - 4:00 PM'
        });
      }
      
      // Evening activity
      if (eveningAttractions[i % eveningAttractions.length]) {
        dayPlaces.push({
          ...eveningAttractions[i % eveningAttractions.length],
          timeOfDay: 'Evening',
          timeSlot: '5:00 PM - 8:00 PM'
        });
      }

      // Add meal suggestions
      dayPlaces.push({
        name: `Local Restaurant`,
        details: `Enjoy authentic ${to} cuisine`,
        imageUrl: `https://via.placeholder.com/400x200?text=Local+Food`,
        ticketPrice: '₹500-1500 per person',
        timeOfDay: 'Lunch/Dinner',
        timeSlot: 'Flexible',
        duration: '1-2 hours',
        type: 'food'
      });

      formattedItinerary.push({
        day: i + 1,
        places: dayPlaces.slice(0, 4) // Max 4 activities per day
      });
    }

    // Calculate budget estimation
    const budgetEstimation = {
      total_budget: totalBudget,
      per_person: budgetPerPerson,
      per_day: budgetPerDay,
      breakdown: {
        accommodation: Math.round(budgetPerDay * 0.4 * numDays), // 40% for hotels
        transportation: Math.round(budgetPerDay * 0.25 * numDays), // 25% for transport
        food: Math.round(budgetPerDay * 0.2 * numDays), // 20% for food
        activities: Math.round(budgetPerDay * 0.1 * numDays), // 10% for activities
        miscellaneous: Math.round(budgetPerDay * 0.05 * numDays) // 5% for misc
      },
      estimated_costs: {
        hotels: formattedHotels.map(h => ({
          name: h.name,
          total_cost: parseInt(extractPrice(h.price)) * numDays || 'N/A'
        })),
        transport_to_destination: transportation.to_destination.map(t => ({
          type: t.type,
          estimated_cost: t.price
        })),
        daily_expenses: budgetPerDay
      },
      tips: [
        `Budget ₹${Math.round(budgetPerDay)} per day for comfortable travel`,
        `Book accommodations in advance for better rates`,
        `Use public transport to save money`,
        `Keep 10% extra for emergencies`
      ]
    };

    // Prepare final response
    const result = {
      success: true,
      data: {
        trip_summary: {
          from,
          to,
          duration: `${numDays} days, ${numDays - 1} nights`,
          travelers: numPeople,
          total_budget: `₹${totalBudget}`,
          budget_per_person: `₹${budgetPerPerson}`,
          budget_per_day: `₹${budgetPerDay}`
        },
        transportation,
        hotels: formattedHotels,
        itinerary: formattedItinerary,
        budget_estimation: budgetEstimation,
        weather_info: `Check weather.com for ${to} during your travel dates`,
        best_time_to_visit: `October to March is generally good for visiting ${to}`,
        local_tips: [
          'Try local cuisine at popular restaurants',
          'Book accommodations in advance during peak season',
          'Use local transport for authentic experience',
          'Carry valid ID proofs',
          'Learn a few local phrases',
          'Drink bottled water',
          'Keep emergency numbers handy'
        ],
        emergency_contacts: {
          police: '100',
          ambulance: '102',
          fire: '101',
          tourist_helpline: '1800-11-1363'
        }
      }
    };

    console.log('✅ Trip generation complete with real data!');
    return result;

  } catch (error) {
    console.error('❌ Error in generateTrip:', error);
    
    // Enhanced fallback with better mock data
    console.log('⚠️ Using enhanced fallback mock data...');
    return generateEnhancedMockTrip(formData);
  }
};

// Enhanced fallback function with realistic mock data
const generateEnhancedMockTrip = (formData) => {
  const { from, to, days, peoples, budgetAmount } = formData;
  const numDays = parseInt(days) || 3;
  const numPeople = parseInt(peoples) || 2;
  const totalBudget = parseFloat(budgetAmount) || 50000;

  // Famous places database (you can expand this)
  const famousPlaces = {
    'Goa': [
      { name: 'Calangute Beach', type: 'beach', duration: '3-4 hours', price: 'Free' },
      { name: 'Fort Aguada', type: 'historical', duration: '2 hours', price: '₹20' },
      { name: 'Basilica of Bom Jesus', type: 'religious', duration: '1 hour', price: 'Free' },
      { name: 'Dudhsagar Falls', type: 'nature', duration: '4-5 hours', price: '₹400' },
      { name: 'Baga Beach', type: 'beach', duration: '3 hours', price: 'Free' }
    ],
    'Manali': [
      { name: 'Solang Valley', type: 'adventure', duration: '4-5 hours', price: '₹500' },
      { name: 'Hadimba Temple', type: 'religious', duration: '1 hour', price: 'Free' },
      { name: 'Rohtang Pass', type: 'mountain', duration: '5-6 hours', price: '₹800' },
      { name: 'Old Manali', type: 'cultural', duration: '3 hours', price: 'Free' }
    ],
    'Jaipur': [
      { name: 'Amber Fort', type: 'historical', duration: '3-4 hours', price: '₹100' },
      { name: 'Hawa Mahal', type: 'historical', duration: '1 hour', price: '₹50' },
      { name: 'City Palace', type: 'historical', duration: '2-3 hours', price: '₹200' },
      { name: 'Jantar Mantar', type: 'historical', duration: '1 hour', price: '₹50' }
    ],
    'Kerala': [
      { name: 'Alleppey Backwaters', type: 'nature', duration: '4-5 hours', price: '₹1000' },
      { name: 'Munnar Tea Gardens', type: 'nature', duration: '3-4 hours', price: 'Free' },
      { name: 'Kochi Fort', type: 'historical', duration: '2 hours', price: 'Free' },
      { name: 'Kumarakom Bird Sanctuary', type: 'nature', duration: '2-3 hours', price: '₹100' }
    ]
  };

  // Default places if destination not found
  const destinationPlaces = famousPlaces[to] || [
    { name: `City Center`, type: 'shopping', duration: '2-3 hours', price: 'Free' },
    { name: `Local Market`, type: 'shopping', duration: '2 hours', price: 'Free' },
    { name: `Temple/Church`, type: 'religious', duration: '1 hour', price: 'Free' },
    { name: `Museum/Gallery`, type: 'cultural', duration: '2 hours', price: '₹50' }
  ];

  // Generate realistic transport options
  const transportOptions = {
    to_destination: [
      {
        type: 'flight',
        name: `IndiGo Airlines`,
        departure: '08:00 AM',
        arrival: '10:00 AM',
        duration: '2 hours',
        price: `₹${Math.round(3000 + Math.random() * 2000)}`,
        provider: 'IndiGo',
        stops: 0
      },
      {
        type: 'train',
        name: `Shatabdi Express`,
        departure: '06:00 AM',
        arrival: '02:00 PM',
        duration: '8 hours',
        price: `₹${Math.round(1000 + Math.random() * 1500)}`,
        provider: 'Indian Railways',
        stops: 'Direct'
      },
      {
        type: 'bus',
        name: `Volvo AC Bus`,
        departure: '09:00 PM',
        arrival: '07:00 AM',
        duration: '10 hours (overnight)',
        price: `₹${Math.round(800 + Math.random() * 1200)}`,
        provider: 'Private Operator',
        stops: 'Limited stops'
      }
    ],
    local: [
      {
        type: 'metro',
        name: 'City Metro',
        price: '₹10-60 per ride',
        provider: 'Metro Rail Corporation',
        frequency: 'Every 5-10 minutes'
      },
      {
        type: 'bus',
        name: 'City Bus Service',
        price: '₹5-30 per ride',
        provider: 'City Transport',
        frequency: 'Every 15-20 minutes'
      },
      {
        type: 'taxi',
        name: 'Uber/Ola',
        price: '₹100-500 per ride',
        provider: 'Ride-hailing apps',
        availability: '24/7'
      },
      {
        type: 'auto',
        name: 'Auto Rickshaw',
        price: '₹30-200 per ride',
        provider: 'Local autos',
        availability: '6 AM - 10 PM'
      }
    ]
  };

  // Generate day-by-day itinerary
  const itinerary = [];
  for (let i = 0; i < numDays; i++) {
    const dayPlaces = [];
    const placesPerDay = Math.min(3, Math.ceil(destinationPlaces.length / numDays));
    
    for (let j = 0; j < placesPerDay; j++) {
      const placeIndex = (i * placesPerDay + j) % destinationPlaces.length;
      const place = destinationPlaces[placeIndex];
      
      dayPlaces.push({
        ...place,
        timeSlot: j === 0 ? '9:00 AM - 12:00 PM' : j === 1 ? '1:00 PM - 4:00 PM' : '5:00 PM - 8:00 PM',
        imageUrl: `https://via.placeholder.com/400x200?text=${encodeURIComponent(place.name)}`,
        details: `Explore the beautiful ${place.name} in ${to}`,
        coordinates: { lat: 0, lng: 0 }
      });
    }
    
    // Add meal suggestions
    dayPlaces.push({
      name: `Local Food Experience`,
      type: 'food',
      details: `Try authentic ${to} cuisine`,
      duration: '1-2 hours',
      price: '₹500-1000 per person',
      timeSlot: '1:00 PM - 2:30 PM',
      imageUrl: 'https://via.placeholder.com/400x200?text=Local+Food'
    });
    
    itinerary.push({
      day: i + 1,
      places: dayPlaces
    });
  }

  // Generate hotels based on budget
  const hotelCategories = [
    {
      name: `Luxury ${to} Resort`,
      price: `₹${Math.round(totalBudget * 0.4 / numDays)} per night`,
      rating: 4.5,
      amenities: ['Pool', 'Spa', 'Restaurant', 'Room Service']
    },
    {
      name: `Comfort Hotel ${to}`,
      price: `₹${Math.round(totalBudget * 0.25 / numDays)} per night`,
      rating: 4.0,
      amenities: ['Restaurant', 'Room Service', 'Free WiFi']
    },
    {
      name: `${to} Budget Stay`,
      price: `₹${Math.round(totalBudget * 0.15 / numDays)} per night`,
      rating: 3.5,
      amenities: ['Free WiFi', 'Breakfast']
    }
  ];

  const hotels = hotelCategories.map((h, i) => ({
    name: h.name,
    address: `Main Street, ${to}`,
    price: h.price,
    imageUrl: `https://via.placeholder.com/400x300?text=Hotel+${i+1}`,
    rating: h.rating,
    description: `Comfortable stay with ${h.amenities.join(', ')}`,
    amenities: h.amenities
  }));

  return {
    success: true,
    data: {
      trip_summary: {
        from,
        to,
        duration: `${numDays} days, ${numDays - 1} nights`,
        travelers: numPeople,
        total_budget: `₹${totalBudget}`,
        budget_per_person: `₹${totalBudget / numPeople}`,
        budget_per_day: `₹${totalBudget / numDays}`
      },
      transportation: transportOptions,
      hotels,
      itinerary,
      budget_estimation: {
        total_budget: totalBudget,
        per_person: totalBudget / numPeople,
        per_day: totalBudget / numDays,
        breakdown: {
          accommodation: Math.round(totalBudget * 0.4),
          transportation: Math.round(totalBudget * 0.25),
          food: Math.round(totalBudget * 0.2),
          activities: Math.round(totalBudget * 0.1),
          miscellaneous: Math.round(totalBudget * 0.05)
        },
        tips: [
          `Budget ₹${Math.round(totalBudget / numDays)} per day`,
          'Book in advance for better rates',
          'Use local transport to save money',
          'Keep 10% extra for emergencies'
        ]
      },
      weather_info: `Pleasant weather expected during your visit to ${to}`,
      best_time_to_visit: `October to March is ideal for visiting ${to}`,
      local_tips: [
        'Try local cuisine at popular restaurants',
        'Book accommodations in advance',
        'Use public transport for authentic experience',
        'Carry valid ID proofs',
        'Drink bottled water',
        'Keep emergency numbers handy',
        'Learn basic local phrases'
      ],
      emergency_contacts: {
        police: '100',
        ambulance: '102',
        fire: '101',
        tourist_helpline: '1800-11-1363'
      }
    }
  };
};