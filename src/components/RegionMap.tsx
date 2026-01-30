import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import mapImage from "@/assets/widest-map.png";

interface Region {
  id: string;
  name: string;
  color: string;
  glowColor: string;
  // SVG polygon points - coordinates relative to image dimensions (percentage-based)
  // These trace the colored borders in the image
  points: string;
}

// Points traced from the actual colored borders in the uploaded image
// Image dimensions: approximately 1418x1410 pixels
// Coordinates are in percentage of image width/height
const regions: Region[] = [
  {
    id: "wellington",
    name: "Wellington",
    color: "rgb(0, 200, 255)", // Cyan/Blue
    glowColor: "rgba(0, 200, 255, 0.5)",
    // Wellington (blue border) - left/center area with harbor
    points: "22,25 26,22 30,22 34,25 37,30 38,36 36,42 33,48 29,54 25,60 21,66 18,72 16,78 17,84 21,89 27,93 34,94 40,91 45,85 48,78 50,71 50,65 48,59 46,54 45,48 47,43 50,40 48,36 44,35 40,36 36,39 32,43 29,40 27,35 26,30",
  },
  {
    id: "porirua",
    name: "Porirua",
    color: "rgb(220, 50, 50)", // Red
    glowColor: "rgba(220, 50, 50, 0.5)",
    // Porirua (red border) - top center area
    points: "37,30 40,24 44,18 48,12 53,7 58,5 63,6 66,10 67,16 65,22 62,28 58,34 54,38 50,40 47,43 45,48 44,44 42,40 40,36 38,33",
  },
  {
    id: "lower-hutt",
    name: "Lower Hutt",
    color: "rgb(50, 200, 80)", // Green
    glowColor: "rgba(50, 200, 80, 0.5)",
    // Lower Hutt (green border) - right side valley
    points: "54,38 58,32 63,26 68,20 74,15 80,12 86,12 91,16 94,22 96,30 96,40 94,50 90,60 85,70 79,80 72,88 64,94 56,97 50,94 48,88 48,80 50,72 50,65 48,59 46,54 45,48 47,43 50,40 54,38",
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
          preserveAspectRatio="xMidYMid slice"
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
                <polygon
                  points={region.points}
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
                <polygon
                  points={region.points}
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
