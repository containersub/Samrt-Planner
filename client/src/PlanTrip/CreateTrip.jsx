import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, ArrowRight, ArrowLeft, Users, Calendar,
  Plane, Heart, Send, IndianRupee, Loader
} from 'lucide-react';
import Select from 'react-select';
import debounce from 'lodash/debounce';

import { generateManualItinerary } from './apiService';
import { useNavigate } from 'react-router-dom';
import { searchAirports } from '../services/flightSearchService';
import { useLocation } from '../context/LocationContext';

const steps = [
  { id: 1, title: "Where are you starting from?", icon: Plane },
  { id: 2, title: "Where do you want to go?",     icon: MapPin },
  { id: 3, title: "How long is your trip?",       icon: Calendar },
  { id: 4, title: "Who's coming with you?",       icon: Users },
  { id: 5, title: "What's your budget range?",    icon: IndianRupee },
  { id: 6, title: "Ready to plan your journey?",  icon: Heart },
];

const CreateTrip = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const { setFrom, setTo } = useLocation();

  const [activeSelection, setActiveSelection] = useState({
    days: '',
    group: '',
    budget: ''
  });

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    from: { code: '', label: '' },
    to:   { code: '', label: '' },
    days: '',
    peoples: '',
    budget: '',
    budgetAmount: '',
  });

  // Airport suggestions
  const [fromOptions, setFromOptions] = useState([]);
  const [toOptions,   setToOptions]   = useState([]);
  const [loadingAirports, setLoadingAirports] = useState({ from: false, to: false });

