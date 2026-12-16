import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { SafeUser } from '../types/auth';
import { authApi } from '../services/auth.api';

export interface AuthContextType {
  user: SafeUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<SafeUser>;
  loginDemo?: (userOverride?: SafeUser) => SafeUser;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    agreeToTerms: boolean;
  }) => Promise<{ user: SafeUser; verificationLink?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<SafeUser | null>;
}

export const DEMO_USER: SafeUser = {
  id: 'usr-demo-suman',
  fullName: 'Suman Poudel',
  email: 'suman.poudel@example.com',
  role: 'PATIENT',
  emailVerified: true,
  emailVerifiedAt: '2026-10-30T00:00:00.000Z',
  createdAt: '2026-10-30T00:00:00.000Z',
  updatedAt: '2026-10-30T00:00:00.000Z',
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Restore session strictly from backend HttpOnly cookie on page load / reload.
  // Never trust or restore client-side localStorage demo user objects as authenticated identities.
  const refreshUser = useCallback(async (): Promise<SafeUser | null> => {
    if (typeof window !== 'undefined') {
      // Remove any legacy client-side demo user artifact so it can never unlock ProtectedRoute
      localStorage.removeItem('medivault_demo_user');
    }

    // Only query the backend HttpOnly cookie if a live session flag is active.
    // This avoids net::ERR_CONNECTION_REFUSED on unauthenticated visits when the backend is offline.
    if (
      typeof window !== 'undefined' &&
      localStorage.getItem('medivault_live_session') !== 'true'
    ) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    // Query backend HttpOnly cookie for live authenticated sessions
    try {
      const response = await authApi.getMe();
      if (!isMountedRef.current || typeof window === 'undefined') return null;
      if (response?.data?.user) {
        setUser(response.data.user);
        return response.data.user;
      }
      localStorage.removeItem('medivault_live_session');
      setUser(null);
      return null;
    } catch {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('medivault_live_session');
      }
      if (isMountedRef.current && typeof window !== 'undefined') {
        setUser(null);
      }
      return null;
    } finally {
      if (isMountedRef.current && typeof window !== 'undefined') {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Revalidate session immediately if browser restores a page from Back-Forward Cache (BFCache)
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsLoading(true);
        refreshUser();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<SafeUser> => {
    setIsLoading(true);
    try {
      const response = await authApi.login({ email, password });
      if (!response.data?.user) {
        throw new Error(response.message || 'Login failed');
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('medivault_live_session', 'true');
        localStorage.removeItem('medivault_demo_user');
      }
      setUser(response.data.user);
      return response.data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    agreeToTerms: boolean;
  }) => {
    setIsLoading(true);
    try {
      const response = await authApi.register(payload);
      if (!response.data?.user) {
        throw new Error(response.message || 'Registration failed');
      }
      // Note: User is registered but not logged in until verified
      return response.data;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch {
      // Clean local state regardless
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('medivault_demo_user');
        localStorage.removeItem('medivault_live_session');
      }
      setUser(null);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
