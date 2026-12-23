import { Metadata } from "next";
import FrenchLayer from "@/app/i18n/french-layer";
import ReadingTheChart from "@/app/components/altur/education/intro/reading-the-chart";

export const metadata: Metadata = {
    title: "The Introduction | Alture & Co. Education",
    description: "The free Introduction to the Alture & Co. programme: from what Bitcoin is to a simulated trade on a real chart, learned by doing.",
};

const IntroductionPage = () => <FrenchLayer><ReadingTheChart /></FrenchLayer>;

export default IntroductionPage;
