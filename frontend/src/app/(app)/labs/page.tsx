"use client";
import { useCallback, useEffect, useState } from "react"; import Link from "next/link"; import { motion } from "framer-motion"; import { Building2, MapPin } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { Lab } from "@/lib/types"; import { EmptyState, ErrorState, PageHead, ProgressBar } from "@/components/States"; import { SkeletonCards } from "@/components/ui/skeleton";
export default function LabsPage() {
  const [labs, setLabs] = useState<Lab[]>([]); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { try { setLabs(listOf<Lab>(await api("/api/labs"))); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  if (loading) return <SkeletonCards n={4} />; if (err) return <ErrorState msg={err} retry={load} />;
  return <div><PageHead title="Labs" sub="All computer labs, capacity and live occupancy." />
    {labs.length === 0 ? <EmptyState title="No labs found" /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{labs.map((l, i) => { const cap = l.capacity || l.device_count || 0; const occ = l.occupied_count ?? 0; return <motion.div key={l.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}>
      <Link href={`/labs/${l.id}`} className="block h-full rounded-[14px] border border-line bg-surface p-5 shadow-card transition hover:border-accent/60 focus-visible:ring-2 focus-visible:ring-accent">
        <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-accent/10 text-accent"><Building2 size={20} /></span>
        <h2 className="mt-3 font-semibold text-ink">{l.name}</h2>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin size={12} />{l.location || l.building || "Campus"} {l.code ? `· ${l.code}` : ""}</p>
        <div className="mt-4 space-y-3 text-xs text-muted"><div><p className="mb-1">Occupancy — {occ}/{cap} seats</p><ProgressBar value={cap ? occ / cap * 100 : 0} /></div>
        <p>{l.online_count ?? 0} of {l.device_count ?? cap} devices online</p>{l.switch_name && <p>Switch: <span className="font-mono text-ink">{l.switch_name}</span></p>}</div>
      </Link></motion.div>; })}</div>}
  </div>;
}
