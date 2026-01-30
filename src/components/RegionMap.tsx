import { useState } from "react";
import { useNavigate } from "react-router-dom";
import mapImage from "@/assets/widest-map.png";

interface Region {
  id: string;
  name: string;
  color: string;
  glowColor: string;
  // SVG polygon points as percentage coordinates (x%, y%)
  path: string;
}

const regions: Region[] = [
  {
    id: "wellington",
    name: "Wellington",
    color: "rgb(0, 180, 240)", // Blue
    glowColor: "rgba(0, 180, 240, 0.6)",
    // Wellington region - left side with blue border
    path: "M 5% 52% L 8% 45% L 12% 38% L 18% 32% L 22% 28% L 28% 22% L 33% 18% L 38% 15% L 42% 14% L 44% 16% L 45% 22% L 44% 28% L 42% 35% L 41% 42% L 42% 48% L 44% 52% L 47% 55% L 50% 58% L 52% 62% L 52% 68% L 50% 75% L 46% 82% L 40% 88% L 34% 94% L 28% 98% L 22% 98% L 16% 95% L 12% 90% L 8% 82% L 5% 72% L 4% 62% Z",
  },
  {
    id: "porirua",
    name: "Porirua",
    color: "rgb(220, 50, 50)", // Red
    glowColor: "rgba(220, 50, 50, 0.6)",
    // Porirua region - top middle with red border
    path: "M 42% 14% L 45% 10% L 48% 6% L 52% 3% L 56% 2% L 60% 3% L 62% 6% L 63% 10% L 62% 15% L 60% 20% L 58% 25% L 56% 32% L 54% 38% L 52% 42% L 50% 45% L 48% 48% L 46% 50% L 44% 52% L 42% 48% L 41% 42% L 42% 35% L 44% 28% L 45% 22% L 44% 16% Z",
  },
  {
    id: "lower-hutt",
    name: "Lower Hutt",
    color: "rgb(50, 180, 80)", // Green
    glowColor: "rgba(50, 180, 80, 0.6)",
    // Lower Hutt region - right side with green border
    path: "M 56% 32% L 60% 28% L 65% 24% L 70% 20% L 76% 18% L 82% 18% L 88% 22% L 92% 28% L 95% 36% L 96% 45% L 95% 55% L 92% 65% L 88% 75% L 82% 85% L 75% 92% L 68% 96% L 60% 98% L 54% 95% L 50% 88% L 48% 80% L 50% 72% L 52% 65% L 52% 58% L 54% 52% L 54% 45% L 54% 38% Z",
  },
];

const RegionMap = () => {
  const navigate = useNavigate();
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  const handleRegionClick = (region: Region) => {
    navigate(`/region/${region.id}`);
  };

  return (
    <section id="map" className="relative w-full overflow-hidden bg-background">
      <div className="relative w-full">
        {/* Base Map Image */}
        <div 
          className="relative w-full transition-all duration-500 ease-out"
          style={{
            filter: hoveredRegion ? "brightness(0.7)" : "brightness(1)",
          }}
        >
          <img
            src={mapImage}
            alt="Wellington Region Map"
            className="w-full h-auto block"
          />
        </div>

        {/* SVG Overlay for Interactive Regions */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ pointerEvents: "none" }}
        >
          <defs>
            {/* Glow filters for each region */}
            {regions.map((region) => (
              <filter
                key={`filter-${region.id}`}
                id={`glow-${region.id}`}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            ))}
          </defs>

          {regions.map((region) => {
            const isHovered = hoveredRegion === region.id;

            return (
              <g key={region.id}>
                {/* Highlight overlay when hovered */}
                <path
                  d={region.path}
                  fill={isHovered ? region.glowColor : "transparent"}
                  stroke={isHovered ? region.color : "transparent"}
                  strokeWidth={isHovered ? "0.5" : "0"}
                  filter={isHovered ? `url(#glow-${region.id})` : undefined}
                  className="transition-all duration-300 ease-out"
                  style={{
                    pointerEvents: "all",
                    cursor: "pointer",
                    opacity: isHovered ? 0.4 : 0,
                  }}
                  onMouseEnter={() => setHoveredRegion(region.id)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => handleRegionClick(region)}
                />

                {/* Invisible hit area */}
                <path
                  d={region.path}
                  fill="transparent"
                  className="cursor-pointer"
                  style={{ pointerEvents: "all" }}
                  onMouseEnter={() => setHoveredRegion(region.id)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => handleRegionClick(region)}
                />
              </g>
            );
          })}
        </svg>

        {/* Region Cards on Hover */}
        {regions.map((region) => {
          const isHovered = hoveredRegion === region.id;
          
          // Position cards based on region
          const cardPosition = {
            wellington: "left-[15%] top-[60%]",
            porirua: "left-[45%] top-[25%]",
            "lower-hutt": "right-[15%] top-[50%]",
          }[region.id] || "left-1/2 top-1/2";

          return (
            <div
              key={`card-${region.id}`}
              className={`absolute ${cardPosition} transform -translate-x-1/2 -translate-y-1/2 
                         pointer-events-none transition-all duration-300 ease-out z-10
                         ${isHovered ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
            >
              <div 
                className="bg-background/95 backdrop-blur-sm rounded px-6 py-4 shadow-lg border"
                style={{ 
                  borderColor: region.color,
                  boxShadow: isHovered ? `0 8px 32px -8px ${region.glowColor}` : undefined 
                }}
              >
                <p className="text-caption text-muted-foreground mb-1">Explore</p>
                <h3 className="font-serif text-xl md:text-2xl text-foreground">{region.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">Click to discover</p>
              </div>
            </div>
          );
        })}

        {/* Lifted region effect overlay */}
        {regions.map((region) => {
          const isHovered = hoveredRegion === region.id;

          return (
            <div
              key={`lift-${region.id}`}
              className={`absolute inset-0 pointer-events-none transition-all duration-300 ease-out
                         ${isHovered ? "opacity-100" : "opacity-0"}`}
              style={{
                background: isHovered
                  ? `radial-gradient(ellipse at ${
                      region.id === "wellington" ? "25% 55%" :
                      region.id === "porirua" ? "52% 25%" :
                      "75% 55%"
                    }, ${region.glowColor} 0%, transparent 50%)`
                  : "none",
              }}
            />
          );
        })}
      </div>

      {/* Header */}
      <div className="container mx-auto px-6 py-12 md:py-16">
        <div className="text-center space-y-4">
          <span className="text-caption text-muted-foreground">Explore</span>
          <h2 className="text-headline">Shop by Region</h2>
          <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto">
            Discover merchandise inspired by the Greater Wellington region. Each area tells its own story through our curated collections.
          </p>
        </div>

        {/* Region buttons */}
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          {regions.map((region) => (
            <button
              key={`btn-${region.id}`}
              onClick={() => handleRegionClick(region)}
              onMouseEnter={() => setHoveredRegion(region.id)}
              onMouseLeave={() => setHoveredRegion(null)}
              className={`px-6 py-3 rounded border transition-all duration-300 ease-out
                         hover:scale-105 ${
                           hoveredRegion === region.id 
                             ? "bg-foreground text-background" 
                             : "bg-transparent text-foreground hover:bg-muted"
                         }`}
              style={{
                borderColor: region.color,
                boxShadow: hoveredRegion === region.id 
                  ? `0 4px 20px -4px ${region.glowColor}` 
                  : undefined,
              }}
            >
              <span className="flex items-center gap-3">
                <span 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: region.color }}
                />
                {region.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RegionMap;
