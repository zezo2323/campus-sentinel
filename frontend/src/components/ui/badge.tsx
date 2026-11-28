import { cn } from "@/lib/utils";
const map: Record<string, string> = {
  online: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", offline: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/30", idle: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  critical: "bg-red-500/15 text-red-400 border-red-500/30", high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  medium: "bg-amber-500/15 text-amber-400 border-amber-500/30", low: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  active: "bg-red-500/15 text-red-400 border-red-500/30", acknowledged: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  resolved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", muted: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  admin: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30", technician: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  instructor: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", viewer: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", running: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30", in_progress: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/30", failed: "bg-red-500/15 text-red-400 border-red-500/30", queued: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  maintenance: "bg-violet-500/15 text-violet-300 border-violet-500/30", isolated: "bg-red-500/15 text-red-400 border-red-500/30",
};
export function Badge({ value, className }: { value: string; className?: string }) {
  const k = (value || "").toLowerCase().replace(/\s+/g, "_");
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize whitespace-nowrap", map[k] || "bg-elevated text-muted border-line", className)}>{value?.replace(/_/g, " ")}</span>;
}
