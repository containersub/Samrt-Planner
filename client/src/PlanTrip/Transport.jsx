// Transport.jsx (updated version)
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plane, Bus, Train, Ship, Clock, IndianRupee, Filter, ArrowLeft, 
  Globe, ExternalLink, Calendar, Users, Star, Info, X, AlertCircle, MapPin,
  Timer, Shield, Utensils, WifiOff, Armchair, Wind, Navigation, Wifi,
  Battery, ChevronDown, Coffee
} from 'lucide-react';

import { getFlightOptions } from './aviationstackService';

const Transport = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tripData = location.state?.tripData;
  const formData = location.state?.formData;

  const [activeTab, setActiveTab] = useState('flight');
  const [transportData, setTransportData] = useState({});
  const [loading, setLoading] = useState(true);
  const [availableTabs, setAvailableTabs] = useState([]);
  const [filters, setFilters] = useState({
    maxPrice: null,
    providers: [],
    type: 'any'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [error, setError] = useState(null);

  // Define tabs for transport types
  const tabs = [
    { id: 'flight', name: 'Flights', icon: Plane, color: 'cyan' },
    { id: 'train', name: 'Trains', icon: Train, color: 'blue' },
    { id: 'bus', name: 'Buses', icon: Bus, color: 'green' },
    { id: 'ship', name: 'Ships', icon: Ship, color: 'purple' }
  ];

  useEffect(() => {
    if (!tripData || !formData) {
      navigate('/create-trip');
      return;
    }

    fetchAllTransportOptions();
  }, [formData]);

const fetchAllTransportOptions = async () => {
  setLoading(true);
  setError(null);
  
  try {
    const results = {};
    
    // Fetch flights using aviationstack
    const flightResults = await getFlightOptions(formData);
    results.flight = flightResults;
    
    // For other transport types, keep your existing logic or add similar APIs
    // You can add train, bus, ship APIs here
    
    // For now, keep the mock data for other transport types
    // or you can integrate other APIs similarly
    
    setTransportData(results);
    
    // Determine which tabs are available
    const available = [];
    if (results.flight?.success && results.flight.flights?.length > 0) available.push('flight');
    
    // Add other tabs if you have data for them
    // if (results.train?.success && results.train.trains?.length > 0) available.push('train');
    // if (results.bus?.success && results.bus.buses?.length > 0) available.push('bus');
    // if (results.ship?.success && results.ship.ships?.length > 0) available.push('ship');
    
    setAvailableTabs(available);
    
    // Set default active tab
    if (available.length > 0 && !available.includes(activeTab)) {
      setActiveTab(available[0]);
    }
    
  } catch (err) {
    setError('Failed to fetch transport options. Please try again.');
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  // Get current tab's data
  const getCurrentTabData = () => {
    switch(activeTab) {
      case 'flight': return transportData.flight;
      case 'train': return transportData.train;
      case 'bus': return transportData.bus;
      case 'ship': return transportData.ship;
      default: return null;
    }
  };

  // Filter services
  const filterServices = (services) => {
    if (!services) return [];
    
    let filtered = [...services];
    
    if (filters.maxPrice) {
      filtered = filtered.filter(s => s.price <= filters.maxPrice);
    }
    
    if (filters.providers.length > 0) {
      filtered = filtered.filter(s => {
        const providerName = s.airline || s.operator || s.name || '';
        return filters.providers.some(p => providerName.includes(p));
      });
    }
    
    return filtered;
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get amenity icon
  const getAmenityIcon = (amenity, value) => {
    if (!value) return null;
    
    const icons = {
      wifi: <Wifi size={14} className="text-cyan-500" />,
      meal: <Utensils size={14} className="text-cyan-500" />,
      entertainment: <span className="text-cyan-500">🎬</span>,
      charging: <Battery size={14} className="text-cyan-500" />,
      ac: <Wind size={14} className="text-cyan-500" />,
      sleeper: <Armchair size={14} className="text-cyan-500" />
    };
    return icons[amenity] || null;
  };

  if (!tripData || !formData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-cyan-500 mx-auto mb-4" />
          <p className="text-lg mb-4">No trip data found. Please create a trip first.</p>
          <button 
            onClick={() => navigate('/create-trip')}
            className="px-6 py-2 bg-cyan-600 rounded-xl hover:bg-cyan-500 transition-colors"
          >
            Create Trip
          </button>
        </div>
      </div>
    );
  }

  const { from, to, days, peoples, budgetAmount } = formData;
  const currentData = getCurrentTabData();
  const services = currentData?.success ? 
    (activeTab === 'flight' ? currentData.flights : 
     activeTab === 'train' ? currentData.trains :
     activeTab === 'bus' ? currentData.buses :
     activeTab === 'ship' ? currentData.ships : []) : [];
  
  const filteredServices = filterServices(services);
  const currentTab = tabs.find(t => t.id === activeTab);
  const color = currentTab?.color || 'cyan';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-6 transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Trip Details
          </button>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-500 bg-clip-text text-transparent mb-2">
                Transport Options
              </h1>
              <div className="flex items-center gap-2 text-slate-400">
                <Navigation size={18} className="text-cyan-400" />
                <span className="font-semibold text-white">{from}</span>
                <span>→</span>
                <span className="font-semibold text-white">{to}</span>
              </div>
            </div>

            {services.length > 0 && (
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 rounded-xl flex items-center gap-2 transition-colors self-start"
              >
                <Filter size={18} />
                Filters
                {(filters.maxPrice || filters.providers.length > 0 || filters.type !== 'any') && (
                  <span className="bg-cyan-600 text-xs px-2 py-0.5 rounded-full">
                    {filters.providers.length + (filters.maxPrice ? 1 : 0) + (filters.type !== 'any' ? 1 : 0)}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Transport Type Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isAvailable = availableTabs.includes(tab.id);
            
            if (!isAvailable) return null;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  isActive 
                    ? `bg-${tab.color}-600 text-white shadow-lg shadow-${tab.color}-900/30 scale-105`
                    : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Icon size={20} />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Airport Information (for flights) */}
        {activeTab === 'flight' && currentData?.success && currentData.fromAirport && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-cyan-950/30 border border-cyan-800/30 rounded-xl"
          >
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Plane size={16} className="text-cyan-400" />
                <span className="text-slate-400">From:</span>
                <span className="font-semibold">{currentData.fromAirport.name} ({currentData.fromAirport.code})</span>
                <span className="text-xs text-slate-500">• {currentData.fromAirport.distance} from city</span>
              </div>
              <div className="flex items-center gap-2">
                <Plane size={16} className="text-cyan-400 rotate-90" />
                <span className="text-slate-400">To:</span>
                <span className="font-semibold">{currentData.toAirport.name} ({currentData.toAirport.code})</span>
                <span className="text-xs text-slate-500">• {currentData.toAirport.distance} from city</span>
              </div>
            </div>
            {currentData.connectingFlights && (
              <p className="mt-2 text-xs text-yellow-400 flex items-center gap-1">
                <Info size={12} /> Connecting flight required for this route
              </p>
            )}
          </motion.div>
        )}

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && services.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8 p-6 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg">Filter {activeTab === 'flight' ? 'Flights' : activeTab === 'bus' ? 'Buses' : activeTab === 'train' ? 'Trains' : 'Ships'}</h3>
                <button onClick={() => setShowFilters(false)} className="p-1 hover:bg-slate-800 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Price Range */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Max Price</label>
                  <input
                    type="range"
                    min="0"
                    max={parseInt(budgetAmount)}
                    value={filters.maxPrice || parseInt(budgetAmount)}
                    onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
                    className="w-full accent-cyan-500"
                  />
                  <div className="flex justify-between mt-2 text-sm">
                    <span>₹0</span>
                    <span className="text-cyan-400">{formatCurrency(filters.maxPrice || budgetAmount)}</span>
                  </div>
                </div>

                {/* Providers/Airlines */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Available Providers</label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {[...new Set(services.map(s => s.airline || s.operator || s.name))].slice(0, 6).map(provider => (
                      <label key={provider} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.providers.includes(provider)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFilters({...filters, providers: [...filters.providers, provider]});
                            } else {
                              setFilters({...filters, providers: filters.providers.filter(p => p !== provider)});
                            }
                          }}
                          className="rounded border-slate-600 text-cyan-500 focus:ring-cyan-500"
                        />
                        <span className="text-sm">{provider}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Class/Type Filter */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Service Class</label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({...filters, type: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl focus:border-cyan-500 outline-none"
                  >
                    <option value="any">All Classes</option>
                    <option value="Economy">Economy</option>
                    <option value="Business">Business</option>
                    <option value="First">First Class</option>
                    <option value="AC">AC</option>
                    <option value="Non-AC">Non-AC</option>
                    <option value="Sleeper">Sleeper</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-4 pt-4 border-t border-slate-800">
                <button
                  onClick={() => setFilters({ maxPrice: null, providers: [], type: 'any' })}
                  className="px-4 py-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trip Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-gradient-to-r from-cyan-950/40 to-blue-950/40 border border-cyan-800/30 rounded-2xl"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-slate-400 mb-1">Total Budget</p>
              <p className="text-xl font-bold text-cyan-400">{formatCurrency(budgetAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Travelers</p>
              <p className="text-xl font-bold text-white">{peoples} {peoples > 1 ? 'People' : 'Person'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Trip Duration</p>
              <p className="text-xl font-bold text-white">{days} Days</p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Journey Type</p>
              <p className="text-xl font-bold text-white">{from} → {to}</p>
            </div>
          </div>
        </motion.div>

        {/* Error Display */}
        {error && (
          <div className="mb-8 p-4 bg-red-950/30 border border-red-800/30 rounded-xl text-red-400 flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mb-4"></div>
            <p className="text-slate-400">Searching for available {activeTab} options...</p>
          </div>
        ) : !currentData?.success ? (
          <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
            <AlertCircle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No {activeTab} services available</h3>
            <p className="text-slate-400 mb-4">{currentData?.error || `No ${activeTab} found for this route`}</p>
            {currentData?.suggestion && (
              <p className="text-sm text-cyan-400 mb-6">{currentData.suggestion}</p>
            )}
            <button
              onClick={() => {
                const otherTabs = availableTabs.filter(t => t !== activeTab);
                if (otherTabs.length > 0) {
                  setActiveTab(otherTabs[0]);
                }
              }}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-semibold transition-colors"
            >
              Try {otherTabs.length > 0 ? otherTabs[0] : 'other'} options
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
            <AlertCircle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No results match your filters</h3>
            <button
              onClick={() => setFilters({ maxPrice: null, providers: [], type: 'any' })}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-semibold transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <p className="text-slate-400">
                Found <span className="text-white font-semibold">{filteredServices.length}</span> {activeTab} options
              </p>
              <select className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm">
                <option>Sort by: Price (Lowest)</option>
                <option>Sort by: Duration (Shortest)</option>
                <option>Sort by: Departure (Earliest)</option>
              </select>
            </div>

            <div className="space-y-4">
              {filteredServices.map((service, index) => (
                <motion.div
                  key={service.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden hover:border-${color}-800/50 transition-all hover:shadow-lg hover:shadow-${color}-900/20`}
                >
                  <div className="p-6">
                    {/* Provider and Price Row */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                      <div className="flex items-center gap-3 mb-3 md:mb-0">
                        <div className={`w-12 h-12 bg-${color}-950/50 rounded-xl flex items-center justify-center text-2xl`}>
                          {activeTab === 'flight' ? '✈️' : 
                           activeTab === 'train' ? '🚂' : 
                           activeTab === 'bus' ? '🚌' : '🚢'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">
                              {service.airline || service.operator || service.name}
                            </h3>
                            {service.flightNumber && (
                              <span className={`text-xs px-2 py-0.5 bg-${color}-950/50 text-${color}-400 rounded-full`}>
                                {service.flightNumber}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <span>{service.type || service.class || 'Economy'}</span>
                            {service.rating && (
                              <>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                  <span>{service.rating}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-3xl font-bold text-${color}-400`}>
                          {formatCurrency(service.price || 
                            (service.price && service.price.Economy) || 
                            (service.price && Object.values(service.price)[0]) || 0)}
                        </p>
                        {service.price && typeof service.price === 'object' && (
                          <p className="text-xs text-slate-400">from {Object.keys(service.price).join('/')}</p>
                        )}
                      </div>
                    </div>

                    {/* Journey Details */}
                    <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center mb-4">
                      <div className="md:col-span-2 text-center md:text-left">
                        <p className="text-2xl font-bold">
                          {service.departure?.time || service.departure}
                        </p>
                        <p className="text-sm text-slate-400">{from}</p>
                        {service.departure?.point && (
                          <p className="text-xs text-slate-500">{service.departure.point}</p>
                        )}
                      </div>

                      <div className="md:col-span-3 flex flex-col items-center">
                        <div className="flex items-center justify-center w-full gap-2">
                          <div className="h-0.5 w-full bg-slate-700"></div>
                          {activeTab === 'flight' ? (
                            <Plane size={16} className={`text-${color}-400 rotate-90`} />
                          ) : activeTab === 'train' ? (
                            <Train size={16} className={`text-${color}-400`} />
                          ) : activeTab === 'bus' ? (
                            <Bus size={16} className={`text-${color}-400`} />
                          ) : (
                            <Ship size={16} className={`text-${color}-400`} />
                          )}
                        </div>
                        <p className="text-sm font-medium mt-1">{service.duration}</p>
                      </div>

                      <div className="md:col-span-2 text-center md:text-right">
                        <p className="text-2xl font-bold">
                          {service.arrival?.time || service.arrival}
                        </p>
                        <p className="text-sm text-slate-400">{to}</p>
                        {service.arrival?.point && (
                          <p className="text-xs text-slate-500">{service.arrival.point}</p>
                        )}
                      </div>
                    </div>

                    {/* Amenities and Features */}
                    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-800">
                      {service.seatsAvailable && (
                        <div className="flex items-center gap-1 text-sm text-slate-400">
                          <Users size={14} className={`text-${color}-500`} />
                          <span>{service.seatsAvailable} seats left</span>
                        </div>
                      )}
                      
                      {service.amenities && Object.entries(service.amenities).map(([key, value]) => {
                        if (value) {
                          return (
                            <div key={key} className="flex items-center gap-1 text-sm text-slate-400">
                              {getAmenityIcon(key, value)}
                              <span className="capitalize">{key}</span>
                            </div>
                          );
                        }
                        return null;
                      })}

                      {service.baggage && (
                        <div className="flex items-center gap-1 text-sm text-slate-400">
                          <Briefcase size={14} className="text-cyan-500" />
                          <span>{service.baggage}</span>
                        </div>
                      )}

                      {service.runningDays && (
                        <div className="text-xs text-slate-500">
                          Runs on: {service.runningDays.join(', ')}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 mt-4 pt-4 border-t border-slate-800">
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(
                          activeTab === 'flight' ? `${service.airline} ${service.flightNumber} booking` :
                          activeTab === 'train' ? `IRCTC ${service.number} booking` :
                          activeTab === 'bus' ? `${service.operator} bus booking ${from} to ${to}` :
                          `${service.name} ferry booking`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 px-4 py-3 bg-${color}-600 hover:bg-${color}-500 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]`}
                      >
                        <Globe size={18} />
                        Book Now
                        <ExternalLink size={14} />
                      </a>
                      <button
                        onClick={() => setSelectedService(selectedService?.id === service.id ? null : service)}
                        className="px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <Info size={18} />
                        Details
                        <ChevronDown size={16} className={`transition-transform ${selectedService?.id === service.id ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {selectedService?.id === service.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t border-slate-800 overflow-hidden"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h4 className={`font-semibold mb-3 text-${color}-400`}>Fare Details</h4>
                              {service.price && typeof service.price === 'object' ? (
                                <table className="w-full text-sm">
                                  <tbody>
                                    {Object.entries(service.price).map(([className, price]) => (
                                      <tr key={className} className="border-b border-slate-800">
                                        <td className="py-2 text-slate-400">{className}</td>
                                        <td className="py-2 text-right">{formatCurrency(price)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <p className="text-sm">Base fare: {formatCurrency(service.price)}</p>
                              )}

                              {service.classes && (
                                <>
                                  <h4 className={`font-semibold mt-4 mb-2 text-${color}-400`}>Available Classes</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {service.classes.map(cls => (
                                      <span key={cls} className="px-2 py-1 bg-slate-800 rounded-lg text-xs">
                                        {cls}
                                      </span>
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>

                            <div>
                              <h4 className={`font-semibold mb-3 text-${color}-400`}>Additional Information</h4>
                              {service.boardingPoints && (
                                <div className="mb-3">
                                  <p className="text-xs text-slate-400 mb-1">Boarding Points:</p>
                                  <ul className="text-sm space-y-1">
                                    {service.boardingPoints.map((point, i) => (
                                      <li key={i} className="flex items-center gap-1">
                                        <MapPin size={12} className="text-cyan-500" />
                                        {point}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              
                              {service.droppingPoints && (
                                <div>
                                  <p className="text-xs text-slate-400 mb-1">Dropping Points:</p>
                                  <ul className="text-sm space-y-1">
                                    {service.droppingPoints.map((point, i) => (
                                      <li key={i} className="flex items-center gap-1">
                                        <MapPin size={12} className="text-cyan-500" />
                                        {point}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {service.runningDays && (
                                <p className="mt-2 text-xs text-slate-400">
                                  Runs on: {service.runningDays.join(', ')}
                                </p>
                              )}

                              {service.platform && (
                                <p className="mt-2 text-xs text-slate-400">
                                  Platform: {service.platform}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {/* Travel Tips */}
        {availableTabs.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 p-6 bg-gradient-to-r from-blue-950/30 to-purple-950/30 border border-blue-800/30 rounded-2xl"
          >
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <Info size={18} className="text-cyan-400" />
              Travel Tips for {activeTab === 'flight' ? 'Flights' : 
                              activeTab === 'train' ? 'Trains' : 
                              activeTab === 'bus' ? 'Buses' : 'Ships'}
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              {activeTab === 'flight' && (
                <>
                  <li>• Book at least 3-4 weeks in advance for best prices</li>
                  <li>• Check baggage allowance before booking</li>
                  <li>• Reach airport 2-3 hours before departure</li>
                  <li>• Web check-in opens 48 hours before flight</li>
                </>
              )}
              {activeTab === 'train' && (
                <>
                  <li>• Book IRCTC tickets 120 days in advance</li>
                  <li>• Use Tatkal quota for last-minute bookings (opens 1 day before)</li>
                  <li>• Check PNR status before travel</li>
                  <li>• Carry valid ID proof for ticket verification</li>
                </>
              )}
              {activeTab === 'bus' && (
                <>
                  <li>• Book at least 1-2 weeks in advance for better seat selection</li>
                  <li>• Choose front seats for a smoother journey</li>
                  <li>• Check bus amenities before booking</li>
                  <li>• Reach boarding point 30 minutes early</li>
                </>
              )}
              {activeTab === 'ship' && (
                <>
                  <li>• Book ferry tickets at least 2-3 weeks in advance during peak season</li>
                  <li>• Check weather conditions before booking</li>
                  <li>• Carry motion sickness medication if prone</li>
                  <li>• Reach port at least 2 hours before departure</li>
                </>
              )}
            </ul>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Transport;