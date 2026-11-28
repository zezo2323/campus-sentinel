import { ButtonHTMLAttributes, forwardRef } from "react"; import { cn } from "@/lib/utils";
type V = "primary" | "secondary" | "ghost" | "danger" | "outline";
export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: V; size?: "sm" | "md" | "icon" }>(function Button({ className, variant = "primary", size = "md", ...p }, ref) {
  const styles: Record<V, string> = { primary: "bg-accent text-slate-950 font-semibold hover:brightness-110 disabled:opacity-50", secondary: "bg-elevated text-ink border border-line hover:border-accent/60", ghost: "text-muted hover:text-ink hover:bg-elevated", danger: "bg-red-500 text-white hover:bg-red-400 disabled:opacity-50", outline: "border border-line text-ink hover:border-accent" };
  return <button ref={ref} className={cn("inline-flex items-center justify-center gap-2 rounded-[10px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:cursor-not-allowed", size === "sm" ? "h-8 px-3 text-xs" : size === "icon" ? "h-9 w-9" : "h-10 px-4 text-sm", styles[variant], className)} {...p} />;
});
