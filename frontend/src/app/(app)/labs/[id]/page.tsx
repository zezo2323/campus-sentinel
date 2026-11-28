"use client";
import { use, useCallback, useEffect, useState } from "react"; import Link from "next/link"; import { motion } from "framer-motion"; import { ArrowLeft } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { Device, Lab } from "@/lib/types"; import { deviceUser } from "@/lib/types"; import { EmptyState, ErrorState, PageHead } from "@/components/States"; import { SkeletonRows } from "@/components/ui/skeleton"; import { DeviceDrawer } from "@/components/DeviceDrawer"; import { cn } from "@/lib/utils";
const color: Record<string, string> = { online: "border-emerald-500/50 bg-emerald-500/15 text-emerald-300", idle: "border-sky-500/50 bg-sky-500/15 text-sky-300", warning: "border-amber-500/50 bg-amber-500/15 text-amber-300", offline: "border-zinc-500/40 bg-zinc-500/10 text-zinc-400", maintenance: "border-violet-500/50 bg-violet-500/15 text-violet-300", isolated: "border-red-500/50 bg-red-500/15 text-red-300" };
export default function LabDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [lab, setLab] = useState<Lab | null>(null); const [devices, setDevices] = useState<Device[]>([]); const [sel, setSel] = useState<Device | null>(null); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { try { const [l, d] = await Promise.all([api<Lab>(`/api/labs/${id}`), api(`/api/devices?lab_id=${id}&limit=200`)]); setLab(l); setDevices(listOf<Device>(d)); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, [id]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <SkeletonRows />; if (err) return <ErrorState msg={err} retry={load} />;
  const occupied = devices.filter(d => deviceUser(d)).length;
  return <div>
    <Link href="/labs" className="mb-3 inline-flex items-center gap-1 text-sm text-accent hover:underline"><ArrowLeft size={15} /> All labs</Link>
    <PageHead title={lab?.name || `Lab ${id}`} sub={`${lab?.location || lab?.building || "Campus"} · ${devices.length} devices · ${occupied} occupied · ${devices.filter(d => d.status === "online").length} online`} />
    <div className="mb-4 flex flex-wrap gap-3 text-xs text-muted">{Object.keys(color).map(s => <span key={s} className="flex items-center gap-1.5"><span className={cn("h-3 w-3 rounded border", color[s])} />{s}</span>)}</div>
    {devices.length === 0 ? <EmptyState title="No devices in this lab" /> : <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-7 xl:grid-cols-10">{devices.map((d, i) => <motion.button key={d.id} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(i * .015, .6) }} onClick={() => setSel(d)} aria-label={`${d.hostname}, status ${d.status}`} className={cn("rounded-[10px] border p-2.5 text-left transition hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-accent", color[d.status] || color.offline)}>
      <p className="truncate font-mono text-[11px] font-bold">{d.hostname}</p><p className="mt-1 truncate text-[10px] opacity-80">{deviceUser(d) || d.status}</p></motion.button>)}</div>}
    <DeviceDrawer device={sel} onClose={() => setSel(null)} />
  </div>;
}
