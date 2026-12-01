import React from 'react';
import { Metadata } from "next";
import ConceptHome from '../components/home/concept-home';
import HomeProducts from '../components/home/home-products';
import { PROGRAMME } from '@/app/components/altur/education/modules/content';
import { toOutline } from '@/app/components/altur/education/modules/outline';
import Contact from '../components/altur/contact';
import { LaunchAnnouncement } from "@/app/components/home/launch";

const title = "Alture & Co. | Trading Software and Education";
const description = "AltureLock, the Trading Journal, TradingView indicators and a structured trading programme. Read-only on your exchange.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://www.altureandco.com",
    siteName: "Alture & Co.",
    images: [{ url: "/images/logo/alture-icon-512.png", width: 512, height: 512 }],
  },
  twitter: {
    card: "summary",
    title,
    description,
    images: ["/images/logo/alture-icon-512.png"],
  },
};

export default function Home() {
  return (
    <main>
      <ConceptHome />
      <LaunchAnnouncement />
      <HomeProducts programme={toOutline(PROGRAMME)} />
      <Contact />
    </main>
  )
}
