"use client";
import Link from "next/link"; import { usePathname, useRouter } from "next/navigation"; import { useEffect, useState } from "react";
import { Activity, Bell, Building2, ClipboardList, LayoutDashboard, LogOut, Menu, Monitor, Moon, Rocket, Settings, Shield, Sun, Users, X, Zap } from "lucide-react";
import { useUser } from "@/context/AuthContext"; import { Badge } from "./ui/badge"; import { useWebSocket } from "@/hooks/useWebSocket"; import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Command Center", icon: LayoutDashboard }, { href: "/labs", label: "Labs", icon: Building2 },
  { href: "/devices", label: "Devices", icon: Monitor }, { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/actions", label: "Actions", icon: Zap }, { href: "/deployment", label: "Deployment", icon: Rocket },
  { href: "/attendance", label: "Attendance", icon: Users }, { href: "/audit", label: "Audit Log", icon: ClipboardList },
  { href: "/settings", label: "Settings", icon: Settings },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useUser(); const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false); const [dark, setDark] = useState(true); const [clock, setClock] = useState(""); const live = useWebSocket();
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); const t = setInterval(() => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })), 1000); setClock(new Date().toLocaleTimeString()); return () => clearInterval(t); }, []);
  useEffect(() => { if (!loading && !user && !localStorage.getItem("cs_access")) router.push("/login"); }, [loading, user, router]);
  const toggleTheme = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle("dark", n); localStorage.setItem("cs_theme", n ? "dark" : "light"); };
  const nav = <nav aria-label="Primary" className="space-y-1 px-3">{NAV.map(({ href, label, icon: Icon }) => { const active = href === "/" ? pathname === "/" : pathname.startsWith(href); return <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition focus-visible:ring-2 focus-visible:ring-accent", active ? "bg-accent/10 text-accent font-semibold" : "text-muted hover:bg-elevated hover:text-ink")}><Icon size={18} />{label}</Link>; })}</nav>;
  return <div className="min-h-screen bg-[var(--bg)]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface lg:block">
      <div className="flex items-center gap-2.5 px-5 py-5"><span className="grid h-9 w-9 place-items-center rounded-[10px] bg-accent text-slate-950"><Shield size={20} /></span><div><p className="font-bold leading-none text-ink">CAMPUS SENTINEL</p><p className="mt-1 text-[11px] uppercase tracking-widest text-muted">Lab Security Ops</p></div></div>
      {nav}
      <div className="absolute bottom-0 w-full border-t border-line p-4 text-xs text-muted"><span className="flex items-center gap-2"><span className={cn("live-dot", !live && "off")} />{live ? "Live channel connected" : "Live channel reconnecting"}<Activity size={13} /></span></div>
    </aside>
    {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={cn("fixed inset-y-0 left-0 z-50 w-64 border-r border-line bg-surface transition-transform lg:hidden", open ? "translate-x-0" : "-translate-x-full")}>
      <div className="flex items-center justify-between px-5 py-5"><span className="font-bold text-ink">Campus Sentinel</span><button aria-label="Close menu" onClick={() => setOpen(false)} className="text-muted"><X /></button></div>{nav}
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-[var(--surface)]/90 px-4 backdrop-blur sm:px-6">
        <button className="lg:hidden text-muted" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
        <span className="flex items-center gap-2 text-sm text-muted"><span className={cn("live-dot", !live && "off")} aria-hidden />{live ? "LIVE" : "OFFLINE"}<span className="hidden font-mono sm:inline" suppressHydrationWarning>{clock}</span></span>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button onClick={toggleTheme} aria-label="Toggle theme" className="rounded-[10px] border border-line p-2 text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent">{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
          {user && <><div className="hidden text-right sm:block"><p className="text-sm font-medium leading-none text-ink">{user.full_name}</p><p className="mt-1 text-xs text-muted">{user.email}</p></div><Badge value={user.role} /><button onClick={logout} aria-label="Sign out" className="flex items-center gap-1.5 rounded-[10px] border border-line px-3 py-2 text-sm text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"><LogOut size={16} /><span className="hidden sm:inline">Logout</span></button></>}
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-6">{loading ? <p className="text-muted">Restoring session…</p> : children}</main>
    </div>
  </div>;
}
