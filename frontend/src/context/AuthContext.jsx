import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (token) {
        try {
          const response = await API.get('/auth/me');
          if (response.data && response.data.data) {
            setUser(response.data.data);
          }
        } catch (error) {
          console.error('Failed to fetch user:', error);
          logout();
        }
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, [token]);

  const login = async (email, password) => {
    const response = await API.post('/auth/login', { email, password });
    if (response.data && response.data.data) {
      const userData = response.data.data;
      setUser(userData);
      setToken(userData.token);
      localStorage.setItem('token', userData.token);
      return userData;
    }
  };

  const register = async (name, email, password, course, yearOrSemester, role) => {
    const response = await API.post('/auth/register', {
      name,
      email,
      password,
      course,
      yearOrSemester,
      role
    });
    if (response.data && response.data.data) {
      const userData = response.data.data;
      setUser(userData);
      setToken(userData.token);
      localStorage.setItem('token', userData.token);
      return userData;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
