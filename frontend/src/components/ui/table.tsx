import { HTMLAttributes, ThHTMLAttributes, TdHTMLAttributes } from "react"; import { cn } from "@/lib/utils";
export function TableWrap({ className, ...p }: HTMLAttributes<HTMLDivElement>) { return <div className={cn("overflow-auto rounded-[14px] border border-line bg-surface", className)} {...p} />; }
export function Table({ className, ...p }: HTMLAttributes<HTMLTableElement>) { return <table className={cn("w-full min-w-[640px] text-sm", className)} {...p} />; }
export function THead(p: HTMLAttributes<HTMLTableSectionElement>) { return <thead className="sticky top-0 z-10 bg-elevated text-left text-[11px] uppercase tracking-wider text-muted" {...p} />; }
export function Th({ className, ...p }: ThHTMLAttributes<HTMLTableCellElement>) { return <th className={cn("px-4 py-3 font-semibold whitespace-nowrap", className)} {...p} />; }
export function Td({ className, ...p }: TdHTMLAttributes<HTMLTableCellElement>) { return <td className={cn("px-4 py-3 text-ink/90 whitespace-nowrap", className)} {...p} />; }
export function Tr({ className, ...p }: HTMLAttributes<HTMLTableRowElement>) { return <tr className={cn("border-t border-line/60 hover:bg-elevated/60 transition", className)} {...p} />; }
