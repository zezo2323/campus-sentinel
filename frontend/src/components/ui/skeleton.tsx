import { cn } from "@/lib/utils";
export function Skeleton({ className }: { className?: string }) { return <div aria-hidden className={cn("animate-pulse rounded-[10px] bg-elevated", className)} />; }
export function SkeletonCards({ n = 4 }: { n?: number }) { return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>; }
export function SkeletonRows({ n = 6 }: { n?: number }) { return <div className="space-y-2">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>; }
