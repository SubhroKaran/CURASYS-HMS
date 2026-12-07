import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('curasys_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('curasys_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const registerPatient = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    localStorage.setItem('curasys_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('curasys_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, registerPatient, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
