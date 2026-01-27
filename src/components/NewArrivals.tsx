import { ArrowUpRight } from "lucide-react";
import newArrival1 from "@/assets/new-arrival-1.jpg";
import newArrival2 from "@/assets/new-arrival-2.jpg";
import newArrival3 from "@/assets/new-arrival-3.jpg";
import newArrival4 from "@/assets/new-arrival-4.jpg";

const products = [
  {
    id: 1,
    name: "Cashmere Polo Sweater",
    price: "$285",
    image: newArrival1,
    color: "Oatmeal",
  },
  {
    id: 2,
    name: "Wide Leg Trousers",
    price: "$195",
    image: newArrival2,
    color: "Terracotta",
  },
  {
    id: 3,
    name: "Oversized Linen Shirt",
    price: "$165",
    image: newArrival3,
    color: "Sage",
  },
  {
    id: 4,
    name: "Structured Wool Coat",
    price: "$425",
    image: newArrival4,
    color: "Charcoal",
  },
];

const NewArrivals = () => {
  return (
    <section id="new-arrivals" className="py-24 md:py-32 bg-secondary/50">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-4">
            <span className="text-caption text-muted-foreground">Just In</span>
            <h2 className="text-headline">New Arrivals</h2>
          </div>
          <a
            href="#"
            className="text-sm tracking-wide link-underline inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            Shop all new arrivals
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {products.map((product) => (
            <article key={product.id} className="group cursor-pointer">
              <div className="aspect-[3/4] overflow-hidden mb-4 bg-muted">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover image-hover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="space-y-1">
                <h3 className="font-medium text-sm md:text-base truncate">{product.name}</h3>
                <p className="text-xs text-muted-foreground">{product.color}</p>
                <p className="text-sm">{product.price}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
