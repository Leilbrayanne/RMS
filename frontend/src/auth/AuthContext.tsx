import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'landlord' | 'tenant' | 'admin';
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: 'landlord' | 'tenant') => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user database
const MOCK_USERS = [
  {
    id: 'user-1',
    email: 'admin@rems.cm',
    password: 'admin123',
    name: 'Jean-Pierre Mbarga',
    role: 'landlord' as const,
  },
  {
    id: 'user-2',
    email: 'tenant@rems.cm',
    password: 'tenant123',
    name: 'Alexandra Vance',
    role: 'tenant' as const,
  },
];

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('rems_user');
    return saved ? JSON.parse(saved) : null;
  });

  const isAuthenticated = user !== null;

  const login = useCallback(async (email: string, password: string, role: 'landlord' | 'tenant'): Promise<boolean> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    const found = MOCK_USERS.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (found) {
      const loggedInUser: User = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: role,
      };
      setUser(loggedInUser);
      localStorage.setItem('rems_user', JSON.stringify(loggedInUser));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('rems_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
