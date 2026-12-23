"use client";

import { useEduTr } from "@/app/i18n/education-copy";
import { useState } from "react";

// Before the opening: one address, for one email on the day.
const TellMe = () => {
    const tr = useEduTr();
    const [email, setEmail] = useState("");
    const [state, setState] = useState<"idle" | "busy" | "done" | "error" | "invalid">("idle");
    const send = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (state === "busy") return;
        const website = new FormData(event.currentTarget).get("website");
        setState("busy");
        try {
            const r = await fetch("/api/launch-list", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, website }) });
            setState(r.ok ? "done" : r.status === 400 ? "invalid" : "error");
        } catch {
            setState("error");
        }
    };
    if (state === "done") return <p role="status" className="text-[15px] text-[#4DD0E1]">{tr("Noted. You will get one email on opening day.")}</p>;
    return (
        <form onSubmit={send} noValidate>
            <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="launch-email" className="sr-only">{tr("Your email")}</label>
                <input id="launch-email" type="email" autoComplete="email" placeholder={tr("Your email")} value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} className="min-w-0 flex-1 !rounded-full !border-transparent !bg-white/[0.06] px-5 py-3 !text-[16px] !text-white placeholder:text-white/40 focus:!border-white/30 sm:!text-sm" />
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="!absolute !-left-[9999px] !h-px !w-px" />
                <button type="submit" disabled={state === "busy" || !email} className="whitespace-nowrap rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] disabled:opacity-40">{tr("Tell me when it opens")}</button>
            </div>
            <p role={state === "invalid" || state === "error" ? "alert" : undefined} className={`mt-3 text-[13px] ${state === "invalid" || state === "error" ? "text-[#E955A8]" : "text-white/45"}`}>
                {tr(state === "invalid" ? "Please check the address." : state === "error" ? "This could not be saved. Please try again later." : "One email, on opening day. Nothing else.")}
            </p>
        </form>
    );
};

export default TellMe;
