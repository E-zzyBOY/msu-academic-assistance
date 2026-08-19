import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { setAuthToken } from '../api/client';
import { fetchMe, login as loginRequest, LoginPayload, register as registerRequest, RegisterPayload } from '../api/auth';
import { AuthUser, UserRole } from '../types';

const TOKEN_KEY = 'msu_auth_token';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  previewAs: (role: UserRole) => void;
}

const PREVIEW_USERS: Record<UserRole, AuthUser> = {
  student: { id: -1, email: 'preview.student@example.com', firstName: 'Preview', lastName: 'Student', role: 'student' },
  tutor: { id: -1, email: 'preview.tutor@example.com', firstName: 'Preview', lastName: 'Tutor', role: 'tutor' },
  admin: { id: -1, email: 'preview.admin@example.com', firstName: 'Preview', lastName: 'Admin', role: 'admin' },
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      if (storedToken) {
        setAuthToken(storedToken);
        try {
          const me = await fetchMe();
          setUser(me);
        } catch {
          await SecureStore.deleteItemAsync(TOKEN_KEY);
          setAuthToken(null);
        }
      }
      setIsLoading(false);
    })();
  }, []);

  const login = async (payload: LoginPayload) => {
    const { token, user: loggedInUser } = await loginRequest(payload);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setAuthToken(token);
    setUser(loggedInUser);
  };

  const register = async (payload: RegisterPayload) => {
    const { token, user: registeredUser } = await registerRequest(payload);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setAuthToken(token);
    setUser(registeredUser);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setAuthToken(null);
    setUser(null);
  };

  // Dev-only: preview role-based screens with no backend/database running at all.
  // Screens that fetch lists (bookings, tutors, etc.) will just show their empty states.
  const previewAs = (role: UserRole) => {
    setUser(PREVIEW_USERS[role]);
  };

  const value = useMemo(() => ({ user, isLoading, login, register, logout, previewAs }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
