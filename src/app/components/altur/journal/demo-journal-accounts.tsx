"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import JournalDemo, { SAMPLE_ACCOUNTS, type SampleAccount } from "./journal-demo";
import JournalStudio from "./journal-studio";
import AccountPicker from "./account-picker";
import { useBacktests } from "@/utils/workspace-store";

// The demo journal: the sample account, and beside it the trades taken in the demo's backtesting.
const DemoJournalAccounts = () => {
    const [backtests] = useBacktests();
    const trades = useMemo(() => backtests.flatMap((item) => item.trades).sort((a, b) => b.closedAt - a.closedAt), [backtests]);
    const [account, setAccount] = useState<"sample" | "backtest">("sample");
    const [shown, setShown] = useState<SampleAccount | "all">("all");
    useEffect(() => {
        if (new URLSearchParams(window.location.search).get("account") === "backtest") setAccount("backtest");
    }, []);
    const lead = (
        <AccountPicker
            value={account === "backtest" ? "backtest" : shown}
            options={[{ id: "all", name: "All accounts" }, ...SAMPLE_ACCOUNTS, { id: "backtest", name: `Backtest${trades.length ? ` · ${trades.length}` : ""}` }]}
            onChange={(id) => {
                setAccount(id === "backtest" ? "backtest" : "sample");
                if (id !== "backtest") setShown(id as SampleAccount | "all");
            }}
        />
    );
    return (
        <>
            {account === "backtest" ? (
                <JournalStudio
                    key="backtest"
                    reviewable
                    lead={lead}
                    trades={trades}
                    positions={[]}
                    status={
                        <>
                            <span>
                                {trades.length} backtest {trades.length === 1 ? "trade" : "trades"}, simulated on past Bybit candles
                            </span>
                            <span className="text-[#55555e]">·</span>
                            <Link href="/alturelock/demo/backtest" className="text-white border-b border-white/30 hover:border-white">
                                Open Backtesting
                            </Link>
                        </>
                    }
                />
            ) : (
                <JournalDemo key={shown} account={shown === "all" ? undefined : shown} lead={lead} />
            )}
        </>
    );
};

export default DemoJournalAccounts;
