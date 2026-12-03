import { describe, expect, it } from "vitest";
import { MAP_CONFIG as C, isSuburbUnlocked, transitionOpacity, mapReturnUrl, withOpacity } from "./config";
import { readFileSync } from "node:fs";
import type { Boundaries } from "./data";

describe("map rules", () => {
  it("uses key-free AWS Terrarium tiles with the requested DEM settings", () => {
    expect(C.terrain.source).toMatchObject({ type: "raster-dem", tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"], encoding: "terrarium", tileSize: 256, maxzoom: 15 });
    expect(C.terrain.source).not.toHaveProperty("url");
  });
  it("exaggerates real terrain by 1.5", () => { expect(C.terrain.exaggeration).toBe(1.5); });
  it("keeps sea white through 0.5m and clears the wash by 2m", () => {
    expect(C.terrain.seaLevelSolid).toBe(0.5);
    expect(C.terrain.seaLevelFade).toBe(2);
  });
  it("disables optional surrounding-land fade by default", () => { expect(C.outsideFade).toBe(0); });
  it("uses 45 and 60 degree pitches with a -10 degree bearing", () => {
    expect(C.camera.overviewPitch).toBe(45);
    expect(C.camera.detailPitch).toBe(60);
    expect(C.camera.bearing).toBe(-10);
  });
  it("uses greyscale northwest relief with a 40 percent secondary shade", () => {
    expect(C.colors.background).toBe("#ffffff");
    expect(C.terrain.hillshade).toMatchObject({ direction: 315, exaggeration: 0.8, shadow: "#1c1c1c", highlight: "#ffffff", accent: "#6e6e6e" });
    expect(C.terrain.hillshade.secondary).toEqual({ direction: 45, opacity: 0.4 });
    expect(withOpacity(C.terrain.hillshade.shadow, 0.4)).toBe("rgba(28,28,28,0.4)");
  });
  it("uses dark ink boundaries at the requested printed-map widths", () => {
    expect(C.colors.ink).toBe("#1a1a1a");
    expect(C.outlines.city).toBe(1.5);
    expect(C.outlines.suburb).toBe(0.7);
  });
  it("unlocks only Lyall Bay, Island Bay and Strathmore Park for labels, navigation and products", () => {
    expect(C.unlockedSuburbs).toEqual(["lyall-bay", "island-bay", "strathmore-park"]);
    const suburbs: Boundaries = JSON.parse(readFileSync("public/data/suburbs.geojson", "utf8"));
    expect(suburbs.features.filter(f => isSuburbUnlocked(f.properties.slug)).map(f => f.properties.slug).sort()).toEqual(["island-bay", "lyall-bay", "strathmore-park"]);
    expect(isSuburbUnlocked("karori")).toBe(false);
    expect(isSuburbUnlocked("unknown-suburb")).toBe(false);
  });
  it("fades hover glow over 200ms and lifts badges by 6px", () => {
    expect(C.suburbInteraction.badgeLift).toBe(6);
    expect(C.suburbInteraction.hoverDuration).toBe(200);
  });
  it("keeps locked feedback for two seconds", () => { expect(C.suburbInteraction.tooltipDuration).toBe(2000); });
  it("uses exact city, unlocked and locked wash opacities", () => {
    expect(C.opacity.cityHover).toBe(0.12);
    expect(C.suburbInteraction.unlocked.opacity).toBe(0.30);
    expect(C.suburbInteraction.unlocked.hoverOpacity).toBe(0.50);
    expect(C.suburbInteraction.locked.hoverOpacity).toBe(0.08);
  });
  it("uses dark roads with full unlocked opacity and 60 percent locked opacity", () => {
    expect(C.roads.widths).toEqual({ main: 1.2, secondary: 0.7, local: 0.4 });
    expect(C.roads.opacities).toEqual({ main: 0.9, secondary: 0.65, local: 0.45 });
    expect(C.roads.unlockedOpacity).toBe(1);
    expect(C.roads.lockedMultiplier).toBe(0.6);
  });
  it("animates white city dimming and suburb reveals with reversible endpoints", () => {
    expect(transitionOpacity(0)).toEqual({ dim: 0, suburbs: 0 });
    expect(transitionOpacity(1)).toEqual({ dim: 0.6, suburbs: 1 });
    expect(transitionOpacity(0.5).dim).toBeCloseTo(0.3);
    expect(transitionOpacity(0.5).suburbs).toBe(0.5);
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
