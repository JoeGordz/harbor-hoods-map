import { difference } from "@turf/difference";
import { featureCollection, polygon } from "@turf/helpers";
import type { Feature, MultiPolygon, Polygon } from "geojson";
import { MAP_CONFIG as C } from "./config";
import type { Boundaries } from "./data";

/** Cut all city land polygons, including harbour holes and islands, out of a white regional rectangle. */
export function buildSeaMask(cities: Boundaries): Feature<Polygon | MultiPolygon> {
  const [west, south, east, north] = cities.features.reduce<[number, number, number, number]>((extent, feature) => {
    const bbox = feature.properties.bbox;
    return [Math.min(extent[0], bbox[0]), Math.min(extent[1], bbox[1]), Math.max(extent[2], bbox[2]), Math.max(extent[3], bbox[3])];
  }, [Infinity, Infinity, -Infinity, -Infinity]);
  const padding = C.seaMask.padding;
  const rectangle = polygon([[
    [west - padding, south - padding],
    [east + padding, south - padding],
    [east + padding, north + padding],
    [west - padding, north + padding],
    [west - padding, south - padding],
  ]]);
  const mask = difference(featureCollection<Polygon | MultiPolygon>([rectangle, ...cities.features]));
  if (!mask) throw new Error("The white sea mask could not be built from the city boundaries.");
  return mask;
}
