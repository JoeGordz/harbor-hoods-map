import { describe, expect, it } from "vitest";
import { suburbHeight, showsSuburbLabel, transitionHeights, mapReturnUrl } from "./config";
import { readFileSync } from "node:fs";
import type { Boundaries } from "./data";

describe("map rules", () => {
  it("gives a null-population suburb a visible 150 metre block", () => { expect(suburbHeight(null)).toBe(150); });
  it("uses 150 + 8 * sqrt(population) for populated suburbs", () => { expect(suburbHeight(2500)).toBe(550); });
  it("labels only populations strictly greater than 2500", () => {
    expect(showsSuburbLabel(null)).toBe(false);
    expect(showsSuburbLabel(2500)).toBe(false);
    expect(showsSuburbLabel(2501)).toBe(true);
  });
  it("starts with 400 metre cities and ends with 20 metre plates and raised suburbs", () => {
    expect(transitionHeights(0)).toEqual({ city: 400, suburbs: 0 });
    expect(transitionHeights(1)).toEqual({ city: 20, suburbs: 1 });
  });
  it("lowers cities before suburbs rise and reverses that sequence on return", () => {
    expect(transitionHeights(0.3).city).toBeLessThan(400);
    expect(transitionHeights(0.3).suburbs).toBe(0);
    expect(transitionHeights(0.8).city).toBe(20);
    expect(transitionHeights(0.8).suburbs).toBeGreaterThan(0);
    expect(transitionHeights(0.8).suburbs).toBeLessThan(1);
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