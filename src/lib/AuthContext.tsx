'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getStoredUser, setStoredUser, clearStoredUser } from '@/lib/storage';
import { users } from '@/data/users';

interface AuthContextType {
  username: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  username: null,
  isLoggedIn: false,
  isLoading: true,
  login: () => null,
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) {
      setUsername(stored.username);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((uname: string, password: string): string | null => {
    const user = users.find(
      (u) => u.username === uname && u.password === password
    );
    if (!user) {
      return 'Invalid username or password';
    }
    setStoredUser(uname);
    setUsername(uname);
    return null;
  }, []);

  const logout = useCallback(() => {
    clearStoredUser();
    setUsername(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        username,
        isLoggedIn: !!username,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
