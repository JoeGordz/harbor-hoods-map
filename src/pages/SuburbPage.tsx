import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import SuburbStreetGrid from "@/components/suburb/SuburbStreetGrid";
import { MAP_MAX_WIDTH } from "@/components/suburb/layout";
import { loadBoundaries, type BoundaryProperties } from "@/components/map/data";
import { isSuburbUnlocked, mapReturnUrl } from "@/components/map/config";

const SuburbPage = () => {
  const { suburbId } = useParams<{ suburbId: string }>();
  const [suburb, setSuburb] = useState<BoundaryProperties | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    loadBoundaries().then(({ suburbs }) => {
      if (active) { setSuburb(suburbs.features.find(f => f.properties.slug === suburbId)?.properties ?? null); setLoading(false); }
    }).catch(() => { if (active) { setError(true); setLoading(false); } });
    window.scrollTo(0, 0);
    return () => { active = false; };
  }, [suburbId]);

  const unlocked = !!suburb && isSuburbUnlocked(suburb.slug);
  const backTo = suburb?.city ? mapReturnUrl(suburb.city) : "/#map";

  return (
    <div className="min-h-screen" style={{ "--map-w": MAP_MAX_WIDTH } as React.CSSProperties}>
      <Header alignToMap={unlocked} />
      <main className="pt-16 md:pt-20">
        {unlocked && suburb ? <>
          {/* Banner: swap the gradient for the suburb photo (background-image) later */}
          <section className="relative flex h-[300px] items-end bg-gradient-to-br from-[#2b2f33] to-[#575d63] text-white md:h-[clamp(260px,34svh,420px)]" aria-label={`${suburb.name} banner`}>
            <div className="mx-auto w-full pb-6 md:max-w-[var(--map-w)] md:pb-8"><div className="px-6 md:px-[4.861%]">
              <Button variant="link" asChild className="mb-4 px-0 text-white/80 hover:text-white"><Link to={backTo}><ArrowLeft />Back to map</Link></Button>
              <p className="text-caption mb-3 text-white/70">{suburb.city_name}</p>
              <h1 className="font-title uppercase leading-[0.95] tracking-[0.01em] text-6xl md:text-8xl">{suburb.name}</h1>
            </div></div>
          </section>
          <SuburbStreetGrid suburbName={suburb.name} />
        </> : <section className="container mx-auto px-6 py-16 md:py-24">
          <Button variant="link" asChild className="px-0 text-muted-foreground mb-8"><Link to={backTo}><ArrowLeft />Back to map</Link></Button>
          {loading ? <p role="status">Loading suburb…</p> : error ? <p role="alert">The suburb could not be loaded. Please try again.</p> : suburb ? <>
            <p className="text-caption text-muted-foreground mb-4">{suburb.city_name}</p>
            <h1 className="font-title uppercase leading-[0.95] tracking-[0.01em] mb-8 text-6xl md:text-8xl">{suburb.name}</h1>
            <p className="mb-6 text-subhead text-muted-foreground">Coming soon</p>
            <Button asChild size="lg"><Link to={`/vote?suburb=${suburb.slug}`}>Click to vote</Link></Button>
          </> : <h1 className="text-headline">Suburb not found</h1>}
        </section>}
      </main>
      <Footer />
    </div>
  );
};

export default SuburbPage;
