"use client";

// The homepage's four products, then prices.
// Every visual is a real interface, and nothing shows
// invented results as if they belonged to a trader.

import Image from "next/image";
import Link from "next/link";
import { PLANS, Product, screen, Wordmark } from "@/app/components/altur/alture-lock/pricing";
import { EDUCATION_PRICE, MENTORSHIP_PRICE, usd } from "@/integrations/prices";
import type { OutlineModule } from "@/app/components/altur/education/modules/outline";
import { PLAIN } from "@/app/components/altur/education/modules/plain";
import JournalMobile from "./journal-mobile";
import { useTr } from "@/app/i18n/page-copy";
import { useEduTr } from "@/app/i18n/education-copy";
import IndicatorPrices from "./indicator-prices";
import { INDICATORS } from "@/app/(site)/indicators/indicators-explorer";

const title = "font-logo !text-[40px] md:!text-[64px] !font-extralight !leading-[0.98] !tracking-[-0.02em] text-white";

const Cta = ({ href, children, solid = true }: { href: string; children: React.ReactNode; solid?: boolean }) => (
    <Link href={href} className={`group inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-medium transition-colors ${solid ? "bg-white text-black hover:bg-[#e4e4e8]" : "border border-white/25 text-white hover:border-white"}`}>
        {children}
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
    </Link>
);

// A real screen, with nothing around it. On a phone, the part that reads instead of the whole computer screen made tiny.
const Plain = ({ src, alt, at }: { src: string; alt: string; at?: string }) => (
    <Image src={src} alt={alt} width={2400} height={1500} quality={90} sizes="(min-width: 1024px) 860px, (min-width: 640px) 100vw, 200vw" style={{ objectPosition: at }} className={`block w-full rounded-lg ${at ? "aspect-[4/5] object-cover sm:aspect-auto sm:h-auto" : "h-auto"}`} />
);

// ---------- AltureLock: the real terminal, full width, nothing around it ----------

const AltureLock = () => {
    const tr = useTr();
    return (
    <section className="bg-black !py-12 md:!py-16">
        <div className="container mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-4 md:px-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:order-2 lg:col-span-4">
                <h2 className="font-logo !text-[40px] md:!text-[56px] !font-extralight !leading-[1] !tracking-[-0.02em] text-white">Alture<span className="font-normal">Lock</span></h2>
                <p className="mt-6 text-[16px] leading-relaxed text-white/65">{tr("Your entry, your stop and your target on the chart. AltureLock watches them with your rules while the trade is open, and alerts you when one breaks.")}</p>
                <p className="mt-6 font-logo text-[34px] font-light tabular-nums text-white">${PLANS.find((p) => p.name === "AltureLock")!.monthly}<span className="ml-2 font-sans text-[14px] text-white/50">{tr("/ month")}</span></p>
                <p className="mt-1 text-[14px] text-white/50">{tr("Read-only: it never places a trade.")}</p>
                <div className="mt-7"><Cta href="/alturelock">{tr("Explore AltureLock")}</Cta></div>
            </div>
            <div className="lg:col-span-8">
                <Plain src="/images/prices/alturelock.jpg" alt="A Bitcoin trade on the AltureLock chart: entry, stop loss and take profit" at="100% top" />
                <p className="mt-3 text-xs text-white/40">{tr("Sample trade on past Bitcoin prices.")}</p>
            </div>
        </div>
    </section>
    );
};

// ---------- Trading Journal: the real journal, on labelled sample trades ----------

const Journal = () => {
    const tr = useTr();
    return (
    <section className="bg-black !py-12 md:!py-16">
        <div className="container mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-4 md:px-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
                <h2 className="font-logo !text-[40px] md:!text-[56px] !font-extralight !leading-[1] !tracking-[-0.02em] text-white">Alture <span className="font-normal">Journal</span></h2>
                <p className="mt-6 text-[16px] leading-relaxed text-white/65">{tr("Your trades on a calendar, with the total of each day and each week. Open a day to see its trades and write what happened.")}</p>
                <p className="mt-6 font-logo text-[34px] font-light tabular-nums text-white">${PLANS.find((p) => p.name === "Journal")!.monthly}<span className="ml-2 font-sans text-[14px] text-white/50">{tr("/ month")}</span></p>
                <p className="mt-1 text-[14px] text-white/50">{tr("Free if you enter your trades by hand.")}</p>
                <div className="mt-7"><Cta href="/journal">{tr("Explore the Journal")}</Cta></div>
            </div>
            <div className="lg:col-span-8">
                <div className="lg:hidden"><JournalMobile /></div>
                <div className="hidden lg:block"><Plain src="/images/prices/journal.jpg" alt="The Alture Journal calendar, with sample trades" /></div>
                <p className="mt-3 text-xs text-white/40">{tr("Sample trades.")}</p>
            </div>
        </div>
    </section>
    );
};

// ---------- Indicators: exact prices, then the real TradingView showcase ----------

const Indicators = () => {
    const tr = useTr();
    return (
    <section className="bg-black !py-12 md:!py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
            <h2 className={title}>Alture <span className="font-normal">{tr("Indicators")}</span></h2>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/65">{tr("Volume Profile, footprint and order flow on your own TradingView chart. Available now.")}</p>
            <div className="mt-10"><IndicatorPrices base="/indicators" /></div>
            <div className="mt-10"><Cta href="/indicators">{tr("See the indicators")}</Cta></div>
        </div>
    </section>
    );
};

// ---------- Education: what a lesson looks like, what is free, what you learn, two ways to join ----------

