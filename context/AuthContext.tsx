"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { setAccessToken } from "@/lib/axios";
import { authApi } from "@/lib/api";
import { User, AuthContextType } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Session restore on app load
  useEffect(() => {
    const restoreSession = async () => {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        // 1. Get new access token using refresh token
        const { access } = await authApi.refreshToken(refreshToken);
        setAccessToken(access);

        // 2. Fetch current user
        const userData = await authApi.getCurrentUser();
        setUser(userData);
      } catch (error) {
        // Invalid or expired refresh token
        localStorage.removeItem('refresh_token');
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { access, refresh } = await authApi.login(username, password);

    setAccessToken(access);
    localStorage.setItem('refresh_token', refresh);

    // Fetch user details
    const userData = await authApi.getCurrentUser();
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch (error) {
      console.error('Logout error', error);
    } finally {
      setAccessToken(null);
      localStorage.removeItem('refresh_token');
      setUser(null);
    }
  }, []);

  // Merges a partial update into the cached user
  const updateUser = useCallback((patch: Partial<User>) => {
    setUser((current) => (current ? { ...current, ...patch } : current));
  }, []);

  // Permission helpers
  const hasPermission = useCallback((permission: string): boolean => {
    return user?.user_permissions?.includes(permission) || false;
  }, [user?.user_permissions]);

  const hasRole = useCallback((role: string): boolean => {
    return user?.groups?.includes(role) || false;
  }, [user?.groups]);

  const hasAnyPermission = useCallback((permissions: string[]): boolean => {
    return permissions.some(p => hasPermission(p));
  }, [hasPermission]);

  const isAuthenticated = !!user;
  const isAdmin = hasRole('Admin');
  const isMaker = hasRole('Maker');
  const isChecker = hasRole('Checker');
  const isViewer = hasRole('Viewer');

  const value: AuthContextType = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
      updateUser,
      hasPermission,
      hasRole,
      hasAnyPermission,
      isAdmin,
      isMaker,
      isChecker,
      isViewer,
    }),
    [
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
      updateUser,
      hasPermission,
      hasRole,
      hasAnyPermission,
      isAdmin,
      isMaker,
      isChecker,
      isViewer,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
