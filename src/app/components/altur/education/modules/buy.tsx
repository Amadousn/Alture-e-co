"use client";

import { useEduTr } from "@/app/i18n/education-copy";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import TellMe from "./tell-me";
import { SALES_OPEN } from "@/utils/launch";

const UP = "#4DD0E1";
const DOWN = "#E955A8";

// Buying the programme: sign in, confirm the box, then Stripe's own payment page.
// The waiver box is required by French and EU law for digital content that starts at once.
// compact: inside an offer card that already shows the price and what is included.
const BuyEducation = ({ back = "/education/programme#buy", compact = false }: { back?: string; compact?: boolean }) => {
    const tr = useEduTr();
    const [status, setStatus] = useState<{ signedIn: boolean; member: boolean } | null>(null);
    const [waiver, setWaiver] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    useEffect(() => {
        fetch("/api/education/status").then((r) => r.json()).then(setStatus).catch(() => setStatus({ signedIn: false, member: false }));
    }, []);
    // A second click while the payment page is opening does nothing.
    const opening = useRef(false);
    const pay = async () => {
        if (opening.current) return;
        opening.current = true;
        setBusy(true);
        setError("");
        try {
            const r = await fetch("/api/education/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ waiver }) });
            const j = await r.json();
            if (j.url) return void (window.location.href = j.url);
            setError(j.error ?? "The payment page could not be opened.");
        } catch {
            setError("The payment page could not be opened.");
        }
        opening.current = false;
        setBusy(false);
    };
    const button = "inline-flex items-center gap-3 rounded-sm bg-white px-7 py-4 text-sm font-semibold text-black transition-colors hover:bg-[#e4e4e8] disabled:opacity-30";

    if (status?.member)
        return (
            <div>
                <p className="text-[15px]" style={{ color: UP }}>{tr("You are in the programme.")}</p>
                <Link href="/education/dashboard" className={`${button} mt-5`}>{tr("Open my dashboard →")}</Link>
            </div>
        );
    return (
        <div className="max-w-xl">
            {!compact && <>
                <p className="font-logo text-4xl font-extralight text-white">$1,249 <span className="text-base text-white/50">{tr("one-time")}</span></p>
                <p className="mt-2 text-[14px] text-white/55">{tr("Seven modules, two trade sessions a month, the private community and in-person events in Dubai, Paris and Nashville.")}</p>
            </>}
            {!SALES_OPEN ? (
                <div className={compact ? "" : "mt-6"}>
                    {/* Written in full: 04.01 is read as April 1 in the United States. */}
                    <p className="mb-5 text-[15px] text-white/80">{tr("Opens January 4, 2027")}</p>
                    <TellMe />
                </div>
            ) : status && !status.signedIn ? (
                <div className={compact ? "" : "mt-6"}>
                    <Link href={`/alturelock/login?next=${encodeURIComponent(back)}`} className={button}>{tr("Sign in to join →")}</Link>
                    <p className="mt-3 text-[12.5px] text-white/45">{tr("Your account keeps your access and your progress. No account yet? Create one on the same page.")}</p>
                </div>
            ) : (
                <div className={compact ? "" : "mt-6"}>
                    <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-white/75">
                        <input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} className="mt-1 accent-[#4DD0E1]" />
                        <span>I want access to start immediately after payment, and I acknowledge that I therefore lose my 14-day right of withdrawal for this digital content.</span>
                    </label>
                    <button type="button" disabled={!waiver || busy || !status} onClick={pay} className={`${button} mt-5`}>{busy ? "Opening…" : "Join the programme"} <span aria-hidden="true">→</span></button>
                    {error && <p className="mt-3 text-[13px]" style={{ color: DOWN }}>{error}</p>}
                    <p className="mt-3 text-[12px] text-white/40">Payment on Stripe&apos;s secure page; card details never reach this site. A partner code can be entered there. Education teaches a method and promises no trading result.</p>
                </div>
            )}
        </div>
    );
};

export default BuyEducation;
