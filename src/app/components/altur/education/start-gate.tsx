"use client";

// The free Introduction asks for an email once, before "Decide" (reading a real chart); one field, then the lesson.
// Asked once per browser; a signed-in account is never asked.

import { useEffect, useState } from "react";
import EduBar from "./edu-bar";

const KEY = "alture-edu-email";

const StartGate = ({ children, known = false, skip = false, line = "Next, you read a real Bitcoin chart. Enter your email to continue, still free." }: { children: React.ReactNode; known?: boolean; skip?: boolean; line?: string }) => {
    const [open, setOpen] = useState<boolean | null>(known ? true : null);
    const [email, setEmail] = useState("");
    const [state, setState] = useState<"idle" | "busy" | "invalid" | "error">("idle");

    useEffect(() => {
        if (known) return;
        let has = false;
        try { has = !!localStorage.getItem(KEY); } catch {}
        setOpen(has);
    }, [known]);

    if (skip || open) return <>{children}</>;
    if (open === null) return <div className="min-h-screen bg-black" />;

    const send = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (state === "busy") return;
        const website = new FormData(event.currentTarget).get("website");
        setState("busy");
        try {
            const r = await fetch("/api/launch-list", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, website, source: "education-start" }) });
            if (!r.ok) return setState(r.status === 400 ? "invalid" : "error");
            try { localStorage.setItem(KEY, "1"); } catch {}
            setOpen(true);
        } catch {
            setState("error");
        }
    };

    return (
        <div className="min-h-screen bg-black">
            <EduBar percent={null} />
            <div className="mx-auto flex max-w-md flex-col px-4 pb-24 pt-20 md:pt-32">
                <h1 className="font-logo !text-[40px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">Keep <span className="font-normal">going.</span></h1>
                <p className="mt-5 text-[16px] leading-relaxed text-white/60">{line}</p>
                <form onSubmit={send} noValidate className="mt-8">
                    <label htmlFor="start-email" className="sr-only">Your email</label>
                    <input id="start-email" type="email" autoComplete="email" autoFocus placeholder="Your email" value={email}
                        onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
                        aria-invalid={state === "invalid"}
                        className="w-full !rounded-full !border-transparent !bg-white/[0.06] px-5 py-3.5 !text-[16px] !text-white placeholder:text-white/40 focus:!border-white/30" />
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="!absolute !-left-[9999px] !h-px !w-px" />
                    <button type="submit" disabled={state === "busy" || !email} className="mt-3 w-full rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] disabled:opacity-40">
                        {state === "busy" ? "Opening…" : <>Continue <span aria-hidden="true">→</span></>}
                    </button>
                    <p role={state === "invalid" || state === "error" ? "alert" : undefined} className={`mt-3 text-[13px] ${state === "invalid" || state === "error" ? "text-[#E955A8]" : "text-white/45"}`}>
                        {state === "invalid" ? "Please check the address." : state === "error" ? "This could not be saved. Please try again in a moment." : "We will email you the day Education opens. Nothing else."}
                    </p>
                </form>
            </div>
        </div>
    );
};

export default StartGate;
