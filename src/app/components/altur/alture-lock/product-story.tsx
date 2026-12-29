"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTr } from "@/app/i18n/page-copy";
import { useLanguage } from "@/app/i18n/language-context";
import { DEMO_OPEN } from "@/utils/launch";
import { useSession } from "@/utils/use-session";
import Pricing from "./pricing";
import StoryQuestions from "./story-questions";

const heading = "font-logo !text-[38px] sm:!text-[52px] lg:!text-[72px] !font-extralight !leading-[1.02] !tracking-[-0.025em] text-white";
const words = "font-logo text-[17px] lg:text-[20px] font-light leading-[1.5] text-white/70";
const button = "inline-block rounded-full bg-white px-7 py-3.5 text-[15px] font-medium text-black transition-colors hover:bg-[#e4e4e8]";

// Our two colours as light behind the product. The page itself is a very dark blue, not flat black.
const light = {
    top: "radial-gradient(52% 46% at 12% 46%, rgba(77,208,225,0.34), transparent 72%), radial-gradient(50% 46% at 90% 62%, rgba(233,85,168,0.28), transparent 72%)",
    end: "radial-gradient(60% 70% at 22% 100%, rgba(77,208,225,0.30), transparent 72%), radial-gradient(60% 70% at 84% 100%, rgba(233,85,168,0.26), transparent 72%)",
    low: "radial-gradient(50% 44% at 88% 48%, rgba(77,208,225,0.27), transparent 72%), radial-gradient(48% 44% at 10% 66%, rgba(233,85,168,0.22), transparent 72%)",
};

// The product itself. It comes forward as the visitor scrolls. On a phone the part that reads is shown, not the whole screen made tiny.
const Screen = ({ src, alt, position = "left top", priority = false, phone }: { src: string; phone?: string; alt: string; position?: string; priority?: boolean }) => {
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const node = box.current;
        if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let frame = 0;
        const read = () => {
            frame = 0;
            const top = node.parentElement!.getBoundingClientRect().top;
            const k = Math.min(1, Math.max(0, 1 - (top - window.innerHeight * 0.08) / (window.innerHeight * 0.6)));
            node.style.transform = `scale(${0.9 + 0.1 * k})`;
        };
        const move = () => { if (!frame) frame = requestAnimationFrame(read); };
        read();
        window.addEventListener("scroll", move, { passive: true });
        window.addEventListener("resize", move);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", move);
            window.removeEventListener("resize", move);
        };
    }, []);
    return (
        <div className="mx-auto max-w-[1560px] px-3 lg:px-8">
            <div ref={box} className="relative aspect-[4/5] w-full origin-top overflow-hidden rounded-[14px] shadow-[0_50px_140px_rgba(0,0,0,0.55)] will-change-transform sm:aspect-[3060/1734] lg:rounded-[22px]">
                <Image src={src} alt={alt} fill priority={priority} quality={90} sizes="(max-width: 640px) 200vw, 1560px" className={`object-cover ${phone ? "hidden sm:block" : ""}`} style={{ objectPosition: position }} />
                {phone && <Image src={phone} alt={alt} fill quality={90} sizes="100vw" className="object-cover object-top sm:hidden" />}
            </div>
        </div>
    );
};

