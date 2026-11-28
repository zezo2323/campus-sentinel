import { HTMLAttributes } from "react"; import { cn } from "@/lib/utils";
export function Card({ className, ...p }: HTMLAttributes<HTMLDivElement>) { return <div className={cn("rounded-[14px] border border-line bg-surface shadow-card", className)} {...p} />; }
export function CardHeader({ className, ...p }: HTMLAttributes<HTMLDivElement>) { return <div className={cn("flex items-center justify-between gap-3 px-5 pt-4 pb-2", className)} {...p} />; }
export function CardTitle({ className, ...p }: HTMLAttributes<HTMLHeadingElement>) { return <h3 className={cn("text-sm font-semibold tracking-wide text-ink", className)} {...p} />; }
export function CardContent({ className, ...p }: HTMLAttributes<HTMLDivElement>) { return <div className={cn("px-5 pb-5", className)} {...p} />; }
