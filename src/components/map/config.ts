export const MAP_CONFIG = {
  colors: {
    background: "#0f1115",
    wellington: "#2e86ab",
    porirua: "#e63946",
    "lower-hutt": "#76b041",
    label: "#f2f3f5",
    muted: "#a3a9b3",
    roads: "#c4c9ce",
  },
  fillTint: 0.23,
  hoverTint: 0.36,
  unlockedSuburbs: ["lyall-bay", "island-bay", "strathmore-park"] as readonly string[],
  suburbInteraction: {
    hoverDuration: 200,
    hoverGlow: { width: 9, blur: 4, opacity: 0.75 },
    badgeLift: 6,
    tooltipDuration: 2000,
    locked: { tint: 0.06, hoverTint: 0.10, opacity: 0.16 },
    unlocked: { tint: 0.60, hoverTint: 1.05, opacity: 0.75 },
  },
  roads: {
    data: "/data/roads.geojson",
    widths: { main: 1.25, secondary: 0.85, local: 0.5 },
    opacities: { main: 0.30, secondary: 0.21, local: 0.12 },
    unlockedBrightness: 1.6,
    hoverBrightness: 1.2,
    attribution: "© OpenStreetMap contributors",
  },
  terrain: {
    sourceId: "terrain-dem",
    source: {
      type: "raster-dem" as const,
      tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
      encoding: "terrarium" as const,
      tileSize: 256,
      maxzoom: 15,
      attribution: 'Terrain: New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government (All rights reserved); global GMTED2010 and SRTM courtesy of USGS; ETOPO1 courtesy of NOAA. <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">Terrain sources</a>. Below-sea-level elevations flattened.',
    },
    exaggeration: 1.5,
    flattenBelowSeaLevel: true,
    hillshade: { exaggeration: 0.45, direction: 315, shadow: "#07090d", highlight: "#626b70", accent: "#252d33" },
  },
  opacity: { cityOverview: 0.78, cityDetail: 0.18, suburbs: 0.48 },
  duration: 1800,
  camera: { center: [174.85, -41.2] as [number, number], initialZoom: 9, overviewPitch: 45, detailPitch: 60, bearing: -10, padding: 60, mobilePadding: 32, minZoom: 7, maxZoom: 16, zoomDuration: 350 },
  outlines: { city: 3, glow: 9, blur: 4, suburb: 1 },
  dim: { fill: 0.28, outline: 0.25 },
  attribution: "Sourced from the LINZ Data Service and licensed for reuse under CC BY 4.0. Boundaries modified.",
} as const;

export type CitySlug = "wellington" | "porirua" | "lower-hutt";
export const CITY_SLUGS: CitySlug[] = ["wellington", "porirua", "lower-hutt"];
export const isCitySlug = (value: string | null): value is CitySlug => CITY_SLUGS.some(slug => slug === value);
export const ease = (t: number) => t * t * (3 - 2 * t);
export const isSuburbUnlocked = (slug: string) => MAP_CONFIG.unlockedSuburbs.includes(slug);
export const transitionOpacity = (progress: number) => ({
  city: MAP_CONFIG.opacity.cityOverview + (MAP_CONFIG.opacity.cityDetail - MAP_CONFIG.opacity.cityOverview) * ease(progress),
  suburbs: MAP_CONFIG.opacity.suburbs * ease(progress),
});
export function tint(color: string, strength: number = MAP_CONFIG.fillTint) {
  const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const bg = rgb(MAP_CONFIG.colors.background);
  return `rgb(${rgb(color).map((v, i) => Math.min(255, Math.max(0, Math.round(bg[i] + (v - bg[i]) * strength)))).join(",")})`;
}
export const mapReturnUrl = (city: CitySlug) => `/?city=${city}#map`;