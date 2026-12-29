"use client";

import { useState } from "react";
import Link from "next/link";
import { useStrategies } from "@/utils/workspace-store";
import { usePlan } from "@/utils/use-plan";

// The trader's strategies and the confluences each one looks for. Reviews tick
// these, and the analytics show which of them actually pay.
const Strategies = () => {
    const [strategies, setStrategies, store] = useStrategies();
    const [name, setName] = useState("");
    const [adding, setAdding] = useState<Record<string, string>>({});
    const { journal } = usePlan();
    // The Free plan keeps one strategy. One made earlier is never deleted.
    const full = !journal && strategies.length >= 1;
    if (!store.ready) return null;

    const create = () => {
        const clean = name.trim();
        if (full || !clean || strategies.some((item) => item.name === clean)) return;
        setStrategies((list) => [...list, { id: `s-${Date.now()}`, name: clean, confluences: [] }]);
        setName("");
    };
    const change = (id: string, confluences: string[]) => setStrategies((list) => list.map((item) => (item.id === id ? { ...item, confluences } : item)));

    return (
        <div className="rounded-xl bg-[var(--j-s1,#0f1014)] p-5 text-[var(--j-ink,#fff)]">
            <h2 className="!text-[16px] !font-medium !text-[var(--j-ink,#fff)]">Strategies</h2>
            <p className="mt-1.5 text-sm text-[var(--j-mu,#8a8a94)]">Name each strategy and list the confluences you look for. You tick them when you review a trade.</p>
            <ul className="mt-4 space-y-4">
                {strategies.map((item) => (
                    <li key={item.id} className="pt-3">
                        <div className="flex items-baseline justify-between gap-4">
                            <p className="text-[15px] font-medium">{item.name}</p>
                            <button type="button" onClick={() => setStrategies((list) => list.filter((entry) => entry.id !== item.id))} className="text-xs text-[var(--j-mu,#8a8a94)] hover:text-[#E955A8]">
                                Remove
                            </button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.confluences.map((confluence) => (
                                <span key={confluence} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--j-s2,#1a1b20)] px-2.5 py-1 text-xs">
                                    {confluence}
                                    <button type="button" aria-label={`Remove ${confluence}`} onClick={() => change(item.id, item.confluences.filter((value) => value !== confluence))} className="text-[var(--j-mu,#8a8a94)] hover:text-[var(--j-ink,#fff)]">
                                        ×
                                    </button>
                                </span>
                            ))}
                            <form
                                className="inline-flex"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    const value = (adding[item.id] ?? "").trim();
                                    if (value && !item.confluences.includes(value)) change(item.id, [...item.confluences, value]);
                                    setAdding((all) => ({ ...all, [item.id]: "" }));
                                }}
                            >
                                <input value={adding[item.id] ?? ""} onChange={(event) => setAdding((all) => ({ ...all, [item.id]: event.target.value }))} maxLength={40} placeholder="Add a confluence, e.g. Liquidity sweep" className="!h-7 !w-56 !rounded-md !border-0 !bg-[var(--j-s2,#1a1b20)] !px-2.5 !text-xs !text-[var(--j-ink,#fff)] placeholder:!text-[var(--j-mu,#8a8a94)]" />
                            </form>
                        </div>
                    </li>
                ))}
            </ul>
            {full ? (
                <p className="mt-4 text-sm text-[var(--j-mu,#8a8a94)]">
                    Your plan includes 1 strategy. <Link href="/alturelock#pricing" className="text-[var(--j-ink,#fff)] underline underline-offset-4">See the plans</Link>
                </p>
            ) : (
            <form
                className="mt-4 flex flex-wrap gap-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    create();
                }}
            >
                <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="New strategy, e.g. London breakout" className="!h-9 !min-w-[200px] !flex-1 !rounded-lg !border-0 !bg-[var(--j-s2,#1a1b20)] !px-3 !text-sm !text-[var(--j-ink,#fff)] placeholder:!text-[var(--j-mu,#8a8a94)]" />
                <button type="submit" className="h-9 rounded-lg bg-[var(--j-active,#fff)] px-4 text-sm font-medium text-[var(--j-activeink,#000)]">
                    Add strategy
                </button>
            </form>
            )}
        </div>
    );
};

export default Strategies;
