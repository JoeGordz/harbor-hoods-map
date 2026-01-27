import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20">
      <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        {/* Content */}
        <div className="space-y-8 opacity-0 fade-in-up">
          <span className="text-caption text-muted-foreground">Spring/Summer 2025</span>
          <h1 className="text-display">
            Timeless
            <br />
            <span className="italic">Elegance</span>
          </h1>
          <p className="text-body-lg text-muted-foreground max-w-md">
            Discover our curated collection of thoughtfully designed pieces that transcend seasons and trends.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="#collections"
              className="group inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 text-sm tracking-wide hover:bg-charcoal transition-colors"
            >
              Explore Collection
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#new-arrivals"
              className="inline-flex items-center gap-3 border border-foreground px-8 py-4 text-sm tracking-wide hover:bg-muted transition-colors"
            >
              New Arrivals
            </a>
          </div>
        </div>

        {/* Image */}
        <div className="relative opacity-0 fade-in-up stagger-2">
          <div className="aspect-[3/4] lg:aspect-[4/5] overflow-hidden">
            <img
              src={heroImage}
              alt="Model wearing elegant cream and sage green outfit"
              className="w-full h-full object-cover image-hover"
            />
          </div>
          {/* Decorative element */}
          <div className="absolute -bottom-6 -left-6 w-32 h-32 border border-sage/30 -z-10" />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-0 fade-in-up stagger-4">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">Scroll</span>
        <div className="w-px h-8 bg-border" />
      </div>
    </section>
  );
};

export default Hero;
