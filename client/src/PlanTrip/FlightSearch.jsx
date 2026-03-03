// components/FlightSearch.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plane, Calendar, Loader, AlertCircle, ArrowLeft
} from 'lucide-react';
import { searchFlights } from '../services/flightSearchService';
import { useLocation } from '../context/LocationContext';
import { useNavigate } from 'react-router-dom';

const FlightSearch = () => {
  const { from, to } = useLocation();
  const navigate = useNavigate();
  const [flightsToday, setFlightsToday] = useState([]);
  const [flightsTomorrow, setFlightsTomorrow] = useState([]);
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const formatYMD = (date) => date.toISOString().split('T')[0];

  useEffect(() => {
    // Check if we have valid IATA codes (3 letters)
    const isValidCode = (code) => code && typeof code === 'string' && code.length === 3;
    
    if (!isValidCode(from) || !isValidCode(to)) {
      setFlightsToday([]);
      setFlightsTomorrow([]);
      setError(null);
      return;
    }

    const loadFlights = async () => {
      setLoadingFlights(true);
      setError(null);

      try {
        console.log(`Searching flights from ${from} to ${to}`);
        
        const [todayRes, tomorrowRes] = await Promise.all([
          searchFlights({
            originCode: from,
            destinationCode: to,
            date: formatYMD(today),
            adults: 1,
            currency: 'INR'
          }),
          searchFlights({
            originCode: from,
            destinationCode: to,
            date: formatYMD(tomorrow),
            adults: 1,
            currency: 'INR'
          })
        ]);

        const processResponse = (res) => {
          if (res?.status && res.data?.itineraries?.length > 0) {
            return res.data.itineraries
              .sort((a, b) => a.price.raw - b.price.raw)
              .slice(0, 8);
          }
          return [];
        };

        const todayFlights = processResponse(todayRes);
        const tomorrowFlights = processResponse(tomorrowRes);

        setFlightsToday(todayFlights);
        setFlightsTomorrow(tomorrowFlights);

        if (todayFlights.length === 0 && tomorrowFlights.length === 0) {
          setError("No flights found for the next two days. Try different dates or cities.");
        }
      } catch (err) {
        console.error("Flight search error:", err);
        setError("Failed to load flights. Please try again later.");
      } finally {
        setLoadingFlights(false);
      }
    };

    loadFlights();
  }, [from, to, retryCount]); // Add retryCount to dependencies

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  const renderFlightCards = (flights, title, dateObj) => (
    <div className="mb-14">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <Calendar size={28} className="text-cyan-400" />
        {title} — {dateObj.toLocaleDateString('en-IN', { 
          weekday: 'short', 
          day: 'numeric', 
          month: 'short', 
          year: 'numeric' 
        })}
      </h2>

      {flights.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-3xl border border-slate-800">
          <Plane size={56} className="mx-auto text-slate-600 mb-5 opacity-80" />
          <p className="text-slate-300 text-lg">No flights available for this date</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {flights.map((it, idx) => {
            const leg = it.legs?.[0];
            if (!leg) return null;

            const depTime = leg.departure
              ? new Date(leg.departure).toLocaleTimeString('en-IN', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: true 
                })
              : "—:—";

            const arrTime = leg.arrival
              ? new Date(leg.arrival).toLocaleTimeString('en-IN', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: true 
                })
              : "—:—";

            const durH = Math.floor(leg.durationInMinutes / 60);
            const durM = leg.durationInMinutes % 60;

            const carrier = leg.carriers?.marketing?.[0] || { name: "Unknown", logoUrl: "" };

            // MakeMyTrip deep link
            const mmtLink = `https://www.makemytrip.com/flight/search?itinerary=${from}-${to}-${formatYMD(new Date(leg.departure))}&tripType=O&paxType=A-1_C-0_I-0&intl=false&cabinClass=E`;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
                className="bg-slate-900/70 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-cyan-700/60 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Airline / Flight number */}
                  <div className="flex items-center gap-4 min-w-[180px]">
                    {carrier.logoUrl ? (
                      <img
                        src={carrier.logoUrl}
                        alt={carrier.name}
                        className="w-12 h-12 rounded-full bg-slate-800 object-contain p-1"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://via.placeholder.com/48?text=${carrier.name?.[0] || '?'}`;
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 font-bold">
                        {carrier.name?.[0] || '?'}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{carrier.name}</p>
                      <p className="text-sm text-slate-400">{leg.segments?.[0]?.flightNumber || '—'}</p>
                    </div>
                  </div>

                  {/* Departure */}
                  <div className="text-center md:text-left">
                    <p className="text-2xl font-bold">{depTime}</p>
                    <p className="text-sm text-slate-400">{from}</p>
                  </div>

                  {/* Duration & Stops */}
                  <div className="flex flex-col items-center text-center">
                    <p className="text-lg font-medium text-slate-200">
                      {durH}h {durM.toString().padStart(2, '0')}m
                    </p>
                    <div className="w-28 h-px bg-slate-700 my-1.5" />
                    <p className="text-xs text-slate-500">
                      {leg.stopCount === 0 ? 'Non-stop' : `${leg.stopCount} stop${leg.stopCount > 1 ? 's' : ''}`}
                    </p>
                  </div>

                  {/* Arrival */}
                  <div className="text-center md:text-right">
                    <p className="text-2xl font-bold">{arrTime}</p>
                    <p className="text-sm text-slate-400">{to}</p>
                  </div>

                  {/* Price & Book */}
                  <div className="text-right min-w-[140px]">
                    <p className="text-3xl font-bold text-cyan-400">{it.price.formatted || '₹—'}</p>
                    <a
                      href={mmtLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex px-7 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:brightness-110 transition"
                    >
                      Book Now
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-100 py-10 px-5 sm:px-8 lg:px-12">
      <div className="max-w-6xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} /> Back
        </button>

        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
            Flights for Your Trip
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            {from && to
              ? `Showing options from ${from} to ${to}`
              : "Select origin and destination in the trip planner to see flights"}
          </p>
        </header>

        {loadingFlights && (
          <div className="text-center py-24">
            <Loader className="w-16 h-16 text-cyan-500 animate-spin mx-auto mb-6" />
            <p className="text-xl text-slate-300">Searching best flights...</p>
          </div>
        )}

        {!loadingFlights && (!from || !to) && (
          <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800/60">
            <Plane size={72} className="mx-auto text-slate-600 mb-6" />
            <p className="text-2xl text-slate-300 mb-3">No locations selected yet</p>
            <p className="text-slate-500 mb-6">
              Choose your departure and arrival cities in the trip creation flow
            </p>
            <button
              onClick={() => navigate('/create-trip')}
              className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl font-semibold hover:brightness-110 transition"
            >
              Plan a Trip
            </button>
          </div>
        )}

        {!loadingFlights && from && to && error && (
          <div className="text-center py-16 bg-red-950/30 border border-red-800/50 rounded-3xl">
            <AlertCircle size={64} className="mx-auto text-red-400 mb-6" />
            <p className="text-xl text-red-300 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-6 py-2 bg-red-900/50 hover:bg-red-900/70 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {!loadingFlights && from && to && !error && (
          <>
            {flightsToday.length === 0 && flightsTomorrow.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800/60">
                <Plane size={72} className="mx-auto text-slate-600 mb-6" />
                <p className="text-2xl text-slate-300 mb-3">No flights found</p>
                <p className="text-slate-500">
                  Try different dates or check back later
                </p>
              </div>
            ) : (
              <>
                {renderFlightCards(flightsToday, "Today", today)}
                {renderFlightCards(flightsTomorrow, "Tomorrow", tomorrow)}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FlightSearch;