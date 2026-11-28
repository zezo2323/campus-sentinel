"use client";
import { useCallback, useEffect, useState } from "react"; import { motion } from "framer-motion"; import { BellOff, Check, UserPlus } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { Alert, AlertRule } from "@/lib/types"; import { fmtTime } from "@/lib/types"; import { useUser } from "@/context/AuthContext";
import { EmptyState, ErrorState, PageHead } from "@/components/States"; import { Badge } from "@/components/ui/badge"; import { Button } from "@/components/ui/button"; import { Input, Label, Select } from "@/components/ui/input"; import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; import { SkeletonRows } from "@/components/ui/skeleton"; import { useWebSocket } from "@/hooks/useWebSocket";

export default function AlertsPage() {
  const { canWrite, user } = useUser();
  const [alerts, setAlerts] = useState<Alert[]>([]); const [rules, setRules] = useState<AlertRule[]>([]); const [sev, setSev] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true); const [msg, setMsg] = useState("");
  const [rule, setRule] = useState({ name: "", metric: "cpu_percent", threshold: "90", severity: "high", muted: false });
  const load = useCallback(async () => { try { const qs = sev ? `?severity=${sev}&limit=100` : "?limit=100"; const [a, r] = await Promise.all([api(`/api/alerts${qs}`), api("/api/alert-rules")]); setAlerts(listOf<Alert>(a).filter(x => !sev || x.severity === sev)); setRules(listOf<AlertRule>(r)); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, [sev]);
  useEffect(() => { load(); }, [load]);
  useWebSocket(m => { if (m.type === "alert") { const a = (m.data || m.payload) as Alert; if (a?.id) setAlerts(p => [a, ...p.filter(x => x.id !== a.id)]); } });
  async function patch(id: number, body: Record<string, unknown>, note: string) { try { const u = await api<Alert>(`/api/alerts/${id}`, { method: "PATCH", body: JSON.stringify(body) }); setAlerts(p => p.map(x => x.id === id ? { ...x, ...u } : x)); setMsg(note); } catch (e) { setMsg(e instanceof Error ? e.message : "Update failed"); } }
  async function createRule(e: React.FormEvent) { e.preventDefault(); try { const r = await api<AlertRule>("/api/alert-rules", { method: "POST", body: JSON.stringify({ name: rule.name, metric: rule.metric, condition: ">=", threshold: Number(rule.threshold), severity: rule.severity, muted: rule.muted, enabled: !rule.muted, is_muted: rule.muted }) }); setRules(p => [r, ...p]); setRule({ ...rule, name: "" }); setMsg("Mute/alert rule created."); } catch (e) { setMsg(e instanceof Error ? e.message : "Could not create rule"); } }
  return <div><PageHead title="Alerts" sub="Triage by severity. Acknowledge and assign without leaving the queue." />
    <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Severity filter">{["", "critical", "high", "medium", "low"].map(s => <button key={s || "all"} onClick={() => setSev(s)} className={`rounded-full border px-3.5 py-1.5 text-xs capitalize transition focus-visible:ring-2 focus-visible:ring-accent ${sev === s ? "border-accent bg-accent/10 text-accent" : "border-line text-muted hover:text-ink"}`}>{s || "All severities"}</button>)}</div>
    {msg && <p role="status" className="mb-4 rounded-[10px] border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent">{msg}</p>}
    {err ? <ErrorState msg={err} retry={load} /> : loading ? <SkeletonRows /> : alerts.length === 0 ? <EmptyState title="No alerts for this filter" hint="New alerts stream in live." /> :
    <div className="space-y-2.5">{alerts.map((a, i) => <motion.article key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * .04, .5) }} className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line bg-surface p-4 shadow-card">
      <Badge value={a.severity} /><div className="min-w-[200px] flex-1"><p className="font-medium text-ink">{a.title || a.message || a.description || `Alert #${a.id}`}</p><p className="mt-.5 text-xs text-muted">{a.device_hostname || a.hostname || ""}{a.lab_name ? ` · ${a.lab_name}` : ""} · {fmtTime(a.created_at)}{a.assigned_to || a.assignee ? ` · Assigned: ${a.assigned_to || a.assignee}` : ""}</p></div>
      <Badge value={a.status} />
      {canWrite && a.status === "active" && <Button size="sm" variant="secondary" onClick={() => patch(a.id, { status: "acknowledged" }, "Alert acknowledged.")}><Check size={14} /> Acknowledge</Button>}
      {canWrite && !a.assigned_to && <Button size="sm" variant="ghost" onClick={() => patch(a.id, { assigned_to: user?.id, assignee: user?.full_name }, "Alert assigned to you.")}><UserPlus size={14} /> Assign to me</Button>}
      {canWrite && a.status !== "resolved" && <Button size="sm" variant="ghost" onClick={() => patch(a.id, { status: "resolved" }, "Alert resolved.")}>Resolve</Button>}
    </motion.article>)}</div>}
    <Card className="mt-6"><CardHeader><CardTitle className="flex items-center gap-2"><BellOff size={16} className="text-accent" /> Mute rules</CardTitle></CardHeader><CardContent>
      {rules.length === 0 ? <EmptyState title="No alert rules yet" /> : <ul className="mb-5 space-y-2">{rules.map(r => <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-[10px] border border-line/60 px-3 py-2.5 text-sm"><span className="font-medium text-ink">{r.name}</span><span className="text-muted">{r.metric} {r.condition} {r.threshold}</span>{r.severity && <Badge value={r.severity} />}<Badge value={(r.muted || r.is_muted) ? "muted" : r.enabled === false ? "muted" : "active"} /></li>)}</ul>}
      {canWrite ? <form onSubmit={createRule} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div><Label>Rule name</Label><Input required value={rule.name} onChange={e => setRule({ ...rule, name: e.target.value })} placeholder="High CPU — Lab A" /></div>
        <div><Label>Metric</Label><Select value={rule.metric} onChange={e => setRule({ ...rule, metric: e.target.value })}><option value="cpu_percent">CPU %</option><option value="ram_percent">RAM %</option><option value="disk_percent">Disk %</option><option value="failed_logins">Failed logins</option><option value="offline_minutes">Offline minutes</option></Select></div>
        <div><Label>Threshold</Label><Input type="number" required value={rule.threshold} onChange={e => setRule({ ...rule, threshold: e.target.value })} /></div>
        <div><Label>Severity</Label><Select value={rule.severity} onChange={e => setRule({ ...rule, severity: e.target.value })}>{["critical", "high", "medium", "low"].map(s => <option key={s}>{s}</option>)}</Select></div>
        <label className="flex items-end gap-2 pb-2 text-sm text-muted"><input type="checkbox" checked={rule.muted} onChange={e => setRule({ ...rule, muted: e.target.checked })} className="h-4 w-4 accent-cyan-400" /> Muted
        <Button type="submit" className="ml-auto">Create rule</Button></label>
      </form> : <p className="text-sm text-muted">Your role can view rules but not create them.</p>}
    </CardContent></Card>
  </div>;
}
