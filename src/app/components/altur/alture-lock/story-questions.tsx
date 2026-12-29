"use client";

import { useState } from "react";
import { useTr } from "@/app/i18n/page-copy";
import { GROUPS } from "./product-faq";

// The same questions and answers as the FAQ. On a computer the answer stands beside the list; on a phone it opens under its question.
const ALL = GROUPS.flatMap((group) => group.items);

const StoryQuestions = () => {
    const tr = useTr();
    const [open, setOpen] = useState(0);
    return (
        <section id="faq" className="scroll-mt-16 !py-20 lg:!py-32">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <h2 className="sr-only">{tr("Common questions.")}</h2>
                <div className="grid gap-x-20 lg:grid-cols-12">
                    <ul className="lg:col-span-6">
                        {ALL.map(([q, a], i) => (
                            <li key={q}>
                                <button type="button" aria-expanded={open === i} onClick={() => setOpen(i)} className={`block w-full py-2.5 text-left font-logo text-[19px] font-light leading-[1.3] transition-colors lg:py-[7px] lg:text-[22px] ${open === i ? "text-white" : "text-white/45 hover:text-white/80"}`}>{tr(q)}</button>
                                {open === i && <p className="pb-6 pt-1 text-[16px] leading-relaxed text-white/75 lg:hidden">{tr(a)}</p>}
                            </li>
                        ))}
                    </ul>
                    <div className="hidden lg:col-span-6 lg:block">
                        <p className="sticky top-[140px] pt-[7px] font-logo text-[24px] font-extralight leading-[1.5] text-white" aria-live="polite">{tr(ALL[open][1])}</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default StoryQuestions;
