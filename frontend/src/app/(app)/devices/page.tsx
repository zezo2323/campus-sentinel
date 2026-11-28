"use client";
import { Suspense, useCallback, useEffect, useState } from "react"; import { useSearchParams } from "next/navigation"; import { motion } from "framer-motion"; import { Search } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { Device, Lab } from "@/lib/types"; import { deviceIp, deviceUser, fmtTime } from "@/lib/types";
import { EmptyState, ErrorState, PageHead } from "@/components/States"; import { Input, Select } from "@/components/ui/input"; import { Badge } from "@/components/ui/badge"; import { Table, TableWrap, Td, Th, THead, Tr } from "@/components/ui/table"; import { SkeletonRows } from "@/components/ui/skeleton"; import { DeviceDrawer } from "@/components/DeviceDrawer"; import { useWebSocket } from "@/hooks/useWebSocket";

function DevicesInner() {
  const sp = useSearchParams(); const [devices, setDevices] = useState<Device[]>([]); const [labs, setLabs] = useState<Lab[]>([]);
  const [q, setQ] = useState(""); const [labId, setLabId] = useState(sp.get("lab_id") || ""); const [status, setStatus] = useState(""); const [sel, setSel] = useState<Device | null>(null); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); try { const qs = new URLSearchParams({ limit: "200" }); if (labId) qs.set("lab_id", labId); if (status) qs.set("status", status); if (q) qs.set("q", q); const [d, l] = await Promise.all([api(`/api/devices?${qs}`), api("/api/labs")]); setDevices(listOf<Device>(d)); setLabs(listOf<Lab>(l)); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, [labId, status, q]);
  useEffect(() => { const t = setTimeout(load, q ? 350 : 0); return () => clearTimeout(t); }, [load, q]);
  useWebSocket(m => { if (m.type === "device_update") { const d = (m.data || m.payload) as Device; if (d?.id) { setDevices(p => p.map(x => x.id === d.id ? { ...x, ...d } : x)); setSel(p => p && p.id === d.id ? { ...p, ...d } : p); } } });
  return <div><PageHead title="Devices" sub={`${devices.length} devices shown — click a row for live metrics.`} />
    <div className="mb-4 grid gap-3 sm:grid-cols-3">
      <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><Input aria-label="Search devices" placeholder="Search hostname, IP, user…" value={q} onChange={e => setQ(e.target.value)} className="pl-9" /></div>
      <Select aria-label="Filter by lab" value={labId} onChange={e => setLabId(e.target.value)}><option value="">All labs</option>{labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>
      <Select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{["online", "idle", "warning", "offline", "maintenance", "isolated"].map(s => <option key={s} value={s}>{s}</option>)}</Select>
    </div>
    {err ? <ErrorState msg={err} retry={load} /> : loading ? <SkeletonRows /> : devices.length === 0 ? <EmptyState title="No devices match" hint="Try clearing the search or filters." /> :
    <TableWrap><Table><THead><tr><Th>Hostname</Th><Th>IP</Th><Th>Lab</Th><Th>Status</Th><Th>Logged-in user</Th><Th>OS build</Th><Th>Last seen</Th></tr></THead>
      <tbody>{devices.map((d, i) => <motion.tr key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * .02, .5) }} onClick={() => setSel(d)} tabIndex={0} onKeyDown={e => e.key === "Enter" && setSel(d)} className="cursor-pointer border-t border-line/60 hover:bg-elevated/60" aria-label={`Open ${d.hostname}`}>
        <Td className="font-mono font-medium">{d.hostname}</Td><Td className="font-mono text-muted">{deviceIp(d)}</Td><Td>{d.lab_name || (d.lab_id ? `Lab ${d.lab_id}` : "—")}</Td><Td><Badge value={d.status} /></Td><Td>{deviceUser(d) || <span className="text-muted">—</span>}</Td><Td className="text-muted">{d.os_build || d.os || "—"}</Td><Td className="text-muted">{fmtTime(d.last_seen)}</Td></motion.tr>)}</tbody></Table></TableWrap>}
    <DeviceDrawer device={sel} onClose={() => setSel(null)} />
  </div>;
}
export default function DevicesPage() { return <Suspense fallback={<SkeletonRows />}><DevicesInner /></Suspense>; }
