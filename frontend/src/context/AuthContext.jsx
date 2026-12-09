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
  const [authorityWorkspace, setAuthorityWorkspace] = useState(() => {
    try {
      const saved = localStorage.getItem('mahitsetu_authority_workspace');
      return saved ? JSON.parse(saved) : { departmentId: '', districtId: '', talukaId: '', gramPanchayatId: '' };
    } catch (e) {
      return { departmentId: '', districtId: '', talukaId: '', gramPanchayatId: '' };
    }
  });

  const updateAuthorityWorkspace = (updates) => {
    setAuthorityWorkspace((prev) => {
      const next = typeof updates === 'function' ? updates(prev) : { ...prev, ...updates };
      localStorage.setItem('mahitsetu_authority_workspace', JSON.stringify(next));
      return next;
    });
  };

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
    localStorage.removeItem('mahitsetu_authority_workspace');
    setUser(null);
    setAuthorityWorkspace({ departmentId: '', districtId: '', talukaId: '', gramPanchayatId: '' });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user, authorityWorkspace, updateAuthorityWorkspace }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
