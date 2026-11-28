"use client";
import { FormEvent, useState } from "react"; import { useRouter } from "next/navigation"; import { motion } from "framer-motion"; import { Shield, Eye, EyeOff, Lock } from "lucide-react";
import { useUser } from "@/context/AuthContext"; import { Button } from "@/components/ui/button"; import { Input, Label } from "@/components/ui/input";
// Demo quick-fill chips only — credentials are the documented seed accounts, auth is real via the API.
const DEMO = [
  { label: "Admin", email: "admin@campus.local", password: "Admin123!" },
  { label: "Technician", email: "tech@campus.local", password: "Tech123!" },
  { label: "Instructor", email: "instructor@campus.local", password: "Teach123!" },
  { label: "Viewer", email: "viewer@campus.local", password: "View123!" },
];
export default function LoginPage() {
  const { login } = useUser(); const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) { e.preventDefault(); setErr(""); setBusy(true); try { await login(email, password); router.push("/"); } catch (ex) { setErr(ex instanceof Error ? ex.message : "Sign-in failed"); } finally { setBusy(false); } }
  return <main className="grid min-h-screen lg:grid-cols-2">
    <section className="relative hidden overflow-hidden bg-[#0a121c] p-10 lg:flex flex-col justify-between">
      <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
      <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-[12px] bg-accent text-slate-950"><Shield size={24} /></span><span className="text-lg font-bold text-white">CAMPUS SENTINEL</span></div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
        <p className="text-sm font-semibold uppercase tracking-[.25em] text-accent">Security Operations</p>
        <h1 className="mt-4 max-w-md text-4xl font-bold leading-tight text-white xl:text-5xl">Every lab. Every machine. One live picture.</h1>
        <p className="mt-4 max-w-md text-slate-400">Monitor 4 labs and 140 Windows PCs, respond to alerts, and run controlled actions — on-premises, with a full audit trail.</p>
        <div className="mt-8 flex gap-6 text-sm text-slate-300"><span><strong className="block text-2xl text-white">4</strong>Labs</span><span><strong className="block text-2xl text-white">140</strong>Devices</span><span><strong className="block text-2xl text-white">24/7</strong>Monitoring</span></div>
      </motion.div>
      <p className="text-xs text-slate-500">On-premises deployment · No lab data leaves campus</p>
    </section>
    <section className="grid place-items-center bg-[var(--bg)] p-5">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-[14px] border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="lg:hidden mb-5 flex items-center gap-2"><Shield className="text-accent" /><span className="font-bold text-ink">Campus Sentinel</span></div>
        <h2 className="text-2xl font-bold text-ink">Sign in</h2><p className="mt-1 text-sm text-muted">Use your campus operations account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label htmlFor="email">Email</Label><Input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@campus.local" /></div>
          <div><Label htmlFor="password">Password</Label><div className="relative"><Input id="password" type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /><button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
          {err && <p role="alert" className="rounded-[10px] border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">{err}</p>}
          <Button type="submit" disabled={busy} className="w-full"><Lock size={16} />{busy ? "Signing in…" : "Sign in securely"}</Button>
        </form>
        <div className="mt-6"><p className="text-xs uppercase tracking-wider text-muted">Demo accounts — tap to fill</p><div className="mt-2 flex flex-wrap gap-2">{DEMO.map(d => <button key={d.label} onClick={() => { setEmail(d.email); setPassword(d.password); setErr(""); }} className="rounded-full border border-line px-3 py-1.5 text-xs text-muted transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">{d.label}</button>)}</div></div>
      </motion.div>
    </section>
  </main>;
}