const handleInputChange = (field, value) => {
  setFormData(prev => ({ ...prev, [field]: value }));
  
  // Update context when from or to changes
  if (field === 'from' && value.code) {
    setFrom(value.code);
  } else if (field === 'from' && !value.code) {
    setFrom(null);
  }
  
  if (field === 'to' && value.code) {
    setTo(value.code);
  } else if (field === 'to' && !value.code) {
    setTo(null);
  }
};

  const handleNext = () => {
    if (currentStep < steps.length) setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Generating itinerary with:", {
      from: formData.from.code,
      to: formData.to.code,
      days: formData.days,
      peoples: formData.peoples,
      budget: formData.budget,
      budgetAmount: formData.budgetAmount,
      // also showing labels for debugging
      fromLabel: formData.from.label,
      toLabel: formData.to.label
    });

    setIsGenerating(true);

    try {
      const payload = {
        from: formData.from.code,
        to: formData.to.code,
        days: formData.days,
        peoples: formData.peoples,
        budget: formData.budget,
        budgetAmount: formData.budgetAmount,
      };

      const result = await generateManualItinerary(payload);

      if (result.success) {
        navigate('/trip-details', { state: { tripData: result.data } });
      } else {
        alert("Error generating trip: " + (result.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Critical error:", error);
      alert("Something went wrong. Please try again later.");
    } finally {
      setIsGenerating(false);
    }
  };

  const isCurrentStepValid = () => {
    switch (currentStep) {
      case 1: return formData.from.code.trim() !== '';
      case 2: return formData.to.code.trim() !== '';
      case 3: return formData.days !== '' && !isNaN(formData.days) && Number(formData.days) > 0;
      case 4: return formData.peoples !== '' && !isNaN(formData.peoples) && Number(formData.peoples) >= 1;
      case 5: return formData.budgetAmount !== '' && !isNaN(parseFloat(formData.budgetAmount));
      case 6: return true;
      default: return false;
    }
  };

  const progress = (currentStep / steps.length) * 100;

  const getOptionStyle = (isSelected, baseColor = 'cyan') => `
    py-5 px-4 rounded-2xl font-medium border-2 transition-all duration-300 text-center
    ${isSelected
      ? `border-${baseColor}-700 bg-${baseColor}-950/60 text-${baseColor}-300 shadow-lg shadow-${baseColor}-900/30 scale-[1.03]`
      : 'border-slate-700 hover:border-cyan-800/70 hover:bg-slate-800/40 text-slate-300'
    }
  `;

  // ─── Debounced airport search ───────────────────────────────────────────────
  const debouncedSearch = useCallback(
    debounce(async (inputValue, field) => {
      if (inputValue.length < 2) {
        if (field === 'from') setFromOptions([]);
        else setToOptions([]);
        return;
      }

      setLoadingAirports(prev => ({ ...prev, [field]: true }));

      try {
        const response = await searchAirports(inputValue);
        if (response?.status && response.data?.length > 0) {
          const options = response.data.map(item => ({
            value: item.code,
            label: `${item.presentation.title} (${item.code}) — ${item.presentation.subtitle}`
          }));

          if (field === 'from') setFromOptions(options);
          else setToOptions(options);
        } else {
          if (field === 'from') setFromOptions([]);
          else setToOptions([]);
        }
      } catch (err) {
        console.error("Airport search failed:", err);
        if (field === 'from') setFromOptions([]);
        else setToOptions([]);
      } finally {
        setLoadingAirports(prev => ({ ...prev, [field]: false }));
      }
    }, 500),
    []
  );

  const handleSelectInputChange = (newValue, actionMeta, field) => {
    if (actionMeta.action === 'input-change') {
      debouncedSearch(newValue, field);
    }
  };

  // ─── react-select dark theme styles ─────────────────────────────────────────
  const selectStyles = {
    control: (base) => ({
      ...base,
      background: 'rgba(30,41,59,0.7)',
      borderColor: '#334155',
      borderRadius: '1rem',
      minHeight: '52px',
      padding: '4px',
      boxShadow: 'none',
      '&:hover': { borderColor: '#0891b2' }
    }),
    menu: (base) => ({
      ...base,
      background: '#1e293b',
      border: '1px solid #334155',
      borderRadius: '1rem',
      marginTop: 4,
      color: 'white',
      zIndex: 50
    }),
    option: (base, { isFocused }) => ({
      ...base,
      backgroundColor: isFocused ? '#0e7490' : 'transparent',
      color: 'white',
      cursor: 'pointer',
      ':active': { backgroundColor: '#155e75' }
    }),
    singleValue: (base) => ({ ...base, color: 'white' }),
    placeholder: (base) => ({ ...base, color: '#94a3b8' }),
    input: (base) => ({ ...base, color: 'white' }),
    noOptionsMessage: (base) => ({ ...base, color: '#94a3b8' }),
    loadingMessage: (base) => ({ ...base, color: '#94a3b8' })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-500 bg-clip-text text-transparent tracking-tight">
            Plan Your Next Adventure
          </h1>
          <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
            Answer a few questions — we'll generate your personalized AI itinerary
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-600 via-blue-600 to-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>

          <div className="flex justify-between mt-4 text-xs md:text-sm font-medium text-slate-500">
            {steps.map(step => (
              <div key={step.id} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 border-2 ${
                  currentStep >= step.id
                    ? 'bg-cyan-950 border-cyan-600 text-cyan-400 scale-110 shadow-md shadow-cyan-900/40'
                    : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}>
                  {step.id}
                </div>
                <span className="mt-2 hidden sm:block text-center text-xs">{step.title.split('?')[0]}</span>
              </div>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl shadow-2xl p-6 md:p-10"
          >
            <div className="flex items-center gap-4 mb-8">
              {React.createElement(steps[currentStep - 1].icon, {
                size: 32,
                className: "text-cyan-500"
              })}
              <h2 className="text-2xl font-bold text-white">{steps[currentStep - 1].title}</h2>
            </div>

            {/* STEP 1: From */}
            {currentStep === 1 && (
              <div>
                <Select
                  placeholder="Type city or airport (e.g. Hyderabad, Mumbai)"
                  value={fromOptions.find(opt => opt.value === formData.from.code) || null}
                  onChange={(option) => handleInputChange('from', option 
                    ? { code: option.value, label: option.label }
                    : { code: '', label: '' }
                  )}
                  onInputChange={(val, action) => handleSelectInputChange(val, action, 'from')}
                  options={fromOptions}
                  isLoading={loadingAirports.from}
                  styles={selectStyles}
                  noOptionsMessage={() => "Type at least 2 characters to search airports/cities"}
                  isClearable
                  isSearchable
                />
                <p className="mt-3 text-xs text-slate-500 text-center">
                  Suggestions appear after typing 2+ characters
                </p>
              </div>
            )}

            {/* STEP 2: To */}
            {currentStep === 2 && (
              <div>
                <Select
                  placeholder="Type city or airport (e.g. Goa, Delhi, Bangalore)"
                  value={toOptions.find(opt => opt.value === formData.to.code) || null}
                  onChange={(option) => handleInputChange('to', option 
                    ? { code: option.value, label: option.label }
                    : { code: '', label: '' }
                  )}
                  onInputChange={(val, action) => handleSelectInputChange(val, action, 'to')}
                  options={toOptions}
                  isLoading={loadingAirports.to}
                  styles={selectStyles}
                  noOptionsMessage={() => "Type at least 2 characters to search airports/cities"}
                  isClearable
                  isSearchable
                />
                <p className="mt-3 text-xs text-slate-500 text-center">
                  Suggestions appear after typing 2+ characters
                </p>
              </div>
            )}

            {/* Steps 3–5 unchanged */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {['3', '5', '7', 'Custom'].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setActiveSelection(prev => ({...prev, days: num}));
                        if (num !== 'Custom') handleInputChange('days', num);
                        else handleInputChange('days', '');
                      }}
                      className={getOptionStyle(activeSelection.days === num)}
                    >
                      {num === 'Custom' ? 'Custom' : `${num} Days`}
                    </button>
                  ))}
                </div>
                {activeSelection.days === 'Custom' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
                    <input
                      type="number"
                      value={formData.days}
                      onChange={e => handleInputChange('days', e.target.value)}
                      className="w-full md:w-48 px-6 py-4 bg-slate-800/60 border border-slate-700 rounded-2xl focus:border-cyan-600 outline-none"
                      placeholder="Number of days"
                    />
                  </motion.div>
                )}
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {['1', '2', '4', 'Custom'].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setActiveSelection(prev => ({...prev, group: num}));
                        if (num !== 'Custom') handleInputChange('peoples', num);
                        else handleInputChange('peoples', '');
                      }}
                      className={getOptionStyle(activeSelection.group === num)}
                    >
                      {num === 'Custom' ? 'Custom' : `${num} ${num === '1' ? 'Person' : 'People'}`}
                    </button>
                  ))}
                </div>
                {activeSelection.group === 'Custom' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
                    <input
                      type="number"
                      value={formData.peoples}
                      onChange={e => handleInputChange('peoples', e.target.value)}
                      className="w-full md:w-48 px-6 py-4 bg-slate-800/60 border border-slate-700 rounded-2xl focus:border-cyan-600 outline-none"
                      placeholder="Number of people"
                    />
                  </motion.div>
                )}
              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Economy', val: '5000' },
                    { label: 'Standard', val: '15000' },
                    { label: 'Luxury', val: '50000' },
                    { label: 'Custom', val: 'Custom' }
                  ].map(opt => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setActiveSelection(prev => ({...prev, budget: opt.label}));
                        handleInputChange('budget', opt.label);
                        if (opt.val !== 'Custom') handleInputChange('budgetAmount', opt.val);
                        else handleInputChange('budgetAmount', '');
                      }}
                      className={getOptionStyle(activeSelection.budget === opt.label)}
                    >
                      <div className="font-bold">{opt.label}</div>
                      <div className="text-xs opacity-60">{opt.val !== 'Custom' ? `₹${opt.val}` : 'Set limit'}</div>
                    </button>
                  ))}
                </div>
                {activeSelection.budget === 'Custom' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative mt-4 max-w-xs">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      type="number"
                      value={formData.budgetAmount}
                      onChange={e => handleInputChange('budgetAmount', e.target.value)}
                      className="w-full pl-12 pr-6 py-4 bg-slate-800/60 border border-slate-700 rounded-2xl focus:border-cyan-600 outline-none"
                      placeholder="Amount in ₹"
                    />
                  </motion.div>
                )}
              </div>
            )}

            {/* STEP 6: Review & Generate */}
            {/* STEP 6: Review & Generate */}
{currentStep === 6 && (
  <div className="text-center py-4">
    <Heart size={60} className="mx-auto text-cyan-500 mb-6 animate-pulse" />
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 text-left mb-8">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-slate-500">From</span>
          <p className="font-bold">
            {formData.from.label || formData.from.code || '—'}
          </p>
        </div>
        <div>
          <span className="text-slate-500">To</span>
          <p className="font-bold">
            {formData.to.label || formData.to.code || '—'}
          </p>
        </div>
        <div>
          <span className="text-slate-500">Days</span>
          <p className="font-bold">{formData.days || '—'}</p>
        </div>
        <div>
          <span className="text-slate-500">People</span>
          <p className="font-bold">{formData.peoples || '—'}</p>
        </div>
        <div>
          <span className="text-slate-500">Budget</span>
          <p className="font-bold">₹{formData.budgetAmount || '—'}</p>
        </div>
      </div>
    </div>

    <button
      onClick={handleSubmit}
      disabled={isGenerating}
      className="w-full py-5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl font-bold text-xl flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed mb-4"
    >
      {isGenerating ? (
        <>
          <Loader className="animate-spin" size={20} /> Generating...
        </>
      ) : (
        <>Generate My Itinerary <Send size={20} /></>
      )}
    </button>

    {/* Add this button to view flights */}
    <button
      onClick={() => navigate('/flights')}
      className="w-full py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all border border-slate-700 hover:border-cyan-700"
    >
      <Plane size={20} /> View Available Flights for This Route
    </button>
  </div>
)}
            {/* Navigation */}
            {currentStep < 6 && (
              <div className="flex justify-between mt-12">
                <button
                  type="button"
                  onClick={handleBack}
                  className={`px-8 py-4 rounded-2xl border border-slate-700 text-slate-400 hover:bg-slate-800 transition ${currentStep === 1 ? 'invisible' : ''}`}
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!isCurrentStepValid()}
                  className={`px-10 py-4 rounded-2xl font-bold flex items-center gap-2 transition-all ${
                    isCurrentStepValid()
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 hover:bg-cyan-500'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {currentStep === 5 ? 'Review' : 'Next'} <ArrowRight size={18} />
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CreateTrip;