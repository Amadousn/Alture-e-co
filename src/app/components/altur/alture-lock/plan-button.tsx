"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTr } from "@/app/i18n/page-copy";
import { LAUNCH_DATE, SALES_OPEN } from "@/utils/launch";

// Opens Stripe's payment page for a plan; a visitor signs in first.
const PlanButton = ({ plan, yearly, className, children }: { plan: string; yearly: boolean; className: string; children: React.ReactNode }) => {
    const tr = useTr();
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    // A second click while the payment page is opening does nothing.
    const opening = useRef(false);
    const go = async () => {
        if (opening.current) return;
        opening.current = true;
        setBusy(true);
        setError("");
        try {
            const res = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, interval: yearly ? "yearly" : "monthly" }) });
            const json = await res.json();
            if (res.status === 401) return router.push("/alturelock/login");
            if (!res.ok || !json.url) throw new Error(json.error ?? tr("The payment page could not be opened. Try again."));
            window.location.assign(json.url);
        } catch (e) {
            setError(e instanceof Error ? e.message : tr("The payment page could not be opened. Try again."));
            setBusy(false);
            opening.current = false;
        }
    };
    if (!SALES_OPEN) return <span className={`${className} cursor-default opacity-60`}>{tr("Opens")} {LAUNCH_DATE}</span>;
    return (
        <>
            <button type="button" onClick={go} disabled={busy} className={className}>
                {busy ? tr("Opening…") : children}
            </button>
            {error && <p role="alert" className="mt-2 text-xs text-[#E955A8]">{error}</p>}
        </>
    );
};

export default PlanButton;
