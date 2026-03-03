// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { database as db } from '../firebase/FBConfig';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userName, setUserName] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const storedPhone = localStorage.getItem('userPhone');
    const storedName = localStorage.getItem('userName');
    const storedEmail = localStorage.getItem('userEmail');
    const expiry = localStorage.getItem('tokenExpiry');

    if (
      isLoggedIn &&
      storedPhone &&
      storedName &&
      Number(expiry) > Date.now()
    ) {
      setCurrentUser(storedPhone);
      setUserName(storedName);
      setUserEmail(storedEmail || '');
      setLoading(false);
    } else {
      // Clear everything if session expired or invalid
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userPhone');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('tokenExpiry');
      setLoading(false);
    }
  }, []);

  const login = (phone, name, email = '') => {
    setCurrentUser(phone);
    setUserName(name || 'User');
    setUserEmail(email);

    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userPhone', phone);
    localStorage.setItem('userName', name || 'User');
    localStorage.setItem('userEmail', email);
    const expiry = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    localStorage.setItem('tokenExpiry', expiry.toString());
  };

  const logout = () => {
    if (!window.confirm('Are you sure you want to logout?')) return;

    setCurrentUser(null);
    setUserName(null);
    setUserEmail(null);

    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('tokenExpiry');
  };

  const value = {
    currentUser,
    userName,
    userEmail,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);