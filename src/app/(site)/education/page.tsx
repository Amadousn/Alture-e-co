import { Metadata } from "next";
import EducationConcept from "../concept-education/education-concept";
import { FREE_MODULES } from "@/integrations/education";
import { PROGRAMME } from "@/app/components/altur/education/modules/content";
import { toOutline } from "@/app/components/altur/education/modules/outline";

export const metadata: Metadata = {
    title: "Education | Alture & Co.",
    description: "Stop watching videos. Start practising. Learn on real Bitcoin charts: read, decide, place a simulated trade, then see what really happened. The Introduction is free.",
};

// One public page for Education. FREE_MODULES is the real access rule, read on the server.
export default function EducationPage() {
    return <EducationConcept freeModules={FREE_MODULES} programme={toOutline(PROGRAMME)} />;
}
