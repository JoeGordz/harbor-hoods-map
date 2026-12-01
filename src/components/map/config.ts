export const MAP_CONFIG = {
  colors: {
    background: "#0f1115",
    wellington: "#2e86ab",
    porirua: "#e63946",
    "lower-hutt": "#76b041",
    label: "#f2f3f5",
    muted: "#a3a9b3",
  },
  fillTint: 0.23,
  hoverTint: 0.36,
  heights: { city: 400, base: 20, suburbBase: 150, populationFactor: 8, cityLift: 100, suburbLift: 90 },
  duration: 1800,
  suburbStart: 0.55,
  labelPopulation: 2500,
  camera: { center: [174.85, -41.2] as [number, number], initialZoom: 9, overviewPitch: 35, detailPitch: 55, bearing: -10, padding: 60, mobilePadding: 32, minZoom: 7, maxZoom: 16, zoomDuration: 350 },
  outlines: { city: 3, glow: 9, blur: 4, suburb: 1 },
  dim: { fill: 0.28, outline: 0.25 },
  attribution: "Sourced from the LINZ Data Service and licensed for reuse under CC BY 4.0. Boundaries modified.",
} as const;

export type CitySlug = "wellington" | "porirua" | "lower-hutt";
export const CITY_SLUGS: CitySlug[] = ["wellington", "porirua", "lower-hutt"];
export const isCitySlug = (value: string | null): value is CitySlug => CITY_SLUGS.some(slug => slug === value);
export const ease = (t: number) => t * t * (3 - 2 * t);
export const suburbHeight = (population: number | null) => MAP_CONFIG.heights.suburbBase + MAP_CONFIG.heights.populationFactor * Math.sqrt(Math.max(0, population ?? 0));
export const showsSuburbLabel = (population: number | null) => (population ?? 0) > MAP_CONFIG.labelPopulation;
export const transitionHeights = (progress: number) => ({
  city: MAP_CONFIG.heights.city + (MAP_CONFIG.heights.base - MAP_CONFIG.heights.city) * ease(Math.min(1, progress / MAP_CONFIG.suburbStart)),
  suburbs: ease(Math.max(0, (progress - MAP_CONFIG.suburbStart) / (1 - MAP_CONFIG.suburbStart))),
});
export function tint(color: string, strength: number = MAP_CONFIG.fillTint) {
  const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const bg = rgb(MAP_CONFIG.colors.background);
  return `rgb(${rgb(color).map((v, i) => Math.min(255, Math.max(0, Math.round(bg[i] + (v - bg[i]) * strength)))).join(",")})`;
}
export const mapReturnUrl = (city: CitySlug) => `/?city=${city}#map`;