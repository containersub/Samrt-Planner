import React, { createContext, useState, useContext } from 'react';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);

  return (
    <LocationContext.Provider value={{ from, to, setFrom, setTo }}>
      {children}
    </LocationContext.Provider>
  );
};