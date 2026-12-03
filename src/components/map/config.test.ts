import { describe, expect, it } from "vitest";
import { MAP_CONFIG as C, showsSuburbLabel, transitionOpacity, mapReturnUrl } from "./config";
import { readFileSync } from "node:fs";
import type { Boundaries } from "./data";

describe("map rules", () => {
  it("uses key-free AWS Terrarium tiles with the requested DEM settings", () => {
    expect(C.terrain.source).toMatchObject({ type: "raster-dem", tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"], encoding: "terrarium", tileSize: 256, maxzoom: 15 });
    expect(C.terrain.source).not.toHaveProperty("url");
  });
  it("exaggerates real terrain by 1.5", () => { expect(C.terrain.exaggeration).toBe(1.5); });
  it("uses 45 and 60 degree pitches with a -10 degree bearing", () => {
    expect(C.camera.overviewPitch).toBe(45);
    expect(C.camera.detailPitch).toBe(60);
    expect(C.camera.bearing).toBe(-10);
  });
  it("illuminates hillshade from the northwest", () => { expect(C.terrain.hillshade.direction).toBe(315); });
  it("labels only populations strictly greater than 2500", () => {
    expect(showsSuburbLabel(null)).toBe(false);
    expect(showsSuburbLabel(2500)).toBe(false);
    expect(showsSuburbLabel(2501)).toBe(true);
  });
  it("makes the selected city transparent while suburbs fade in, with reversible endpoints", () => {
    expect(transitionOpacity(0)).toEqual({ city: 0.78, suburbs: 0 });
    expect(transitionOpacity(1).city).toBeCloseTo(0.18);
    expect(transitionOpacity(1).suburbs).toBe(0.48);
    expect(transitionOpacity(0.5).city).toBeCloseTo(0.48);
    expect(transitionOpacity(0.5).suburbs).toBe(0.24);
  });
  it("keeps city detail in the map return URL", () => { expect(mapReturnUrl("lower-hutt")).toBe("/?city=lower-hutt#map"); });
  it("loads all 3 cities and 114 suburbs and assigns every suburb to an existing city", () => {
    const cities: Boundaries = JSON.parse(readFileSync("public/data/cities.geojson", "utf8"));
    const suburbs: Boundaries = JSON.parse(readFileSync("public/data/suburbs.geojson", "utf8"));
    expect(cities.features).toHaveLength(3);
    expect(suburbs.features).toHaveLength(114);
    const slugs = cities.features.map(f => f.properties.slug);
    expect(new Set(suburbs.features.map(f => f.properties.slug)).size).toBe(114);
    for (const suburb of suburbs.features) expect(slugs).toContain(suburb.properties.city);
  });
});