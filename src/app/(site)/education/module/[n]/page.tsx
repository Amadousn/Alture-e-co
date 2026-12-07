import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StartGate from "@/app/components/altur/education/start-gate";
import ModulePlayer from "@/app/components/altur/education/modules/player";
import BuyEducation from "@/app/components/altur/education/modules/buy";
import EduBar from "@/app/components/altur/education/edu-bar";
import { PROGRAMME } from "@/app/components/altur/education/modules/content";
import { signedInUser, stripe } from "@/integrations/billing";
import { FREE_MODULES, hasEducation } from "@/integrations/education";
import { paidModule } from "@/integrations/education-content";

export const metadata: Metadata = { title: "Module | Alture & Co. Education", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// A module's content is sent only to a member (or for a free module). Everyone else sees what it covers and how to join.
const ModulePage = async ({ params, searchParams }: { params: Promise<{ n: string }>; searchParams: Promise<{ preview?: string }> }) => {
    const n = Number((await params).n);
    const mod = PROGRAMME[n - 1];
    if (!Number.isInteger(n) || !mod) notFound();
    // On the owner's own computer (the local dev server) every module opens, so she can review them. Never on the live site.
    // Locally, ?preview=free shows what a visitor who has not joined sees.
    const dev = process.env.NODE_ENV === "development" && (await searchParams).preview !== "free";
    let member = dev;
    if (!member) {
        const user = await signedInUser();
        const api = stripe();
        if (user?.email && api) member = await hasEducation(api, user.id, user.email).catch(() => false);
    }
    // A member gets the full module from the private table; the public code only has the free part.
    if (member) {
        const full = dev ? mod : await paidModule(n);
        if (full) return <ModulePlayer mod={full} nextTitle={PROGRAMME[n]?.title ?? null} />;
        return (
            <div className="min-h-screen bg-black">
                <EduBar percent={null} />
                <div className="mx-auto max-w-2xl px-4 py-24 md:px-6">
                    <h1 className="font-logo !text-4xl !font-extralight !leading-[1.1] text-white">{mod.title}</h1>
                    <p className="mt-5 text-[16px] leading-relaxed text-white/60">This module could not be loaded right now. Your access is safe. Please reload the page in a moment.</p>
                    <Link href="/education/programme" className="mt-8 inline-block text-sm text-white/60 hover:text-white">← Programme</Link>
                </div>
            </div>
        );
    }
    // A free module: only its first half is sent to the browser; the rest is listed by title.
    if (FREE_MODULES.includes(n)) {
        const half = Math.ceil(mod.lessons.length / 2) - 1;
        const free = { ...mod, lessons: mod.lessons.slice(0, half), locked: mod.lessons.slice(half).map((l) => ({ title: l.title, summary: l.summary })) };
        return <StartGate known={!!(await signedInUser().catch(() => null))} line="Enter your email to open the free lessons of Module 1."><ModulePlayer mod={free} nextTitle={null} /></StartGate>;
    }
    return (
        <div className="min-h-screen bg-black">
            <EduBar percent={null} />
            <div className="mx-auto max-w-4xl px-4 py-16 md:px-6 md:py-24">
                <Link href="/education/programme" className="text-sm text-white/45 hover:text-white">← Programme</Link>
                <p className="mt-10 font-sans text-[12px] font-medium tabular-nums text-accent">Module {String(n).padStart(2, "0")} · members</p>
                <h1 className="mt-3 font-logo !text-4xl md:!text-6xl !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{mod.title}</h1>
                <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-white/60">{mod.line}</p>
                <ol className="mt-10 border-t border-white/15">
                    {mod.lessons.map((l, i) => (
                        <li key={l.title} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-white/15 py-4">
                            <span className="font-sans font-medium text-[12px] tabular-nums text-white/40">{String(i + 1).padStart(2, "0")}</span>
                            <span><span className="block text-[16px] text-white">{l.title}</span><span className="mt-0.5 block text-[14px] text-white/50">{l.summary}</span></span>
                        </li>
                    ))}
                </ol>
                <div className="mt-12" id="buy"><BuyEducation back={`/education/module/${n}`} /></div>
            </div>
        </div>
    );
};

export default ModulePage;
