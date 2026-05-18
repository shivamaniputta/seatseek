import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('seatseek_admin_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (username, password) => {
    // Mock credentials
    if (username === 'tc001' && password === 'pass') {
      const tcUser = { id: 'tc001', role: 'tc', name: 'TC Officer 1' };
      setUser(tcUser);
      localStorage.setItem('seatseek_admin_user', JSON.stringify(tcUser));
      return true;
    } else if (username === 'rpf001' && password === 'pass') {
      const rpfUser = { id: 'rpf001', role: 'rpf', name: 'RPF Commander 1' };
      setUser(rpfUser);
      localStorage.setItem('seatseek_admin_user', JSON.stringify(rpfUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('seatseek_admin_user');
  };

  return (
    <AdminAuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
