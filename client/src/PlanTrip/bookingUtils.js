// bookingUtils.js
export const getFlightBookingUrl = (flight) => {
  const airline = flight.airline.toLowerCase().replace(/\s+/g, '-');
  const flightNumber = flight.flightNumber;
  
  // Generate booking links for popular platforms
  const bookingSites = [
    {
      name: 'MakeMyTrip',
      url: `https://www.makemytrip.com/flight/search?tripType=O&itinerary=${flight.flightNumber}&swType=DOMESTIC`
    },
    {
      name: 'GoIbibo',
      url: `https://www.goibibo.com/flights/air-${airline}-${flightNumber}/`
    },
    {
      name: 'Cleartrip',
      url: `https://www.cleartrip.com/flights/results?from=${flight.departure.code}&to=${flight.arrival.code}&depart_date=${new Date().toISOString().split('T')[0]}&adults=1`
    },
    {
      name: 'Official Site',
      url: `https://www.google.com/search?q=${encodeURIComponent(flight.airline + ' ' + flight.flightNumber + ' booking')}`
    }
  ];
  
  return bookingSites;
};