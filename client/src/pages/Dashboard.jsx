import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, Plane, Calendar, Clock, Plus, History, Sparkles,
  Hotel, Car, Footprints, LayoutDashboard, Settings, LogOut,
  TrendingUp, DollarSign, Users, Search, Bell, Menu, X,
  Sun, Cloud, CloudRain, Wind, Droplets, ChevronRight,
  Activity, Target, Bookmark, MessageSquare, Wallet,
  Coffee, Utensils, Camera, Palmtree, MoreHorizontal, 
  Filter, Grid, List, Download, Share2, Castle, Mountain
} from 'lucide-react';
import { Navigate, Link } from 'react-router-dom';

const Dashboard = () => {
  const { currentUser, userName, logout, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('Home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock data
  const recentTrips = [
    { 
      id: 't1', 
      title: 'Kerala Family Trip', 
      date: 'Mar 15–22, 2025', 
      status: 'planned',
      image: 'https://images.unsplash.com/photo-1602216056438-88e1898d8e1e?w=400&fit=crop&q=80',
      budget: 25000,
      spent: 12500,
      days: 7,
      destination: 'Kerala, India'
    },
    { 
      id: 't2', 
      title: 'Goa Weekend Escape', 
      date: 'Feb 28 – Mar 2, 2025', 
      status: 'ongoing',
      image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=400&fit=crop&q=80',
      budget: 15000,
      spent: 8500,
      days: 3,
      destination: 'Goa, India'
    },
    { 
      id: 't3', 
      title: 'Himachal Adventure', 
      date: 'Apr 10–18, 2025', 
      status: 'draft',
      image: 'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=400&fit=crop&q=80',
      budget: 35000,
      spent: 0,
      days: 8,
      destination: 'Himachal Pradesh, India'
    },
    { 
      id: 't4', 
      title: 'Rajasthan Heritage Tour', 
      date: 'May 1–8, 2025', 
      status: 'planned',
      image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&fit=crop&q=80',
      budget: 45000,
      spent: 20000,
      days: 7,
      destination: 'Rajasthan, India'
    },
  ];

  const upcomingActivities = [
    { id: 1, type: 'flight', title: 'Flight to Goa', time: 'Feb 28, 9:00 AM', icon: Plane, status: 'confirmed' },
    { id: 2, type: 'hotel', title: 'Check-in at Beach Resort', time: 'Feb 28, 12:00 PM', icon: Hotel, status: 'confirmed' },
    { id: 3, type: 'activity', title: 'Dinner at Fisherman\'s Wharf', time: 'Feb 28, 7:00 PM', icon: Utensils, status: 'pending' },
    { id: 4, type: 'transfer', title: 'Airport Pickup', time: 'Mar 2, 6:00 PM', icon: Car, status: 'confirmed' },
  ];

  const weatherData = {
    location: 'Goa',
    temp: 32,
    condition: 'Sunny',
    humidity: 65,
    wind: 12,
    forecast: [
      { day: 'Mon', high: 32, low: 24, condition: 'Sunny' },
      { day: 'Tue', high: 30, low: 23, condition: 'Cloudy' },
      { day: 'Wed', high: 28, low: 22, condition: 'Rainy' },
    ]
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Early returns AFTER all hooks have been called
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-400"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" />;

  const navItems = [
    { name: 'Home', icon: LayoutDashboard, path: '/dashboard', badge: null },
    { name: 'My Trips', icon: MapPin, path: '/trips', badge: recentTrips.length },
    { name: 'Bookings', icon: Calendar, path: '/bookings', badge: null },
    { name: 'History', icon: History, path: '/history', badge: null },
    { name: 'Saved', icon: Bookmark, path: '/saved', badge: 5 },
    { name: 'Messages', icon: MessageSquare, path: '/messages', badge: 2 },
    { name: 'Analytics', icon: Activity, path: '/analytics', badge: null },
    { name: 'Settings', icon: Settings, path: '/settings', badge: null },
  ];

  const getStatusColor = (status) => {
    switch(status) {
      case 'ongoing': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'planned': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'draft': return 'bg-slate-700/50 text-slate-400 border-slate-600/30';
      case 'completed': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-slate-700/50 text-slate-400';
    }
  };

  const renderWeatherIcon = (condition) => {
    switch(condition.toLowerCase()) {
      case 'sunny': return <Sun className="w-16 h-16 text-yellow-400" />;
      case 'cloudy': return <Cloud className="w-16 h-16 text-slate-400" />;
      case 'rainy': return <CloudRain className="w-16 h-16 text-blue-400" />;
      default: return <Sun className="w-16 h-16 text-yellow-400" />;
    }
  };

  const renderForecastIcon = (condition) => {
    switch(condition.toLowerCase()) {
      case 'sunny': return Sun;
      case 'cloudy': return Cloud;
      case 'rainy': return CloudRain;
      default: return Sun;
    }
  };

  // Get forecast icons
  const ForecastIcon1 = renderForecastIcon(weatherData.forecast[0].condition);
  const ForecastIcon2 = renderForecastIcon(weatherData.forecast[1].condition);
  const ForecastIcon3 = renderForecastIcon(weatherData.forecast[2].condition);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-72' : 'w-20'} bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-300 fixed md:relative z-50 h-screen`}>
        {/* Logo */}
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent whitespace-nowrap">
                  SmartPlanner
                </h2>
                <p className="text-xs text-slate-500">AI Trip Planner</p>
              </div>
            )}
          </Link>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          <p className={`text-xs text-slate-500 uppercase tracking-wider mb-2 px-3 ${!sidebarOpen && 'text-center'}`}>
            {sidebarOpen ? 'Menu' : '...'}
          </p>
          {navItems.map(item => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                activeTab === item.name
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'hover:bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && (
                <>
                  <span className="flex-1 text-left font-medium">{item.name}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-xs">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-4 border-t border-slate-800">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                {userName ? userName.charAt(0).toUpperCase() : 'T'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{userName || 'Traveler'}</p>
                <p className="text-xs text-slate-500 truncate">{currentUser?.email}</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 mx-auto rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold mb-3">
              {userName ? userName.charAt(0).toUpperCase() : 'T'}
            </div>
          )}
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3 p-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors ${!sidebarOpen && 'justify-center'}`}
          >
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden md:block p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <Menu size={20} />
              </button>
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  placeholder="Search trips, destinations..."
                  className="pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 w-80 transition-all"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
                <Clock size={16} className="text-cyan-400" />
                <span className="text-sm text-slate-300">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Welcome Section */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/80 to-slate-800 border border-slate-800 p-6 md:p-8">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm">
                    {currentTime.getHours() < 12 ? '☀️ Good Morning' : currentTime.getHours() < 18 ? '🌤️ Good Afternoon' : '🌙 Good Evening'}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  Welcome back, <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{userName || 'Traveler'}</span>
                </h1>
                <p className="text-slate-400 text-lg">
                  You have <span className="text-cyan-400 font-semibold">{recentTrips.filter(t => t.status === 'ongoing').length}</span> ongoing trip and <span className="text-cyan-400 font-semibold">{recentTrips.filter(t => t.status === 'planned').length}</span> upcoming adventures!
                </p>
              </div>
              <Link
                to="/c-t"
                className="group flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-1 flex-shrink-0"
              >
                <Plus size={22} />
                <span>Plan New Trip</span>
                <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </section>

          {/* Quick Stats */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Trips', value: '24', icon: MapPin, change: '+12%', color: 'cyan' },
              { label: 'Days Traveled', value: '87', icon: Calendar, change: '+8%', color: 'blue' },
              { label: 'Total Spent', value: '₹2.4L', icon: Wallet, change: '-5%', color: 'green' },
              { label: 'Countries', value: '12', icon: Globe, change: '+2', color: 'purple' },
            ].map((stat, index) => (
              <div 
                key={index}
                className="group p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${stat.color}-500/10`}>
                    <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    stat.change.startsWith('+') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
                <p className="text-slate-500 text-sm">{stat.label}</p>
              </div>
            ))}
          </section>

          {/* Main Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Trips Section */}
            <div className="lg:col-span-2 space-y-6">
              {/* Trip Cards */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <MapPin className="text-cyan-400" />
                    Your Trips
                  </h2>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors">
                      <Grid size={18} />
                    </button>
                    <button className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
                      <List size={18} />
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {recentTrips.map(trip => (
                    <div
                      key={trip.id}
                      className="group bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-cyan-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10 cursor-pointer"
                    >
                      {/* Trip Image */}
                      <div className="relative h-40 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10" />
                        <img 
                          src={trip.image} 
                          alt={trip.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(trip.status)}`}>
                            {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                          </span>
                        </div>
                        <div className="absolute top-3 left-3 z-20">
                          <button className="p-2 rounded-full bg-slate-900/50 backdrop-blur-sm text-white hover:bg-slate-900 transition-colors">
                            <Bookmark size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Trip Details */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg text-white group-hover:text-cyan-400 transition-colors">{trip.title}</h3>
                          <button className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors">
                            <MoreHorizontal size={18} />
                          </button>
                        </div>
                        <p className="text-slate-400 text-sm mb-3 flex items-center gap-1">
                          <MapPin size={14} />
                          {trip.destination}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                          <span className="flex items-center gap-1">
                            <Calendar size={14} />
                            {trip.days} days
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {trip.date}
                          </span>
                        </div>

                        {/* Budget Progress */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">Budget</span>
                            <span className="text-white font-medium">₹{trip.spent.toLocaleString()} / ₹{trip.budget.toLocaleString()}</span>
                          </div>
                          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                              style={{ width: `${(trip.spent / trip.budget) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Activity Feed */}
              <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <Activity className="text-cyan-400" />
                    Upcoming Activities
                  </h2>
                  <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1">
                    View All <ChevronRight size={16} />
                  </button>
                </div>
                <div className="space-y-3">
                  {upcomingActivities.map(activity => (
                    <div 
                      key={activity.id}
                      className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer group"
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        activity.status === 'confirmed' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        <activity.icon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white group-hover:text-cyan-400 transition-colors">{activity.title}</h4>
                        <p className="text-sm text-slate-500">{activity.time}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        activity.status === 'confirmed' 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {activity.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              {/* Weather Widget */}
              <section className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Sun className="text-yellow-400" />
                    Weather
                  </h3>
                  <span className="text-sm text-slate-400">{weatherData.location}</span>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  {renderWeatherIcon(weatherData.condition)}
                  <div>
                    <p className="text-4xl font-bold text-white">{weatherData.temp}°</p>
                    <p className="text-slate-400">{weatherData.condition}</p>
                  </div>
                </div>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="text-center p-2 rounded-lg bg-slate-800/50">
                    <Droplets className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-400">Humidity</p>
                    <p className="text-sm font-medium text-white">{weatherData.humidity}%</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-slate-800/50">
                    <Wind className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-400">Wind</p>
                    <p className="text-sm font-medium text-white">{weatherData.wind} km/h</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-slate-800/50">
                    <Sun className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-400">UV Index</p>
                    <p className="text-sm font-medium text-white">High</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <div className="text-center">
                    <p className="text-xs text-slate-500 mb-1">{weatherData.forecast[0].day}</p>
                    {React.createElement(ForecastIcon1, { className: "w-5 h-5 text-slate-400 mx-auto" })}
                    <p className="text-sm text-white mt-1">{weatherData.forecast[0].high}°</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500 mb-1">{weatherData.forecast[1].day}</p>
                    {React.createElement(ForecastIcon2, { className: "w-5 h-5 text-slate-400 mx-auto" })}
                    <p className="text-sm text-white mt-1">{weatherData.forecast[1].high}°</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500 mb-1">{weatherData.forecast[2].day}</p>
                    {React.createElement(ForecastIcon3, { className: "w-5 h-5 text-slate-400 mx-auto" })}
                    <p className="text-sm text-white mt-1">{weatherData.forecast[2].high}°</p>
                  </div>
                </div>
              </section>

              {/* Budget Overview */}
              <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <Wallet className="text-cyan-400" />
                  Budget Overview
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-400 text-sm">This Month</span>
                      <span className="text-white font-semibold">₹45,000 / ₹60,000</span>
                    </div>
                    <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-green-500/10">
                      <DollarSign className="w-5 h-5 text-green-400 mb-1" />
                      <p className="text-lg font-bold text-white">₹15K</p>
                      <p className="text-xs text-slate-500">Saved</p>
                    </div>
                    <div className="p-3 rounded-xl bg-red-500/10">
                      <TrendingUp className="w-5 h-5 text-red-400 mb-1" />
                      <p className="text-lg font-bold text-white">₹8.2K</p>
                      <p className="text-xs text-slate-500">This Week</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Quick Actions */}
              <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <Zap className="text-cyan-400" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Plane, label: 'Book Flight', color: 'blue' },
                    { icon: Hotel, label: 'Book Hotel', color: 'purple' },
                    { icon: Car, label: 'Rent Car', color: 'green' },
                    { icon: Utensils, label: 'Restaurants', color: 'orange' },
                  ].map((action, index) => (
                    <button 
                      key={index}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all group"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${action.color}-500/10 group-hover:bg-${action.color}-500/20 transition-colors`}>
                        <action.icon className={`w-5 h-5 text-${action.color}-400`} />
                      </div>
                      <span className="text-sm text-slate-400 group-hover:text-white transition-colors">{action.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Trending Destinations */}
              <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <TrendingUp className="text-cyan-400" />
                  Trending Now
                </h3>
                <div className="space-y-3">
                  {[
                    { name: 'Andaman & Nicobar', icon: Palmtree, trips: 234 },
                    { name: 'Ladakh', icon: Mountain, trips: 189 },
                    { name: 'Kerala', icon: Palmtree, trips: 156 },
                    { name: 'Rajasthan', icon: Castle, trips: 142 },
                  ].map((dest, index) => (
                    <div 
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 cursor-pointer transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
                        <dest.icon className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-white group-hover:text-cyan-400 transition-colors">{dest.name}</p>
                        <p className="text-xs text-slate-500">{dest.trips} trips this month</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 z-50">
          <div className="flex justify-around items-center p-2">
            {navItems.slice(0, 5).map(item => (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={`flex flex-col items-center gap-1 p-2 ${
                  activeTab === item.name ? 'text-cyan-400' : 'text-slate-500'
                }`}
              >
                <item.icon size={22} />
                <span className="text-xs">{item.name}</span>
              </button>
            ))}
          </div>
        </nav>
      </main>
    </div>
  );
};

// Add Zap and Globe icons that might be missing
const Zap = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const Globe = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default Dashboard;

