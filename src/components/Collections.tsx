import { ArrowUpRight } from "lucide-react";
import collection1 from "@/assets/collection-1.jpg";
import collection2 from "@/assets/collection-2.jpg";
import collection3 from "@/assets/collection-3.jpg";

const collections = [
  {
    id: 1,
    name: "The Tailored Edit",
    description: "Structured silhouettes for modern sophistication",
    image: collection1,
    count: "24 pieces",
  },
  {
    id: 2,
    name: "Knit Essentials",
    description: "Luxurious textures meet everyday comfort",
    image: collection2,
    count: "18 pieces",
  },
  {
    id: 3,
    name: "The Silk Story",
    description: "Fluid elegance for effortless style",
    image: collection3,
    count: "16 pieces",
  },
];

const Collections = () => {
  return (
    <section id="collections" className="py-24 md:py-32">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-4">
            <span className="text-caption text-muted-foreground">Featured</span>
            <h2 className="text-headline">Our Collections</h2>
          </div>
          <a
            href="#"
            className="text-sm tracking-wide link-underline inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            View all collections
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Grid */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {collections.map((collection, index) => (
            <article
              key={collection.id}
              className="group cursor-pointer"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="aspect-[3/4] overflow-hidden mb-6 bg-muted">
                <img
                  src={collection.image}
                  alt={collection.name}
                  className="w-full h-full object-cover image-hover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl">{collection.name}</h3>
                  <ArrowUpRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </div>
                <p className="text-sm text-muted-foreground">{collection.description}</p>
                <span className="text-xs text-muted-foreground">{collection.count}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Collections;
