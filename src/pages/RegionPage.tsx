import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Import product images
import product1 from "@/assets/suburb-product-1.jpg";
import product2 from "@/assets/suburb-product-2.jpg";
import product3 from "@/assets/suburb-product-3.jpg";
import product4 from "@/assets/suburb-product-4.jpg";
import product5 from "@/assets/suburb-product-5.jpg";
import product6 from "@/assets/suburb-product-6.jpg";

const productImages = [product1, product2, product3, product4, product5, product6];

interface Region {
  id: string;
  name: string;
  tagline: string;
  description: string;
  color: string;
  productCount: number;
}

const regionsData: Record<string, Region> = {
  wellington: {
    id: "wellington",
    name: "Wellington",
    tagline: "Capital City Style",
    description: "The heart of New Zealand's capital. Bold, creative, and cosmopolitan. Discover styles as diverse as the city itself.",
    color: "rgb(0, 180, 240)",
    productCount: 24,
  },
  porirua: {
    id: "porirua",
    name: "Porirua",
    tagline: "Harbour Living",
    description: "Where culture meets the coast. Pacific influences blend with suburban comfort in this vibrant northern gateway.",
    color: "rgb(220, 50, 50)",
    productCount: 18,
  },
  "lower-hutt": {
    id: "lower-hutt",
    name: "Lower Hutt",
    tagline: "Valley Vibes",
    description: "From riverside trails to urban centers. A perfect blend of outdoor adventure and community spirit.",
    color: "rgb(50, 180, 80)",
    productCount: 20,
  },
};

interface ProductCardProps {
  name: string;
  price: string;
  color: string;
  image: string;
}

const ProductCard = ({ name, price, color, image }: ProductCardProps) => (
  <article className="group cursor-pointer">
    <div className="aspect-[3/4] overflow-hidden mb-4 bg-muted">
      <img
        src={image}
        alt={name}
        className="w-full h-full object-cover image-hover group-hover:scale-105 transition-transform duration-700"
      />
    </div>
    <div className="space-y-1">
      <h3 className="font-medium text-sm md:text-base truncate">{name}</h3>
      <p className="text-xs text-muted-foreground">{color}</p>
      <p className="text-sm">{price}</p>
    </div>
  </article>
);

const RegionPage = () => {
  const { regionId } = useParams<{ regionId: string }>();
  const region = regionId ? regionsData[regionId] : null;

  if (!region) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-serif">Region not found</h1>
          <Link to="/" className="inline-flex items-center gap-2 text-sm link-underline">
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  // Generate products for this region
  const colors = ["Cream", "Charcoal", "Sage", "Terracotta", "Navy", "Oatmeal"];
  const items = [
    "Cotton T-Shirt",
    "Linen Trousers",
    "Wool Coat",
    "Cashmere Sweater",
    "Canvas Jacket",
    "Silk Blouse",
    "Denim Jeans",
    "Knit Cardigan",
    "Oxford Shirt",
    "Merino Pullover",
    "Chino Pants",
    "Leather Belt",
  ];

  const products = Array.from({ length: region.productCount }, (_, i) => ({
    id: `${region.id}-${i + 1}`,
    name: `${region.name} ${items[i % items.length]}`,
    price: `$${Math.floor(95 + (i * 17) % 250)}`,
    color: colors[i % colors.length],
    image: productImages[i % productImages.length],
  }));

  const otherRegions = Object.values(regionsData).filter((r) => r.id !== region.id);

  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-20">
        {/* Hero Section */}
        <section
          className="relative py-24 md:py-32"
          style={{
            background: `linear-gradient(135deg, hsl(var(--background)) 0%, ${region.color}15 100%)`,
          }}
        >
          <div className="container mx-auto px-6">
            <Link
              to="/#map"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to map
            </Link>

            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-caption text-muted-foreground">{region.tagline}</span>
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: region.color }}
                />
              </div>
              <h1 className="text-display mb-6">{region.name}</h1>
              <p className="text-body-lg text-muted-foreground max-w-xl">
                {region.description}
              </p>
              <div className="mt-8 flex items-center gap-6">
                <span className="text-sm">
                  <strong>{region.productCount}</strong> products
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground">Greater Wellington, New Zealand</span>
              </div>
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  name={product.name}
                  price={product.price}
                  color={product.color}
                  image={product.image}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Explore Other Regions */}
        <section className="py-16 md:py-24 bg-secondary/30">
          <div className="container mx-auto px-6">
            <div className="flex items-end justify-between mb-12">
              <div>
                <span className="text-caption text-muted-foreground">Continue Exploring</span>
                <h2 className="text-headline mt-2">Other Regions</h2>
              </div>
              <Link
                to="/#map"
                className="hidden md:inline-flex items-center gap-2 text-sm link-underline"
              >
                View map
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {otherRegions.map((otherRegion) => (
                <Link
                  key={otherRegion.id}
                  to={`/region/${otherRegion.id}`}
                  className="group p-6 bg-card border border-border rounded hover:border-foreground/20 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: otherRegion.color }}
                    />
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="font-serif text-xl mb-2">{otherRegion.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{otherRegion.tagline}</p>
                  <span className="text-xs text-muted-foreground">
                    {otherRegion.productCount} products
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default RegionPage;
