"use client";

import { useEffect, useState } from "react";

// "journal" and "manyAccounts" say what is open; both are true whenever no plan is enforced.
export type PlanState = { ready: boolean; enforced: boolean; plan: string | null; journal: boolean; manyAccounts: boolean };
const OPEN = { enforced: false, plan: null, journal: true, manyAccounts: true };

// The customer's plan as the server reads it from Stripe. Not enforced for visitors, the owner, or while payments are off.
export function usePlan(skip = false): PlanState {
    const [state, setState] = useState<PlanState>({ ready: skip, ...OPEN });
    useEffect(() => {
        if (skip) return;
        let live = true;
        fetch("/api/billing/status", { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((json) => live && setState(json.enforced === true ? { ready: true, enforced: true, plan: json.plan ?? null, journal: json.journal ?? ["journal", "alturelock"].includes(json.plan), manyAccounts: json.connections === null } : { ready: true, ...OPEN }))
            .catch(() => live && setState({ ready: true, ...OPEN }));
        return () => {
            live = false;
        };
    }, [skip]);
    return state;
}
