import { Metadata } from "next";
import IndicatorsPage from "./indicators-page";

export const metadata: Metadata = {
    title: "Indicators | Alture & Co.",
    description: "The Alture & Co. TradingView indicators: Volume Profile + Footprint, Volume Profile + VWAP, Order Flow CVD, Volume Profile + FVG + MS, Trend Lines and Range.",
};

export default function Page() {
    return <IndicatorsPage />;
}
