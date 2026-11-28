"use client";
import { useCallback, useEffect, useState } from "react"; import { Lock } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { AlertRule, Lab, User } from "@/lib/types"; import { fmtTime } from "@/lib/types"; import { useUser } from "@/context/AuthContext";
import { EmptyState, ErrorState, PageHead, ProgressBar } from "@/components/States"; import { Badge } from "@/components/ui/badge"; import { Button } from "@/components/ui/button"; import { Input, Label, Select } from "@/components/ui/input"; import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; import { Table, TableWrap, Td, Th, THead } from "@/components/ui/table"; import { SkeletonRows } from "@/components/ui/skeleton"; import { cn } from "@/lib/utils";

const TABS = ["Users", "Labs", "Alert rules"] as const;
export default function SettingsPage() {
  const { isAdmin, canWrite } = useUser(); const [tab, setTab] = useState<(typeof TABS)[number]>("Users");
  const [users, setUsers] = useState<User[]>([]); const [labs, setLabs] = useState<Lab[]>([]); const [rules, setRules] = useState<AlertRule[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true); const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ email: "", full_name: "", password: "", role: "viewer" });
  const [rule, setRule] = useState({ name: "", metric: "cpu_percent", threshold: "90", severity: "high", muted: false });
  const load = useCallback(async () => { try { const [l, r] = await Promise.all([api("/api/labs"), api("/api/alert-rules")]); setLabs(listOf<Lab>(l)); setRules(listOf<AlertRule>(r)); if (isAdmin) setUsers(listOf<User>(await api("/api/users"))); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, [isAdmin]);
  useEffect(() => { load(); }, [load]);
  async function createUser(e: React.FormEvent) { e.preventDefault(); try { const u = await api<User>("/api/users", { method: "POST", body: JSON.stringify(form) }); setUsers(p => [u, ...p]); setForm({ email: "", full_name: "", password: "", role: "viewer" }); setMsg("User created."); } catch (e) { setMsg(e instanceof Error ? e.message : "Could not create user"); } }
  async function changeRole(id: number, role: string) { try { const u = await api<User>(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify({ role }) }); setUsers(p => p.map(x => x.id === id ? { ...x, ...u } : x)); setMsg("Role updated."); } catch (e) { setMsg(e instanceof Error ? e.message : "Role change failed"); } }
  async function createRule(e: React.FormEvent) { e.preventDefault(); try { const r = await api<AlertRule>("/api/alert-rules", { method: "POST", body: JSON.stringify({ name: rule.name, metric: rule.metric, condition: ">=", threshold: Number(rule.threshold), severity: rule.severity, muted: rule.muted, enabled: !rule.muted, is_muted: rule.muted }) }); setRules(p => [r, ...p]); setRule({ ...rule, name: "" }); setMsg("Alert rule created."); } catch (e) { setMsg(e instanceof Error ? e.message : "Could not create rule"); } }
  if (loading) return <SkeletonRows />;
  return <div><PageHead title="Settings" sub="Users, roles, labs, and alert rules." />
    <div className="mb-5 flex gap-2" role="tablist" aria-label="Settings sections">{TABS.map(t => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-[10px] border px-4 py-2 text-sm transition focus-visible:ring-2 focus-visible:ring-accent", tab === t ? "border-accent bg-accent/10 text-accent font-semibold" : "border-line text-muted hover:text-ink")}>{t}</button>)}</div>
    {msg && <p role="status" className="mb-4 rounded-[10px] border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent">{msg}</p>}
    {err && tab !== "Users" ? <ErrorState msg={err} retry={load} /> : tab === "Users" ? <>
      {!isAdmin ? <div className="grid place-items-center rounded-[14px] border border-line px-6 py-14 text-center"><Lock className="mb-3 text-muted" size={28} /><p className="font-medium text-ink">Access denied — admins only</p><p className="mt-1 max-w-sm text-sm text-muted">User and role management requires the admin role. Your current role can use the Labs and Alert rules tabs.</p></div> : <>
      {users.length === 0 ? <EmptyState title="No users returned" /> : <TableWrap><Table><THead><tr><Th>Name</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Change role</Th></tr></THead><tbody>{users.map(u => <tr key={u.id} className="border-t border-line/60"><Td className="font-medium">{u.full_name}</Td><Td className="text-muted">{u.email}</Td><Td><Badge value={u.role} /></Td><Td>{u.is_active === false ? "Inactive" : "Active"}</Td><Td><Select aria-label={`Change role for ${u.email}`} value={u.role} onChange={e => changeRole(u.id, e.target.value)} className="h-9 w-40">{["admin", "technician", "instructor", "viewer"].map(r => <option key={r} value={r}>{r}</option>)}</Select></Td></tr>)}</tbody></Table></TableWrap>}
      <Card className="mt-5"><CardHeader><CardTitle>Create user</CardTitle></CardHeader><CardContent><form onSubmit={createUser} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div><Label>Full name</Label><Input required value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} /></div>
        <div><Label>Email</Label><Input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
        <div><Label>Password</Label><Input required type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
        <div><Label>Role</Label><Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>{["admin", "technician", "instructor", "viewer"].map(r => <option key={r}>{r}</option>)}</Select></div>
        <div className="flex items-end"><Button type="submit" className="w-full">Create user</Button></div></form></CardContent></Card></>}
    </> : tab === "Labs" ? <>
      {labs.length === 0 ? <EmptyState title="No labs found" /> : <div className="grid gap-4 sm:grid-cols-2">{labs.map(l => <Card key={l.id} className="p-5"><h2 className="font-semibold text-ink">{l.name}</h2><p className="mt-1 text-xs text-muted">{l.location || l.building || "Campus"} · Capacity {l.capacity ?? "—"} · {l.device_count ?? 0} devices</p><ProgressBar value={l.capacity ? ((l.occupied_count ?? 0) / l.capacity) * 100 : 0} className="mt-3" /></Card>)}</div>}
      <p className="mt-3 text-xs text-muted">Labs are managed via seed data / API in this release — this tab is a read-only overview.</p>
    </> : <>
      {rules.length === 0 ? <EmptyState title="No alert rules yet" /> : <ul className="mb-5 space-y-2">{rules.map(r => <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line bg-surface px-4 py-3 text-sm"><span className="font-medium text-ink">{r.name}</span><span className="text-muted">{r.metric} {r.condition} {r.threshold}</span>{r.severity && <Badge value={r.severity} />}<Badge value={(r.muted || r.is_muted) ? "muted" : "active"} /><span className="ml-auto text-xs text-muted">{fmtTime(r.created_at)}</span></li>)}</ul>}
      {canWrite ? <Card><CardHeader><CardTitle>Create alert rule</CardTitle></CardHeader><CardContent><form onSubmit={createRule} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div><Label>Name</Label><Input required value={rule.name} onChange={e => setRule({ ...rule, name: e.target.value })} /></div>
        <div><Label>Metric</Label><Select value={rule.metric} onChange={e => setRule({ ...rule, metric: e.target.value })}><option value="cpu_percent">CPU %</option><option value="ram_percent">RAM %</option><option value="disk_percent">Disk %</option><option value="failed_logins">Failed logins</option></Select></div>
        <div><Label>Threshold</Label><Input type="number" required value={rule.threshold} onChange={e => setRule({ ...rule, threshold: e.target.value })} /></div>
        <div><Label>Severity</Label><Select value={rule.severity} onChange={e => setRule({ ...rule, severity: e.target.value })}>{["critical", "high", "medium", "low"].map(s => <option key={s}>{s}</option>)}</Select></div>
        <div className="flex items-end gap-3"><label className="flex items-center gap-2 pb-2 text-sm text-muted"><input type="checkbox" checked={rule.muted} onChange={e => setRule({ ...rule, muted: e.target.checked })} className="h-4 w-4 accent-cyan-400" /> Muted</label><Button type="submit" className="flex-1">Create</Button></div></form></CardContent></Card> : <p className="text-sm text-muted">Your role can view rules but not create them.</p>}
    </>}
  </div>;
}
