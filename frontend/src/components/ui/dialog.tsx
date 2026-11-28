"use client";
import { AnimatePresence, motion } from "framer-motion"; import { X } from "lucide-react"; import { ReactNode, useEffect } from "react";
export function Dialog({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === "Escape" && onClose(); if (open) window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [open, onClose]);
  return <AnimatePresence>{open && <>
    <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
    <div className="fixed inset-0 z-50 grid place-items-center p-4 pointer-events-none">
      <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0, scale: .96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .96, y: 12 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className="pointer-events-auto w-full max-w-md rounded-[14px] border border-line bg-surface shadow-pop">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line"><h2 className="font-semibold text-ink">{title}</h2><button onClick={onClose} aria-label="Close dialog" className="rounded-md p-1 text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"><X size={18} /></button></div>
        <div className="px-5 py-4 text-sm text-muted">{children}</div>
        {footer && <div className="flex justify-end gap-2 px-5 py-4 border-t border-line">{footer}</div>}
      </motion.div>
    </div></>}
  </AnimatePresence>;
}
