import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Collections from "@/components/Collections";
import WellingtonRegionMap from "@/components/map/WellingtonRegionMap";
import VoteTeaser from "@/components/vote/VoteTeaser";
import About from "@/components/About";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";

const Index = () => {
  const { hash } = useLocation();
  useEffect(() => {
    // #map is scrolled by the map component once it is ready
    if (!hash || hash === "#map") return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [hash]);
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <WellingtonRegionMap />
        <Collections />
        <VoteTeaser />
        <About />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
