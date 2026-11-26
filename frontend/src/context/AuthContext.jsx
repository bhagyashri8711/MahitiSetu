import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('mahitsetu_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('mahitsetu_token');
      if (token) {
        if (token.startsWith('mock-jwt-token')) {
          // Local demo token: retain session from localStorage
          try {
            const savedUser = localStorage.getItem('mahitsetu_user');
            if (savedUser) setUser(JSON.parse(savedUser));
          } catch (e) {}
        } else {
          try {
            const res = await authService.getProfile();
            if (res.data) {
              setUser(res.data);
              localStorage.setItem('mahitsetu_user', JSON.stringify(res.data));
            }
          } catch (err) {
            console.warn('[AuthContext] Backend profile check failed, keeping current user if present.');
            const savedUser = localStorage.getItem('mahitsetu_user');
            if (!savedUser) {
              logout();
            }
          }
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('mahitsetu_token', token);
    localStorage.setItem('mahitsetu_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('mahitsetu_token');
    localStorage.removeItem('mahitsetu_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
