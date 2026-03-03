import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Hotel, MapPin, Clock, IndianRupee, Plane, Train, Info, 
  ExternalLink, Star, Navigation, Loader 
} from 'lucide-react';
import { motion } from 'framer-motion';

import { fetchHotelsForTrip } from '../services/hotelService';
import { 
  fetchAccommodationsFromOpenTripMap, 
  getCityCoordinates 
} from '../services/openTripMapService';

// ────────────────────────────────────────────────────────────────
// Location Link Component
// ────────────────────────────────────────────────────────────────
const LocationLink = ({ location, children, className = "", showIcon = true }) => {
  if (!location?.mapsLink) return <span className={className}>{children}</span>;
  
  return (
    <a 
      href={location.mapsLink} 
      target="_blank" 
      rel="noopener noreferrer"
      className={`${className} hover:text-cyan-400 transition-colors inline-flex items-center gap-1 group cursor-pointer`}
      onClick={(e) => e.stopPropagation()}
      title="Click to open in Google Maps"
    >
      {children}
      {showIcon && <ExternalLink size={14} className="text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />}
    </a>
  );
};

// ────────────────────────────────────────────────────────────────
// Hotel Card Component (works for both LiteAPI and OpenTripMap data)
// ────────────────────────────────────────────────────────────────
const HotelCard = ({ hotel, index, handleImageError }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg hover:shadow-cyan-900/20 transition-all hover:scale-[1.02] group"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={hotel.imageUrl} 
          alt={hotel.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => handleImageError(e, hotel.name)}
        />
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg text-yellow-400 text-sm flex items-center gap-1">
          <Star size={14} className="fill-yellow-400 text-yellow-400" />
          <span>{hotel.rating || "–"}</span>
        </div>
        {hotel.mapsLink && (
          <a
            href={hotel.mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 left-2 bg-cyan-600/90 hover:bg-cyan-600 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors"
            title="View on Google Maps"
          >
            <Navigation size={12} /> Directions
          </a>
        )}
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-cyan-300 mb-2">
          <LocationLink location={hotel} showIcon={true}>
            {hotel.name}
          </LocationLink>
        </h3>
        <p className="text-sm text-slate-400 mb-3 flex items-start gap-1">
          <MapPin size={14} className="mt-1 flex-shrink-0 text-cyan-500" /> 
          <LocationLink location={hotel} className="text-sm hover:text-cyan-400 transition-colors" showIcon={false}>
            {hotel.address || "Location in city center"}
          </LocationLink>
        </p>
        <div className="space-y-2 mb-3">
          <p className="text-sm text-slate-400 flex items-center gap-2">
            <IndianRupee size={14} className="text-cyan-500" /> 
            <span className="font-semibold text-white">{hotel.price || "—"}</span>
            <span className="text-xs text-slate-500">{hotel.price ? "per night" : ""}</span>
          </p>
        </div>
        <p className="text-sm text-slate-300 line-clamp-2">
          {hotel.description || "Popular accommodation in the area"}
        </p>
        
        <div className="mt-3 flex flex-wrap gap-1">
          {hotel.kinds?.includes("hotel") && <span className="text-xs bg-slate-800 px-2 py-1 rounded-full text-slate-400">Hotel</span>}
          {hotel.kinds?.includes("hostel") && <span className="text-xs bg-slate-800 px-2 py-1 rounded-full text-slate-400">Hostel</span>}
          {hotel.kinds?.includes("guest_house") && <span className="text-xs bg-slate-800 px-2 py-1 rounded-full text-slate-400">Guest House</span>}
          <span className="text-xs bg-slate-800 px-2 py-1 rounded-full text-slate-400">WiFi</span>
        </div>
      </div>
    </motion.div>
  );
};

// ────────────────────────────────────────────────────────────────
// Place Card Component (unchanged)
// ────────────────────────────────────────────────────────────────
const PlaceCard = ({ place, dayIndex, placeIndex, handleImageError }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: (dayIndex * 0.2) + (placeIndex * 0.1) }}
      className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/40 hover:border-cyan-800/50 transition-all hover:shadow-lg hover:shadow-cyan-900/20 group"
    >
      <div className="relative h-40 overflow-hidden">
        <img 
          src={place.imageUrl} 
          alt={place.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => handleImageError(e, place.name)}
        />
        {place.rate && (
          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg text-yellow-400 text-xs flex items-center gap-1">
            <Star size={12} className="fill-yellow-400" />
            <span>{place.rate}/7</span>
          </div>
        )}
        {place.location?.mapsLink && (
          <a
            href={place.location.mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 left-2 bg-cyan-600/90 hover:bg-cyan-600 backdrop-blur-sm px-2 py-1 rounded-lg text-xs flex items-center gap-1 transition-colors"
          >
            <Navigation size={10} /> Navigate
          </a>
        )}
      </div>
      <div className="p-4">
        <h4 className="text-lg font-semibold text-white mb-2">
          <LocationLink location={place.location} className="text-lg">
            {place.name}
          </LocationLink>
        </h4>
        <p className="text-sm text-slate-300 mb-3 line-clamp-2">{place.details}</p>
        
        {place.location?.address && (
          <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
            <MapPin size={12} className="text-cyan-500 flex-shrink-0" /> 
            <span className="truncate">{place.location.address}</span>
          </p>
        )}
        
        <div className="space-y-1 text-sm border-t border-slate-800 pt-2 mt-2">
          <p className="text-slate-400 flex items-center gap-2">
            <IndianRupee size={14} className="text-cyan-500 flex-shrink-0" /> 
            <span className="text-xs">{place.ticketPrice || "—"}</span>
          </p>
          <p className="text-slate-400 flex items-center gap-2">
            <Clock size={14} className="text-cyan-500 flex-shrink-0" /> 
            <span className="text-xs">Best time: {place.timeToVisit || "—"}</span>
          </p>
          <p className="text-slate-400 flex items-center gap-2">
            <Clock size={14} className="text-cyan-500 flex-shrink-0" /> 
            <span className="text-xs">Duration: {place.duration || "—"}</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// Fallback hotels (used only if BOTH sources return nothing)
const getFallbackHotels = (city) => [
  {
    name: `Luxury Stay ${city}`,
    imageUrl: `https://picsum.photos/seed/luxury-${encodeURIComponent(city)}/800/600`,
    rating: "4.8",
    address: `City Center, ${city}`,
    price: "₹8,999",
    description: "5-star hotel with spa, pool, and city views",
    mapsLink: `https://www.google.com/maps/search/hotels+${encodeURIComponent(city)}`
  },
  {
    name: `Comfort Inn ${city}`,
    imageUrl: `https://picsum.photos/seed/comfort-${encodeURIComponent(city)}/800/600`,
    rating: "4.2",
    address: `Downtown, ${city}`,
    price: "₹4,200",
    description: "Affordable stay with free breakfast and WiFi",
    mapsLink: `https://www.google.com/maps/search/hotels+${encodeURIComponent(city)}`
  },
];

const TripDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tripData = location.state?.tripData;

  const [liteHotels, setLiteHotels]         = useState([]);
  const [openTripHotels, setOpenTripHotels] = useState([]);

  const [isLoadingLite, setIsLoadingLite]       = useState(true);
  const [isLoadingOpenTrip, setIsLoadingOpenTrip] = useState(true);

  const {
    destination,
    duration,
    travelers,
    itinerary = [],
    weather_info,
    best_time_to_visit,
    local_tips = [],
    destination_coords
  } = tripData || {};

  const handleImageError = (e, name) => {
    e.target.src = `https://picsum.photos/seed/${encodeURIComponent(name || "hotel")}/800/600`;
  };

  // ─── Load hotels from LiteAPI (your original logic) ───────────────────────
  useEffect(() => {
    const loadLiteHotels = async () => {
      if (!destination) return;

      setIsLoadingLite(true);

      try {
        const daysNum = parseInt(String(duration || '5').replace(/\D/g, '')) || 5;
        const checkInDate = new Date();
        checkInDate.setDate(checkInDate.getDate() + 14);
        const checkIn = checkInDate.toISOString().split('T')[0];

        const checkOutDate = new Date(checkInDate);
        checkOutDate.setDate(checkOutDate.getDate() + daysNum);
        const checkOut = checkOutDate.toISOString().split('T')[0];

        let hotels = await fetchHotelsForTrip(
          destination, 
          checkIn, 
          checkOut, 
          parseInt(tripData.travelers || '2')
        );

        if (!hotels || hotels.length === 0) {
          hotels = getFallbackHotels(destination);
        }

        setLiteHotels(hotels);
      } catch (err) {
        console.error("LiteAPI / hotelService failed:", err);
        setLiteHotels(getFallbackHotels(destination));
      } finally {
        setIsLoadingLite(false);
      }
    };

    loadLiteHotels();
  }, [destination, duration, travelers, tripData]);

  // ─── Load accommodations from OpenTripMap ────────────────────────────────
  useEffect(() => {
    const loadOpenTripData = async () => {
      if (!destination) return;
      
      setIsLoadingOpenTrip(true);
      
      try {
        let lat = destination_coords?.lat || destination_coords?.latitude;
        let lon = destination_coords?.lon || destination_coords?.longitude;

        // Fallback: geocode city name if no coordinates provided
        if (!lat || !lon) {
          const coords = await getCityCoordinates(destination);
          if (coords) {
            lat = coords.lat;
            lon = coords.lon;
          }
        }

        if (!lat || !lon) {
          console.warn("No coordinates available for OpenTripMap query");
          setOpenTripHotels([]);
          return;
        }

        const accommodations = await fetchAccommodationsFromOpenTripMap(
          destination,
          lat,
          lon,
          10,                             // number of results
          "hotels,hostels,guest_houses"   // kinds filter
        );

        setOpenTripHotels(accommodations);
      } catch (err) {
        console.error("OpenTripMap fetch failed:", err);
        setOpenTripHotels([]);
      } finally {
        setIsLoadingOpenTrip(false);
      }
    };

    loadOpenTripData();
  }, [destination, destination_coords]);

  if (!tripData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 to-black text-white p-6">
        <p className="text-center text-xl">No trip data available. Please generate a trip first.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black text-white pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Trips
        </button>

        {/* Header */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-center mb-4 bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent"
        >
          Your Trip to {destination}
        </motion.h1>

        {/* ─── Bookable Hotels (LiteAPI) ─────────────────────────────────────── */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-2">
            <Hotel className="text-cyan-400" /> Bookable Hotels
          </h2>

          {isLoadingLite ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="animate-spin text-cyan-400" size={48} />
            </div>
          ) : liteHotels.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liteHotels.map((hotel, index) => (
                <HotelCard 
                  key={`lite-${index}`} 
                  hotel={hotel} 
                  index={index} 
                  handleImageError={handleImageError}
                />
              ))}
            </div>
          ) : (
            <p className="text-slate-400 col-span-3 text-center py-8">
              No bookable hotels available at the moment.
            </p>
          )}
        </section>

        {/* ─── Popular Accommodations (OpenTripMap) ──────────────────────────── */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-2">
            <Hotel className="text-cyan-400" /> Popular Accommodations
            <span className="text-lg font-normal text-slate-400 ml-3">(OpenTripMap)</span>
          </h2>

          {isLoadingOpenTrip ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="animate-spin text-cyan-400" size={48} />
            </div>
          ) : openTripHotels.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {openTripHotels.map((hotel, index) => (
                <HotelCard 
                  key={`otm-${index}`} 
                  hotel={hotel} 
                  index={index} 
                  handleImageError={handleImageError}
                />
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-8">
              No notable hotels or accommodations found for this destination in OpenTripMap.
            </p>
          )}
        </section>

        {/* ─── Itinerary ─────────────────────────────────────────────────────── */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-2">
            <Clock className="text-cyan-400" /> Day-by-Day Itinerary
          </h2>
          {itinerary && itinerary.length > 0 ? itinerary.map((dayPlan, index) => (
            <motion.div
              key={dayPlan.day}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 mb-8 shadow-lg hover:shadow-cyan-900/20 transition-shadow"
            >
              <h3 className="text-2xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
                <Clock size={24} className="text-cyan-400" /> Day {dayPlan.day}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dayPlan.places.map((place, pIndex) => (
                  <PlaceCard 
                    key={pIndex} 
                    place={place} 
                    dayIndex={index} 
                    placeIndex={pIndex} 
                    handleImageError={handleImageError}
                  />
                ))}
              </div>
            </motion.div>
          )) : (
            <p className="text-slate-400">No itinerary available for this destination.</p>
          )}
        </section>

        {/* ─── Weather + Local Tips ──────────────────────────────────────────── */}
        <section className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6"
            >
              <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
                <Info size={20} className="text-cyan-400" /> Weather Information
              </h3>
              <p className="text-slate-300">{weather_info || 'Check local weather forecasts for accurate information.'}</p>
              <div className="mt-4 pt-4 border-t border-slate-800">
                <p className="text-slate-400">
                  <span className="text-cyan-400 font-semibold">Best time to visit:</span>{' '}
                  {best_time_to_visit || 'Year-round'}
                </p>
              </div>
              {destination_coords?.mapsLink && (
                <div className="mt-4">
                  <a
                    href={destination_coords.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-2 justify-center"
                  >
                    <Navigation size={16} /> View Destination on Google Maps
                  </a>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6"
            >
              <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
                <Info size={20} className="text-cyan-400" /> Local Tips
              </h3>
              <ul className="space-y-2">
                {local_tips && local_tips.length > 0 ? local_tips.map((tip, index) => (
                  <li key={index} className="text-slate-300 flex items-start gap-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                )) : (
                  <li className="text-slate-300">No specific local tips available</li>
                )}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* ─── Action Buttons ────────────────────────────────────────────────── */}
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2"
          >
            <span>🖨️</span> Print Itinerary
          </button>

          <button
            onClick={() => {
              const dataStr = JSON.stringify(tripData, null, 2);
              const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
              const exportFileDefaultName = `trip-to-${destination.toLowerCase().replace(/\s+/g, '-')}.json`;
              const link = document.createElement('a');
              link.setAttribute('href', dataUri);
              link.setAttribute('download', exportFileDefaultName);
              link.click();
            }}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2"
          >
            <span>💾</span> Save Trip
          </button>

          <button
            onClick={() => navigate('/flights', { 
              state: { 
                tripData,
                formData: {
                  from: tripData.from,
                  to: destination,
                  days: parseInt(duration || '5'),
                  peoples: parseInt(travelers || '2'),
                  budgetAmount: parseInt(tripData.budget?.replace(/[^0-9]/g, '') || '15000')
                }
              } 
            })}
            className="px-6 py-3 bg-cyan-700 hover:bg-cyan-600 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2"
          >
            <Plane size={18} /> View Flight Options
          </button>
          {/* Add this right after the Flights button */}
<button
  onClick={() => navigate('/trains', {
    state: {
      fromCode: tripData?.from,
      toCode: destination,
      fromLabel: tripData?.from || 'Origin',
      toLabel: destination,
    }
  })}
  className="px-6 py-3 bg-emerald-700 hover:bg-emerald-600 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2"
>
  <Train size={18} /> View Train Options
</button>

          {destination_coords?.mapsLink && (
            <a
              href={destination_coords.mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2"
            >
              <MapPin size={18} /> View on Google Maps
            </a>
          )}
        </div>

        <div className="mt-12 text-center text-sm text-slate-600">
          <p>Click on any location name or address to open in Google Maps • All images are representative</p>
        </div>

      </div>
    </div>
  );
};

export default TripDetails;