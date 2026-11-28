"use client";
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/types";
import { api, clearTokens, setTokens } from "@/lib/api";

interface AuthCtx { user: User | null; loading: boolean; login: (e: string, p: string) => Promise<void>; logout: () => void; canWrite: boolean; isAdmin: boolean }
const Ctx = createContext<AuthCtx>({ user: null, loading: true, login: async () => {}, logout: () => {}, canWrite: false, isAdmin: false });
export const useUser = () => useContext(Ctx);
export const useAuth = useUser;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(true); const router = useRouter();
  useEffect(() => {
    const raw = localStorage.getItem("cs_user"); if (raw) { try { setUser(JSON.parse(raw)); } catch { /* ignore */ } }
    if (!localStorage.getItem("cs_access")) { setLoading(false); return; }
    api<User>("/api/auth/me").then(u => { setUser(u); localStorage.setItem("cs_user", JSON.stringify(u)); }).catch(() => {}).finally(() => setLoading(false));
  }, []);
  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ""}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!res.ok) { let m = "Invalid email or password"; try { const j = await res.json(); m = j.detail || m; } catch {} throw new Error(m); }
    const data = await res.json(); setTokens(data.access_token, data.refresh_token); setUser(data.user); localStorage.setItem("cs_user", JSON.stringify(data.user));
  }, []);
  const logout = useCallback(() => { clearTokens(); setUser(null); router.push("/login"); }, [router]);
  return <Ctx.Provider value={{ user, loading, login, logout, canWrite: user?.role === "admin" || user?.role === "technician", isAdmin: user?.role === "admin" }}>{children}</Ctx.Provider>;
}
