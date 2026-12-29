"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/app/components/altur/brand/brand-marks";
import { PROVIDERS } from "@/integrations/registry";
import type { ProviderId } from "@/integrations/types";
import { useConnection } from "@/integrations/use-connection";
import { useAccountSlots } from "@/utils/workspace-store";

const syncClass = "rounded-sm border border-white/25 px-2.5 py-1 text-xs text-white transition-colors hover:bg-white/10 disabled:opacity-40";

// One connected account, as the journal shows it.
export const AccountChip = ({ provider, name, state, onSync }: { provider: string; name: string; state: "connected" | "syncing" | "failed"; onSync?: () => void }) => (
    <span className="flex items-center gap-3 text-[13px]">
        <span className="flex items-center gap-2 font-medium text-white"><BrandMark name={provider} className="h-5 w-5" />{name}</span>
        <span className={`flex items-center gap-1.5 ${state === "failed" ? "text-[#E955A8]" : "text-[#4DD0E1]"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${state === "failed" ? "bg-[#E955A8]" : "bg-[#4DD0E1]"}`} />
            {state === "failed" ? "Sync failed" : state === "syncing" ? "Syncing" : "Connected"}
        </span>
        <button type="button" disabled={!onSync || state === "syncing"} onClick={onSync} className={syncClass}>Sync now</button>
    </span>
);

export const AccountCount = ({ count }: { count: number }) => (
    <span className="text-[13px] text-[#8a8a94]">{count} {count === 1 ? "account" : "accounts"} connected</span>
);

// Asks the server about one account; shows it only once the server confirms the connection.
const Account = ({ provider, slot, name, report }: { provider: ProviderId; slot: string; name: string; report: (key: string, on: boolean) => void }) => {
    const connection = useConnection(provider, slot);
    const on = connection.ready && connection.summary !== null;
    const key = `${provider}:${slot}`;
    // Reported during the ref callback so the count follows the server's answer.
    const mark = useCallback((node: HTMLSpanElement | null) => { report(key, Boolean(node)); }, [key, report]);
    if (!on) return null;
    return (
        <span ref={mark}>
            <AccountChip provider={provider} name={name} state={connection.status === "syncing" ? "syncing" : connection.status === "sync-failed" ? "failed" : "connected"} onSync={connection.sync} />
        </span>
    );
};

const JournalConnectionBar = () => {
    const [slots] = useAccountSlots();
    const [live, setLive] = useState<Record<string, boolean>>({});
    const report = useCallback((key: string, on: boolean) => setLive((now) => (Boolean(now[key]) === on ? now : { ...now, [key]: on })), []);
    const accounts = PROVIDERS.filter((p) => p.availability === "available").flatMap((p) => [
        { provider: p.id, slot: "", name: p.name },
        ...(slots[p.id] ?? []).map((s) => ({ provider: p.id, slot: s.slot, name: s.label })),
    ]);
    const count = Object.values(live).filter(Boolean).length;
    return (
        <div className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 sm:ml-auto sm:w-auto sm:justify-end">
            {accounts.map((a) => <Account key={`${a.provider}:${a.slot}`} {...a} report={report} />)}
            {count > 0 && <AccountCount count={count} />}
            <Link href="/alturelock/connections" className="border-b border-white/30 text-[13px] text-white hover:border-white">{count > 0 ? "Manage" : "Connect an exchange"}</Link>
        </div>
    );
};

export default JournalConnectionBar;
