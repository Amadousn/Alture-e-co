"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/app/i18n/language-context";
import { useSession } from "@/utils/use-session";

// The three places a visitor goes on a phone, within reach of the thumb. The
// Cockpit tab leads to the real workspace only for someone who is logged in;
// everyone else gets the entry page, where the demo and the login are.
const MobileTabBar = () => {
    const path = usePathname();
    const { t } = useLanguage();
    const session = useSession();
    // Inside AltureLock the bar carries AltureLock's own rooms, so there is one menu, one Home and one Journal.
    const app = path.startsWith("/alturelock/") && path !== "/alturelock/login" && !path.startsWith("/alturelock/apercu");
    const demo = path.startsWith("/alturelock/demo");
    const base = demo ? "/alturelock/demo" : "/alturelock";
    const room = (id: string, href: string, label: string, icon: React.ReactNode) => ({ id, href, label, icon, active: path === href });
    const rooms = [
        room("home", `${base}/home`, "Home", <path d="M4 11.5L12 5l8 6.5M6.5 10v9h11v-9" />),
        room("terminal", demo ? base : `${base}/workspace`, "Terminal", <path d="M7 4v3M7 14v4M5 7h4v7H5zM17 6v3M17 16v3M15 9h4v7h-4z" />),
        room("journal", `${base}/journal`, "Journal", <><rect x="5.5" y="5" width="13" height="15" rx="2" /><path d="M5.5 9.5h13M9.5 5v4.5" /></>),
        ...(demo
            ? [room("leave", "/alturelock", "Leave demo", <path d="M10 5H5v14h5M10 12h10M16 8l4 4-4 4" />)]
            : [
                  room("plan", `${base}/rules`, "Plan", <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" /></>),
                  room("connections", `${base}/connections`, "Accounts", <path d="M9 15l6-6M11 7l1.5-1.5a4 4 0 0 1 6 6L17 13M13 17l-1.5 1.5a4 4 0 0 1-6-6L7 11" />),
              ]),
    ];
    const site = [
        { id: "home", href: "/", label: t.nav.home, active: !path.startsWith("/alturelock") && !path.startsWith("/education") && !path.startsWith("/indicators") && !path.startsWith("/journal"), icon: <path d="M4 11.5L12 5l8 6.5M6.5 10v9h11v-9" /> },
        { id: "education", href: "/education", label: t.nav.education, active: path.startsWith("/education"), icon: <path d="M3.5 9.5L12 5.5l8.5 4-8.5 4-8.5-4zM7 11.5v4.2c1.4 1.2 3.1 1.8 5 1.8s3.6-.6 5-1.8v-4.2" /> },
        { id: "cockpit", href: session.signedIn ? "/alturelock/workspace" : "/alturelock", label: t.mobile.cockpit, active: path.startsWith("/alturelock"), icon: <><path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" /><rect x="5.5" y="11" width="13" height="9" rx="2.2" /></> },
        { id: "journal", href: "/journal", label: t.nav.journal, active: path.startsWith("/journal"), icon: <><rect x="5.5" y="5" width="13" height="15" rx="2" /><path d="M5.5 9.5h13M9.5 5v4.5" /></> },
        { id: "indicators", href: "/indicators", label: t.nav.indicators, active: path.startsWith("/indicators"), icon: <path d="M4 19V5M4 19h16M8 15l3.5-4 3 2.5L19 8" /> },
    ];

    const tabs = app ? rooms : site;

    return (
        <nav aria-label={app ? "AltureLock" : "Main"} className={`${app ? "lg:hidden" : "min-[960px]:hidden"} fixed inset-x-0 bottom-0 z-[60] border-t border-white/[0.06] bg-black`} style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
            <ul className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
                {tabs.map((tab) => (
                    <li key={tab.id}>
                        <Link href={tab.href} aria-current={tab.active ? "page" : undefined} className={`relative flex h-[58px] flex-col items-center justify-center gap-1 whitespace-nowrap text-[11px] font-medium tracking-[-0.01em] transition-colors ${tab.active ? "text-accent" : "text-white/55"}`}>
                            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                {tab.icon}
                            </svg>
                            {tab.label === tab.label.toUpperCase() ? tab.label.charAt(0) + tab.label.slice(1).toLowerCase() : tab.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default MobileTabBar;
