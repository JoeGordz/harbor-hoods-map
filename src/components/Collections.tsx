import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

// Unlocked suburbs only; keep in step with MAP_CONFIG.unlockedSuburbs.
const collections = [
  { slug: "island-bay", name: "Island Bay", count: 12 },
  { slug: "lyall-bay", name: "Lyall Bay", count: 12 },
  { slug: "strathmore-park", name: "Strathmore", count: 12 },
];

const Collections = () => {
  return (
    <section id="collections" className="scroll-mt-20 py-24 md:py-32">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div className="space-y-4">
            <span className="text-xs font-bold tracking-[0.14em] text-muted-foreground">FEATURED</span>
            <h2 className="font-title uppercase leading-[0.95] tracking-[0.01em] text-5xl md:text-7xl">Our Collections</h2>
          </div>
          <Link
            to="/#map"
            onClick={() => document.getElementById("map")?.scrollIntoView({ behavior: "smooth" })}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-foreground transition-opacity hover:opacity-60"
          >
            FIND YOUR SUBURB ON THE MAP
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid gap-6 md:grid-cols-3 md:gap-8">
          {collections.map(c => (
            <Link
              key={c.slug}
              to={`/suburb/${c.slug}`}
              onClick={() => window.scrollTo(0, 0)}
              className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2b2f33] to-[#575d63] p-6 text-white md:p-8"
              aria-label={`Shop ${c.name}`}
            >
              {/* Placeholder for the suburb photo: swap the gradient for a background image later */}
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-[0.14em] text-white/70">WELLINGTON</span>
                <ArrowUpRight className="h-5 w-5 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </div>
              <div>
                <h3 className="font-title text-5xl uppercase leading-[0.95] tracking-[0.01em] md:text-[clamp(2.5rem,4.6vw,4.75rem)]">{c.name}</h3>
                <div className="mt-4 flex items-center justify-between border-t border-white/30 pt-4 text-xs font-bold tracking-[0.14em]">
                  <span>{c.count} PRODUCTS</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">SHOP →</span>
                </div>
              </div>
              <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Collections;
