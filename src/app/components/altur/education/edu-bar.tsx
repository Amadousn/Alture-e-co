"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Full screen for the whole learning page; Escape or the same button leaves it.
const FullScreen = () => {
    const [on, setOn] = useState(false);
    useEffect(() => {
        const sync = () => setOn(!!document.fullscreenElement);
        document.addEventListener("fullscreenchange", sync);
        return () => document.removeEventListener("fullscreenchange", sync);
    }, []);
    const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
    return (
        <button type="button" onClick={toggle} aria-label={on ? "Exit full screen" : "Full screen"} title={on ? "Exit full screen" : "Full screen"} className="text-white/55 transition-colors hover:text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
                {on ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
            </svg>
        </button>
    );
};
import { TRADE_LINK } from "./intro/course";
import { useEduTr } from "@/app/i18n/education-copy";
import { useLanguage } from "@/app/i18n/language-context";
import { useStudyClock } from "@/utils/education-activity";

const LINKS = [
    ["/", "Home"],
    ["/education/dashboard", "Academy"],
];

// A one-time suggestion to learn in full screen. Shown only where the browser supports it, and never again once closed.
const FULL_KEY = "alture-education:fullscreen-hint";
const FullScreenHint = () => {
    const tr = useEduTr();
    const [show, setShow] = useState(false);
    useEffect(() => {
        try {
            if (document.fullscreenEnabled && !document.fullscreenElement && !window.localStorage.getItem(FULL_KEY)) setShow(true);
        } catch {}
        const hide = () => document.fullscreenElement && setShow(false);
        document.addEventListener("fullscreenchange", hide);
        return () => document.removeEventListener("fullscreenchange", hide);
    }, []);
    const close = () => {
        setShow(false);
        try { window.localStorage.setItem(FULL_KEY, "1"); } catch {}
    };
    if (!show) return null;
    return (
        <div className="hidden md:block">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 md:px-6">
                <p className="text-[13px] text-white/80">{tr("The charts and exercises are easier to follow in full screen.")}</p>
                <button type="button" onClick={() => { close(); document.documentElement.requestFullscreen().catch(() => {}); }} className="whitespace-nowrap rounded-full border border-white/35 px-3.5 py-1 text-[12px] font-semibold text-white transition-colors hover:border-[#4DD0E1] hover:text-[#4DD0E1]">{tr("Go full screen")}</button>
                <button type="button" onClick={close} className="ml-auto text-[12px] text-white/45 hover:text-white">{tr("Not now")}</button>
            </div>
        </div>
    );
};

// The bar across the top of the learning pages: where you are, and how far along.
const EduBar = ({ percent }: { percent: number | null }) => {
    const tr = useEduTr();
    const { language, setLanguage } = useLanguage();
    const path = usePathname();
    useStudyClock();
    return (
        <header className="sticky top-0 z-40 bg-[#050607]/75 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center gap-x-3 md:gap-x-8 px-4 md:px-6 py-3">
                <Link href="/education" className="flex items-baseline gap-3 whitespace-nowrap">
                    <span className="font-logo text-xl font-extralight text-white">
                        Alture <span className="accent-light">&amp;</span> Co.
                    </span>
                    <span className="hidden text-[11px] uppercase tracking-[0.14em] text-white/55 md:inline">{tr("Education")}</span>
                </Link>
                <nav aria-label="Education" className="ml-auto flex items-center gap-x-4 md:ml-0 md:gap-x-6">
                    {LINKS.map(([href, text]) => (
                        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`nav-link ${href === "/" ? "!hidden md:!inline-flex" : ""} flex-shrink-0 text-xs font-medium uppercase tracking-[0.06em] ${path === href ? "is-active" : ""}`}>
                            {tr(text)}
                        </Link>
                    ))}
                    {/* A full page load, so that it works from inside the Introduction too. */}
                    <a href={TRADE_LINK} className="flex-shrink-0 whitespace-nowrap rounded-full border border-white/35 px-3.5 py-1.5 text-[12px] font-semibold tracking-wide text-white transition-colors hover:border-[#4DD0E1] hover:text-[#4DD0E1]">
                        {tr("Try a trade")}
                    </a>
                </nav>
                <div className="flex items-center gap-3 text-xs text-white/55 md:ml-auto">
                    <span className="flex items-center gap-1.5 font-medium" role="group" aria-label="Language">
                        {(["en", "fr"] as const).map((lang) => (
                            <button key={lang} type="button" onClick={() => setLanguage(lang)} aria-pressed={lang === "fr" ? language === "fr" : language !== "fr"} className={`uppercase transition-colors ${(lang === "fr") === (language === "fr") ? "text-white" : "text-white/40 hover:text-white"}`}>{lang}</button>
                        ))}
                    </span>
                    <span className="hidden md:flex"><FullScreen /></span>
                    {percent !== null && (
                        <>
                            <span className="hidden sm:inline">{tr("Introduction")}</span>
                            <span className="hidden h-[3px] w-24 overflow-hidden sm:block rounded-full bg-white/15" aria-hidden="true">
                                <span className="block h-full bg-accent transition-[width] duration-500" style={{ width: `${percent}%` }} />
                            </span>
                            <span className="tabular-nums text-white">{percent}%</span>
                        </>
                    )}
                </div>
            </div>
            <FullScreenHint />
        </header>
    );
};

export default EduBar;
