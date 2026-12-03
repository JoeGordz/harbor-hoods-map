export const MAP_CONFIG = {
  colors: {
    background: "#ffffff",
    ink: "#1a1a1a",
    wellington: "#2e86ab",
    porirua: "#e63946",
    "lower-hutt": "#76b041",
    label: "#111111",
    muted: "#666666",
    roads: "#1a1a1a",
    lockedWash: "#000000",
    border: "#d4d4d4",
    badgeShadow: "rgba(17, 17, 17, 0.12)",
    badgeHoverShadow: "rgba(17, 17, 17, 0.24)",
    tooltipShadow: "rgba(17, 17, 17, 0.14)",
  },
  unlockedSuburbs: ["lyall-bay", "island-bay", "strathmore-park"] as readonly string[],
  suburbInteraction: {
    hoverDuration: 200,
    hoverGlow: { width: 9, blur: 4, opacity: 0.45 },
    badgeLift: 6,
    tooltipDuration: 2000,
    locked: { hoverOpacity: 0.08 },
    unlocked: { opacity: 0.30, hoverOpacity: 0.50 },
  },
  roads: {
    data: "/data/roads.geojson",
    widths: { main: 1.2, secondary: 0.7, local: 0.4 },
    opacities: { main: 0.9, secondary: 0.65, local: 0.45 },
    lockedMultiplier: 0.6,
    unlockedOpacity: 1,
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
    seaLevelSolid: 0.5,
    seaLevelFade: 2,
    hillshade: {
      exaggeration: 0.8,
      direction: 315,
      shadow: "#1c1c1c",
      highlight: "#ffffff",
      accent: "#6e6e6e",
      secondary: { direction: 45, opacity: 0.4 },
    },
  },
  opacity: { cityHover: 0.12, cityDim: 0.60 },
  outsideFade: 0,
  outsideFadeBounds: [-180, -85, 180, 85] as [number, number, number, number],
  labels: { dotSize: 6 },
  duration: 1800,
  camera: { center: [174.85, -41.2] as [number, number], initialZoom: 9, overviewPitch: 45, detailPitch: 60, bearing: -10, padding: 60, mobilePadding: 32, minZoom: 7, maxZoom: 16, zoomDuration: 350, boundsExpansion: 0.25 },
  outlines: { city: 1.5, suburb: 0.7 },
  attribution: "Sourced from the LINZ Data Service and licensed for reuse under CC BY 4.0. Boundaries modified.",
} as const;

export type CitySlug = "wellington" | "porirua" | "lower-hutt";
export const CITY_SLUGS: CitySlug[] = ["wellington", "porirua", "lower-hutt"];
export const isCitySlug = (value: string | null): value is CitySlug => CITY_SLUGS.some(slug => slug === value);
export const ease = (t: number) => t * t * (3 - 2 * t);
export const isSuburbUnlocked = (slug: string) => MAP_CONFIG.unlockedSuburbs.includes(slug);
export const transitionOpacity = (progress: number) => ({
  dim: MAP_CONFIG.opacity.cityDim * ease(progress),
  suburbs: ease(progress),
});
export function withOpacity(hex: string, opacity: number) {
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
  return `rgba(${channels.join(",")},${opacity})`;
}
export const mapReturnUrl = (city: CitySlug) => `/?city=${city}#map`;
