"use client";

import { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
  isAdmin: boolean;
  isLoading: boolean;
  email: string | null;
  refresh: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAdmin: false,
  isLoading: true,
  email: null,
  refresh: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);

  async function checkAuth() {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setIsAdmin(data.authenticated === true);
      setEmail(data.email || null);
    } catch {
      setIsAdmin(false);
      setEmail(null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ isAdmin, isLoading, email, refresh: checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
