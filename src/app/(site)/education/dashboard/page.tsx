import { Metadata } from "next";
import { Suspense } from "react";
import Academy, { AcademyModule } from "@/app/components/altur/education/academy/academy";
import { PROGRAMME } from "@/app/components/altur/education/modules/content";
import { signedInUser, stripe } from "@/integrations/billing";
import { FREE_MODULES, hasEducation } from "@/integrations/education";

export const metadata: Metadata = {
    title: "Academy | Alture & Co. Education",
    description: "Your Alture & Co. Academy: where you are, what you have shown, and what comes next.",
    robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

// Only lessons this visitor may open are described in detail (step titles, recaps).
// A locked lesson leaves the server as its title only.
const DashboardPage = async ({ searchParams }: { searchParams: Promise<{ preview?: string }> }) => {
    const dev = process.env.NODE_ENV === "development" && (await searchParams).preview !== "free";
    let member = dev;
    let name: string | null = null;
    const user = await signedInUser().catch(() => null);
    if (user) {
        const meta = (user as { user_metadata?: Record<string, unknown> }).user_metadata ?? {};
        name = (typeof meta.display_name === "string" && meta.display_name) || (typeof meta.name === "string" && meta.name) || null;
    }
    if (!member && user?.email) {
        const api = stripe();
        if (api) member = await hasEducation(api, user.id, user.email).catch(() => false);
    }
    const modules: AcademyModule[] = PROGRAMME.map((mod) => {
        const free = FREE_MODULES.includes(mod.n);
        const open = member ? mod.lessons.length : free ? Math.ceil(mod.lessons.length / 2) - 1 : 0;
        return {
            n: mod.n,
            title: mod.title,
            line: mod.line,
            lessons: mod.lessons.map((l, i) =>
                i < open
                    ? {
                          title: l.title,
                          open: true,
                          steps: l.steps.map((s) => ({ kind: s.kind, title: s.title })),
                          recap: (() => {
                              const r = l.steps.find((s) => s.kind === "recap");
                              return r && r.kind === "recap" ? { learned: r.learned, terms: r.terms } : null;
                          })(),
                      }
                    : { title: l.title, open: false, steps: [], recap: null },
            ),
        };
    });
    return <Suspense><Academy member={member} name={name} modules={modules} /></Suspense>;
};

export default DashboardPage;
