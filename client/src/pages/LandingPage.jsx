import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, Plane, Calendar, Clock, Sparkles, ArrowRight, 
  Star, CheckCircle, Menu, X, Instagram, Twitter, Facebook, 
  Youtube, Mail, Phone, ChevronDown, Wand2, Users, Wallet,
  Globe, Briefcase, Heart, Shield
} from 'lucide-react';

const LandingPage = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDashboardClick = () => {
    if (currentUser) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 font-font-6">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-slate-950/95 backdrop-blur-md shadow-lg shadow-cyan-500/10' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white tracking-wide">
                Smart<span className="text-cyan-400">Planner</span>
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection('features')} className="text-slate-300 hover:text-cyan-400 transition-colors font-medium">Features</button>
              <button onClick={() => scrollToSection('how-it-works')} className="text-slate-300 hover:text-cyan-400 transition-colors font-medium">How It Works</button>
              <button onClick={() => scrollToSection('destinations')} className="text-slate-300 hover:text-cyan-400 transition-colors font-medium">Destinations</button>
              <button onClick={() => scrollToSection('testimonials')} className="text-slate-300 hover:text-cyan-400 transition-colors font-medium">Testimonials</button>
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              {currentUser ? (
                <>
                  <button 
                    onClick={handleDashboardClick} 
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    Dashboard
                  </button>
                  <button 
                    onClick={handleLogout} 
                    className="px-6 py-2.5 rounded-full border border-red-500/50 text-red-400 font-semibold hover:bg-red-500/10 transition-all duration-300"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to='/login' 
                    className="px-6 py-2.5 rounded-full text-slate-300 font-semibold hover:text-white transition-colors"
                  >
                    Login
                  </Link>
                  <Link 
                    to='/signin' 
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-white p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950/98 backdrop-blur-md border-t border-slate-800">
            <div className="px-4 py-6 space-y-4">
              <button onClick={() => scrollToSection('features')} className="block w-full text-left text-slate-300 hover:text-cyan-400 py-2 font-medium">Features</button>
              <button onClick={() => scrollToSection('how-it-works')} className="block w-full text-left text-slate-300 hover:text-cyan-400 py-2 font-medium">How It Works</button>
              <button onClick={() => scrollToSection('destinations')} className="block w-full text-left text-slate-300 hover:text-cyan-400 py-2 font-medium">Destinations</button>
              <button onClick={() => scrollToSection('testimonials')} className="block w-full text-left text-slate-300 hover:text-cyan-400 py-2 font-medium">Testimonials</button>
              <div className="pt-4 border-t border-slate-800 space-y-3">
                {currentUser ? (
                  <>
                    <button onClick={handleDashboardClick} className="w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold">Dashboard</button>
                    <button onClick={handleLogout} className="w-full py-3 rounded-full border border-red-500/50 text-red-400 font-semibold">Logout</button>
                  </>
                ) : (
                  <>
                    <Link to='/login' className="block w-full py-3 rounded-full text-center text-slate-300 font-semibold border border-slate-700">Login</Link>
                    <Link to='/signin' className="block w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-center">Get Started</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/90 to-slate-950 z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-slate-950" />
          
          {/* Floating Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mb-8 animate-fade-in-up">
            <Sparkles size={16} />
            <span className="text-sm font-medium">AI-Powered Trip Planning</span>
            <ChevronDown size={16} className="rotate-[-90deg]" />
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
            Planning Stress Ends,{' '}
            <span className="block mt-2">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-[length:200%_auto] bg-clip-text text-transparent animate-gradient">
                Adventure Begins.
              </span>
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto mb-8 leading-relaxed">
            The Smart Travel Planner uses advanced analytics to build your perfect trip in seconds. 
            No more spreadsheets, no more stress—just perfectly tailored itineraries for you and your group.
          </p>

          {/* Features Pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {['Zero Planning Stress', 'Instant Scheduling', 'Budget Estimation', 'AI-Powered Insights'].map((feature, index) => (
              <span 
                key={index}
                className="px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 text-slate-300 text-sm font-medium hover:border-cyan-500/30 hover:text-cyan-400 transition-all duration-300 cursor-default"
              >
                {feature}
              </span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {currentUser ? (
              <button 
                onClick={handleDashboardClick}
                className="group px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-lg font-semibold hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2"
              >
                Go to Dashboard
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <>
                <Link 
                  to='/signin'
                  className="group px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-lg font-semibold hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2"
                >
                  Start Planning Free
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <button 
                  onClick={() => scrollToSection('how-it-works')}
                  className="px-8 py-4 rounded-full border border-slate-700 text-slate-300 text-lg font-semibold hover:border-slate-500 hover:text-white transition-all duration-300 flex items-center gap-2"
                >
                  See How It Works
                </button>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { value: '50K+', label: 'Happy Travelers' },
              { value: '10K+', label: 'Trips Planned' },
              { value: '500+', label: 'Destinations' },
              { value: '4.9', label: 'User Rating' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-slate-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-cyan-400 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-900/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-4">
              Features
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Everything You Need for{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Perfect Trips
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Our AI-powered platform handles all the heavy lifting, so you can focus on making memories.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group p-8 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10"
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 ${feature.bgClass}`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-4">
              How It Works
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Plan Your Trip in{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                3 Simple Steps
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-24 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500" />

            {steps.map((step, index) => (
              <div key={index} className="relative text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-cyan-500/30">
                  {index + 1}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-slate-400 max-w-xs mx-auto">{step.description}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <Link 
              to='/signin'
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-lg font-semibold hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-1"
            >
              Start Your Journey
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section id="destinations" className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-4">
              Destinations
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Explore{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Popular Places
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Discover amazing destinations loved by travelers worldwide
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {destinations.map((dest, index) => (
              <div 
                key={index}
                className={`group relative rounded-2xl overflow-hidden cursor-pointer ${
                  index === 0 ? 'md:col-span-2 md:row-span-2' : ''
                }`}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
                <img 
                  src={dest.image} 
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute bottom-4 left-4 right-4 z-20">
                  <h3 className="text-white font-bold text-lg">{dest.name}</h3>
                  <p className="text-slate-300 text-sm">{dest.packages} packages</p>
                </div>
                <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm">
                    Explore
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-4">
              Testimonials
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              What Travelers{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Say About Us
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="p-8 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-cyan-500/30 transition-all duration-300"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} className="fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-300 mb-6 leading-relaxed">"{testimonial.review}"</p>
                <div className="flex items-center gap-4">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-white font-semibold">{testimonial.name}</h4>
                    <p className="text-slate-500 text-sm">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/20 to-blue-900/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Ready to Start Your{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Adventure?
            </span>
          </h2>
          <p className="text-slate-400 text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of happy travelers who have discovered the easiest way to plan their perfect trips. 
            Sign up today and get your first AI-generated itinerary for free!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to='/signin'
              className="px-10 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-lg font-semibold hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2"
            >
              Get Started Free
              <ArrowRight />
            </Link>
            <Link 
              to='/contact'
              className="px-10 py-4 rounded-full border border-slate-700 text-slate-300 text-lg font-semibold hover:border-slate-500 hover:text-white transition-all duration-300"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Content */}
          <div className="py-16 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {/* Brand Column */}
            <div className="col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold text-white tracking-wide">
                  Smart<span className="text-cyan-400">Planner</span>
                </span>
              </div>
              <p className="text-slate-400 mb-6 max-w-sm">
                Your AI-powered travel companion. Plan perfect trips in seconds with personalized itineraries tailored just for you.
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-cyan-500 hover:text-white transition-all duration-300">
                  <Instagram size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-cyan-500 hover:text-white transition-all duration-300">
                  <Twitter size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-cyan-500 hover:text-white transition-all duration-300">
                  <Facebook size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-cyan-500 hover:text-white transition-all duration-300">
                  <Youtube size={18} />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold mb-6">Quick Links</h4>
              <ul className="space-y-3">
                {['Home', 'About Us', 'Destinations', 'Pricing', 'Blog'].map((link) => (
                  <li key={link}>
                    <a href="#" className="text-slate-400 hover:text-cyan-400 transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-semibold mb-6">Support</h4>
              <ul className="space-y-3">
                {['Help Center', 'Contact Us', 'FAQs', 'Privacy Policy', 'Terms of Service'].map((link) => (
                  <li key={link}>
                    <a href="#" className="text-slate-400 hover:text-cyan-400 transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-white font-semibold mb-6">Contact</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-slate-400">
                  <Mail className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>support@smartplanner.com</span>
                </li>
                <li className="flex items-start gap-3 text-slate-400">
                  <Phone className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>+1 (555) 123-4567</span>
                </li>
                <li className="flex items-start gap-3 text-slate-400">
                  <MapPin className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>123 Travel Street, NY 10001</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="py-8 border-t border-slate-800">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h4 className="text-white font-semibold mb-1">Subscribe to our newsletter</h4>
                <p className="text-slate-400 text-sm">Get the latest travel tips and exclusive offers directly to your inbox.</p>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className="px-5 py-3 rounded-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors w-full md:w-64"
                />
                <button className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 whitespace-nowrap">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="py-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Smart Planner. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">Terms of Service</a>
              <a href="#" className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Features Data
const features = [
  {
    icon: Wand2,
    title: 'AI-Powered Planning',
    description: 'Our intelligent algorithms analyze your preferences to create personalized itineraries tailored just for you in seconds.',
    bgClass: 'bg-gradient-to-br from-purple-500 to-pink-600',
  },
  {
    icon: Wallet,
    title: 'Budget Estimation',
    description: 'Get accurate cost estimates for your entire trip including accommodation, transport, and activities.',
    bgClass: 'bg-gradient-to-br from-green-500 to-emerald-600',
  },
  {
    icon: Users,
    title: 'Group Collaboration',
    description: 'Plan trips with friends and family. Share itineraries, split costs, and make decisions together.',
    bgClass: 'bg-gradient-to-br from-orange-500 to-red-600',
  },
  {
    icon: Globe,
    title: '500+ Destinations',
    description: 'Explore destinations worldwide with curated packages and local insights for unforgettable experiences.',
    bgClass: 'bg-gradient-to-br from-cyan-500 to-blue-600',
  },
  {
    icon: Briefcase,
    title: 'Business Travel',
    description: 'Streamlined corporate travel planning with expense management and itinerary organization.',
    bgClass: 'bg-gradient-to-br from-blue-500 to-indigo-600',
  },
  {
    icon: Shield,
    title: 'Secure Booking',
    description: 'Your data and payments are protected with enterprise-grade security and encryption.',
    bgClass: 'bg-gradient-to-br from-teal-500 to-cyan-600',
  },
];

// How It Works Steps
const steps = [
  {
    title: 'Tell Us Your Preferences',
    description: 'Share your travel dates, budget, interests, and destination. Our AI understands what you want.',
  },
  {
    title: 'AI Generates Your Itinerary',
    description: 'In seconds, we create a personalized trip plan with accommodations, activities, and transport.',
  },
  {
    title: 'Book & Enjoy',
    description: 'Review your itinerary, make adjustments if needed, and book with confidence. Your adventure awaits!',
  },
];

// Destinations Data
const destinations = [
  {
    name: 'Kerala',
    packages: '120+',
    image: 'https://images.unsplash.com/photo-1602216056438-88e1898d8e1e?w=800&fit=crop&q=80',
  },
  {
    name: 'Goa',
    packages: '95+',
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&fit=crop&q=80',
  },
  {
    name: 'Ladakh',
    packages: '75+',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&fit=crop&q=80',
  },
  {
    name: 'Rajasthan',
    packages: '150+',
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&fit=crop&q=80',
  },
  {
    name: 'Andaman',
    packages: '60+',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&fit=crop&q=80',
  },
  {
    name: 'Himachal',
    packages: '85+',
    image: 'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=800&fit=crop&q=80',
  },
];

// Testimonials Data
const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Travel Blogger',
    review: 'Smart Planner has completely transformed how I plan my trips. The AI suggestions are incredibly accurate and personalized. It saved me hours of research!',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&fit=crop&q=80',
  },
  {
    name: 'Michael Chen',
    role: 'Frequent Traveler',
    review: 'As someone who travels monthly for business, this tool is a lifesaver. The budget estimation feature alone has helped me save significantly on travel costs.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&fit=crop&q=80',
  },
  {
    name: 'Emily Davis',
    role: 'Family Planner',
    review: 'Planning family vacations used to be stressful. Now with Smart Planner, we involve our kids in the process and everyone gets exactly what they want!',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&fit=crop&q=80',
  },
];

export default LandingPage;

