import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { wellingtonSuburbs, Suburb } from "@/data/suburbs";
import { ArrowRight } from "lucide-react";

const WellingtonMap = () => {
  const navigate = useNavigate();
  const [hoveredSuburb, setHoveredSuburb] = useState<Suburb | null>(null);
  const [activeSuburb, setActiveSuburb] = useState<string | null>(null);

  const handleSuburbClick = (suburb: Suburb) => {
    setActiveSuburb(suburb.id);
    setTimeout(() => {
      navigate(`/suburb/${suburb.id}`);
    }, 200);
  };

  // SVG map regions - stylized representation of Wellington suburbs
  const mapRegions = [
    { id: "karori", path: "M80,140 L140,100 L180,130 L160,180 L100,190 Z", cx: 130, cy: 150 },
    { id: "brooklyn", path: "M160,180 L180,130 L220,150 L240,200 L180,220 Z", cx: 195, cy: 175 },
    { id: "thorndon", path: "M180,80 L240,60 L280,90 L260,130 L200,120 Z", cx: 230, cy: 95 },
    { id: "wellington-central", path: "M200,120 L260,130 L280,170 L250,200 L210,180 Z", cx: 240, cy: 160 },
    { id: "te-aro", path: "M210,180 L250,200 L270,240 L220,260 L180,230 Z", cx: 225, cy: 225 },
    { id: "cuba-street", path: "M220,260 L270,240 L300,270 L280,310 L240,300 Z", cx: 260, cy: 275 },
    { id: "mt-victoria", path: "M280,170 L330,150 L360,200 L340,250 L290,230 Z", cx: 320, cy: 200 },
    { id: "oriental-bay", path: "M340,250 L380,220 L420,260 L400,310 L350,290 Z", cx: 380, cy: 270 },
    { id: "newtown", path: "M240,300 L280,310 L300,360 L260,390 L220,360 Z", cx: 265, cy: 345 },
    { id: "island-bay", path: "M220,360 L260,390 L270,450 L210,460 L180,420 Z", cx: 230, cy: 415 },
  ];

  const getSuburbForRegion = (id: string) => wellingtonSuburbs.find((s) => s.id === id);

  return (
    <section id="map" className="py-24 md:py-32 bg-secondary/30">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <span className="text-caption text-muted-foreground">Explore</span>
          <h2 className="text-headline">Shop by Suburb</h2>
          <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto">
            Discover merchandise inspired by Wellington's unique neighborhoods. Each suburb tells its own story through our curated collections.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Interactive Map */}
          <div className="relative aspect-square max-w-lg mx-auto w-full">
            <svg
              viewBox="0 0 500 500"
              className="w-full h-full"
              style={{ filter: "drop-shadow(0 10px 30px hsl(var(--foreground) / 0.1))" }}
            >
              {/* Background shape for Wellington */}
              <ellipse
                cx="250"
                cy="250"
                rx="200"
                ry="220"
                fill="hsl(var(--muted))"
                opacity="0.5"
              />

              {/* Water effect */}
              <ellipse
                cx="380"
                cy="280"
                rx="100"
                ry="150"
                fill="hsl(195, 40%, 85%)"
                opacity="0.4"
              />

              {/* Map regions */}
              {mapRegions.map((region) => {
                const suburb = getSuburbForRegion(region.id);
                if (!suburb) return null;

                const isHovered = hoveredSuburb?.id === region.id;
                const isActive = activeSuburb === region.id;

                return (
                  <g key={region.id}>
                    <path
                      d={region.path}
                      fill={isHovered || isActive ? suburb.color : "hsl(var(--card))"}
                      stroke={suburb.color}
                      strokeWidth={isHovered ? 3 : 1.5}
                      className="cursor-pointer transition-all duration-300"
                      style={{
                        filter: isHovered ? "brightness(1.1)" : "none",
                        transform: isHovered ? "scale(1.02)" : "scale(1)",
                        transformOrigin: `${region.cx}px ${region.cy}px`,
                      }}
                      onMouseEnter={() => setHoveredSuburb(suburb)}
                      onMouseLeave={() => setHoveredSuburb(null)}
                      onClick={() => handleSuburbClick(suburb)}
                    />
                    <text
                      x={region.cx}
                      y={region.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="pointer-events-none text-[10px] font-medium fill-current"
                      style={{
                        fill: isHovered || isActive ? "white" : "hsl(var(--foreground))",
                      }}
                    >
                      {suburb.name.split(" ").map((word, i) => (
                        <tspan key={i} x={region.cx} dy={i === 0 ? 0 : 12}>
                          {word}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              })}

              {/* Compass */}
              <g transform="translate(440, 60)">
                <circle cx="0" cy="0" r="25" fill="hsl(var(--card))" stroke="hsl(var(--border))" />
                <text x="0" y="5" textAnchor="middle" className="text-xs font-serif fill-current">
                  N
                </text>
                <path d="M0,-20 L0,-30" stroke="hsl(var(--foreground))" strokeWidth="2" />
              </g>
            </svg>
          </div>

          {/* Suburb Info Panel */}
          <div className="space-y-8">
            {hoveredSuburb ? (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <span className="text-caption text-muted-foreground">{hoveredSuburb.tagline}</span>
                  <h3 className="text-3xl md:text-4xl font-serif mt-2">{hoveredSuburb.name}</h3>
                </div>
                <p className="text-body-lg text-muted-foreground">{hoveredSuburb.description}</p>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {hoveredSuburb.productCount} products
                  </span>
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: hoveredSuburb.color }}
                  />
                </div>
                <button
                  onClick={() => handleSuburbClick(hoveredSuburb)}
                  className="group inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 text-sm tracking-wide hover:bg-charcoal transition-colors"
                >
                  Explore {hoveredSuburb.name}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <span className="text-caption text-muted-foreground">Interactive Map</span>
                  <h3 className="text-3xl md:text-4xl font-serif mt-2">Discover Wellington</h3>
                </div>
                <p className="text-body-lg text-muted-foreground">
                  Hover over any suburb on the map to learn more about its unique collection. Click to explore the merchandise inspired by that neighborhood.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {wellingtonSuburbs.slice(0, 4).map((suburb) => (
                    <button
                      key={suburb.id}
                      onClick={() => handleSuburbClick(suburb)}
                      className="text-left p-4 border border-border rounded hover:bg-muted transition-colors"
                    >
                      <div
                        className="w-3 h-3 rounded-full mb-2"
                        style={{ backgroundColor: suburb.color }}
                      />
                      <p className="text-sm font-medium">{suburb.name}</p>
                      <p className="text-xs text-muted-foreground">{suburb.productCount} products</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* All suburbs list */}
            <div className="pt-8 border-t border-border">
              <p className="text-caption text-muted-foreground mb-4">All Suburbs</p>
              <div className="flex flex-wrap gap-2">
                {wellingtonSuburbs.map((suburb) => (
                  <button
                    key={suburb.id}
                    onClick={() => handleSuburbClick(suburb)}
                    onMouseEnter={() => setHoveredSuburb(suburb)}
                    onMouseLeave={() => setHoveredSuburb(null)}
                    className="px-3 py-1.5 text-xs border border-border rounded-full hover:bg-muted transition-colors"
                  >
                    {suburb.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WellingtonMap;
