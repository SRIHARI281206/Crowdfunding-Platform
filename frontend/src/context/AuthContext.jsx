import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('username');
    const storedRole = localStorage.getItem('role');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
      setRole(storedRole);
    }
  }, []);

  const login = (tokenData, usernameData, roleData) => {
    setToken(tokenData);
    setUser(usernameData);
    setRole(roleData);
    localStorage.setItem('token', tokenData);
    localStorage.setItem('username', usernameData);
    if (roleData) localStorage.setItem('role', roleData);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
  };

  const isAdmin = role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ user, token, role, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
