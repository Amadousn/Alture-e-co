// TopstepX client (ProjectX Gateway API), used by the TopstepX connection.
//
// ProjectX keys cannot be limited to reading: a key "grants full trading access".
// This client therefore only ever calls four read endpoints: Auth/loginKey,
// Account/search, Trade/search and Contract/searchById. There is no code path here
// that places, changes or cancels an order.
//
// Each trade ProjectX reports is one fill; closing fills carry ProjectX's own gross
// profitAndLoss. Fills are rebuilt into whole positions with the same replay as Binance.

import type { ImportedTrade } from "../bybit/positions.ts";
import { buildBinanceTrades, type BinanceFill } from "../binance/positions.ts";

const API = "https://api.topstepx.com/api";
const DAY = 24 * 60 * 60 * 1000;

export type TopstepCredentials = { userName: string; apiKey: string };
export type TopstepAccount = { id: number; name: string; balance: number; canTrade: boolean };
export type TopstepSync = { trades: ImportedTrade[]; positions: never[]; openSince: number | null; executions: number; from: number; to: number; accounts: TopstepAccount[] };

export class TopstepApiError extends Error {
    kind: "credentials" | "subscription" | "rate-limit" | "network" | "provider";
    retryable: boolean;
    constructor(kind: TopstepApiError["kind"], message: string, retryable = false) {
        super(message);
        this.kind = kind;
        this.retryable = retryable;
    }
}

type Fill = { id: number; accountId: number; contractId: string; creationTimestamp: string; price: number; profitAndLoss: number | null; fees: number; commissions: number; side: number; size: number; voided: boolean; orderId: number };
type Contract = { id: string; name: string; tickSize: number; tickValue: number };

export function createTopstepClient(creds: TopstepCredentials, options: { fetch?: typeof fetch } = {}) {
    const request = options.fetch ?? fetch;
    let token: string | null = null;

    async function call<T>(path: string, body: unknown, auth = true): Promise<T & { success: boolean; errorCode: number; errorMessage: string | null }> {
        let response: Response;
        try {
            response = await request(`${API}/${path}`, {
                method: "POST",
                headers: { accept: "text/plain", "Content-Type": "application/json", ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) },
                body: JSON.stringify(body),
                cache: "no-store",
            });
        } catch {
            throw new TopstepApiError("network", "TopstepX could not be reached. Try again.", true);
        }
        if (response.status === 429) throw new TopstepApiError("rate-limit", "TopstepX is limiting requests right now. Try again in a minute.", true);
        if (response.status === 401) throw new TopstepApiError("credentials", "TopstepX refused the key. Check the username and the API key.");
        if (!response.ok) throw new TopstepApiError("provider", `TopstepX returned an error (HTTP ${response.status}).`, true);
        return (await response.json()) as T & { success: boolean; errorCode: number; errorMessage: string | null };
    }

    async function login() {
        if (token) return;
        const r = await call<{ token?: string }>("Auth/loginKey", { userName: creds.userName, apiKey: creds.apiKey }, false);
        if (!r.success || !r.token) {
            const text = (r.errorMessage ?? "").toLowerCase();
            if (text.includes("subscription")) throw new TopstepApiError("subscription", "This TopstepX profile has no ProjectX API Access subscription yet.");
            throw new TopstepApiError("credentials", "TopstepX refused the login. Use your TopstepX username (not your email) and the full API key.");
        }
        token = r.token;
    }

    async function accounts(): Promise<TopstepAccount[]> {
        await login();
        const r = await call<{ accounts?: TopstepAccount[] }>("Account/search", { onlyActiveAccounts: true });
        if (!r.success) throw new TopstepApiError("provider", r.errorMessage ?? "TopstepX did not list the accounts.", true);
        return (r.accounts ?? []).map((a) => ({ id: a.id, name: a.name, balance: a.balance, canTrade: a.canTrade }));
    }

    return {
        async account() {
            const list = await accounts();
            return { accounts: list, readOnlyVerified: false };
        },
        async sync(from: number, to: number = Date.now()): Promise<TopstepSync> {
            const list = await accounts();
            const fills: Fill[] = [];
            for (const account of list) {
                // Asked in windows of 30 days at most, so no single answer is too large.
                for (let start = from; start < to; start += 30 * DAY) {
                    const r = await call<{ trades?: Fill[] }>("Trade/search", { accountId: account.id, startTimestamp: new Date(start).toISOString(), endTimestamp: new Date(Math.min(to, start + 30 * DAY)).toISOString() });
                    if (!r.success) throw new TopstepApiError("provider", r.errorMessage ?? "TopstepX did not return the trades.", true);
                    fills.push(...(r.trades ?? []).filter((t) => !t.voided));
                }
            }
            const contracts = new Map<string, Contract>();
            for (const id of new Set(fills.map((f) => f.contractId))) {
                const r = await call<{ contract?: Contract }>("Contract/searchById", { contractId: id });
                if (r.success && r.contract) contracts.set(id, r.contract);
            }
            const names = new Map(list.map((a) => [a.id, a.name]));
            // One replay per account, so two accounts trading the same contract never mix.
            const trades: ImportedTrade[] = [];
            let openSince: number | null = null;
            for (const account of list) {
                const mine = fills.filter((f) => f.accountId === account.id);
                const mapped: BinanceFill[] = mine.map((f) => ({
                    id: f.id,
                    orderId: f.orderId,
                    symbol: contracts.get(f.contractId)?.name ?? f.contractId,
                    // ProjectX: 0 = buy (bid), 1 = sell (ask).
                    side: f.side === 0 ? "BUY" : "SELL",
                    positionSide: "BOTH",
                    price: f.price,
                    qty: f.size,
                    realizedPnl: f.profitAndLoss ?? 0,
                    commission: (f.fees ?? 0) + (f.commissions ?? 0),
                    commissionAsset: "USD",
                    feeInQuote: true,
                    time: Date.parse(f.creationTimestamp),
                }));
                const built = buildBinanceTrades(mapped);
                if (built.openSince !== null) openSince = openSince === null ? built.openSince : Math.min(openSince, built.openSince);
                for (const trade of built.trades) {
                    const contract = [...contracts.values()].find((c) => c.name === trade.instrument);
                    // Futures: the dollar value of the position is points × contracts × dollars per point.
                    const perPoint = contract && contract.tickSize ? contract.tickValue / contract.tickSize : 1;
                    trades.push({ ...trade, id: trade.id.replace(/^binance-/, `topstepx-${account.id}-`), instrument: `${trade.instrument} · ${names.get(account.id)}`, leverage: 1, positionSize: trade.entryPrice * trade.quantity * perPoint, source: "topstepx", provider: "topstepx" });
                }
            }
            return { trades, positions: [], openSince, executions: fills.length, from, to, accounts: list };
        },
    };
}