const ProductStory = () => {
    const tr = useTr();
    const { t } = useLanguage();
    const session = useSession();
    const enter = session.signedIn === true ? { href: "/alturelock/workspace", text: t.entry.enter } : DEMO_OPEN ? { href: "/alturelock/demo", text: t.entry.explore } : { href: "/#contact", text: tr("Request access") };

    return (
        <div className="bg-[#06080d] [&_section]:!bg-[#06080d]">
            <section className="!pb-20 !pt-[120px] lg:!pb-32 lg:!pt-[150px]" style={{ backgroundImage: light.top }}>
                <div className="container mx-auto grid max-w-7xl gap-x-14 gap-y-6 px-4 md:px-6 lg:grid-cols-12 lg:items-end">
                    <h1 className="font-logo !text-[58px] sm:!text-[84px] lg:col-span-7 lg:!text-[112px] !font-extralight !leading-[0.95] !tracking-[-0.03em] text-white">
                        Alture<span className="font-normal">Lock</span>
                    </h1>
                    <div className="lg:col-span-5">
                        <p className={`max-w-[24em] ${words}`}>{tr("Set your rules once. AltureLock checks them before, during and after every trade.")}</p>
                        <Link href={enter.href} className={`mt-6 ${button}`}>{enter.text}</Link>
                    </div>
                </div>
                <div className="mt-10 lg:mt-14"><Screen priority src="/images/alturelock/terminal-dec.jpg" phone="/images/alturelock/terminal-phone-dec.jpg" alt="The AltureLock terminal: markets, the Bitcoin chart with an open trade, and the state of the next trade" position="61.6% top" /></div>
                <p className="container mx-auto mt-5 max-w-7xl px-4 text-[13px] text-white/60 md:px-6">{tr("Real prices, simulated trade.")}</p>
            </section>

            {/* The terminal's own alarm, set off by a rule on a real candle close. A phone sees the phone version of the same screen. */}
            <section className="!py-20 lg:!py-32">
                <div className="container mx-auto grid max-w-7xl gap-x-14 gap-y-5 px-4 md:px-6 lg:grid-cols-12 lg:items-end">
                    <h2 className={`${heading} lg:col-span-7`}>{tr("A rule breaks.")}<br /><span className="font-normal">{tr("You know at once.")}</span></h2>
                    <p className={`lg:col-span-5 ${words}`}>{tr("The alarm sounds and says which rule. You look at the chart, and you decide.")}</p>
                </div>
                <div className="mt-10 lg:mt-14"><Screen src="/images/alturelock/alarm-dec.jpg" phone="/images/alturelock/alarm-phone-dec.jpg" alt="An alarm in the AltureLock terminal: the structure rule is broken by a candle close" /></div>
                <p className="container mx-auto mt-5 max-w-7xl px-4 text-[13px] text-white/60 md:px-6">{tr("Real prices, simulated trade.")}</p>
            </section>

            <section className="!py-20 lg:!py-32" style={{ backgroundImage: light.low }}>
                <div className="container mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-10 gap-y-5 px-4 md:px-6">
                    <h2 className={heading}>{tr("Then the journal")}<br /><span className="font-normal">{tr("tells you the truth.")}</span></h2>
                    <Link href="/journal" className="font-logo text-[17px] font-light text-white/70 transition-colors hover:text-white lg:text-[20px]">{tr("See the Journal")} →</Link>
                </div>
                <div className="mt-10 lg:mt-14"><Screen src="/images/alturelock/journal-dec.jpg" alt="The Alture Journal with sample trades: the calendar of December, the equity curve and the measures" /></div>
                <p className="container mx-auto mt-5 max-w-7xl px-4 text-[13px] text-white/60 md:px-6">{tr("Sample trades, not a real account.")}</p>
            </section>

            <section id="security" className="scroll-mt-24 !py-24 lg:!py-44">
                <div className="container mx-auto grid max-w-7xl gap-x-14 gap-y-8 px-4 md:px-6 lg:grid-cols-12 lg:items-end">
                    <h2 className={`${heading} lg:col-span-7`}>{tr("It reads your trades.")}<br /><span className="font-normal">{tr("It never touches them.")}</span></h2>
                    <div className={`lg:col-span-5 ${words}`}>
                        <p>{tr("No order, no transfer, no withdrawal. A key that can do more than read is refused.")}</p>
                        <p className="mt-4 font-sans text-[14px] leading-relaxed text-white/45">{tr("TopstepX is the one exception: its keys cannot be limited to reading, and AltureLock only reads with them.")}</p>
                    </div>
                </div>
            </section>

            <Pricing />
            <StoryQuestions />

            <section className="!pb-36 !pt-16 lg:!pb-56 lg:!pt-28" style={{ backgroundImage: light.end }}>
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className={heading}>{tr("Trade with your rules")} <span className="font-normal">{tr("locked in.")}</span></h2>
                    <Link href={enter.href} className={`mt-9 ${button}`}>{enter.text}</Link>
                </div>
            </section>
        </div>
    );
};

export default ProductStory;
