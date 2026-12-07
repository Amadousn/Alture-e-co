"use client";

// Alture Private Mentorship: a short call request, not an application.
// Name, email, market, optional WhatsApp. Opened by any "Book a call" button
// (openMentorshipApplication) or a link to #apply. It only says "received"
// when the server has stored it.

import { useCallback, useEffect, useRef, useState } from "react";

const EVENT = "alture:mentorship-apply";
type Market = "crypto" | "stocks" | "futures" | "other";

export const openMentorshipApplication = (market?: Market) => {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { market } }));
};

type Form = { full_name: string; email: string; market: Market | ""; whatsapp: string; website: string };
const EMPTY: Form = { full_name: "", email: "", market: "", whatsapp: "", website: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MARKETS: [Market, string][] = [["crypto", "Crypto"], ["stocks", "Stocks"], ["futures", "Futures"], ["other", "Other"]];

const validate = (f: Form) => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (f.full_name.trim().length < 2) e.full_name = "Enter your name.";
    if (!EMAIL.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (!f.market) e.market = "Choose a market.";
    if (f.whatsapp.trim() && !/^\+?[0-9 ()-]{7,40}$/.test(f.whatsapp.trim())) e.whatsapp = "Add the country code, e.g. +971.";
    return e;
};

const input = "w-full !rounded-2xl !border-0 bg-white/[0.04] px-4 py-3.5 text-[15px] text-white placeholder:text-white/35 outline-none ring-1 transition focus:ring-white/50";
const ring = (bad?: string) => (bad ? "ring-[#E955A8]/70" : "ring-transparent");
const Err = ({ id, msg }: { id: string; msg?: string }) => (msg ? <p id={`${id}-err`} className="mt-1.5 text-[12.5px] text-[#E955A8]">{msg}</p> : null);

const MentorshipApply = () => {
    const [open, setOpen] = useState(false);
    const [f, setF] = useState<Form>(EMPTY);
    const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
    const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
    const [problem, setProblem] = useState("");
    const sending = useRef(false);
    const dialog = useRef<HTMLDivElement>(null);
    const opener = useRef<Element | null>(null);

    const show = useCallback((market?: Market) => {
        opener.current = document.activeElement;
        if (market) setF((x) => ({ ...x, market }));
        setOpen(true);
    }, []);
    const close = useCallback(() => {
        setOpen(false);
        if (state === "done") { setF(EMPTY); setState("idle"); }
        (opener.current as HTMLElement | null)?.focus?.();
        if (location.hash === "#apply") history.replaceState(null, "", location.pathname + location.search);
    }, [state]);

    useEffect(() => {
        const on = (e: Event) => show((e as CustomEvent).detail?.market);
        const hash = () => { if (location.hash === "#apply") show(); };
        window.addEventListener(EVENT, on);
        window.addEventListener("hashchange", hash);
        hash();
        return () => { window.removeEventListener(EVENT, on); window.removeEventListener("hashchange", hash); };
    }, [show]);

    // Lock the page behind, Escape closes, focus stays inside.
    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.current?.querySelector<HTMLElement>("input")?.focus();
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
            if (e.key !== "Tab" || !dialog.current) return;
            const items = [...dialog.current.querySelectorAll<HTMLElement>("a, button, input")].filter((x) => !x.hasAttribute("disabled") && x.tabIndex !== -1 && x.offsetParent !== null);
            const first = items[0], last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
        };
        document.addEventListener("keydown", key);
        return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", key); };
    }, [open, close]);

    const set = <K extends keyof Form>(k: K, v: Form[K]) => {
        setF((x) => ({ ...x, [k]: v }));
        if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (sending.current) return;
        const found = validate(f);
        setErrors(found);
        const firstBad = Object.keys(found)[0];
        if (firstBad) {
            dialog.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
            return;
        }
        sending.current = true;
        setState("sending");
        setProblem("");
        try {
            const res = await fetch("/api/mentorship-application", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
            if (res.ok) { setState("done"); return; }
            setProblem(res.status === 429 ? "Too many requests from this connection. Please try again later." : res.status === 400 ? "Please check your details." : "Your request could not be sent right now. Nothing was saved. Please try again later.");
            setState("error");
        } catch {
            setProblem("No connection. Your request was not sent. Please try again.");
            setState("error");
        } finally {
            sending.current = false;
        }
    };

    if (!open) return null;

    const text = (k: "full_name" | "email" | "whatsapp", label: string, placeholder: string, type = "text", auto?: string) => (
        <div>
            <label htmlFor={`ma-${k}`} className="sr-only">{label}</label>
            <input id={`ma-${k}`} name={k} type={type} value={f[k]} placeholder={placeholder} autoComplete={auto} maxLength={k === "whatsapp" ? 40 : 200}
                aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined}
                onChange={(e) => set(k, e.target.value)} className={`${input} ${ring(errors[k])}`} />
            <Err id={k} msg={errors[k]} />
        </div>
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
            <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="ma-title" className="relative max-h-[100dvh] w-full overflow-y-auto rounded-t-2xl bg-[#0b0b0d] px-5 pb-8 pt-7 sm:max-w-md sm:rounded-2xl sm:px-8">
                <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 rounded-full p-2 text-[22px] leading-none text-white/50 hover:text-white">×</button>

                {state === "done" ? (
                    <div role="status" className="py-4">
                        <h2 id="ma-title" className="font-logo !text-[30px] !font-extralight !leading-tight !tracking-[-0.01em] text-white">Thank you, <span className="font-normal">{f.full_name.trim().split(" ")[0]}.</span></h2>
                        <p className="mt-4 text-[15px] leading-relaxed text-white/60">We will contact you by {f.whatsapp.trim() ? "WhatsApp" : "email"} to book the call.</p>
                        <button type="button" onClick={close} className="mt-8 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black hover:bg-[#e4e4e8]">Close</button>
                    </div>
                ) : (
                    <form onSubmit={submit} noValidate>
                        <h2 id="ma-title" className="pr-8 font-logo !text-[30px] !font-extralight !leading-tight !tracking-[-0.01em] text-white">Private Mentorship. <span className="font-normal">Book a call.</span></h2>
                        <p className="mt-3 text-[15px] leading-relaxed text-white/60">Leave your details. We contact you to set up a short call.</p>

                        {/* Hidden from people; bots fill it. */}
                        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                            <input tabIndex={-1} autoComplete="off" name="website" value={f.website} onChange={(e) => set("website", e.target.value)} />
                        </div>

                        <div className="mt-7 grid gap-3">
                            {text("full_name", "Name", "Your name", "text", "name")}
                            {text("email", "Email", "Email", "email", "email")}
                            <fieldset>
                                <legend className="mb-2 mt-2 text-[13px] text-white/60">Your market</legend>
                                <div className="flex flex-wrap gap-2" role="radiogroup" aria-invalid={!!errors.market} aria-describedby={errors.market ? "market-err" : undefined}>
                                    {MARKETS.map(([v, l]) => {
                                        const on = f.market === v;
                                        return (
                                            <label key={v} className={`cursor-pointer rounded-full px-4 py-2 text-[13.5px] transition-colors focus-within:ring-2 focus-within:ring-white/40 ${on ? "bg-white text-black" : `bg-white/[0.06] text-white/75 hover:text-white ${errors.market ? "ring-1 ring-[#E955A8]/70" : ""}`}`}>
                                                <input type="radio" name="market" value={v} checked={on} onChange={() => set("market", v)} className="sr-only" />
                                                {l}
                                            </label>
                                        );
                                    })}
                                </div>
                                <Err id="market" msg={errors.market} />
                            </fieldset>
                            <div className="mt-2">{text("whatsapp", "WhatsApp, optional", "WhatsApp (optional)", "tel", "tel")}</div>
                        </div>

                        {state === "error" && <p role="alert" className="mt-5 text-[13.5px] text-[#E955A8]">{problem}</p>}

                        <button type="submit" disabled={state === "sending"} aria-busy={state === "sending"} className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] disabled:cursor-wait disabled:opacity-60">
                            {state === "sending" ? <><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/25 border-t-black" aria-hidden="true" />Sending…</> : <>Book my call <span aria-hidden="true">→</span></>}
                        </button>
                        <p className="mt-4 text-center text-[12px] text-white/40">Education only: no signals, no account management.</p>
                    </form>
                )}
            </div>
        </div>
    );
};

export default MentorshipApply;
