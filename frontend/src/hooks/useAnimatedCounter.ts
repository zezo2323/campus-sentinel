"use client";
import { useEffect, useRef, useState } from "react";
export function useAnimatedCounter(target: number, duration = 900) {
  const [val, setVal] = useState(0); const ref = useRef<number>(0);
  useEffect(() => {
    const from = ref.current; const start = performance.now(); let raf = 0;
    const tick = (now: number) => { const p = Math.min(1, (now - start) / duration); const e = 1 - Math.pow(1 - p, 3); const v = Math.round(from + (target - from) * e); setVal(v); ref.current = v; if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}
