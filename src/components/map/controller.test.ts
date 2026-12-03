import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { Map as LibreMap } from "maplibre-gl";
import { createMapController } from "./controller";
import type { Boundaries } from "./data";

vi.mock("maplibre-gl", () => ({
  Popup: class {
    setLngLat() { return this; }
    setDOMContent() { return this; }
    setText() { return this; }
    addTo() { return this; }
    remove() { return this; }
  },
  Marker: class {
    element: HTMLElement;
    constructor(options: { element: HTMLElement }) { this.element = options.element; }
    setLngLat() { return this; }
    setOffset() { return this; }
    addTo() { return this; }
    getElement() { return this.element; }
    remove() { return this; }
  },
  LngLatBounds: class {},
  LngLat: class {},
}));

describe("suburb interaction permissions", () => {
  let frames: FrameRequestCallback[];
  beforeEach(() => {
    vi.useFakeTimers();
    frames = [];
    vi.spyOn(performance, "now").mockReturnValue(1000);
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.push(callback); return frames.length; });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  function setup(slug: string) {
    const handlers = new Map<string, (event: unknown) => void>();
    const canvas = document.createElement("canvas");
    const container = document.createElement("div");
    const feature = { id: slug, properties: { slug, name: slug, city: "wellington" } };
    const setFeatureState = vi.fn();
    const map = {
      addSource: vi.fn(), setTerrain: vi.fn(), addLayer: vi.fn(), fitBounds: vi.fn(), setMaxBounds: vi.fn(), setTransformConstrain: vi.fn(),
      setFilter: vi.fn(), setPaintProperty: vi.fn(), setFeatureState,
      getContainer: () => container, getCanvas: () => canvas,
      ...Object.fromEntries(["dragPan", "scrollZoom", "touchZoomRotate", "doubleClickZoom", "keyboard", "dragRotate", "touchPitch"].map(name => [name, { enable: vi.fn(), disable: vi.fn() }])),
      queryRenderedFeatures: vi.fn(() => [feature]),
      on: (name: string, callback: (event: unknown) => void) => handlers.set(name, callback),
    } as unknown as LibreMap;
    const cities: Boundaries = { type: "FeatureCollection", features: [{ type: "Feature", geometry: { type: "MultiPolygon", coordinates: [[[[174, -42], [175, -42], [175, -41], [174, -41], [174, -42]]]] }, properties: { slug: "wellington", name: "Wellington", bbox: [174, -42, 175, -41], label_lng: 174.8, label_lat: -41.2, population: 0 } }] };
    const suburbs: Boundaries = { type: "FeatureCollection", features: [{ ...cities.features[0], properties: { ...cities.features[0].properties, slug, city: "wellington" } }] };
    const openSuburb = vi.fn();
    const controller = createMapController(map, cities, suburbs, "wellington", { openSuburb, cityChanged: vi.fn(), busyChanged: vi.fn() });
    const event = { point: {}, lngLat: {}, originalEvent: { buttons: 0 } };
    return { controller, openSuburb, setFeatureState, handlers, event, canvas, map };
  }

  it.each(["lyall-bay", "island-bay", "strathmore-park"])("allows navigation to unlocked %s", slug => {
    const { controller, handlers, event, openSuburb } = setup(slug);
    handlers.get("click")?.(event);
    expect(openSuburb).toHaveBeenCalledWith(slug, "wellington");
    controller.dispose();
  });

  it("whitens only elevations up to 0.5m, fading to transparent at 2m, above hillshade and below roads", () => {
    const { controller, map } = setup("island-bay");
    const layers = vi.mocked(map.addLayer).mock.calls.map(([layer]) => layer);
    expect(layers.find(layer => layer.id === "sea-level-relief")).toMatchObject({
      type: "color-relief", source: "terrain-dem", paint: {
        "color-relief-color": ["interpolate", ["linear"], ["elevation"], 0.5, "#ffffff", 2, "rgba(255,255,255,0)"],
        "color-relief-opacity": 1,
      },
    });
    const ids = layers.map(layer => layer.id);
    expect(ids.indexOf("sea-level-relief")).toBeGreaterThan(ids.indexOf("terrain-hillshade-secondary"));
    expect(ids.indexOf("sea-level-relief")).toBeLessThan(ids.indexOf("outline-wellington"));
    expect(ids.indexOf("sea-level-relief")).toBeLessThan(ids.indexOf("road-lines"));
    expect(ids).not.toContain("white-sea-mask");
    expect(ids).not.toContain("outside-fade");
    expect(map.setMaxBounds).toHaveBeenCalledOnce();
    controller.dispose();
  });

  it("blocks locked navigation and expires feedback after 2000ms", () => {
    const { controller, handlers, event, openSuburb } = setup("karori");
    handlers.get("click")?.(event);
    expect(openSuburb).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(1999);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(1);
    expect(vi.getTimerCount()).toBe(0);
    controller.dispose();
  });

  it("removes extrusion and fades unlocked glow in and out over 200ms", () => {
    const { controller, handlers, event, setFeatureState, canvas, map } = setup("island-bay");
    expect(vi.mocked(map.addLayer).mock.calls.some(([layer]) => layer.type === "fill-extrusion")).toBe(false);
    handlers.get("mousemove")?.(event);
    frames.splice(0).forEach(callback => callback(1100));
    expect(setFeatureState).toHaveBeenCalledWith({ source: "suburbs", id: "island-bay" }, { glow: 0.5 });
    frames.splice(0).forEach(callback => callback(1200));
    expect(setFeatureState).toHaveBeenCalledWith({ source: "suburbs", id: "island-bay" }, { glow: 1 });
    expect(canvas.style.cursor).toBe("pointer");
    handlers.get("mouseout")?.(event);
    frames.splice(0).forEach(callback => callback(1200));
    expect(setFeatureState).toHaveBeenLastCalledWith({ source: "suburbs", id: "island-bay" }, { glow: 0 });
    controller.dispose();
  });

  it("forwards unlocked hover to its roads without querying roads for pointer hits", () => {
    const { controller, handlers, event, setFeatureState, map } = setup("lyall-bay");
    handlers.get("mousemove")?.(event);
    frames.splice(0).forEach(callback => callback(1200));
    expect(setFeatureState).toHaveBeenCalledWith({ source: "roads", id: "lyall-bay" }, { glow: 1 });
    expect(map.queryRenderedFeatures).toHaveBeenCalledWith(event.point, { layers: ["suburb-fills"] });
    handlers.get("click")?.(event);
    expect(map.queryRenderedFeatures).toHaveBeenLastCalledWith(event.point, { layers: ["suburb-fills"] });
    controller.dispose();
  });

  it("filters roads to the selected city's suburbs and hides them after returning to all cities", () => {
    const { controller, map } = setup("island-bay");
    expect(map.setFilter).toHaveBeenCalledWith("road-lines", ["in", ["get", "suburb"], ["literal", ["island-bay"]]]);
    controller.back();
    frames.splice(0).forEach(callback => callback(2800));
    expect(map.setFilter).toHaveBeenCalledWith("road-lines", ["in", ["get", "suburb"], ["literal", []]]);
    controller.dispose();
  });

  it("never adds glow to locked suburbs and uses the unavailable cursor", () => {
    const { controller, handlers, event, setFeatureState, canvas } = setup("karori");
    handlers.get("mousemove")?.(event);
    frames.splice(0).forEach(callback => callback(1250));
    expect(setFeatureState.mock.calls.some(([, state]) => "glow" in state)).toBe(false);
    expect(canvas.style.cursor).toBe("not-allowed");
    controller.dispose();
  });
});