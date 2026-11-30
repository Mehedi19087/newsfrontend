"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  authApi,
  usersApi,
  getAccessToken,
  setTokens,
  clearTokens,
  isOwnerRole,
} from "./api-client.js";

const STORAGE_KEY = "padma_admin_session";

const AdminAuthContext = createContext(null);

export function normalizeRole(roleStr) {
  if (!roleStr) return "READER";
  const r = String(roleStr).toUpperCase();
  if (r === "OWNER" || r === "ADMIN" || r === "SUPERADMIN") return "OWNER";
  if (r === "EIC") return "EIC";
  if (r === "EDITOR" || r === "EDIT") return "EDITOR";
  if (r === "REPORTER" || r === "JOURNALIST") return "REPORTER";
  if (r === "READER") return "READER";
  return "READER";
}

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const setSession = (rawUser, access, refresh) => {
    setTokens(access, refresh);
    const normalizedUser = {
      id: rawUser?.id,
      email: rawUser?.email,
      first_name: rawUser?.first_name || "",
      last_name: rawUser?.last_name || "",
      ...rawUser,
      role: normalizeRole(rawUser?.role),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedUser));
    } catch {
      // ignore storage errors
    }
    setUser(normalizedUser);
    setLoading(false);
    return normalizedUser;
  };

  useEffect(() => {
    let active = true;

    const readStoredSession = () => {
      if (typeof window === "undefined") return null;
      const token = getAccessToken();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!token || !raw) {
        if (raw && !token) {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            /* noop */
          }
        }
        return null;
      }
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return { ...parsed, role: normalizeRole(parsed.role) };
        }
      } catch {
        // ignore JSON parse error
      }
      return null;
    };

    Promise.resolve().then(() => {
      if (!active) return;
      const initialUser = readStoredSession();
      setUser(initialUser);
      setLoading(false);

      // Sync real role from backend if access token is present
      if (initialUser && getAccessToken() && isOwnerRole(initialUser.role)) {
        usersApi
          .list()
          .then((userList) => {
            if (!active || !Array.isArray(userList)) return;
            const fresh = userList.find(
              (u) =>
                (u.email && u.email.toLowerCase() === initialUser?.email?.toLowerCase()) ||
                u.id === initialUser?.id
            );
            if (fresh && fresh.role) {
              const freshRole = normalizeRole(fresh.role);
              const updated = { ...initialUser, ...fresh, role: freshRole };
              setUser(updated);
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
              } catch {
                /* noop */
              }
            }
          })
          .catch(() => {
            /* noop if non-owner endpoint fetch fails */
          });
      }
    });

    const onStorage = (e) => {
      if (!active) return;
      if (e.key === STORAGE_KEY || e.key === "padma_access_token" || e.key === null) {
        setUser(readStoredSession());
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      active = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    return setSession(res.user, res.access, res.refresh);
  };

  const logout = async () => {
    clearTokens();
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, setSession, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    return {
      user: null,
      loading: true,
      login: async () => {},
      setSession: () => null,
      logout: async () => {},
    };
  }
  return ctx;
}
