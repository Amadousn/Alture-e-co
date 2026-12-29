"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// A small read-only view of the open trade: chart, levels and the estimated P&L.
// It floats inside the page (drag it anywhere) and, on browsers that allow it
// (Chrome, Edge), it can pop out into a window that stays above other apps.
// It shows; it never acts. No order, no close button.

type Candle = { t: number; o: number; h: number; l: number; c: number };
export type MiniTradeProps = {
    symbol: string; // feed symbol, e.g. BTCUSDT
    name: string;
    direction: "Long" | "Short";
    entry: number | null;
    stop: number | null;
    target: number | null;
    price: number | null;
    estimate: number | null; // estimated unrealised P&L, already computed by the terminal
    openedAgo: string;
    demo: boolean;
    href: string;
};

type PipApi = { requestWindow: (o: { width: number; height: number }) => Promise<Window>; window: Window | null };
const pipApi = (): PipApi | null => (typeof window !== "undefined" && "documentPictureInPicture" in window ? (window as unknown as { documentPictureInPicture: PipApi }).documentPictureInPicture : null);

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: n >= 100 ? 2 : 4 });
const money = (n: number) => `${n >= 0 ? "+" : "−"}$${Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function useCandles(symbol: string) {
    const [candles, setCandles] = useState<Candle[]>([]);
    useEffect(() => {
        let off = false;
        const load = () =>
            fetch(`/api/market/klines?symbol=${symbol}&interval=5&limit=72`)
                .then((r) => r.json())
                .then((d) => { if (!off && Array.isArray(d.candles)) setCandles(d.candles); })
                .catch(() => {});
        load();
        const id = setInterval(load, 15_000);
        return () => { off = true; clearInterval(id); };
    }, [symbol]);
    return candles;
}

function Chart({ candles, price, entry, stop, target }: { candles: Candle[]; price: number | null; entry: number | null; stop: number | null; target: number | null }) {
    const W = 300, H = 128, R = 4;
    if (candles.length < 2) return <div className="grid h-[128px] place-items-center text-[12px] text-white/35">Loading the chart…</div>;
    const last = price ?? candles[candles.length - 1].c;
    const levels = [entry, stop, target].filter((v): v is number => v !== null);
    const lo = Math.min(...candles.map((c) => c.l), ...levels, last);
    const hi = Math.max(...candles.map((c) => c.h), ...levels, last);
    const y = (v: number) => R + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * R);
    const step = W / candles.length;
    const line = (v: number | null, color: string, dash: string) => v === null ? null : <line x1={0} x2={W} y1={y(v)} y2={y(v)} stroke={color} strokeWidth={1} strokeDasharray={dash} opacity={0.8} />;
    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-[128px] w-full" preserveAspectRatio="none" aria-hidden="true">
            {target !== null && entry !== null && <rect x={0} width={W} y={Math.min(y(target), y(entry))} height={Math.abs(y(target) - y(entry))} fill="#4DD0E1" opacity={0.06} />}
            {stop !== null && entry !== null && <rect x={0} width={W} y={Math.min(y(stop), y(entry))} height={Math.abs(y(stop) - y(entry))} fill="#E955A8" opacity={0.07} />}
            {candles.map((c, i) => {
                const up = c.c >= c.o; const x = i * step + step / 2; const col = up ? "#4DD0E1" : "#E955A8";
                return (
                    <g key={c.t}>
                        <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth={0.8} />
                        <rect x={x - step * 0.32} width={step * 0.64} y={Math.min(y(c.o), y(c.c))} height={Math.max(0.8, Math.abs(y(c.o) - y(c.c)))} fill={col} />
                    </g>
                );
            })}
            {line(target, "#4DD0E1", "3 3")}
            {line(entry, "#FFFFFF", "2 2")}
            {line(stop, "#E955A8", "3 3")}
            <circle cx={W - step / 2} cy={y(last)} r={2.6} fill="#fff" />
        </svg>
    );
}

function Card({ p, candles, onPop, onClose, popped }: { p: MiniTradeProps; candles: Candle[]; onPop?: () => void; onClose: () => void; popped: boolean }) {
    const tone = p.estimate === null ? "text-white" : p.estimate > 0 ? "text-[#4DD0E1]" : p.estimate < 0 ? "text-[#E955A8]" : "text-white";
    return (
        <div className="flex h-full flex-col bg-[#09090b] text-white" style={{ fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui" }}>
            <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2" data-drag>
                <span className="h-1.5 w-1.5 rounded-full bg-[#4DD0E1] shadow-[0_0_8px_#4DD0E1]" aria-hidden="true" />
                <span className="text-[12.5px] font-medium">{p.name}</span>
                <span className={`text-[12px] ${p.direction === "Long" ? "text-[#4DD0E1]" : "text-[#E955A8]"}`}>{p.direction.toLowerCase()}</span>
                <span className="text-[10.5px] text-white/35">· {p.openedAgo}</span>
                <span className="ml-auto flex items-center gap-1">
                    {onPop && !popped && <button type="button" onClick={onPop} title="Pop out: stays visible over other tabs and apps" className="rounded px-1.5 py-0.5 text-[12px] text-white/55 hover:bg-white/10 hover:text-white">⧉</button>}
                    <button type="button" onClick={onClose} aria-label="Close the mini window" className="rounded px-1.5 py-0.5 text-[12px] text-white/55 hover:bg-white/10 hover:text-white">×</button>
                </span>
            </div>
            <div className="flex items-baseline justify-between px-3 pt-2.5">
                <span className={`text-[22px] font-medium tabular-nums leading-none ${tone}`}>{p.estimate !== null ? money(p.estimate) : "—"}</span>
                <span className="font-mono text-[12px] text-white/80">{p.price !== null ? fmt(p.price) : "—"}</span>
            </div>
            <p className="px-3 pt-1 text-[12px] text-white/35">{p.demo ? "Simulated demo trade · estimated P&L" : "Estimated from the Bybit price · not an account figure"}</p>
            <div className="mt-1.5 flex-1 px-1">
                <Chart candles={candles} price={p.price} entry={p.entry} stop={p.stop} target={p.target} />
            </div>
            <div className="grid grid-cols-3 border-t border-white/[0.08] text-center text-[10.5px]">
                {([["Stop", p.stop, "text-[#E955A8]"], ["Entry", p.entry, "text-white"], ["Target", p.target, "text-[#4DD0E1]"]] as const).map(([l, v, c]) => (
                    <div key={l} className="py-1.5"><span className="block text-white/35">{l}</span><span className={`font-mono ${c}`}>{v !== null ? fmt(v) : "—"}</span></div>
                ))}
            </div>
            <a href={p.href} target={popped ? "_blank" : undefined} className="border-t border-white/[0.08] py-1.5 text-center text-[12px] text-white/55 hover:text-white" onClick={() => popped && window.opener?.focus?.()}>Open the terminal →</a>
        </div>
    );
}

export default function MiniTrade(p: MiniTradeProps) {
    const candles = useCandles(p.symbol);
    // Starts folded: the open window covers the rules of the next trade.
    const [hidden, setHidden] = useState(true);
    const [pip, setPip] = useState<Window | null>(null);
    const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
    const [canPop, setCanPop] = useState(false);
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setCanPop(!!pipApi());
        try { const s = localStorage.getItem("alture-mini-pos"); if (s) setPos(JSON.parse(s)); } catch {}
    }, []);

    const pop = async () => {
        const api = pipApi(); if (!api) return;
        const w = await api.requestWindow({ width: 320, height: 330 });
        // Carry the page's styles into the floating window.
        document.querySelectorAll('link[rel="stylesheet"], style').forEach((n) => w.document.head.appendChild(n.cloneNode(true)));
        w.document.documentElement.className = document.documentElement.className;
        w.document.body.style.margin = "0"; w.document.body.style.background = "#09090b";
        w.document.title = `${p.name} ${p.direction.toLowerCase()} · AltureLock`;
        w.addEventListener("pagehide", () => setPip(null));
        setPip(w);
    };

    const drag = (e: React.PointerEvent) => {
        if (!(e.target as HTMLElement).closest("[data-drag]") || (e.target as HTMLElement).closest("button")) return;
        const el = box.current; if (!el) return;
        const r = el.getBoundingClientRect(); const dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = (ev: PointerEvent) => {
            const x = Math.min(Math.max(8, ev.clientX - dx), window.innerWidth - r.width - 8);
            const y = Math.min(Math.max(8, ev.clientY - dy), window.innerHeight - r.height - 8);
            setPos({ x, y });
        };
        const up = () => {
            window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
            setPos((cur) => { try { if (cur) localStorage.setItem("alture-mini-pos", JSON.stringify(cur)); } catch {} return cur; });
        };
        window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    };

    if (pip) return createPortal(<div style={{ height: "100vh" }}><Card p={p} candles={candles} popped onClose={() => pip.close()} /></div>, pip.document.body);
    if (hidden) {
        return (
            <button type="button" onClick={() => setHidden(false)} className="fixed bottom-12 right-4 z-[60] hidden min-[960px]:flex items-center gap-2 rounded-full border border-white/[0.06] bg-[#09090b]/95 px-3 py-1.5 text-[11.5px] text-white shadow-[0_10px_40px_rgba(0,0,0,.7)] backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4DD0E1]" aria-hidden="true" /> {p.name} {p.estimate !== null && <span className={p.estimate >= 0 ? "text-[#4DD0E1]" : "text-[#E955A8]"}>{money(p.estimate)}</span>}
            </button>
        );
    }
    return (
        <div
            ref={box}
            onPointerDown={drag}
            role="region"
            aria-label="Open trade mini window"
            style={pos ? { left: pos.x, top: pos.y } : undefined}
            className={`fixed z-[60] w-[300px] cursor-default overflow-hidden rounded-[18px] shadow-[0_24px_80px_rgba(0,0,0,.8),0_0_0_4px_rgba(255,255,255,0.05)] [&_[data-drag]]:cursor-move ${pos ? "" : "bottom-[calc(70px+env(safe-area-inset-bottom))] right-3 min-[960px]:bottom-12 min-[960px]:right-4"}`}
        >
            <Card p={p} candles={candles} onPop={canPop ? pop : undefined} onClose={() => setHidden(true)} popped={false} />
        </div>
    );
}
