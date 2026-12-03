import { describe, expect, it } from "vitest";
import { MAP_CONFIG as C } from "./config";
import { buildOutsideFade, combinedBounds, constrainRegionalCenter, expandedBounds } from "./geography";
import type { Boundaries } from "./data";
import { readFileSync } from "node:fs";

describe("regional panning bounds", () => {
  it("limits panning to a rectangle exactly 25 percent wider and taller than the city extent", () => {
    expect(C.camera.boundsExpansion).toBe(0.25);
    expect(expandedBounds([174, -42, 176, -40], C.camera.boundsExpansion)).toEqual([173.75, -42.25, 176.25, -39.75]);
  });
  it("includes all three cities in the extent", () => {
    const cities: Boundaries = JSON.parse(readFileSync("public/data/cities.geojson", "utf8"));
    const extent = combinedBounds(cities);
    for (const { properties: { bbox } } of cities.features) {
      expect(extent[0]).toBeLessThanOrEqual(bbox[0]);
      expect(extent[1]).toBeLessThanOrEqual(bbox[1]);
      expect(extent[2]).toBeGreaterThanOrEqual(bbox[2]);
      expect(extent[3]).toBeGreaterThanOrEqual(bbox[3]);
    }
  });
  it("stops the camera at regional bounds without altering an in-bounds center", () => {
    const bounds: [number, number, number, number] = [173.75, -42.25, 176.25, -39.75];
    expect(constrainRegionalCenter({ lng: 180, lat: -45 }, bounds)).toEqual([176.25, -42.25]);
    expect(constrainRegionalCenter({ lng: 170, lat: -35 }, bounds)).toEqual([173.75, -39.75]);
    expect(constrainRegionalCenter({ lng: 175, lat: -41 }, bounds)).toEqual([175, -41]);
  });
  it("optional outside fading preserves city islands and harbour holes", () => {
    const cities: Boundaries = { type: "FeatureCollection", features: [{ type: "Feature", properties: { name: "Test", slug: "test", bbox: [1, 1, 4, 4], label_lng: 2, label_lat: 2, population: 0 }, geometry: { type: "MultiPolygon", coordinates: [
      [[[1, 1], [3, 1], [3, 3], [1, 3], [1, 1]], [[1.5, 1.5], [2, 1.5], [2, 2], [1.5, 2], [1.5, 1.5]]],
      [[[3.5, 3.5], [4, 3.5], [4, 4], [3.5, 4], [3.5, 3.5]]],
    ] } }] };
    const overlay = buildOutsideFade(cities, [0, 0, 5, 5]);
    expect(overlay.geometry.coordinates).toHaveLength(2);
    expect(overlay.geometry.coordinates[0]).toHaveLength(3);
    expect(overlay.geometry.coordinates[1][0]).toContainEqual([1.5, 1.5]);
  });
});