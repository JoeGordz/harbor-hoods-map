import * as maplibregl from "maplibre-gl";
import type { ExpressionSpecification, Map as LibreMap } from "maplibre-gl";
import { CITY_SLUGS, MAP_CONFIG as C, ease, showsSuburbLabel, tint, transitionOpacity, type CitySlug } from "./config";
import type { Boundaries, BoundaryProperties } from "./data";

type Callbacks = {
  cityChanged: (city: CitySlug | null) => void;
  busyChanged: (busy: boolean) => void;
  openSuburb: (slug: string, city: CitySlug) => void;
};

export function createMapController(map: LibreMap, cities: Boundaries, suburbs: Boundaries, initialCity: CitySlug | null, callbacks: Callbacks) {
  let selected: CitySlug | null = null;
  let busy = false;
  let disposed = false;
  let frame = 0;
  let markers: maplibregl.Marker[] = [];
  let hovered: { source: string; id: string } | null = null;
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12, className: "boundary-tooltip" });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reducedMotion ? 0 : C.duration;
  const cityBySlug = (slug: CitySlug) => cities.features.find(f => f.properties.slug === slug)?.properties;
  const extent = cities.features.reduce<[number, number, number, number]>((a, f) => {
    const b = f.properties.bbox;
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  }, [Infinity, Infinity, -Infinity, -Infinity]);
  const bounds = (b: number[]) => new maplibregl.LngLatBounds([b[0], b[1]], [b[2], b[3]]);
  const fit = (city: CitySlug | null, ms: number) => {
    const bbox = city ? cityBySlug(city)?.bbox : extent;
    if (!bbox) return;
    map.fitBounds(bounds(bbox), { padding: map.getContainer().clientWidth < 640 ? C.camera.mobilePadding : C.camera.padding, pitch: city ? C.camera.detailPitch : C.camera.overviewPitch, bearing: C.camera.bearing, duration: ms, easing: ease });
  };
  const hoverExpression = (normal: string, bright: string): ExpressionSpecification => ["case", ["boolean", ["feature-state", "hover"], false], bright, normal];
  map.addSource(C.terrain.sourceId, { ...C.terrain.source, tiles: [...C.terrain.source.tiles] });
  map.setTerrain({ source: C.terrain.sourceId, exaggeration: C.terrain.exaggeration });
  map.addLayer({ id: "terrain-hillshade", type: "hillshade", source: C.terrain.sourceId, paint: {
    "hillshade-exaggeration": C.terrain.hillshade.exaggeration,
    "hillshade-illumination-direction": C.terrain.hillshade.direction,
    "hillshade-illumination-anchor": "map",
    "hillshade-shadow-color": C.terrain.hillshade.shadow,
    "hillshade-highlight-color": C.terrain.hillshade.highlight,
    "hillshade-accent-color": C.terrain.hillshade.accent,
  } });
  map.addSource("cities", { type: "geojson", data: cities, promoteId: "slug" });
  map.addSource("suburbs", { type: "geojson", data: suburbs, promoteId: "slug" });

  for (const slug of CITY_SLUGS) {
    const color = C.colors[slug];
    const filter: ExpressionSpecification = ["==", ["get", "slug"], slug];
    map.addLayer({ id: `city-${slug}`, source: "cities", type: "fill", filter, paint: {
      "fill-color": hoverExpression(tint(color), tint(color, C.hoverTint)),
      "fill-opacity": C.opacity.cityOverview,
    } });
    for (const glow of [true, false]) {
      map.addLayer({ id: `${glow ? "glow" : "outline"}-${slug}`, source: "cities", type: "line", filter, paint: {
        "line-color": hoverExpression(color, tint(color, 1.3)),
        "line-width": glow ? C.outlines.glow : C.outlines.city,
        "line-blur": glow ? C.outlines.blur : 0,
        "line-opacity": glow ? 0.38 : 1,
      } });
    }
  }
  const cityColor: ExpressionSpecification = ["match", ["get", "city"], "wellington", C.colors.wellington, "porirua", C.colors.porirua, C.colors["lower-hutt"]];
  const fillColor: ExpressionSpecification = ["match", ["get", "city"], "wellington", tint(C.colors.wellington), "porirua", tint(C.colors.porirua), tint(C.colors["lower-hutt"])];
  const brightFill: ExpressionSpecification = ["match", ["get", "city"], "wellington", tint(C.colors.wellington, C.hoverTint), "porirua", tint(C.colors.porirua, C.hoverTint), tint(C.colors["lower-hutt"], C.hoverTint)];
  map.addLayer({ id: "suburb-fills", type: "fill", source: "suburbs", filter: ["==", ["get", "city"], ""], paint: {
    "fill-color": ["case", ["boolean", ["feature-state", "hover"], false], brightFill, fillColor],
    "fill-opacity": 0,
  } });
  map.addLayer({ id: "suburb-outlines", type: "line", source: "suburbs", filter: ["==", ["get", "city"], ""], paint: { "line-color": ["case", ["boolean", ["feature-state", "hover"], false], ["match", ["get", "city"], "wellington", tint(C.colors.wellington, 1.3), "porirua", tint(C.colors.porirua, 1.3), tint(C.colors["lower-hutt"], 1.3)], cityColor], "line-width": C.outlines.suburb, "line-opacity": 0 } });
  const cityLayers = CITY_SLUGS.map(slug => `city-${slug}`);

  function clearHover() {
    if (hovered) map.setFeatureState(hovered, { hover: false });
    hovered = null;
    map.getCanvas().style.cursor = "";
    popup.remove();
  }
  function clearMarkers() { markers.forEach(m => m.remove()); markers = []; }
  function addLabel(p: BoundaryProperties, city: boolean) {
    const el = document.createElement("div");
    el.className = `boundary-label ${city ? "city-label" : "suburb-label"}`;
    el.textContent = p.name;
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", city ? `Explore ${p.name}` : `Open ${p.name} collection`);
    el.dataset.city = city ? p.slug : p.city;
    const activate = () => {
      if (busy) return;
      if (city) selectCity(p.slug as CitySlug);
      else if (p.city) callbacks.openSuburb(p.slug, p.city);
    };
    el.addEventListener("click", e => { e.stopPropagation(); activate(); });
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
    // MapLibre projects markers onto loaded terrain and dims those occluded by hills.
    markers.push(new maplibregl.Marker({ element: el, anchor: "center", subpixelPositioning: true, opacityWhenCovered: 0.25 }).setLngLat([p.label_lng, p.label_lat]).addTo(map));
  }
  function updateMarkers() {
    clearMarkers();
    if (selected) suburbs.features.filter(f => f.properties.city === selected && showsSuburbLabel(f.properties.population)).forEach(f => addLabel(f.properties, false));
    else cities.features.forEach(f => addLabel(f.properties, true));
    requestAnimationFrame(placeLabels);
  }
  function placeLabels() {
    if (disposed) return;
    const occupied: DOMRect[] = [];
    const viewport = map.getContainer().getBoundingClientRect();
    for (const marker of markers) {
      const el = marker.getElement();
      el.style.visibility = "visible";
      const rect = el.getBoundingClientRect();
      const overlaps = selected && occupied.some(other => rect.left < other.right + 4 && rect.right > other.left - 4 && rect.top < other.bottom + 4 && rect.bottom > other.top - 4);
      const outside = rect.right < viewport.left || rect.left > viewport.right || rect.top < viewport.top + 110 || rect.bottom > viewport.bottom - 50;
      if (overlaps || outside) el.style.visibility = "hidden";
      else occupied.push(rect);
    }
  }
  map.on("moveend", placeLabels);
  map.on("idle", placeLabels);
  function renderProgress(city: CitySlug, progress: number) {
    const opacity = transitionOpacity(progress);
    map.setPaintProperty("suburb-fills", "fill-opacity", opacity.suburbs);
    map.setPaintProperty("suburb-outlines", "line-opacity", ease(progress) * 0.85);
    for (const slug of CITY_SLUGS) {
      const dim = slug !== city;
      map.setPaintProperty(`city-${slug}`, "fill-opacity", dim ? C.opacity.cityOverview * (1 - ease(progress) * (1 - C.dim.fill)) : opacity.city);
      map.setPaintProperty(`outline-${slug}`, "line-opacity", dim ? 1 - progress * (1 - C.dim.outline) : 1);
      map.setPaintProperty(`glow-${slug}`, "line-opacity", (dim ? 1 - progress * (1 - C.dim.outline) : 1) * 0.38);
    }
  }
  function lock(value: boolean) {
    busy = value;
    callbacks.busyChanged(value);
    for (const handler of [map.dragPan, map.scrollZoom, map.touchZoomRotate, map.doubleClickZoom, map.keyboard, map.dragRotate, map.touchPitch]) {
      if (value) handler.disable(); else handler.enable();
    }
  }
  function animate(city: CitySlug, inward: boolean) {
    if (busy) return;
    clearHover(); clearMarkers(); lock(true);
    selected = inward ? city : null;
    callbacks.cityChanged(selected);
    if (inward) {
      map.setFilter("suburb-fills", ["==", ["get", "city"], city]);
      map.setFilter("suburb-outlines", ["==", ["get", "city"], city]);
    }
    fit(inward ? city : null, duration);
    const start = performance.now();
    const tick = (now: number) => {
      if (disposed) return;
      const t = duration === 0 ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
      renderProgress(city, inward ? t : 1 - t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        if (!inward) {
          map.setFilter("suburb-fills", ["==", ["get", "city"], ""]);
          map.setFilter("suburb-outlines", ["==", ["get", "city"], ""]);
        }
        lock(false); updateMarkers();
      }
    };
    frame = requestAnimationFrame(tick);
  }
  function selectCity(city: CitySlug) { if (!busy && !selected) animate(city, true); }
  const hit = (point: maplibregl.Point) => map.queryRenderedFeatures(point, { layers: selected ? ["suburb-fills"] : cityLayers })[0];
  map.on("mousemove", e => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (busy || e.originalEvent.buttons) { clearHover(); return; }
    const f = hit(e.point);
    if (!f?.properties || f.id === undefined) { clearHover(); return; }
    const source = selected ? "suburbs" : "cities";
    if (hovered?.id !== f.id || hovered?.source !== source) {
      clearHover(); hovered = { source, id: String(f.id) }; map.setFeatureState(hovered, { hover: true });
    }
    map.getCanvas().style.cursor = "pointer";
    if (selected) popup.setLngLat(e.lngLat).setText(f.properties.name).addTo(map);
  });
  map.on("mouseout", () => { if (!window.matchMedia("(pointer: coarse)").matches) clearHover(); });
  map.on("dragstart", clearHover);
  function activatePoint(point: maplibregl.Point, lngLat: maplibregl.LngLat, touch: boolean) {
    if (busy) return;
    const f = hit(point);
    if (!f?.properties) return;
    if (!selected) selectCity(f.properties.slug as CitySlug);
    else {
      // Touch users can inspect the name and follow an explicit collection link.
      if (touch) {
        const content = document.createElement("div");
        const name = document.createElement("strong"); name.textContent = f.properties.name;
        const link = document.createElement("a"); link.textContent = "Open collection →"; link.href = `/suburb/${f.properties.slug}`;
        const city = selected;
        const open = (event: Event) => { event.preventDefault(); event.stopPropagation(); callbacks.openSuburb(f.properties.slug, city); };
        link.addEventListener("click", open);
        link.addEventListener("touchend", open, { passive: false });
        content.append(name, link); popup.setLngLat(lngLat).setDOMContent(content).addTo(map);
      } else callbacks.openSuburb(f.properties.slug, selected);
    }
  }
  let touchStart: { x: number; y: number; time: number } | null = null;
  let lastTouch = 0;
  const canvas = map.getCanvas();
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY, time: performance.now() } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart; touchStart = null;
    const touch = event.changedTouches[0];
    if (!start || !touch || event.touches.length || performance.now() - start.time > 500 || Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 8) return;
    lastTouch = performance.now();
    const rect = canvas.getBoundingClientRect();
    const point = new maplibregl.Point(touch.clientX - rect.left, touch.clientY - rect.top);
    activatePoint(point, map.unproject(point), true);
  };
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchend", onTouchEnd, { passive: true });
  map.on("click", e => {
    if (performance.now() - lastTouch < 600) return;
    activatePoint(e.point, e.lngLat, window.matchMedia("(pointer: coarse)").matches);
  });
  if (initialCity && cityBySlug(initialCity)) {
    selected = initialCity;
    map.setFilter("suburb-fills", ["==", ["get", "city"], initialCity]);
    map.setFilter("suburb-outlines", ["==", ["get", "city"], initialCity]);
    renderProgress(initialCity, 1);
    callbacks.cityChanged(initialCity);
  }
  fit(selected, 0); updateMarkers();
  return {
    selectCity,
    back: () => { if (selected && !busy) animate(selected, false); },
    zoom: (direction: number) => { if (!busy) map.zoomTo(map.getZoom() + direction, { duration: reducedMotion ? 0 : C.camera.zoomDuration }); },
    resize: () => { map.resize(); if (!busy) fit(selected, 0); placeLabels(); },
    dispose: () => { disposed = true; cancelAnimationFrame(frame); canvas.removeEventListener("touchstart", onTouchStart); canvas.removeEventListener("touchend", onTouchEnd); clearMarkers(); popup.remove(); },
  };
}