import { useEffect, useMemo, useState } from "react";

import {
  clearAuthStorage,
  getAccessToken,
  getProfileApi,
  getStoredUser,
  loginApi,
  parseError,
  registerApi,
  setStoredUser,
  setTokens,
  updateProfileApi,
} from "../services/api";
import AuthContext from "./authContextObject";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      const accessToken = getAccessToken();
      if (!accessToken) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await getProfileApi();
        if (active) {
          setUser(profile);
          setStoredUser(profile);
        }
      } catch {
        if (active) {
          clearAuthStorage();
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initAuth();
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials, requireAdmin = false) {
    const tokens = await loginApi(credentials);
    setTokens(tokens.access, tokens.refresh);

    const profile = await getProfileApi();
    if (!profile.is_active) {
      clearAuthStorage();
      throw new Error("Your account is blocked. Please contact admin.");
    }

    if (requireAdmin && !profile.is_staff) {
      clearAuthStorage();
      throw new Error("This account is not an admin account.");
    }

    setUser(profile);
    setStoredUser(profile);
    return profile;
  }

  async function register(payload) {
    return registerApi(payload);
  }

  async function refreshProfile() {
    const profile = await getProfileApi();
    setUser(profile);
    setStoredUser(profile);
    return profile;
  }

  async function updateProfile(payload) {
    const profile = await updateProfileApi(payload);
    setUser(profile);
    setStoredUser(profile);
    return profile;
  }

  function logout() {
    clearAuthStorage();
    setUser(null);
  }

  function getApiError(error, fallback) {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return parseError(error, fallback);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(getAccessToken()),
      isAdmin: Boolean(user?.is_staff),
      login,
      register,
      refreshProfile,
      updateProfile,
      logout,
      getApiError,
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
