import Aoscompo from "@/utils/aos";
import NextTopLoader from 'nextjs-toploader';
import Footer from "../components/layout/footer";
import ScrollToTop from "../components/scroll-to-top";
import Header from "../components/layout/header";
import HashScrollFix from "../components/hash-scroll-fix";
import MobileTabBar from "../components/layout/mobile-tab-bar";
import "../glow.css";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Aoscompo>
      {/* Switches on the glow finish in glow.css. */}
      <div id="site" hidden />
      <Header />
      <NextTopLoader />
      {children}
      <Footer />
      <ScrollToTop />
      <HashScrollFix />
      <MobileTabBar />
    </Aoscompo>
  );
}
