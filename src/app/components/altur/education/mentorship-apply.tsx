"use client";

// The Alture Private Mentorship application. A modal opened by any
// "Apply for Private Mentorship" button (openMentorshipApplication), or by a
// link to #apply. It only says "received" when the server has stored it.

import { useCallback, useEffect, useRef, useState } from "react";

const EVENT = "alture:mentorship-apply";
type Market = "crypto" | "stocks" | "futures" | "other";

export const openMentorshipApplication = (market?: Market) => {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { market } }));
};

type Form = {
    full_name: string; email: string; country: string; contact_method: "email" | "whatsapp"; whatsapp: string;
    market: Market | ""; experience: string; trading_since: string; has_strategy: string;
    difficulties: string; motivation: string; goals: string; notes: string; website: string;
};
const EMPTY: Form = { full_name: "", email: "", country: "", contact_method: "email", whatsapp: "", market: "", experience: "", trading_since: "", has_strategy: "", difficulties: "", motivation: "", goals: "", notes: "", website: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validate = (f: Form) => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (f.full_name.trim().length < 2) e.full_name = "Enter your full name.";
    if (!EMAIL.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (f.country.trim().length < 2) e.country = "Enter your country of residence.";
    if (f.contact_method === "whatsapp" && !/^\+?[0-9 ()-]{7,40}$/.test(f.whatsapp.trim())) e.whatsapp = "Enter your WhatsApp number with the country code.";
    if (!f.market) e.market = "Choose a market.";
    if (!f.experience) e.experience = "Choose your level.";
    if (!f.trading_since.trim()) e.trading_since = "Tell us how long you have been trading.";
    if (!f.has_strategy) e.has_strategy = "Choose an answer.";
    if (f.difficulties.trim().length < 10) e.difficulties = "A few words, at least 10 characters.";
    if (f.motivation.trim().length < 10) e.motivation = "A few words, at least 10 characters.";
    if (f.goals.trim().length < 10) e.goals = "A few words, at least 10 characters.";
    return e;
};

const field = "w-full rounded-[6px] border bg-white/[0.03] px-3.5 py-3 text-[15px] text-white placeholder:text-white/30 outline-none transition-colors focus:border-white/60";
const border = (bad?: string) => (bad ? "border-[#E955A8]/70" : "border-white/15");

const Label = ({ id, children, optional }: { id: string; children: React.ReactNode; optional?: boolean }) => (
    <label htmlFor={id} className="mb-2 block text-[13px] text-white/75">
        {children}
        {optional && <span className="ml-2 text-white/35">optional</span>}
    </label>
);
const Err = ({ id, msg }: { id: string; msg?: string }) => (msg ? <p id={`${id}-err`} className="mt-1.5 text-[12.5px] text-[#E955A8]">{msg}</p> : null);

const Choice = ({ name, value, options, onPick, bad, label }: { name: string; value: string; options: [string, string][]; onPick: (v: string) => void; bad?: string; label: string }) => (
    <fieldset>
        <legend className="mb-2 block text-[13px] text-white/75">{label}</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-invalid={!!bad} aria-describedby={bad ? `${name}-err` : undefined}>
            {options.map(([v, l]) => {
                const on = value === v;
                return (
                    <label key={v} className={`cursor-pointer rounded-full border px-4 py-2 text-[13.5px] transition-colors focus-within:ring-2 focus-within:ring-white/40 ${on ? "border-white bg-white text-black" : `${border(bad)} text-white/70 hover:text-white`}`}>
                        <input type="radio" name={name} value={v} checked={on} onChange={() => onPick(v)} className="sr-only" />
                        {l}
                    </label>
                );
            })}
        </div>
        <Err id={name} msg={bad} />
    </fieldset>
);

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
        dialog.current?.querySelector<HTMLElement>("input, button")?.focus();
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
            if (e.key !== "Tab" || !dialog.current) return;
            const items = [...dialog.current.querySelectorAll<HTMLElement>("a, button, input, textarea, select")].filter((x) => !x.hasAttribute("disabled") && x.tabIndex !== -1 && x.offsetParent !== null);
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
            if (res.ok) { setState("done"); dialog.current?.scrollTo({ top: 0 }); return; }
            const data = await res.json().catch(() => ({}));
            setProblem(res.status === 429 ? "Too many applications from this connection. Please try again later." : data.error === "invalid" ? "Some answers could not be accepted. Please check the form." : "Your application could not be sent right now. Nothing was saved. Please try again later.");
            setState("error");
        } catch {
            setProblem("No connection. Your application was not sent. Please try again.");
            setState("error");
        } finally {
            sending.current = false;
        }
    };

    if (!open) return null;

    const text = (k: keyof Form, label: string, placeholder: string, opts: { type?: string; area?: boolean; optional?: boolean; auto?: string } = {}) => {
        const id = `ma-${k}`;
        const common = { id, name: k, value: f[k] as string, placeholder, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-err` : undefined, autoComplete: opts.auto, className: `${field} ${border(errors[k])}` };
        return (
            <div>
                <Label id={id} optional={opts.optional}>{label}</Label>
                {opts.area
                    ? <textarea {...common} rows={3} maxLength={2000} onChange={(e) => set(k, e.target.value as never)} className={`${common.className} resize-y`} />
                    : <input {...common} type={opts.type ?? "text"} maxLength={200} onChange={(e) => set(k, e.target.value as never)} />}
                <Err id={k} msg={errors[k]} />
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
            <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="ma-title" className="max-h-[100dvh] w-full overflow-y-auto border-white/15 bg-[#0b0b0d] sm:max-h-[92vh] sm:max-w-2xl sm:rounded-[12px] sm:border">
                <div className="sticky top-0 z-10 flex items-start justify-between gap-6 border-b border-white/10 bg-[#0b0b0d]/95 px-5 py-5 backdrop-blur md:px-8">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#4DD0E1]">Application · $3,000 one-time</p>
                        <h2 id="ma-title" className="mt-2 text-[22px] font-medium tracking-tight text-white md:text-[26px]">Alture Private Mentorship</h2>
                    </div>
                    <button type="button" onClick={close} aria-label="Close" className="-mr-2 rounded-sm p-2 text-[22px] leading-none text-white/50 hover:text-white">×</button>
                </div>

                {state === "done" ? (
                    <div className="px-5 py-12 md:px-8" role="status">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#4DD0E1]">Received</p>
                        <p className="mt-3 text-[24px] font-medium tracking-tight text-white">Thank you, your application has been received.</p>
                        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/60">Each application is read personally. If it is a fit, we contact you by {f.contact_method === "whatsapp" ? "WhatsApp" : "email"} to agree the duration and the session schedule with you.</p>
                        <button type="button" onClick={close} className="mt-8 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-black hover:bg-[#e4e4e8]">Close</button>
                    </div>
                ) : (
                    <form onSubmit={submit} noValidate className="px-5 pb-8 pt-6 md:px-8">
                        <p className="text-[14.5px] leading-relaxed text-white/60">A guided, one-to-one trading education. We work through the full programme together, step by step. Tell us where you are today: each application is reviewed before anything is agreed.</p>

                        {/* Hidden from people; bots fill it. */}
                        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                            <input tabIndex={-1} autoComplete="off" name="website" value={f.website} onChange={(e) => set("website", e.target.value)} />
                        </div>

                        <p className="mb-4 mt-8 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.14em] text-white/45">01 · About you</p>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {text("full_name", "Full name", "First and last name", { auto: "name" })}
                            {text("email", "Email address", "you@example.com", { type: "email", auto: "email" })}
                            {text("country", "Country of residence", "e.g. United Arab Emirates", { auto: "country-name" })}
                            <Choice label="Preferred contact" name="contact_method" value={f.contact_method} options={[["email", "Email"], ["whatsapp", "WhatsApp"]]} onPick={(v) => set("contact_method", v as Form["contact_method"])} />
                            {f.contact_method === "whatsapp" && <div className="sm:col-span-2">{text("whatsapp", "WhatsApp number", "+971 50 000 0000", { type: "tel", auto: "tel" })}</div>}
                        </div>

                        <p className="mb-4 mt-9 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.14em] text-white/45">02 · Your trading</p>
                        <div className="grid gap-5">
                            <Choice label="Which market would you like to focus on?" name="market" value={f.market} bad={errors.market} options={[["crypto", "Cryptocurrency"], ["stocks", "Stocks & US Indices"], ["futures", "Futures"], ["other", "Other"]]} onPick={(v) => set("market", v as Market)} />
                            <Choice label="Trading experience" name="experience" value={f.experience} bad={errors.experience} options={[["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]]} onPick={(v) => set("experience", v)} />
                            {text("trading_since", "How long have you been trading?", "e.g. 8 months, 3 years, not yet")}
                            <Choice label="Do you currently follow a trading strategy?" name="has_strategy" value={f.has_strategy} bad={errors.has_strategy} options={[["yes", "Yes"], ["partly", "Partly"], ["no", "Not yet"]]} onPick={(v) => set("has_strategy", v)} />
                            {text("difficulties", "What are your main difficulties as a trader?", "Entries, stops, overtrading, patience, consistency…", { area: true })}
                        </div>

                        <p className="mb-4 mt-9 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.14em] text-white/45">03 · Why mentorship</p>
                        <div className="grid gap-5">
                            {text("motivation", "Why are you interested in private mentorship?", "What one-to-one guidance would change for you", { area: true })}
                            {text("goals", "What would you like to achieve through the programme?", "The trader you want to become, in your own words", { area: true })}
                            {text("notes", "Anything else you would like us to know?", "Schedule, time zone, questions", { area: true, optional: true })}
                        </div>

                        <p className="mt-8 text-[12.5px] leading-relaxed text-white/40">Your answers are used only to review your application and are never shared or made public. Private Mentorship is education: no signals, no account management, no investment advice, and no promised results. Applying does not guarantee a place.</p>

                        {state === "error" && <p role="alert" className="mt-5 rounded-[6px] border border-[#E955A8]/40 bg-[#E955A8]/[0.06] px-4 py-3 text-[13.5px] text-[#E955A8]">{problem}</p>}
                        {Object.values(errors).some(Boolean) && state !== "error" && <p role="alert" className="mt-5 text-[13.5px] text-[#E955A8]">Please complete the highlighted answers.</p>}

                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                            <button type="submit" disabled={state === "sending"} aria-busy={state === "sending"} className="inline-flex items-center gap-3 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-[#e4e4e8] disabled:cursor-wait disabled:opacity-60">
                                {state === "sending" ? <><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/25 border-t-black" aria-hidden="true" />Sending…</> : <>Submit application <span aria-hidden="true">→</span></>}
                            </button>
                            <button type="button" onClick={close} className="text-sm text-white/55 hover:text-white">Cancel</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default MentorshipApply;
