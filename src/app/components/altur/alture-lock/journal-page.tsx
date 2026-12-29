"use client";

import Link from "next/link";
import { ScoreReveal, ShareStage, Compare } from "@/app/components/altur/journal/journal-cinema";
import { AccountWorkspace, ImportDemo } from "@/app/components/altur/journal/journal-workspace";
import { PLANS, PlanText, Product, screen } from "./pricing";
import { useTr } from "@/app/i18n/page-copy";

const JournalPage = () => {
    const tr = useTr();
    const journal = PLANS.find((p) => p.name === "Journal")!;
    const full = PLANS.find((p) => p.name === "AltureLock")!;
    return (
        <div className="bg-black">
            <style>{`@keyframes jp-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[style*=jp-in]{animation:none!important}}`}</style>

            {/* 1. The name, one way in, and the real Journal straight under it */}
            <section className="bg-black !pb-2 !pt-28 md:!pb-4 md:!pt-32">
                <div className="container mx-auto max-w-3xl px-4 text-center md:px-6">
                    <h1 className="font-logo !text-5xl !font-extralight !leading-[0.95] !tracking-[-0.02em] text-white sm:!text-6xl lg:!text-[80px]">Alture <span className="font-normal">Journal</span></h1>
                    <p className="mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-white/60 md:text-base">{tr("Every decision leaves a trace. Turn your trading history into a clearer understanding of your performance.")}</p>
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
                        <Link href="/alturelock/login?mode=signup" className="rounded-full bg-white px-6 py-3.5 text-sm font-medium text-black transition hover:bg-white/85">{tr("Create your free account")} →</Link>
                        <a href="#accounts" className="text-sm font-medium text-white/75 transition hover:text-white">{tr("Explore the Journal")} ↓</a>
                    </div>
                </div>
            </section>

            {/* 2. The real Journal, with its accounts */}
            <section id="accounts" className="scroll-mt-24 bg-black !pb-14 !pt-10 md:!pb-20 md:!pt-12">
                <div className="mx-auto max-w-[1440px] px-4 md:px-6">
                    <div className="mb-8">
                        <div>
                            <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("One Journal. Multiple accounts.")}<br /><span className="font-normal">{tr("Complete visibility.")}</span></h2>
                        </div>
                    </div>
                    <AccountWorkspace />
                    <p className="mt-3 text-[12px] text-white/35">{tr("Sample trades, not a real account.")}</p>
                </div>
            </section>

            {/* 1. Connect or import */}
            <section id="showcase" className="scroll-mt-24 bg-black !pt-16 md:!pt-24 !pb-14 md:!pb-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Your accounts,")}{" "}<span className="font-normal">{tr("in one place.")}</span></h2>
                        </div>
                        <p className="max-w-md text-[14px] text-white/50">{tr("A read-only API key where the exchange offers one. The platform's own history file where it does not. By hand for anything else.")}</p>
                    </div>
                    <ImportDemo />
                </div>
            </section>

            {/* 3. Alture Score */}
            <section className="bg-black !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">Alture <span className="font-normal">Score</span></h2>
                    <ScoreReveal />
                </div>
            </section>

            {/* 4. Share Studio */}
            <section id="share" className="scroll-mt-24 bg-black !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Your performance. Your story.")}{" "}<span className="font-normal">{tr("Your brand.")}</span></h2>
                    <ShareStage />
                </div>
            </section>

            {/* 5. Comparison */}
            <section className="bg-black !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Compare")}{" "}<span className="font-normal">{tr("before you choose.")}</span></h2>
                    <Compare journal={journal.monthly} full={full.monthly} />
                </div>
            </section>

            {/* 6. This product's own prices */}
            <section id="pricing" className="scroll-mt-16 bg-black !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">Alture <span className="font-normal">{tr("Prices")}</span></h2>
                    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
                        <div className="lg:col-span-7"><Product {...screen("Journal")} name="Journal" price={`$${journal.monthly}`} per={tr("/month")} /></div>
                        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5"><PlanText name="Free" /><PlanText name="Journal" /></div>
                    </div>
                    <p className="mt-10 text-[15px] text-white/65">{tr("The full Journal is also included in AltureLock, with the Terminal and all our indicators:")} ${full.monthly}{tr("/month")}. <Link href="/alturelock#pricing" className="border-b border-white/30 text-white hover:border-white">{tr("Compare every plan")}</Link></p>
                </div>
            </section>

            {/* 7. Final conversion */}
            <section className="relative overflow-hidden bg-black !py-20 md:!py-28">
                <div className="container relative mx-auto max-w-7xl px-4 text-center md:px-6">
                    <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Read your")}{" "}<span className="font-normal">{tr("own story.")}</span></h2>
                    <p className="mx-auto mt-6 max-w-lg text-[15px] text-white/55">{tr("The Journal is free with an account. Connect your exchange or add your trades, and see your own performance.")}</p>
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <Link href="/alturelock/login?mode=signup" className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8]">{tr("Create your free account")}</Link>
                        <Link href="/alturelock/login" className="border-b border-white/25 pb-0.5 text-sm text-white/70 transition-colors hover:border-white hover:text-white">{tr("Log in")}</Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default JournalPage;
