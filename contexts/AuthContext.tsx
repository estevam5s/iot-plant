import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { User } from '@/types';

const AUTH_STORAGE_KEY = '@plant_watering_auth';

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      console.log('[Auth] Loading stored user...');
      const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const userData = JSON.parse(stored);
        setUser(userData);
        console.log('[Auth] User loaded from storage:', userData.email);
      }
    } catch (error) {
      console.error('[Auth] Failed to load stored user:', error);
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  };

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      console.log('[Auth] Logging in user:', email);
      
      const mockUser: User = {
        id: `user_${Date.now()}`,
        email,
        name: email.split('@')[0],
        createdAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
      setUser(mockUser);
      console.log('[Auth] Login successful');
      return true;
    } catch (error) {
      console.error('[Auth] Login failed:', error);
      return false;
    }
  }, []);

  const signup = useCallback(async (
    email: string,
    password: string,
    name: string
  ): Promise<boolean> => {
    try {
      console.log('[Auth] Signing up user:', email);
      
      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        name,
        createdAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
      console.log('[Auth] Signup successful');
      return true;
    } catch (error) {
      console.error('[Auth] Signup failed:', error);
      return false;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      console.log('[Auth] Logging out user');
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
    } catch (error) {
      console.error('[Auth] Logout failed:', error);
    }
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<boolean> => {
    try {
      console.log('[Auth] Password reset requested for:', email);
      return true;
    } catch (error) {
      console.error('[Auth] Password reset failed:', error);
      return false;
    }
  }, []);

  return useMemo(() => ({
    user,
    loading,
    initialized,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    resetPassword,
  }), [user, loading, initialized, login, signup, logout, resetPassword]);
});
