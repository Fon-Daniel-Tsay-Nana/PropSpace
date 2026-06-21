import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Derived state
  const isAuthenticated = !!currentUser && !!token;

  // Initialize auth state exactly once on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (storedToken) {
        try {
          // Rehydrate user data by calling getMe()
          const response = await authApi.getMe();
          if (response.success) {
            setCurrentUser(response.data.user);
          } else {
            // Unlikely to hit this if the backend always throws, but safe to handle
            localStorage.removeItem('token');
            setToken(null);
          }
        } catch (error) {
          // If the token is invalid/expired (401), the axios interceptor already 
          // clears localStorage and redirects, but we still need to clear state here.
          console.error("Auth rehydration failed:", error);
          localStorage.removeItem('token');
          setToken(null);
          setCurrentUser(null);
        }
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, []); // Empty array ensures this runs exactly once on mount

  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    if (response.success) {
      const { user, token: newToken } = response.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setCurrentUser(user);
    }
    return response;
  };

  const register = async (userData) => {
    const response = await authApi.register(userData);
    if (response.success) {
      const { user, token: newToken } = response.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setCurrentUser(user);
    }
    return response;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    token,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the auth context easily
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
