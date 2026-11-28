"use client";
import { useCallback, useEffect, useState } from "react"; import { motion } from "framer-motion"; import { Rocket } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { Deployment, Lab } from "@/lib/types"; import { fmtTime } from "@/lib/types"; import { useUser } from "@/context/AuthContext";
import { EmptyState, ErrorState, PageHead, ProgressBar } from "@/components/States"; import { Badge } from "@/components/ui/badge"; import { Button } from "@/components/ui/button"; import { Input, Label, Select } from "@/components/ui/input"; import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; import { SkeletonCards } from "@/components/ui/skeleton";

export default function DeploymentPage() {
  const { canWrite } = useUser();
  const [jobs, setJobs] = useState<Deployment[]>([]); const [labs, setLabs] = useState<Lab[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true); const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ name: "", image_name: "", lab_id: "" });
  const load = useCallback(async () => { try { const [j, l] = await Promise.all([api("/api/deployments"), api("/api/labs")]); setJobs(listOf<Deployment>(j)); setLabs(listOf<Lab>(l)); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);
  async function create(e: React.FormEvent) { e.preventDefault(); try { const j = await api<Deployment>("/api/deployments", { method: "POST", body: JSON.stringify({ name: form.name, image_name: form.image_name, lab_id: form.lab_id ? Number(form.lab_id) : undefined }) }); setJobs(p => [j, ...p]); setForm({ name: "", image_name: "", lab_id: "" }); setMsg("Deployment created and queued."); } catch (e) { setMsg(e instanceof Error ? e.message : "Could not create deployment"); } }
  if (loading) return <SkeletonCards />; if (err) return <ErrorState msg={err} retry={load} />;
  return <div><PageHead title="Deployment" sub="Imaging jobs and per-lab rollout progress." />
    {msg && <p role="status" className="mb-4 rounded-[10px] border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent">{msg}</p>}
    {canWrite && <Card className="mb-6"><CardHeader><CardTitle>Create imaging job</CardTitle></CardHeader><CardContent><form onSubmit={create} className="grid gap-3 sm:grid-cols-4">
      <div><Label>Job name</Label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Start-of-term refresh" /></div>
      <div><Label>Image name</Label><Input required value={form.image_name} onChange={e => setForm({ ...form, image_name: e.target.value })} placeholder="win11-edu-24h2-v3" /></div>
      <div><Label>Target lab</Label><Select value={form.lab_id} onChange={e => setForm({ ...form, lab_id: e.target.value })}><option value="">All labs</option>{labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</Select></div>
      <div className="flex items-end"><Button type="submit" className="w-full"><Rocket size={16} /> Create job</Button></div></form></CardContent></Card>}
    {jobs.length === 0 ? <EmptyState title="No imaging jobs yet" hint={canWrite ? "Create the first rollout above." : "Jobs created by admins and technicians will appear here."} /> :
    <div className="grid gap-4 lg:grid-cols-2">{jobs.map((j, i) => <motion.div key={j.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}><Card className="h-full p-5">
      <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold text-ink">{j.name}</h2><p className="mt-1 font-mono text-xs text-muted">{j.image_name || j.image} · {fmtTime(j.created_at)}</p></div><Badge value={j.status} /></div>
      <ProgressBar value={j.progress ?? (j.total_devices ? ((j.completed_devices ?? 0) / j.total_devices) * 100 : 0)} className="mt-4" />
      <p className="mt-2 text-xs text-muted">{j.completed_devices ?? 0} of {j.total_devices ?? "—"} devices imaged{j.lab_name ? ` · ${j.lab_name}` : ""}</p>
      {j.labs && j.labs.length > 0 && <div className="mt-4 space-y-3">{j.labs.map((l, k) => <div key={k}><p className="mb-1 text-xs text-muted">{l.lab_name || `Lab ${l.lab_id}`}</p><ProgressBar value={l.progress ?? (l.total ? ((l.completed ?? 0) / l.total) * 100 : 0)} /></div>)}</div>}
      {!j.labs && labs.length > 0 && <div className="mt-4 space-y-3">{labs.map(l => <div key={l.id}><p className="mb-1 text-xs text-muted">{l.name} rollout</p><ProgressBar value={j.progress ?? 0} /></div>)}</div>}
    </Card></motion.div>)}</div>}
  </div>;
}
