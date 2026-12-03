import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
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

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-24 md:pt-32">
        <section className="container mx-auto px-6 py-16 md:py-24">
          <Button variant="link" asChild className="px-0 text-muted-foreground mb-8"><Link to={suburb?.city ? mapReturnUrl(suburb.city) : "/#map"}><ArrowLeft />Back to map</Link></Button>
          {loading ? <p role="status">Loading suburb…</p> : error ? <p role="alert">The suburb could not be loaded. Please try again.</p> : suburb ? <>
            <p className="text-caption text-muted-foreground mb-4">{suburb.city_name}</p>
            <h1 className="text-display mb-8">{suburb.name}</h1>
            {!isSuburbUnlocked(suburb.slug) ? <p className="text-subhead text-muted-foreground">Coming soon</p> : <div className="border-t border-border pt-8 mt-12">
              <h2 className="text-subhead mb-6">Products</h2>
              <div aria-label={`${suburb.name} products`} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8 min-h-48" />
            </div>}
          </> : <h1 className="text-headline">Suburb not found</h1>}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default SuburbPage;