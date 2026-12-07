"use client";

import { useState, useEffect } from "react";
import BuyEducation from "./buy";
import { SALES_OPEN } from "@/utils/launch";

// What the free lessons leave open, and the module that teaches it. Titles as in the programme.
const NEXT = [
    ["How much to risk on each trade", "The rest of Module 1"],
    ["How to read the chart, and confirm it", "Reading the Chart · Order Flow & Confirmation"],
    ["When to enter, and when to stay out", "Strategy & Entries"],
    ["How to follow your own rules", "AltureLock: The Rule System"],
    ["How to go from practice to real trading", "Live Practice, Guided · Trading for Real"],
] as const;

// The screen after the last free lesson of Module 1.
const FreeEnd = ({ onBack }: { onBack: () => void }) => {
    const [seen, setSeen] = useState(false);
    useEffect(() => setSeen(true), []);
    return (
        <div className={`mx-auto max-w-6xl px-4 pb-28 pt-14 transition-opacity duration-700 motion-reduce:transition-none md:px-6 md:pt-24 ${seen ? "opacity-100" : "opacity-0"}`}>
            <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
                <div>
                    <h1 className="font-logo !text-[36px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white md:!text-[52px]">You know how to place a trade. <span className="font-normal">Now learn to be consistent.</span></h1>
                    <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/60">Placing the order is the easy part. This is what comes next:</p>
                    <ul className="mt-8 space-y-5">
                        {NEXT.map(([skill, where]) => (
                            <li key={skill}>
                                <p className="font-logo text-[20px] text-white md:text-[22px]">{skill}</p>
                                <p className="mt-0.5 text-[13px] text-white/45">{where}</p>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="self-start rounded-2xl bg-white/[0.035] p-6 md:p-8">
                    <p className="font-logo text-[22px] text-white">The full programme</p>
                    <p className="mt-3 text-[14px] leading-relaxed text-white/60">The rest of Module 1, six more modules, two trade sessions a month, the private community and in-person events in Dubai, Paris and Nashville.</p>
                    <p className="mt-7 font-logo text-[34px] font-extralight text-white">$1,249 <span className="font-sans text-sm font-normal text-white/50">one-time</span></p>
                    <div className="mt-5"><BuyEducation back="/education/module/1#buy" compact /></div>
                    {!SALES_OPEN && <p className="mt-6 text-[12px] leading-relaxed text-white/40">The programme teaches a method. It promises no trading result.</p>}
                </div>
            </div>
            <button type="button" onClick={onBack} className="mt-14 text-sm text-white/55 transition-colors hover:text-white">← Back to the lessons</button>
        </div>
    );
};

export default FreeEnd;
