import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Train } from 'lucide-react';

const Trains = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { fromCode, toCode, fromLabel, toLabel } = location.state || {};

  // Auto-redirect to IRCTC when component loads
  useEffect(() => {
    if (fromCode || toCode || fromLabel || toLabel) {
      redirectToIRCTC();
    }
  }, [fromCode, toCode, fromLabel, toLabel]);

  const redirectToIRCTC = () => {
    // Extract station codes
    let fromStation = fromCode;
    let toStation = toCode;
    
    // Try to extract from labels if codes not available
    if (!fromStation && fromLabel) {
      // Try to find station code in format like "Hyderabad (HYD)"
      const codeMatch = fromLabel.match(/\(([^)]+)\)/);
      fromStation = codeMatch ? codeMatch[1] : fromLabel.split(' ')[0];
    }
    
    if (!toStation && toLabel) {
      const codeMatch = toLabel.match(/\(([^)]+)\)/);
      toStation = codeMatch ? codeMatch[1] : toLabel.split(' ')[0];
    }

    // Default stations if nothing is available
    fromStation = fromStation || 'NDLS'; // New Delhi as default
    toStation = toStation || 'BZA'; // Vijayawada as default

    // Format date: Today's date in DD-MM-YYYY
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;

    // Build IRCTC URL
    const irctcUrl = `https://www.irctc.co.in/nget/train-search?from=${fromStation}&to=${toStation}&date=${formattedDate}&class=ALL&quota=GN`;
    
    // Open in new tab
    window.open(irctcUrl, '_blank');
    
    // Optional: Show message that redirect happened
    console.log('Redirecting to IRCTC:', irctcUrl);
  };

  const handleManualRedirect = () => {
    redirectToIRCTC();
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  // If no route info, show error
  if (!fromLabel && !toLabel && !fromCode && !toCode) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-8"
          >
            <ArrowLeft size={20} /> Back
          </button>
          
          <div className="text-center py-20">
            <Train size={64} className="mx-auto text-emerald-500 mb-6" />
            <h1 className="text-3xl font-bold text-white mb-4">No Route Selected</h1>
            <p className="text-slate-400 mb-8">Please select a route first to check trains.</p>
            <button
              onClick={() => navigate('/create-trip')}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-semibold transition-all"
            >
              Create a Trip
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <button
          onClick={handleGoBack}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-8 transition-colors"
        >
          <ArrowLeft size={20} /> Back
        </button>

        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 md:p-12 text-center">
          <Train size={80} className="mx-auto text-emerald-500 mb-6" />
          
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Redirecting to IRCTC...
          </h1>
          
          <p className="text-slate-400 text-lg mb-8">
            You'll be redirected to the official IRCTC website to check trains from{' '}
            <span className="text-emerald-400 font-semibold">
              {fromLabel?.split(' (')[0] || fromCode || 'Origin'}
            </span>{' '}
            to{' '}
            <span className="text-emerald-400 font-semibold">
              {toLabel?.split(' (')[0] || toCode || 'Destination'}
            </span>
          </p>

          <div className="space-y-4">
            <button
              onClick={handleManualRedirect}
              className="w-full md:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 mx-auto"
            >
              <ExternalLink size={20} />
              Go to IRCTC Now
            </button>

            <p className="text-sm text-slate-500 mt-4">
              If you are not redirected automatically, click the button above.
            </p>
          </div>

          {/* Trip Summary */}
          <div className="mt-8 pt-8 border-t border-slate-800">
            <h2 className="text-lg font-semibold text-slate-300 mb-4">Your Journey Details</h2>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              <div className="bg-slate-800/50 rounded-xl p-4">
                <p className="text-sm text-slate-500">From</p>
                <p className="font-bold text-emerald-400">{fromLabel?.split(' (')[0] || fromCode || '—'}</p>
                {fromCode && <p className="text-xs text-slate-600">Code: {fromCode}</p>}
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4">
                <p className="text-sm text-slate-500">To</p>
                <p className="font-bold text-emerald-400">{toLabel?.split(' (')[0] || toCode || '—'}</p>
                {toCode && <p className="text-xs text-slate-600">Code: {toCode}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trains;