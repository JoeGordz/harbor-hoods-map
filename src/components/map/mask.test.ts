import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { Position } from "geojson";
import { buildSeaMask } from "./mask";
import type { Boundaries } from "./data";

function insideRing(point: Position, ring: Position[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x, y] = point;
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function insideGeometry(point: Position, geometry: ReturnType<typeof buildSeaMask>["geometry"]) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(rings => insideRing(point, rings[0]) && !rings.slice(1).some(ring => insideRing(point, ring)));
}

function ringCentre(ring: Position[]): Position {
  const sum = ring.reduce(([x, y], position) => [x + position[0], y + position[1]], [0, 0]);
  return [sum[0] / ring.length, sum[1] / ring.length];
}

describe("printed relief sea mask", () => {
  const cities: Boundaries = JSON.parse(readFileSync("public/data/cities.geojson", "utf8"));
  const mask = buildSeaMask(cities);

  it("covers water outside the three cities", () => {
    expect(insideGeometry([174.2, -41.2], mask.geometry)).toBe(true);
    expect(insideGeometry([175.5, -41.2], mask.geometry)).toBe(true);
  });

  it("cuts out every city land polygon and island", () => {
    for (const city of cities.features) {
      for (const rings of city.geometry.coordinates) {
        const centre = ringCentre(rings[0]);
        if (insideRing(centre, rings[0])) expect(insideGeometry(centre, mask.geometry)).toBe(false);
      }
    }
  });

  it("keeps harbour inlet holes inside the white mask", () => {
    let checked = 0;
    for (const city of cities.features) {
      for (const rings of city.geometry.coordinates) {
        for (const hole of rings.slice(1)) {
          const centre = ringCentre(hole);
          if (insideRing(centre, hole)) {
            expect(insideGeometry(centre, mask.geometry)).toBe(true);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});
