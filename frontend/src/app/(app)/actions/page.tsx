"use client";
import { useCallback, useEffect, useMemo, useState } from "react"; import { motion } from "framer-motion";
import { Download, Lock, Power, PowerOff, RefreshCw, ShieldAlert, HardDrive, Play } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { ActionJob, Device, Lab } from "@/lib/types"; import { fmtTime } from "@/lib/types"; import { useUser } from "@/context/AuthContext";
import { EmptyState, ErrorState, PageHead, ProgressBar } from "@/components/States"; import { Badge } from "@/components/ui/badge"; import { Button } from "@/components/ui/button"; import { Select } from "@/components/ui/input"; import { Dialog } from "@/components/ui/dialog"; import { Table, TableWrap, Td, Th, THead } from "@/components/ui/table"; import { SkeletonRows } from "@/components/ui/skeleton"; import { cn } from "@/lib/utils";

const ACTIONS = [
  { type: "isolate", label: "Isolate", desc: "Cut network access", icon: ShieldAlert }, { type: "push_software", label: "Push software", desc: "Deploy a package", icon: Download },
  { type: "restart", label: "Restart", desc: "Reboot devices", icon: RefreshCw }, { type: "lock_screen", label: "Lock screen", desc: "Lock sessions now", icon: Lock },
  { type: "reimage", label: "Reimage", desc: "Restore golden image", icon: HardDrive }, { type: "power_on", label: "Power on", desc: "Wake on LAN", icon: Power },
  { type: "power_off", label: "Power off", desc: "Shut down safely", icon: PowerOff },
];
export default function ActionsPage() {
  const { canWrite } = useUser();
  const [devices, setDevices] = useState<Device[]>([]); const [labs, setLabs] = useState<Lab[]>([]); const [jobs, setJobs] = useState<ActionJob[]>([]);
  const [selected, setSelected] = useState<number[]>([]); const [labId, setLabId] = useState(""); const [action, setAction] = useState(""); const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true); const [msg, setMsg] = useState("");
  const load = useCallback(async () => { try { const [d, l, j] = await Promise.all([api("/api/devices?limit=200"), api("/api/labs"), api("/api/actions?limit=20")]); setDevices(listOf<Device>(d)); setLabs(listOf<Lab>(l)); setJobs(listOf<ActionJob>(j)); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  const shown = useMemo(() => labId ? devices.filter(d => String(d.lab_id) === labId) : devices, [devices, labId]);
  async function run() { setBusy(true); try { const j = await api<ActionJob>("/api/actions", { method: "POST", body: JSON.stringify({ device_ids: selected, action_type: action }) }); setJobs(p => [j, ...p]); setMsg(`Action queued for ${selected.length} device(s). It has been written to the audit log.`); setSelected([]); setConfirm(false); } catch (e) { setMsg(e instanceof Error ? e.message : "Action failed"); setConfirm(false); } finally { setBusy(false); } }
  if (!canWrite) return <div><PageHead title="Actions" sub="Remote device actions." /><EmptyState title="Actions are disabled for your role" hint="Viewers and instructors can monitor labs, but only admins and technicians can run device actions. Ask an admin if you need access." /></div>;
  if (loading) return <SkeletonRows />; if (err) return <ErrorState msg={err} retry={load} />;
  const selAction = ACTIONS.find(a => a.type === action);
  return <div><PageHead title="Actions" sub="Every action requires confirmation and writes an audit record."><Select aria-label="Filter devices by lab" value={labId} onChange={e => setLabId(e.target.value)} className="w-52"><option value="">All labs</option>{labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</Select></PageHead>
    {msg && <p role="status" className="mb-4 rounded-[10px] border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent">{msg}</p>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">{ACTIONS.map(({ type, label, desc, icon: Icon }, i) => <motion.button key={type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} onClick={() => setAction(type)} aria-pressed={action === type} className={cn("rounded-[14px] border p-4 text-left transition focus-visible:ring-2 focus-visible:ring-accent", action === type ? "border-accent bg-accent/10" : "border-line bg-surface hover:border-accent/50")}><Icon size={20} className="text-accent" /><p className="mt-2 text-sm font-semibold text-ink">{label}</p><p className="text-xs text-muted">{desc}</p></motion.button>)}</div>
    <div className="mt-4 flex flex-wrap items-center gap-3"><p className="text-sm text-muted">{selected.length} of {shown.length} devices selected</p>
      <Button size="sm" variant="secondary" onClick={() => setSelected(shown.map(d => d.id))}>Select shown</Button><Button size="sm" variant="ghost" onClick={() => setSelected([])}>Clear</Button>
      <Button className="ml-auto" disabled={!action || selected.length === 0} onClick={() => setConfirm(true)}><Play size={16} /> Review & run</Button></div>
    <div className="mt-3">{shown.length === 0 ? <EmptyState title="No devices in this lab" /> : <TableWrap className="max-h-[420px]"><Table><THead><tr><Th>Select</Th><Th>Hostname</Th><Th>Status</Th><Th>User</Th></tr></THead><tbody>{shown.map(d => <tr key={d.id} className="border-t border-line/60 hover:bg-elevated/60"><Td><input type="checkbox" aria-label={`Select ${d.hostname}`} checked={selected.includes(d.id)} onChange={e => setSelected(p => e.target.checked ? [...p, d.id] : p.filter(x => x !== d.id))} className="h-4 w-4 accent-cyan-400" /></Td><Td className="font-mono">{d.hostname}</Td><Td><Badge value={d.status} /></Td><Td className="text-muted">{d.logged_in_user || d.current_user || "—"}</Td></tr>)}</tbody></Table></TableWrap>}</div>
    <h2 className="mb-3 mt-8 text-lg font-semibold text-ink">Action jobs</h2>
    {jobs.length === 0 ? <EmptyState title="No action jobs yet" /> : <div className="space-y-2.5">{jobs.map(j => <div key={j.id} className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-surface p-4"><div className="min-w-[160px] flex-1"><p className="text-sm font-medium capitalize text-ink">{j.action_type.replace(/_/g, " ")}</p><p className="text-xs text-muted">{fmtTime(j.created_at)} · {j.device_count ?? j.target_count ?? j.device_ids?.length ?? 0} devices</p></div><ProgressBar value={j.progress ?? (j.status === "completed" ? 100 : 40)} className="w-48" /><Badge value={j.status} /></div>)}</div>}
    <Dialog open={confirm} onClose={() => setConfirm(false)} title="Confirm action" footer={<><Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button><Button variant={action === "reimage" || action === "isolate" ? "danger" : "primary"} disabled={busy} onClick={run}>{busy ? "Queueing…" : `Confirm ${selAction?.label || "action"}`}</Button></>}>
      <p>You are about to run <strong className="text-ink">{selAction?.label}</strong> on <strong className="text-ink">{selected.length} device(s)</strong>{labId ? " in the selected lab" : ""}. This cannot be undone from here and will be recorded in the immutable audit log with your identity.</p>
      {(action === "reimage" || action === "power_off") && <p className="mt-2 rounded-[10px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-400">High impact: active user sessions on these machines may be interrupted or lost.</p>}
    </Dialog>
  </div>;
}
