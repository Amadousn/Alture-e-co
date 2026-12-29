"use client";

import { useSyncExternalStore } from "react";
import type { ActiveTrade } from "@/utils/workspace-store";

// The demo's one simulated trade, shared by its Home and its Terminal so both tell the same story.
// "sample": the trade that is open on arrival. A trade: the one the visitor started. null: closed.
// It lives in memory only: a reload starts the demo again.
export type DemoTrade = "sample" | ActiveTrade | null;

let value: DemoTrade = "sample";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
};

export const setDemoTrade = (next: DemoTrade) => {
    value = next;
    listeners.forEach((listener) => listener());
};

export const useDemoTrade = () => useSyncExternalStore(subscribe, () => value, (): DemoTrade => "sample");
