import * as maplibregl from "maplibre-gl";
import type { ExpressionSpecification, Map as LibreMap } from "maplibre-gl";
import { CITY_SLUGS, MAP_CONFIG as C, ease, isSuburbUnlocked, tint, transitionOpacity, type CitySlug } from "./config";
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
  let feedbackTimer: ReturnType<typeof setTimeout> | undefined;
  let feedbackSlug: string | null = null;
  const lifts = new Map<string, { value: number; frame: number }>();
  const S = C.suburbInteraction;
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
  const hoverExpression = (normal: string, bright: string): ExpressionSpecification => ["case", ["boolean", ["coalesce", ["feature-state", "hover"], false], false], bright, normal];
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
  const unlockedFilter: ExpressionSpecification = ["in", ["get", "slug"], ["literal", [...C.unlockedSuburbs]]];
  const cityTint = (strength: number): ExpressionSpecification => ["match", ["get", "city"], "wellington", tint(C.colors.wellington, strength), "porirua", tint(C.colors.porirua, strength), tint(C.colors["lower-hutt"], strength)];
  const suburbColor: ExpressionSpecification = ["case", unlockedFilter,
    ["case", ["boolean", ["coalesce", ["feature-state", "hover"], false], false], cityTint(S.unlocked.hoverTint), cityTint(S.unlocked.tint)],
    ["case", ["boolean", ["coalesce", ["feature-state", "hover"], false], false], cityTint(S.locked.hoverTint), cityTint(S.locked.tint)]];
  map.addLayer({ id: "suburb-fills", type: "fill", source: "suburbs", filter: ["==", ["get", "city"], ""], paint: {
    "fill-color": suburbColor,
    "fill-opacity": 0,
  } });
  map.addLayer({ id: "unlocked-suburb-lift", type: "fill-extrusion", source: "suburbs",
    filter: ["all", ["==", ["get", "city"], ""], unlockedFilter], paint: {
      "fill-extrusion-color": suburbColor,
      "fill-extrusion-height": ["coalesce", ["feature-state", "lift"], 0],
      "fill-extrusion-base": 0,
      "fill-extrusion-opacity": 0,
      "fill-extrusion-vertical-gradient": false,
    } });
  map.addLayer({ id: "suburb-outlines", type: "line", source: "suburbs", filter: ["==", ["get", "city"], ""], paint: { "line-color": ["case", ["boolean", ["coalesce", ["feature-state", "hover"], false], false], ["match", ["get", "city"], "wellington", tint(C.colors.wellington, 1.3), "porirua", tint(C.colors.porirua, 1.3), tint(C.colors["lower-hutt"], 1.3)], cityColor], "line-width": C.outlines.suburb, "line-opacity": 0 } });
  const cityLayers = CITY_SLUGS.map(slug => `city-${slug}`);

  function animateLift(slug: string, target: number) {
    if (!isSuburbUnlocked(slug)) return;
    const previous = lifts.get(slug);
    if (previous) cancelAnimationFrame(previous.frame);
    const from = previous?.value ?? 0;
    const start = performance.now();
    const state = { value: from, frame: 0 };
    lifts.set(slug, state);
    syncLiftOpacity();
    const tick = (now: number) => {
      if (disposed) return;
      const t = reducedMotion ? 1 : Math.min(1, (now - start) / S.hoverDuration);
      state.value = from + (target - from) * ease(t);
      map.setFeatureState({ source: "suburbs", id: slug }, { lift: state.value });
      if (t < 1) state.frame = requestAnimationFrame(tick);
      else if (target === 0) { map.setFeatureState({ source: "suburbs", id: slug }, { lift: 0 }); lifts.delete(slug); syncLiftOpacity(); }
    };
    state.frame = requestAnimationFrame(tick);
  }
  // fill-extrusion-opacity cannot be data-driven, so the lift layer is only
  // visible while an unlocked suburb is hovered or settling back to 0.
  function syncLiftOpacity() {
    map.setPaintProperty("unlocked-suburb-lift", "fill-extrusion-opacity", selected && lifts.size ? S.unlocked.opacity : 0);
  }
  function cancelFeedback() {
    clearTimeout(feedbackTimer);
    feedbackTimer = undefined;
    feedbackSlug = null;
  }
  function showLockedTooltip(name: string, slug: string, lngLat: maplibregl.LngLat, comingSoon = false) {
    const content = document.createElement("div");
    content.className = `locked-suburb-tooltip${comingSoon ? " is-coming-soon" : ""}`;
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M7 11V7a5 5 0 0 1 10 0v4 M6 11h12v10H6z M12 15v2");
    icon.append(path);
    const text = document.createElement("span");
    text.textContent = comingSoon ? `${name} - Coming soon` : name;
    content.append(icon, text);
    content.setAttribute("role", "status");
    popup.setLngLat(lngLat).setDOMContent(content).addTo(map);
    if (comingSoon) {
      cancelFeedback();
      feedbackSlug = slug;
      feedbackTimer = setTimeout(() => {
        feedbackSlug = null;
        feedbackTimer = undefined;
        if (!disposed && selected) {
          if (hovered?.id === slug || window.matchMedia("(pointer: coarse)").matches) showLockedTooltip(name, slug, lngLat);
          else popup.remove();
        }
      }, S.tooltipDuration);
    }
  }
  function clearHover(force = false) {
    if (hovered) {
      map.setFeatureState(hovered, { hover: false });
      if (hovered.source === "suburbs") animateLift(hovered.id, 0);
    }
    hovered = null;
    map.getCanvas().style.cursor = "";
    if (force) cancelFeedback();
    if (!feedbackSlug) popup.remove();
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
    el.dataset.slug = p.slug;
    const activate = () => {
      if (busy) return;
      if (city) selectCity(p.slug as CitySlug);
      else if (p.city && isSuburbUnlocked(p.slug)) callbacks.openSuburb(p.slug, p.city);
    };
    el.addEventListener("click", e => { e.stopPropagation(); activate(); });
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
    if (!city) {
      el.addEventListener("mouseenter", () => {
        if (busy) return;
        map.setFeatureState({ source: "suburbs", id: p.slug }, { hover: true });
        animateLift(p.slug, S.hoverRaiseHeight);
      });
      el.addEventListener("mouseleave", () => {
        map.setFeatureState({ source: "suburbs", id: p.slug }, { hover: false });
        animateLift(p.slug, 0);
      });
    }
    // MapLibre projects markers onto loaded terrain and dims those occluded by hills.
    markers.push(new maplibregl.Marker({ element: el, anchor: "center", subpixelPositioning: true, opacityWhenCovered: city ? 0.25 : 1 }).setLngLat([p.label_lng, p.label_lat]).addTo(map));
  }
  function updateMarkers() {
    clearMarkers();
    if (selected) suburbs.features.filter(f => f.properties.city === selected && isSuburbUnlocked(f.properties.slug)).forEach(f => addLabel(f.properties, false));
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
      marker.setOffset([0, 0]);
      let rect = el.getBoundingClientRect();
      // Keep every unlocked badge anchored to its terrain position, offsetting
      // crowded badges rather than hiding them or covering another target.
      if (selected) {
        let offset = 0;
        while (occupied.some(other => rect.left < other.right + 4 && rect.right > other.left - 4 && rect.top < other.bottom + 4 && rect.bottom > other.top - 4)) {
          offset -= rect.height + 6;
          marker.setOffset([0, offset]);
          rect = el.getBoundingClientRect();
        }
      }
      const outside = rect.right < viewport.left || rect.left > viewport.right || rect.top < viewport.top + 110 || rect.bottom > viewport.bottom - 50;
      if (!selected && outside) el.style.visibility = "hidden";
      else occupied.push(rect);
    }
  }
  map.on("moveend", placeLabels);
  map.on("idle", placeLabels);
  function renderProgress(city: CitySlug, progress: number) {
    const opacity = transitionOpacity(progress);
    map.setPaintProperty("suburb-fills", "fill-opacity", ["case", unlockedFilter, ease(progress) * S.unlocked.opacity, ease(progress) * S.locked.opacity]);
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
    clearHover(true); clearMarkers(); lock(true);
    for (const [slug, lift] of lifts) {
      cancelAnimationFrame(lift.frame);
      map.setFeatureState({ source: "suburbs", id: slug }, { lift: 0, hover: false });
    }
    lifts.clear();
    syncLiftOpacity();
    selected = inward ? city : null;
    callbacks.cityChanged(selected);
    if (inward) {
      map.setFilter("suburb-fills", ["==", ["get", "city"], city]);
      map.setFilter("unlocked-suburb-lift", ["all", ["==", ["get", "city"], city], unlockedFilter]);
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
          map.setFilter("unlocked-suburb-lift", ["all", ["==", ["get", "city"], ""], unlockedFilter]);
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
      if (selected) animateLift(String(f.id), S.hoverRaiseHeight);
    }
    const unlocked = isSuburbUnlocked(String(f.properties.slug));
    map.getCanvas().style.cursor = selected && !unlocked ? "not-allowed" : "pointer";
    if (selected && !feedbackSlug) {
      if (unlocked) popup.setLngLat(e.lngLat).setText(f.properties.name).addTo(map);
      else showLockedTooltip(String(f.properties.name), String(f.properties.slug), e.lngLat);
    }
  });
  map.on("mouseout", () => { if (!window.matchMedia("(pointer: coarse)").matches) clearHover(); });
  map.on("dragstart", () => clearHover(true));
  function activatePoint(point: maplibregl.Point, lngLat: maplibregl.LngLat) {
    if (busy) return;
    const f = hit(point);
    if (!f?.properties) return;
    if (!selected) selectCity(f.properties.slug as CitySlug);
    else if (isSuburbUnlocked(String(f.properties.slug))) {
      cancelFeedback();
      callbacks.openSuburb(String(f.properties.slug), selected);
    } else {
      clearHover();
      hovered = { source: "suburbs", id: String(f.id ?? f.properties.slug) };
      map.setFeatureState(hovered, { hover: true });
      showLockedTooltip(String(f.properties.name), String(f.properties.slug), lngLat, true);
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
    activatePoint(point, map.unproject(point));
  };
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchend", onTouchEnd, { passive: true });
  map.on("click", e => {
    if (performance.now() - lastTouch < 600) return;
    activatePoint(e.point, e.lngLat);
  });
  if (initialCity && cityBySlug(initialCity)) {
    selected = initialCity;
    map.setFilter("suburb-fills", ["==", ["get", "city"], initialCity]);
    map.setFilter("unlocked-suburb-lift", ["all", ["==", ["get", "city"], initialCity], unlockedFilter]);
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
    dispose: () => { disposed = true; cancelFeedback(); for (const lift of lifts.values()) cancelAnimationFrame(lift.frame); cancelAnimationFrame(frame); canvas.removeEventListener("touchstart", onTouchStart); canvas.removeEventListener("touchend", onTouchEnd); clearMarkers(); popup.remove(); },
  };
}