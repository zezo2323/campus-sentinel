const BASE = process.env.NEXT_PUBLIC_API_URL || "";
export const getAccess = () => typeof window !== "undefined" ? localStorage.getItem("cs_access") : null;
export const getRefresh = () => typeof window !== "undefined" ? localStorage.getItem("cs_refresh") : null;
export function setTokens(a: string, r?: string) { localStorage.setItem("cs_access", a); if (r) localStorage.setItem("cs_refresh", r); }
export function clearTokens() { localStorage.removeItem("cs_access"); localStorage.removeItem("cs_refresh"); localStorage.removeItem("cs_user"); }

async function refresh(): Promise<string | null> {
  const rt = getRefresh(); if (!rt) return null;
  try {
    const res = await fetch(`${BASE}/api/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: rt }) });
    if (!res.ok) return null;
    const data = await res.json(); setTokens(data.access_token, data.refresh_token); return data.access_token as string;
  } catch { return null; }
}

export async function api<T = unknown>(path: string, opts: RequestInit = {}): Promise<T> {
  const doFetch = (token: string | null) => fetch(`${BASE}${path}`, { ...opts, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) } });
  let res = await doFetch(getAccess());
  if (res.status === 401 && getRefresh() && !path.includes("/auth/")) {
    const nt = await refresh();
    if (nt) res = await doFetch(nt);
  }
  if (res.status === 401) {
    clearTokens();
    if (typeof window !== "undefined" && window.location.pathname !== "/login") window.location.href = "/login";
    throw new Error("Session expired. Please sign in again.");
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const j = await res.json(); msg = j.detail || j.message || msg; if (Array.isArray(msg)) msg = msg.map((e: { msg?: string }) => e.msg).join(", "); } catch { /* keep */ }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
export const listOf = <T,>(data: unknown): T[] => Array.isArray(data) ? data as T[] : ((data as { items?: T[]; results?: T[] })?.items || (data as { results?: T[] })?.results || []);
export function wsUrl(): string | null {
  if (typeof window === "undefined") return null;
  const token = getAccess(); if (!token) return null;
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const base = process.env.NEXT_PUBLIC_API_URL;
  const host = base ? base.replace(/^https?:\/\//, "") : window.location.host;
  return `${proto}//${host}/ws?token=${encodeURIComponent(token)}`;
}
