"use client";
import { useEffect, useRef, useState } from "react";
import { wsUrl } from "@/lib/api";
export interface WsMsg { type: string; data?: unknown; payload?: unknown; [k: string]: unknown }
export function useWebSocket(onMsg?: (m: WsMsg) => void) {
  const [connected, setConnected] = useState(false); const cb = useRef(onMsg); cb.current = onMsg;
  useEffect(() => {
    const url = wsUrl(); if (!url) return; let ws: WebSocket; let closed = false; let retry: ReturnType<typeof setTimeout>;
    const connect = () => { ws = new WebSocket(url); ws.onopen = () => setConnected(true); ws.onclose = () => { setConnected(false); if (!closed) retry = setTimeout(connect, 3000); }; ws.onerror = () => { try { ws.close(); } catch {} }; ws.onmessage = e => { try { cb.current?.(JSON.parse(e.data)); } catch {} }; };
    connect(); return () => { closed = true; clearTimeout(retry); try { ws?.close(); } catch {} };
  }, []);
  return connected;
}
