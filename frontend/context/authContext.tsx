"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { apiRequest } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async (signal) => {
    setLoading(true);
    try {
      const data = await apiRequest("/auth/me", { signal });
      if (signal?.aborted) return;

      const resolvedUser = data?.user ?? data;
      if (resolvedUser && resolvedUser.isEmailVerified !== false) {
        setUser(resolvedUser);
      } else {
        setUser(null);
      }
    } catch (err) {
      if (signal?.aborted) return;
      setUser(null);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchUser(controller.signal);
    return () => controller.abort();
  }, [fetchUser]);

  const login = useCallback(async (credentials) => {
    const normalizedCredentials = {
      ...credentials,
      email: String(credentials?.email || "").trim().toLowerCase(),
    };

    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: normalizedCredentials,
    });

    if (data?.requiresVerification || data?.user?.isEmailVerified === false) {
      setUser(null);
      return data;
    }

    const loggedInUser = data?.user ?? data;
    setUser(loggedInUser);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("pendingVerifyEmail");
    }
    return data;
  }, []);

  const signup = useCallback(async (payload) => {
    const normalizedPayload = {
      name: String(payload?.name || "").trim(),
      email: String(payload?.email || "").trim().toLowerCase(),
      password: String(payload?.password || ""),
    };

    const data = await apiRequest("/auth/signup", {
      method: "POST",
      body: normalizedPayload,
    });

    if (data?.requiresVerification || data?.user?.isEmailVerified === false) {
      setUser(null);
      if (typeof window !== "undefined" && normalizedPayload.email) {
        sessionStorage.setItem("pendingVerifyEmail", normalizedPayload.email);
      }
      return data;
    }

    const createdUser = data?.user ?? data;
    setUser(createdUser);
    return data;
  }, []);

  const verifyEmail = useCallback(async ({ email, otp }) => {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const cleanedOtp = String(otp || "").replace(/\D/g, "").trim();

    const data = await apiRequest("/auth/verify-email", {
      method: "POST",
      body: {
        email: normalizedEmail,
        otp: cleanedOtp,
      },
    });

    if (data?.user && data.user.isEmailVerified !== false) {
      setUser(data.user);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("pendingVerifyEmail");
      }
    }
    return data;
  }, []);

  const resendOtp = useCallback(async (email) => {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    return apiRequest("/auth/resend-otp", {
      method: "POST",
      body: { email: normalizedEmail },
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("pendingVerifyEmail");
      }
    }
  }, []);

  const getGmailConnectUrl = useCallback(async () => {
    const data = await apiRequest("/auth/google/gmail/connect", {
      method: "GET",
    });
    return data?.url || "";
  }, []);

  const gmailConnected = Boolean(user?.gmailEmail || user?.gmailConnected);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      gmailConnected,
      gmailEmail: user?.gmailEmail || "",
      login,
      signup,
      verifyEmail,
      resendOtp,
      logout,
      refreshUser: () => fetchUser(),
      getGmailConnectUrl,
    }),
    [
      user,
      loading,
      gmailConnected,
      login,
      signup,
      verifyEmail,
      resendOtp,
      logout,
      fetchUser,
      getGmailConnectUrl,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}