const Education = ({ PROGRAMME }: { PROGRAMME: OutlineModule[] }) => {
    const tr = useTr();
    const edu = useEduTr();
    return (
    <section className="bg-black !py-12 md:!py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
            <h2 className={title}>Alture <span className="font-normal">{tr("Education")}</span></h2>
            <div className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                    <Plain src="/images/prices/academy-progress.jpg" alt="The Academy, Progress page: what is done, the skills shown and the modules" at="42% top" />
                    <p className="mt-3 text-xs text-white/40">{tr("Your Academy, shown with a sample student.")}</p>
                </div>
                <div className="lg:col-span-4">
                    <p className="font-logo text-[30px] font-extralight leading-[1.15] text-white md:text-[34px]">{tr("Learn on real charts, from zero.")}</p>
                    <p className="mt-5 text-[16px] leading-relaxed text-white/65">{tr("Your own dashboard shows where you are, what you have learned and what comes next. You practise on real charts, without real money.")}</p>
                    <p className="mt-5 text-[16px] leading-relaxed text-white">{tr("The Introduction and the start of Module 1 are free.")}</p>
                    <div className="mt-7"><Cta href="/education/introduction">{tr("Start for free")}</Cta></div>
                </div>
            </div>

            <h3 className="mt-20 font-logo text-[30px] !font-extralight text-white md:text-[36px]">{tr("What you")} <span className="font-normal">{tr("learn")}</span></h3>
            <ul className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2">
                {PROGRAMME.map((m) => (
                    <li key={m.n}>
                        <p className="font-logo text-[23px] font-light leading-snug text-white">{edu(m.title)}</p>
                        <p className="mt-1 text-[15px] leading-relaxed text-white/55">{tr(PLAIN[m.n].short)}</p>
                    </li>
                ))}
            </ul>

            <div className="mt-20 grid gap-x-16 gap-y-12 md:grid-cols-2">
                <div>
                    <h3 className="font-logo text-[30px] !font-extralight text-white md:text-[36px]">{tr("The")} <span className="font-normal">{tr("programme")}</span></h3>
                    <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/65">{tr("At your own pace, with two live group sessions a month, the private community and events.")}</p>
                    <p className="mt-5 font-logo text-[34px] font-light tabular-nums text-white">{usd(EDUCATION_PRICE)}<span className="ml-2 font-sans text-[14px] text-white/50">{tr("once")}</span></p>
                    <Link href="/education" className="mt-4 inline-block border-b border-white/30 text-[15px] text-white hover:border-white">{tr("See the programme")}</Link>
                </div>
                <div>
                    <h3 className="font-logo text-[30px] !font-extralight text-white md:text-[36px]">{tr("Private")} <span className="font-normal">{tr("mentorship")}</span></h3>
                    <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/65">{tr("The same programme, one to one with a mentor who reviews your trades and your journal. By application.")}</p>
                    <p className="mt-5 font-logo text-[34px] font-light tabular-nums text-white">{usd(MENTORSHIP_PRICE)}<span className="ml-2 font-sans text-[14px] text-white/50">{tr("once")}</span></p>
                    <Link href="/education#mentorship" className="mt-4 inline-block border-b border-white/30 text-[15px] text-white hover:border-white">{tr("See the mentorship")}</Link>
                </div>
            </div>
        </div>
    </section>
    );
};

// ---------- Prices: each product as it looks, with what it costs ----------

const Prices = () => {
    const tr = useTr();
    const by = (n: string) => `$${PLANS.find((p) => p.name === n)!.monthly}`;
    const paid = INDICATORS.filter((x) => x.price > 0).map((x) => x.price);
    return (
        <section id="prices" className="scroll-mt-16 bg-black !py-12 md:!py-16">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <h2 className="font-logo !text-[40px] md:!text-[60px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">Alture <span className="font-normal">{tr("Prices")}</span></h2>
                <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
                        <Product {...screen("AltureLock")} name={<Wordmark />} price={by("AltureLock")} per={tr("/ month")} note={tr("The Journal, the Terminal and all our indicators, with your rules watched while you trade.")} href="/alturelock#pricing" />
                        <Product {...screen("Journal")} name="Journal" price={by("Journal")} per={tr("/ month")} note={tr("Free by hand")} href="/journal#pricing" />
                        <Product src="/images/alturelock/indicator-chart.jpg" alt="Volume Profile + Footprint on a Bitcoin chart in TradingView" position="right center" name={tr("Indicators")} price={`$${Math.min(...paid)} ${tr("to")} $${Math.max(...paid)}`} per={tr("/ month")} note={tr("Three are free")} href="/indicators" />
                        <Product src="/images/prices/education.jpg" alt="An exercise on a real Bitcoin chart in the Introduction" name={tr("Education")} price={usd(EDUCATION_PRICE)} per={tr("once")} note={tr("The Introduction is free")} href="/education" />
                </div>
                <p className="mt-10 text-[15px] text-white/65">{tr("Private Mentorship, one to one and by application:")} {usd(MENTORSHIP_PRICE)}, {tr("once")}. <Link href="/education#mentorship" className="border-b border-white/30 text-white hover:border-white">{tr("See the mentorship")}</Link></p>
                <p className="mt-3 text-xs text-white/40">{tr("Prices in US dollars. The Journal and AltureLock are shown with sample trades. Subscriptions can be cancelled at any time and run to the end of the paid period.")}</p>
            </div>
        </section>
    );
};

const HomeProducts = ({ programme }: { programme: OutlineModule[] }) => (
    <div id="what-we-offer">
        <style>{`@keyframes hp-in{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion: reduce){[style*=hp-in]{animation:none!important}}`}</style>
        <Education PROGRAMME={programme} />
        <Journal />
        <AltureLock />
        <Indicators />
        <Prices />
    </div>
);

export default HomeProducts;
