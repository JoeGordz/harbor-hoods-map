import type { FeatureCollection, MultiPolygon } from "geojson";
import type { CitySlug } from "./config";

export interface BoundaryProperties {
  name: string;
  slug: string;
  population: number | null;
  label_lng: number;
  label_lat: number;
  bbox: [number, number, number, number];
  city?: CitySlug;
  city_name?: string;
  suburb_count?: number;
  type?: "Suburb" | "Island";
}
export type Boundaries = FeatureCollection<MultiPolygon, BoundaryProperties>;
// Display-name overrides: the brand calls this suburb just "Strathmore" everywhere.
const DISPLAY_NAMES: Record<string, string> = { "strathmore-park": "Strathmore" };
let cached: Promise<{ cities: Boundaries; suburbs: Boundaries }> | undefined;
export function loadBoundaries() {
  if (!cached) {
    cached = Promise.all(["cities", "suburbs"].map(async name => {
      const response = await fetch(`/data/${name}.geojson`);
      if (!response.ok) throw new Error("The map boundaries could not be loaded.");
      const data = await response.json() as Boundaries;
      for (const f of data.features) { const n = DISPLAY_NAMES[f.properties.slug]; if (n) f.properties.name = n; }
      return data;
    })).then(([cities, suburbs]) => ({ cities, suburbs })).catch(error => { cached = undefined; throw error; });
  }
  return cached;
}