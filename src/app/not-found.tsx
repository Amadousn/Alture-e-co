import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Alture & Co.",
};

// Same look as the homepage hero: a quiet label, a light headline, two clear ways back.
const NotFound = () => (
  <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-black px-4 pb-20 pt-36">
    <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(45% 50% at 85% 20%, rgba(77,208,225,0.12), transparent 70%)" }} />
    <div className="relative mx-auto w-full max-w-3xl">
      <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/45">Error 404</p>
      <p role="heading" aria-level={1} className="mt-4 font-logo text-[44px] font-extralight leading-[1.05] tracking-[-0.02em] text-white md:text-[60px]">
        This page <span style={{ color: "#4DD0E1" }}>isn&apos;t here.</span>
      </p>
      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/55">The link may be old, or the address may have a typo.</p>
      <div className="mt-9 flex flex-wrap items-center gap-6">
        <Link href="/" className="rounded-md bg-white px-6 py-3 text-[14px] font-medium text-black transition-colors hover:bg-white/85">Back to home →</Link>
        <Link href="/contact" className="text-[14px] text-white/70 underline underline-offset-4 hover:text-white">Contact us</Link>
      </div>
    </div>
  </section>
);

export default NotFound;
