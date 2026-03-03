const OTM_API_KEY = '5ae2e3f221c38a28845f05b6b764d637e9efb31f9a05be0b336668f3';
const PROXY_BASE = '/api/opentripmap';
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const generateManualItinerary = async (formData) => {
  const { to, from, days, peoples, budgetAmount } = formData;

  try {
    // 1. Geocoding - Get coordinates for the destination (using Vite proxy)
    console.log(`Fetching geodata for: ${to}`);
    const geoRes = await fetch(`${PROXY_BASE}/en/places/geoname?name=${encodeURIComponent(to)}&apikey=${OTM_API_KEY}`);
    
    if (!geoRes.ok) {
      throw new Error(`Geocoding failed: ${geoRes.status}`);
    }
    
    const geoData = await geoRes.json();
    if (!geoData || !geoData.lat || !geoData.lon) {
      throw new Error(`Destination "${to}" not found. Please check the spelling.`);
    }

    console.log(`Found coordinates: ${geoData.lat}, ${geoData.lon}`);

    // 2. Fetch places using correct radius endpoint format
    // The correct format: /{lang}/places/radius?radius=5000&lon=37.62&lat=55.75&format=json&apikey=...
    const radius = 10000; // 10km radius
    const limit = 30; // Maximum number of places to fetch
    
    // Remove rate parameter as it might be causing issues
    const placesUrl = `https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${geoData.lon}&lat=${geoData.lat}&limit=${limit}&format=json&apikey=${OTM_API_KEY}`;
    
    console.log('Fetching places from:', placesUrl);
    const placesRes = await fetch(placesUrl);
    
    if (!placesRes.ok) {
      console.error('Places fetch failed with status:', placesRes.status);
      const errorText = await placesRes.text();
      console.error('Error response:', errorText);
      throw new Error(`Places fetch failed: ${placesRes.status}`);
    }
    
    const placesData = await placesRes.json();
    console.log('Raw places response:', placesData);

    // Process the response - OpenTripMap returns an array directly
    let basicPlaces = [];
    if (Array.isArray(placesData)) {
      basicPlaces = placesData;
    } else if (placesData && placesData.features && Array.isArray(placesData.features)) {
      basicPlaces = placesData.features;
    } else if (placesData && placesData.places && Array.isArray(placesData.places)) {
      basicPlaces = placesData.places;
    }

    // Filter places that have names - use let instead of const since it gets reassigned
    let validPlaces = basicPlaces.filter(place => 
      place && place.name && place.name.trim() !== ''
    );

    console.log(`Found ${validPlaces.length} valid places with names`);

    if (validPlaces.length === 0) {
      // Try with a larger radius
      console.log('No places found with name, trying larger radius...');
      const largerRadiusUrl = `https://api.opentripmap.com/0.1/en/places/radius?radius=20000&lon=${geoData.lon}&lat=${geoData.lat}&limit=50&format=json&apikey=${OTM_API_KEY}`;
      const largerRes = await fetch(largerRadiusUrl);
      
      if (largerRes.ok) {
        const largerData = await largerRes.json();
        if (Array.isArray(largerData)) {
          validPlaces = largerData.filter(place => place && place.name);
        }
      }
    }

    if (validPlaces.length === 0) {
      // If still no places, create some generic places based on the destination
      console.log('Creating generic places for destination');
      validPlaces = [];
      for (let i = 1; i <= 5; i++) {
        validPlaces.push({
          xid: `generic_${i}`,
          name: `${to} Attraction ${i}`,
          kinds: 'interesting_places'
        });
      }
    }

    // 3. Sequential Fetch for Details
    const detailedPlaces = [];
    for (const place of validPlaces.slice(0, 12)) { // Limit to avoid rate limits
      try {
        // Skip if no xid
        if (!place.xid) {
          console.warn('Skipping place without xid:', place);
          continue;
        }

        await sleep(350); // Rate limiting - be gentle with the API
        
        const detailRes = await fetch(`https://api.opentripmap.com/0.1/en/places/xid/${place.xid}?apikey=${OTM_API_KEY}`);
        
        if (detailRes.status === 200) {
          const d = await detailRes.json();
          
          // Get place name
          const placeName = d.name || place.name || "Famous Landmark";
          
          // Get image - OpenTripMap doesn't always provide images
          let imageUrl = "https://images.unsplash.com/photo-1502602898657-3b91780e9b24?w=800"; // Default travel image
          if (d.image) {
            imageUrl = d.image;
          } else if (d.preview && d.preview.source) {
            imageUrl = d.preview.source;
          } else {
            // Use Unsplash with place name
            imageUrl = `https://source.unsplash.com/800x600/?${encodeURIComponent(placeName + ' ' + to + ' landmark')}`;
          }

          // Create Google Maps link
          const lat = d.point ? d.point.lat : geoData.lat;
          const lon = d.point ? d.point.lon : geoData.lon;
          const mapsLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
          
          // Get description
          let description = '';
          if (d.wikipedia_extracts && d.wikipedia_extracts.text) {
            description = d.wikipedia_extracts.text;
          } else if (d.info && d.info.descr) {
            description = d.info.descr;
          } else if (d.info && d.info.description) {
            description = d.info.description;
          }
          
          if (description && description.length > 150) {
            description = description.substring(0, 150) + '...';
          } else if (!description) {
            description = `A popular attraction in ${to}. Perfect for sightseeing and creating memorable experiences.`;
          }

          // Build address
          let address = '';
          if (d.address) {
            const parts = [];
            if (d.address.road) parts.push(d.address.road);
            if (d.address.city) parts.push(d.address.city);
            if (d.address.state) parts.push(d.address.state);
            if (d.address.country) parts.push(d.address.country);
            address = parts.join(', ');
          }
          if (!address) address = `${to} City Center`;

          detailedPlaces.push({
            xid: place.xid,
            name: placeName,
            imageUrl: imageUrl,
            details: description,
            ticketPrice: d.info && d.info.fee ? d.info.fee : "Free / Nominal",
            timeToVisit: "Morning/Evening",
            duration: "2-3 Hours",
            location: {
              lat: lat,
              lon: lon,
              mapsLink: mapsLink,
              address: address
            },
            rate: d.rate || place.rate || "3"
          });
        } else if (detailRes.status === 429) {
          console.log('Rate limit hit, waiting longer...');
          await sleep(2000); // Wait 2 seconds if rate limited
        }
      } catch (detailError) {
        console.warn(`Failed to fetch details for ${place.xid}:`, detailError);
        continue;
      }
    }

    // If we couldn't get any detailed places, create some generic ones
    if (detailedPlaces.length === 0) {
      console.log('Creating generic places as fallback');
      for (let i = 1; i <= 6; i++) {
        detailedPlaces.push({
          xid: `fallback_${i}`,
          name: `${to} ${i === 1 ? 'City Center' : i === 2 ? 'Historical Museum' : i === 3 ? 'Central Park' : i === 4 ? 'Local Market' : i === 5 ? 'Art Gallery' : 'Viewpoint'}`,
          imageUrl: `https://source.unsplash.com/800x600/?${encodeURIComponent(to + ' travel')}`,
          details: `A must-visit location in ${to}. Experience the local culture and attractions.`,
          ticketPrice: i % 2 === 0 ? "₹200 - ₹500" : "Free Entry",
          timeToVisit: i % 3 === 0 ? "Morning" : "Evening",
          duration: "2-3 Hours",
          location: {
            lat: geoData.lat + (Math.random() * 0.02 - 0.01),
            lon: geoData.lon + (Math.random() * 0.02 - 0.01),
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${geoData.lat},${geoData.lon}`,
            address: `${to} Downtown`
          },
          rate: "4"
        });
      }
    }

    console.log(`Successfully prepared ${detailedPlaces.length} places`);

    // Create itinerary
    const placesPerDay = Math.max(2, Math.ceil(detailedPlaces.length / days));
    const itinerary = Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      places: detailedPlaces.slice(i * placesPerDay, (i + 1) * placesPerDay)
    }));

    // Calculate estimated hotel price based on budget
    const hotelPricePerNight = Math.round(budgetAmount * 0.3 / days);

    return {
      success: true,
      data: {
        destination: to,
        from: from,
        duration: `${days} Days`,
        travelers: peoples,
        budget: `₹${budgetAmount}`,
        itinerary: itinerary,
        hotels: [
          { 
            name: `${to} Grand Hotel`, 
            address: `${to} City Center`, 
            price: `₹${hotelPricePerNight}/night`, 
            rating: 4.5, 
            description: "Luxury accommodation in the heart of the city with excellent amenities and service.", 
            imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${geoData.lat},${geoData.lon}&query=hotels`
          },
          { 
            name: `${to} Heritage Hotel`, 
            address: `${to} Cultural District`, 
            price: `₹${Math.round(hotelPricePerNight * 0.7)}/night`, 
            rating: 4.2, 
            description: "Charming hotel with traditional architecture and warm hospitality.", 
            imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${geoData.lat},${geoData.lon}&query=boutique+hotels`
          }
        ],
        transportation: [
          { type: 'flight', name: 'Direct Flight', estimatedPrice: `₹${Math.round(budgetAmount * 0.2)}`, duration: '2-3 hours', provider: 'Local Airlines' },
          { type: 'train', name: 'Express Train', estimatedPrice: `₹${Math.round(budgetAmount * 0.1)}`, duration: '4-5 hours', provider: 'Railways' }
        ],
        weather_info: `Typical weather in ${to} varies by season. Check local forecast before your trip.`,
        best_time_to_visit: "October to March for the best weather conditions",
        local_tips: [
          `Use public transport to explore ${to} efficiently`,
          "Book popular attractions in advance",
          "Try local cuisine at recommended restaurants",
          "Carry a reusable water bottle",
          "Learn a few basic local phrases",
          "Keep local emergency numbers handy"
        ],
        destination_coords: {
          lat: geoData.lat,
          lon: geoData.lon,
          mapsLink: `https://www.google.com/maps/search/?api=1&query=${geoData.lat},${geoData.lon}`
        }
      }
    };

  } catch (error) {
    console.error("API Error:", error);
    return { 
      success: false, 
      error: error.message || "Failed to generate itinerary. Please try again with a different destination." 
    };
  }
};
