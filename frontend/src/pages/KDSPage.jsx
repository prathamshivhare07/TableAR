import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    ArrowLeft, Check, Clock, CookingPot, HandWaving,
    Lightning, SpeakerHigh, SpeakerSlash
} from "@phosphor-icons/react";
import { API_BASE, getToken } from "../lib/api";
import { useAuth } from "../lib/auth";

const COLUMNS = [
    { key: "new", label: "Incoming", icon: Lightning, color: "#D97C56" },
    { key: "preparing", label: "In the Pass", icon: CookingPot, color: "#E0A44B" },
    { key: "ready", label: "Ready for Pickup", icon: HandWaving, color: "#47A76A" },
];

function formatTable(code) {
    if (!code) return "Takeaway";
    const c = String(code).trim();
    if (/^table\s*/i.test(c)) return c;
    if (/^t0*(\d+)$/i.test(c)) return `Table ${c.replace(/^t0*/i, "")}`;
    if (/^\d+$/.test(c)) return `Table ${c}`;
    return `Table ${c}`;
}

function timeAgo(iso) {
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m`;
    return `${Math.floor(m / 60)}h`;
}

export default function KDSPage() {
    const { user } = useAuth();
    const nav = useNavigate();
    const [orders, setOrders] = useState([]);
    const [connected, setConnected] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [activeMobileCol, setActiveMobileCol] = useState("new");
    const wsRef = useRef(null);
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const iv = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(iv);
    }, []);

    useEffect(() => {
        if (user === undefined) return;
        if (!user) { nav("/login"); return; }
        const token = getToken();
        if (!token) { nav("/login"); return; }

        const wsUrl = API_BASE.replace(/^http/, "ws") + `/api/ws/kds?token=${encodeURIComponent(token)}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        ws.onopen = () => setConnected(true);
        ws.onclose = () => setConnected(false);
        ws.onerror = () => setConnected(false);
        ws.onmessage = (ev) => {
            try {
                const data = JSON.parse(ev.data);
                if (data.event === "snapshot") {
                    setOrders(data.orders || []);
                } else if (data.event === "order.new") {
                    setOrders((prev) => [...prev, data.order]);
                    toast(`New Ticket #${data.order.order_no} · ${formatTable(data.order.table_code)}`, {
                        position: "top-center",
                    });
                    if (soundEnabled) {
                        try {
                            const ctx = new (window.AudioContext || window.webkitAudioContext)();
                            const o = ctx.createOscillator();
                            const g = ctx.createGain();
                            o.frequency.value = 880;
                            o.connect(g);
                            g.connect(ctx.destination);
                            g.gain.value = 0.1;
                            o.start();
                            o.stop(ctx.currentTime + 0.16);
                        } catch { /* audio disabled in browser */ }
                    }
                } else if (data.event === "order.updated") {
                    setOrders((prev) => {
                        const idx = prev.findIndex((o) => o.id === data.order.id);
                        if (idx === -1) return prev;
                        const next = prev.slice();
                        next[idx] = data.order;
                        return next;
                    });
                }
            } catch { /* malformed frame */ }
        };

        const ka = setInterval(() => {
            try { ws.readyState === 1 && ws.send("ping"); } catch {}
        }, 25000);

        return () => {
            clearInterval(ka);
            try { ws.close(); } catch {}
        };
    }, [user, nav, soundEnabled]);

    async function setStatus(o, s) {
        try {
            const res = await fetch(`${API_BASE}/api/tenant/orders/${o.id}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
                body: JSON.stringify({ status: s }),
            });
            if (!res.ok) throw new Error(await res.text());
            if (s === "served" || s === "cancelled") {
                setOrders((prev) => prev.filter((x) => x.id !== o.id));
            }
        } catch {
            toast.error("Failed to update ticket status");
        }
    }

    const byStatus = useMemo(() => {
        const g = { new: [], preparing: [], ready: [] };
        for (const o of orders) {
            if (g[o.status]) g[o.status].push(o);
        }
        for (const k of Object.keys(g)) {
            g[k].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        }
        return g;
    }, [orders]);

    const activeTicketsCount = orders.filter((o) => o.status !== "served" && o.status !== "cancelled").length;

    return (
        <div
            className="min-h-[100dvh] w-full max-w-full overflow-x-clip bg-[#140F0C] text-[#F5EFE6] flex flex-col selection:bg-[#D29876] selection:text-[#140F0C]"
            data-testid="kds-page"
        >
            {/* Dark Espresso Kitchen Command Header */}
            <header className="border-b border-[#F5EFE6]/10 px-4 sm:px-6 py-3 sm:py-3.5 sticky top-0 z-30 bg-[#1B1410]/95 backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => nav("/dashboard")}
                            className="w-10 h-10 rounded-full bg-[#241B17] hover:bg-[#322620] border border-[#F5EFE6]/15 grid place-items-center transition-colors active:scale-95 shrink-0"
                            data-testid="kds-back-btn"
                            aria-label="Back to dashboard"
                        >
                            <ArrowLeft size={17} weight="bold" />
                        </button>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] uppercase tracking-[0.18em] text-[#D29876] font-bold truncate">
                                    Kitchen Display
                                </span>
                                <span className="text-[10px] px-2 py-0.5 bg-[#241B17] text-[#F5EFE6]/85 rounded-full font-mono font-bold border border-[#F5EFE6]/12 shrink-0">
                                    {activeTicketsCount} Active
                                </span>
                            </div>
                            <h1 className="font-editorial text-xl sm:text-3xl text-[#FAF6F0] truncate">Live Line Board</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
                        <button
                            type="button"
                            onClick={() => {
                                setSoundEnabled(!soundEnabled);
                                toast(soundEnabled ? "Chime muted" : "Chime active");
                            }}
                            className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] flex items-center gap-1.5 border transition-colors ${
                                soundEnabled
                                    ? "bg-[#241B17] text-[#FAF6F0] border-[#F5EFE6]/18 hover:bg-[#322620]"
                                    : "bg-[#D9534F]/15 text-[#F07167] border-[#D9534F]/35"
                            }`}
                            title={soundEnabled ? "Mute audio alerts" : "Unmute audio alerts"}
                        >
                            {soundEnabled ? <SpeakerHigh size={15} weight="bold" /> : <SpeakerSlash size={15} weight="bold" />}
                            <span className="hidden sm:inline">{soundEnabled ? "Sound ON" : "Muted"}</span>
                        </button>

                        <div className="text-xs uppercase tracking-[0.14em] font-bold flex items-center gap-2">
                            <span
                                className={`w-2.5 h-2.5 rounded-full ${
                                    connected ? "bg-[#47A76A] shadow-[0_0_8px_#47A76A] animate-pulse" : "bg-[#D9534F]"
                                }`}
                            />
                            <span className="text-[#F5EFE6]/85 hidden sm:inline">
                                {connected ? "Connected" : "Reconnecting…"}
                            </span>
                        </div>

                        <div className="text-xs font-mono font-bold text-[#B8A89A] tabular-nums hidden sm:block bg-[#140F0C] px-3 py-1.5 rounded-full border border-[#F5EFE6]/10">
                            {new Date(now).toLocaleTimeString()}
                        </div>
                    </div>
                </div>

                {/* Mobile Stage Switcher (< lg) */}
                <div className="lg:hidden mt-3 grid grid-cols-3 gap-2" data-testid="kds-mobile-tabs">
                    {COLUMNS.map((col) => {
                        const count = (byStatus[col.key] || []).length;
                        const active = activeMobileCol === col.key;
                        return (
                            <button
                                key={col.key}
                                type="button"
                                onClick={() => setActiveMobileCol(col.key)}
                                className={`min-h-[40px] px-2 py-1.5 rounded-full text-[11px] font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                                    active
                                        ? "bg-[#FAF6F0] text-[#140F0C] border-[#FAF6F0]"
                                        : "bg-[#241B17] text-[#F5EFE6]/80 border-[#F5EFE6]/12"
                                }`}
                                data-testid={`kds-mobile-tab-${col.key}`}
                            >
                                <span className="truncate">{col.key === "ready" ? "Ready" : col.label}</span>
                                <span
                                    className="px-1.5 py-0.2 rounded-full text-[10px] font-mono tabular-nums"
                                    style={{
                                        backgroundColor: active ? "#271811" : "rgba(245,239,230,0.1)",
                                        color: active ? "#FAF6F0" : col.color,
                                    }}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </header>

            {/* Kanban Columns */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 min-h-0">
                {COLUMNS.map((col) => {
                    const tickets = byStatus[col.key] || [];
                    const Icon = col.icon;
                    const visibleOnMobile = activeMobileCol === col.key;
                    return (
                        <div
                            key={col.key}
                            className={`${visibleOnMobile ? "flex" : "hidden lg:flex"} flex-col min-h-0 bg-[#1C1512] rounded-3xl border border-[#F5EFE6]/10 p-4`}
                            data-testid={`kds-col-${col.key}`}
                        >
                            <div className="px-2 py-2 flex items-center justify-between mb-3 border-b border-[#F5EFE6]/10">
                                <div className="flex items-center gap-2.5">
                                    <Icon size={20} weight="bold" style={{ color: col.color }} />
                                    <h2 className="font-editorial text-2xl text-[#FAF6F0]">{col.label}</h2>
                                </div>
                                <span className="text-2xl font-mono font-bold tabular-nums" style={{ color: col.color }}>
                                    {tickets.length}
                                </span>
                            </div>

                            <div className="flex-1 space-y-3 overflow-y-auto scroll-thin pr-1">
                                {tickets.map((o) => {
                                    const ageSec = Math.floor((now - new Date(o.created_at).getTime()) / 1000);
                                    const isHot = col.key === "new" && ageSec > 120;
                                    return (
                                        <div
                                            key={o.id}
                                            className={`bg-[#241B17] border rounded-2xl p-4 transition-all duration-200 ${
                                                isHot
                                                    ? "border-[#D9534F] ring-2 ring-[#D9534F]/50 bg-[#2D1916]"
                                                    : "border-[#F5EFE6]/12 hover:border-[#F5EFE6]/28"
                                            }`}
                                            data-testid={`kds-ticket-${o.order_no}`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#B8A89A] font-bold">Ticket</div>
                                                    <div className="font-mono text-2xl font-bold leading-tight text-[#FAF6F0] tabular-nums">
                                                        #{o.order_no}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#B8A89A] font-bold">Location</div>
                                                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F5EFE6]/10 text-[#FAF6F0] font-bold text-xs uppercase tracking-wider mt-0.5">
                                                        {formatTable(o.table_code)}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-3.5 space-y-2 border-t border-b border-[#F5EFE6]/10 py-3">
                                                {o.items.map((it, i) => (
                                                    <div key={i} className="flex items-start justify-between text-sm">
                                                        <div className="flex items-start gap-2.5">
                                                            <span className="font-mono text-[#D29876] font-bold tabular-nums text-base leading-none">
                                                                ×{it.qty}
                                                            </span>
                                                            <div>
                                                                <div className="font-semibold text-[#FAF6F0] leading-tight">{it.name}</div>
                                                                {it.note && (
                                                                    <div className="text-xs text-[#F2C166] italic mt-0.5">
                                                                        Note: {it.note}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-3 flex items-center justify-between text-xs font-mono text-[#B8A89A]">
                                                <span className="flex items-center gap-1">
                                                    <Clock size={13} weight="bold" />
                                                    <span className={`tabular-nums font-bold ${isHot ? "text-[#F07167]" : ""}`}>
                                                        {timeAgo(o.created_at)} ago
                                                    </span>
                                                </span>
                                                <span className="tabular-nums font-bold text-[#F5EFE6]">
                                                    ₹{o.total.toFixed(2)}
                                                </span>
                                            </div>

                                            <div className="mt-3.5 grid grid-cols-2 gap-2">
                                                {col.key === "new" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => setStatus(o, "preparing")}
                                                            className="col-span-2 min-h-[44px] py-2.5 bg-[#C76F4B] text-[#140F0C] font-bold uppercase tracking-[0.14em] text-xs rounded-full hover:bg-[#D27B58] active:scale-[0.98] transition-all"
                                                            data-testid={`kds-start-${o.order_no}`}
                                                        >
                                                            Start Cooking →
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setStatus(o, "cancelled")}
                                                            className="col-span-2 py-2 border border-[#F5EFE6]/16 text-[#B8A89A] text-[11px] uppercase tracking-[0.14em] font-semibold rounded-full hover:bg-[#D9534F]/20 hover:text-[#FAF6F0] hover:border-[#D9534F]/40 active:scale-[0.98] transition-all"
                                                            data-testid={`kds-cancel-${o.order_no}`}
                                                        >
                                                            Cancel Order
                                                        </button>
                                                    </>
                                                )}
                                                {col.key === "preparing" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setStatus(o, "ready")}
                                                        className="col-span-2 min-h-[44px] py-2.5 bg-[#47A76A] text-[#140F0C] font-bold uppercase tracking-[0.14em] text-xs rounded-full hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                                                        data-testid={`kds-ready-${o.order_no}`}
                                                    >
                                                        <Check size={16} weight="bold" />
                                                        Mark Ready For Pickup
                                                    </button>
                                                )}
                                                {col.key === "ready" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setStatus(o, "served")}
                                                        className="col-span-2 min-h-[44px] py-2.5 bg-[#FAF6F0] text-[#140F0C] font-bold uppercase tracking-[0.14em] text-xs rounded-full hover:bg-[#EAE0D0] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                                                        data-testid={`kds-served-${o.order_no}`}
                                                    >
                                                        <Check size={16} weight="bold" />
                                                        Mark Served
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}

                                {tickets.length === 0 && (
                                    <div className="text-center text-[#B8A89A]/50 py-20 flex flex-col items-center justify-center border border-dashed border-[#F5EFE6]/10 rounded-2xl">
                                        <Icon size={34} weight="duotone" className="text-[#B8A89A]/30 mb-2" />
                                        <div className="text-xs uppercase tracking-[0.18em] font-bold">All Clear</div>
                                        <div className="text-[11px] text-[#B8A89A]/45 mt-1">No tickets in this stage</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
