import { Metadata } from "next";
import ProductStory from "@/app/components/altur/alture-lock/product-story";
import { LaunchAnnouncement } from "@/app/components/home/launch";

export const metadata: Metadata = {
    title: "AltureLock | Alture & Co.",
    description: "Set your rules once. AltureLock checks them before, during and after every trade. Read-only: it never places a trade.",
};

// The public description of the product. Entering the product itself is a choice made on this page.
const AltureLockPage = () => (
    <>
        <ProductStory />
        <LaunchAnnouncement />
    </>
);

export default AltureLockPage;
