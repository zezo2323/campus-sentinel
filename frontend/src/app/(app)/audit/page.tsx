"use client";
import { useCallback, useEffect, useState } from "react"; import { ShieldCheck } from "lucide-react";
import { api, listOf } from "@/lib/api"; import type { AuditEntry } from "@/lib/types"; import { fmtTime } from "@/lib/types";
import { EmptyState, ErrorState, PageHead } from "@/components/States"; import { Badge } from "@/components/ui/badge"; import { Input, Select } from "@/components/ui/input"; import { Table, TableWrap, Td, Th, THead } from "@/components/ui/table"; import { SkeletonRows } from "@/components/ui/skeleton";

export default function AuditPage() {
  const [rows, setRows] = useState<AuditEntry[]>([]); const [actor, setActor] = useState(""); const [target, setTarget] = useState(""); const [since, setSince] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); try { const qs = new URLSearchParams({ limit: "200" }); if (actor) qs.set("actor", actor); if (target) qs.set("target_type", target); if (since) qs.set("since", new Date(since).toISOString()); const data = listOf<AuditEntry>(await api(`/api/audit?${qs}`)); setRows(data.filter(r => (!actor || JSON.stringify(r).toLowerCase().includes(actor.toLowerCase())) && (!target || r.target_type === target))); setErr(""); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setLoading(false); } }, [actor, target, since]);
  useEffect(() => { const t = setTimeout(load, actor ? 350 : 0); return () => clearTimeout(t); }, [load, actor]);
  return <div><PageHead title="Audit Log" sub="Every action, alert change, and sign-in — recorded and tamper-evident." />
    <p className="mb-4 flex items-center gap-2 rounded-[10px] border border-accent/25 bg-accent/5 px-3 py-2.5 text-sm text-muted"><ShieldCheck size={16} className="shrink-0 text-accent" /> This log is immutable: entries can be filtered and exported by admins, but never edited or deleted through the API or UI.</p>
    <div className="mb-4 grid gap-3 sm:grid-cols-3">
      <Input aria-label="Filter by actor" placeholder="Filter by actor email or name…" value={actor} onChange={e => setActor(e.target.value)} />
      <Select aria-label="Filter by target type" value={target} onChange={e => setTarget(e.target.value)}><option value="">All target types</option>{["device", "lab", "user", "alert", "action", "deployment", "auth", "alert_rule"].map(t => <option key={t} value={t}>{t.replace("_", " ")}</option>)}</Select>
      <Input aria-label="Show entries since" type="datetime-local" value={since} onChange={e => setSince(e.target.value)} />
    </div>
    {err ? <ErrorState msg={err} retry={load} /> : loading ? <SkeletonRows /> : rows.length === 0 ? <EmptyState title="No audit entries match" hint="Broaden the actor, target, or time filters." /> :
    <TableWrap><Table><THead><tr><Th>Time</Th><Th>Actor</Th><Th>Action</Th><Th>Target</Th><Th>Source</Th><Th>Details</Th></tr></THead><tbody>{rows.map(r => <tr key={r.id} className="border-t border-line/60 hover:bg-elevated/60"><Td className="text-muted">{fmtTime(r.created_at || r.timestamp)}</Td><Td className="font-medium">{r.actor_name || r.actor_email || r.actor || r.user_email || "system"}</Td><Td><Badge value={String(r.action).split(".")[0]} className="normal-case" /><span className="ml-2 text-muted">{r.action}</span></Td><Td>{r.target || (r.target_type ? `${r.target_type}${r.target_id ? ` #${r.target_id}` : ""}` : "—")}</Td><Td className="font-mono text-muted">{r.source || r.ip_address || "—"}</Td><Td className="max-w-[260px] truncate text-muted" title={r.details}>{r.details || "—"}</Td></tr>)}</tbody></Table></TableWrap>}
  </div>;
}
