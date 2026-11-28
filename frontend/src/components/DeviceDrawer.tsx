"use client";
import { AnimatePresence, motion } from "framer-motion"; import { X, Monitor, Clock, User as UserIcon, Cpu, Wifi } from "lucide-react"; import { useEffect, useState } from "react";
import type { Device } from "@/lib/types"; import { cpuOf, deviceIp, deviceUser, diskOf, fmtTime, ramOf } from "@/lib/types"; import { Badge } from "./ui/badge"; import { Meter } from "./States"; import { api } from "@/lib/api"; import { useWebSocket } from "@/hooks/useWebSocket";

export function DeviceDrawer({ device, onClose }: { device: Device | null; onClose: () => void }) {
  const [live, setLive] = useState<Device | null>(null);
  useEffect(() => { setLive(device); if (device) api<Device>(`/api/devices/${device.id}`).then(setLive).catch(() => {}); }, [device]);
  useWebSocket(m => { if (m.type === "device_update") { const d = (m.data || m.payload) as Device | undefined; if (d && live && d.id === live.id) setLive(prev => prev ? { ...prev, ...d } : prev); } });
  const d = live;
  return <AnimatePresence>{device && d && <>
    <motion.div className="fixed inset-0 z-40 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
    <motion.aside role="dialog" aria-label={`Device ${d.hostname}`} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-line bg-surface shadow-pop">
      <div className="flex items-start justify-between p-5 border-b border-line"><div><div className="flex items-center gap-2"><Monitor className="text-accent" size={20} /><h2 className="font-mono text-lg font-bold text-ink">{d.hostname}</h2></div><p className="mt-1 font-mono text-xs text-muted">{deviceIp(d)} {d.mac_address ? `· ${d.mac_address}` : ""}</p></div><button onClick={onClose} aria-label="Close drawer" className="rounded-md p-1.5 text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"><X size={20} /></button></div>
      <div className="space-y-5 p-5">
        <div className="flex flex-wrap gap-2"><Badge value={d.status} />{d.lab_name && <Badge value={d.lab_name} />}</div>
        <div className="space-y-4"><Meter label="CPU" value={cpuOf(d)} /><Meter label="RAM" value={ramOf(d)} /><Meter label="Disk" value={diskOf(d)} /></div>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-xs uppercase tracking-wider text-muted flex gap-1 items-center"><UserIcon size={12} /> Logged in</dt><dd className="mt-1 text-ink">{deviceUser(d) || "No session"}</dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-muted flex gap-1 items-center"><Clock size={12} /> Last seen</dt><dd className="mt-1 text-ink">{fmtTime(d.last_seen)}</dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-muted flex gap-1 items-center"><Cpu size={12} /> OS build</dt><dd className="mt-1 text-ink">{d.os_build || d.os || "—"}</dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-muted flex gap-1 items-center"><Wifi size={12} /> Lab</dt><dd className="mt-1 text-ink">{d.lab_name || (d.lab_id ? `Lab ${d.lab_id}` : "—")}</dd></div>
        </dl>
        <div><h3 className="mb-3 text-sm font-semibold text-ink">Timeline</h3><ol className="relative border-l border-line pl-5 space-y-4 text-sm">
          <li><span className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-accent" style={{ position: "absolute" }} /><p className="text-ink">Last seen {fmtTime(d.last_seen)}</p><p className="text-muted text-xs">Heartbeat received from agent</p></li>
          <li><p className="text-ink">{deviceUser(d) ? `${deviceUser(d)} signed in` : "No active user session"}</p><p className="text-muted text-xs">Session state from latest report</p></li>
          <li><p className="text-ink">Status: {d.status}</p><p className="text-muted text-xs">Live updates arrive over WebSocket when available</p></li>
        </ol></div>
      </div>
    </motion.aside></>}
  </AnimatePresence>;
}
