"use client";
import { motion } from "framer-motion"; import type { Lab } from "@/lib/types";
export function Topology({ labs }: { labs: Lab[] }) {
  const shown = labs.slice(0, 4); const W = 760, H = 300; const core = { x: 90, y: H / 2 };
  return <div className="overflow-x-auto"><svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px] w-full" role="img" aria-label="Network topology: core switch to lab switches to devices">
    <style>{`@keyframes flow { to { stroke-dashoffset: -28; } } .flow { stroke-dasharray: 6 8; animation: flow 1.2s linear infinite; } @keyframes pulseNode { 0%,100%{opacity:1} 50%{opacity:.45} } .pulse { animation: pulseNode 2s ease-in-out infinite; }`}</style>
    <circle cx={core.x} cy={core.y} r={30} fill="#0e7490" opacity={.25} className="pulse" /><circle cx={core.x} cy={core.y} r={20} fill="#164e63" stroke="#22d3ee" strokeWidth={2} />
    <text x={core.x} y={core.y + 4} textAnchor="middle" fill="#e4e4e7" fontSize={10} fontWeight={700}>CORE</text>
    <text x={core.x} y={core.y + 48} textAnchor="middle" fill="#a1a1aa" fontSize={10}>Campus backbone</text>
    {shown.map((lab, i) => {
      const y = 45 + i * ((H - 70) / Math.max(1, shown.length - 1 || 1)); const sx = 330, dx = 620;
      const online = lab.online_count ?? lab.device_count ?? 0; const total = lab.device_count ?? lab.capacity ?? 0;
      return <g key={lab.id}>
        <path d={`M ${core.x + 20} ${core.y} C 200 ${core.y}, 220 ${y}, ${sx - 18} ${y}`} fill="none" stroke="#22d3ee" strokeWidth={1.6} opacity={.55} className="flow" />
        <motion.g initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .12 }}>
          <rect x={sx - 52} y={y - 18} width={104} height={36} rx={9} fill="var(--elevated)" stroke="#22d3ee" strokeOpacity={.5} />
          <text x={sx} y={y - 1} textAnchor="middle" fill="var(--text)" fontSize={11} fontWeight={600}>{(lab.name || `Lab ${lab.id}`).slice(0, 16)}</text>
          <text x={sx} y={y + 12} textAnchor="middle" fill="#a1a1aa" fontSize={9}>{lab.switch_name || `SW-LAB-${lab.id}`}</text>
        </motion.g>
        <path d={`M ${sx + 52} ${y} L ${dx - 24} ${y}`} fill="none" stroke="#22d3ee" strokeWidth={1.4} opacity={.45} className="flow" />
        {[0, 1, 2].map(j => <g key={j}><circle cx={dx + (j - 1) * 26} cy={y} r={8} fill={j === 2 && total && online < total ? "#f59e0b" : "#22d3ee"} opacity={.9} className="pulse" style={{ animationDelay: `${j * .3}s` }} /><text x={dx + (j - 1) * 26} y={y + 3} textAnchor="middle" fontSize={7} fill="#082f3a" fontWeight={800}>PC</text></g>)}
        <text x={dx} y={y + 24} textAnchor="middle" fill="#a1a1aa" fontSize={9}>{online}/{total} online</text>
      </g>;
    })}
    {shown.length === 0 && <text x={W / 2} y={H / 2} textAnchor="middle" fill="#a1a1aa" fontSize={13}>No labs returned by the API yet</text>}
  </svg></div>;
}
