"use client";

import Link from "next/link";
import { useEffect } from "react";

// Shown when a page fails to load. The visitor can retry, or go back home; nothing is lost.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("page error", error.digest ?? ""); }, [error]);
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-black px-4 pb-20 pt-36">
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(45% 50% at 85% 20%, rgba(233,85,168,0.12), transparent 70%)" }} />
      <div className="relative mx-auto w-full max-w-3xl">
        <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/45">Something went wrong</p>
        <p role="heading" aria-level={1} className="mt-4 font-logo text-[44px] font-extralight leading-[1.05] tracking-[-0.02em] text-white md:text-[60px]">
          This page <span style={{ color: "#E955A8" }}>didn&apos;t load.</span>
        </p>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/55">It&apos;s on our side. Try again in a moment.</p>
        <div className="mt-9 flex flex-wrap items-center gap-6">
          <button type="button" onClick={reset} className="rounded-md bg-white px-6 py-3 text-[14px] font-medium text-black transition-colors hover:bg-white/85">Try again</button>
          <Link href="/" className="text-[14px] text-white/70 underline underline-offset-4 hover:text-white">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
