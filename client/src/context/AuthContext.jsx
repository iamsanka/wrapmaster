import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verify = async () => {
      const token = localStorage.getItem('wm_token');
      if (!token) { setIsLoading(false); return; }
      try {
        const res = await authApi.getMe();
        setUser(res.data.data);
      } catch {
        localStorage.removeItem('wm_token');
      } finally {
        setIsLoading(false);
      }
    };
    verify();
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    const { token, user: u } = res.data.data;
    localStorage.setItem('wm_token', token);
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('wm_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
