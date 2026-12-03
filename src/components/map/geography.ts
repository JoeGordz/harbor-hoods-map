import polygonClipping, { type MultiPolygon as ClipMultiPolygon } from "polygon-clipping";
import type { Feature, MultiPolygon } from "geojson";
import type { Boundaries } from "./data";

export function combinedBounds(cities: Boundaries): [number, number, number, number] {
  return cities.features.reduce<[number, number, number, number]>((extent, feature) => {
    const b = feature.properties.bbox;
    return [Math.min(extent[0], b[0]), Math.min(extent[1], b[1]), Math.max(extent[2], b[2]), Math.max(extent[3], b[3])];
  }, [Infinity, Infinity, -Infinity, -Infinity]);
}

/** Increase the total width and height by the configured fraction, equally on each side. */
export function expandedBounds(extent: [number, number, number, number], expansion: number): [number, number, number, number] {
  const [west, south, east, north] = extent;
  const dx = (east - west) * expansion / 2;
  const dy = (north - south) * expansion / 2;
  return [west - dx, south - dy, east + dx, north + dy];
}

export function constrainRegionalCenter(center: { lng: number; lat: number }, extent: [number, number, number, number]): [number, number] {
  return [Math.max(extent[0], Math.min(extent[2], center.lng)), Math.max(extent[1], Math.min(extent[3], center.lat))];
}

/** Optional visual de-emphasis only; never used to identify or mask water. */
export function buildOutsideFade(cities: Boundaries, extent: [number, number, number, number]): Feature<MultiPolygon> {
  const [west, south, east, north] = extent;
  const rectangle: ClipMultiPolygon = [[[[west, south], [east, south], [east, north], [west, north], [west, south]]]];
  const land = cities.features.map(feature => feature.geometry.coordinates as ClipMultiPolygon);
  return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: polygonClipping.difference(rectangle, ...land) } };
}