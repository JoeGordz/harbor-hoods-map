import { describe, expect, it, vi } from "vitest";
vi.mock("maplibre-gl", () => ({ addProtocol: vi.fn() }));
import { flattenTerrariumPixels, terrainRequest } from "./terrain";

describe("terrain sea level", () => {
  it("flattens negative elevations to exactly zero metres without changing land or alpha", () => {
    const pixels = new Uint8ClampedArray([127, 255, 255, 255, 128, 0, 0, 255, 129, 12, 34, 255]);
    expect(Array.from(flattenTerrariumPixels(pixels))).toEqual([128, 0, 0, 255, 128, 0, 0, 255, 129, 12, 34, 255]);
  });
  it("transforms only the configured terrain provider's requests", () => {
    const url = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/1009/641.png";
    expect(terrainRequest(url).url).toBe(`sea-level-dem://${url}`);
    expect(terrainRequest("/data/suburbs.geojson").url).toBe("/data/suburbs.geojson");
  });
});