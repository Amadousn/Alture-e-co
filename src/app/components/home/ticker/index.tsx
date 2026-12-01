"use client";
import React, { useEffect, useState } from "react";

type TickerItem = {
    symbol: string;
    value: string;
    change: string;
    up: boolean;
};

const REFRESH_MS = 45 * 1000;

const Ticker = () => {
    // Only live prices are shown: nothing renders until /api/ticker answers.
    const [tickerItems, setTickerItems] = useState<TickerItem[]>([]);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const res = await fetch("/api/ticker", { cache: "no-store" });
                if (!res.ok) return;
                const data = await res.json();
                if (!cancelled && !data.fallback && Array.isArray(data.items) && data.items.length > 0) {
                    setTickerItems(data.items);
                }
            } catch {
                // garde le fallback
            }
        };

        load();
        const id = setInterval(load, REFRESH_MS);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, []);

    if (tickerItems.length === 0) return null;
    const displayedItems = [...tickerItems, ...tickerItems, ...tickerItems];

    return (
        <div className="group w-full bg-black overflow-hidden py-1.5 relative z-20">
            <span className="absolute left-0 inset-y-0 z-20 flex items-center gap-1.5 bg-black pl-4 pr-3 text-[9.5px] uppercase tracking-[0.16em] text-white/40 md:pl-6"><span className="h-1 w-1 rounded-full bg-[#4DD0E1]" />Live · CoinGecko</span>

            <div className="flex animate-marquee whitespace-nowrap relative z-10">
                {displayedItems.map((item, index) => (
                    <div key={index} className="flex items-center mx-4 md:mx-6 space-x-2">
                        <span className="text-white/35 tracking-[0.12em] text-[10px]">{item.symbol}</span>
                        <span className="text-white/80 text-[11px] tabular-nums">{item.value}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] tabular-nums ${item.up ? "text-up" : "text-down"}`} style={{ letterSpacing: "0.75px" }}>
                            <svg
                                className="w-2 h-2 md:w-2.5 md:h-2.5"
                                viewBox="0 0 10 10"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                {item.up ? (
                                    <path d="M5 8.5V1.5M5 1.5L1.5 5M5 1.5L8.5 5" />
                                ) : (
                                    <path d="M5 1.5V8.5M5 8.5L1.5 5M5 8.5L8.5 5" />
                                )}
                            </svg>
                            {item.change}
                        </span>
                    </div>
                ))}
            </div>

            <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 150s linear infinite;
        }
        @media (max-width: 768px) {
            .animate-marquee {
                animation: marquee 105s linear infinite;
            }
        }
        @keyframes tickerScan {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(500%); }
        }
        .group:hover .animate-marquee { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .animate-marquee { animation: none; } }
        .ticker-scan {
          left: 0;
          animation: tickerScan 14s linear infinite;
        }
      `}</style>
        </div>
    );
};

export default Ticker;
