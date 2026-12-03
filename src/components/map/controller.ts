import * as maplibregl from "maplibre-gl";
import type { ExpressionSpecification, Map as LibreMap } from "maplibre-gl";
import { CITY_SLUGS, MAP_CONFIG as C, ease, isSuburbUnlocked, transitionOpacity, withOpacity, type CitySlug } from "./config";
import type { Boundaries, BoundaryProperties } from "./data";
import { buildOutsideFade, combinedBounds, constrainRegionalCenter, expandedBounds } from "./geography";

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
  const glows = new Map<string, { value: number; frame: number }>();
  const S = C.suburbInteraction;
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12, className: "boundary-tooltip" });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reducedMotion ? 0 : C.duration;
  const cityBySlug = (slug: CitySlug) => cities.features.find(f => f.properties.slug === slug)?.properties;
  const extent = combinedBounds(cities);
  const panExtent = expandedBounds(extent, C.camera.boundsExpansion);
  const bounds = (b: number[]) => new maplibregl.LngLatBounds([b[0], b[1]], [b[2], b[3]]);
  // Constrain panning, not the whole pitched viewport: default maxBounds forces
  // an extra zoom on wide screens and crops the existing all-cities framing.
  map.setTransformConstrain((center, zoom) => ({ center: new maplibregl.LngLat(...constrainRegionalCenter(center, panExtent)), zoom }));
  map.setMaxBounds(bounds(panExtent));
  const fit = (city: CitySlug | null, ms: number) => {
    const bbox = city ? cityBySlug(city)?.bbox : extent;
    if (!bbox) return;
    map.fitBounds(bounds(bbox), { padding: map.getContainer().clientWidth < 640 ? C.camera.mobilePadding : C.camera.padding, pitch: city ? C.camera.detailPitch : C.camera.overviewPitch, bearing: C.camera.bearing, duration: ms, easing: ease });
  };
  const hoverExpression = <T extends string | number>(normal: T, bright: T): ExpressionSpecification => ["case", ["boolean", ["coalesce", ["feature-state", "hover"], false], false], bright, normal];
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
  map.addLayer({ id: "terrain-hillshade-secondary", type: "hillshade", source: C.terrain.sourceId, paint: {
    "hillshade-exaggeration": C.terrain.hillshade.exaggeration,
    "hillshade-illumination-direction": C.terrain.hillshade.secondary.direction,
    "hillshade-illumination-anchor": "map",
    "hillshade-shadow-color": withOpacity(C.terrain.hillshade.shadow, C.terrain.hillshade.secondary.opacity),
    "hillshade-highlight-color": withOpacity(C.terrain.hillshade.highlight, C.terrain.hillshade.secondary.opacity),
    "hillshade-accent-color": withOpacity(C.terrain.hillshade.accent, C.terrain.hillshade.secondary.opacity),
  } });
  map.addLayer({ id: "sea-level-relief", type: "color-relief", source: C.terrain.sourceId, paint: {
    "color-relief-color": ["interpolate", ["linear"], ["elevation"],
      C.terrain.seaLevelSolid, C.colors.background,
      C.terrain.seaLevelFade, withOpacity(C.colors.background, 0)],
    "color-relief-opacity": 1,
  } });
  if (Number(C.outsideFade) > 0) {
    map.addSource("outside-fade", { type: "geojson", data: buildOutsideFade(cities, C.outsideFadeBounds) });
    map.addLayer({ id: "outside-fade", type: "fill", source: "outside-fade", paint: {
      "fill-color": C.colors.background, "fill-opacity": C.outsideFade,
    } });
  }
  map.addSource("cities", { type: "geojson", data: cities, promoteId: "slug" });
  map.addSource("suburbs", { type: "geojson", data: suburbs, promoteId: "slug" });
  map.addSource("roads", { type: "geojson", data: C.roads.data, promoteId: "suburb", attribution: C.roads.attribution });

  for (const slug of CITY_SLUGS) {
    const color = C.colors[slug];
    const filter: ExpressionSpecification = ["==", ["get", "slug"], slug];
    map.addLayer({ id: `city-${slug}`, source: "cities", type: "fill", filter, paint: {
      "fill-color": color,
      "fill-opacity": hoverExpression(0, C.opacity.cityHover),
    } });
    map.addLayer({ id: `outline-${slug}`, source: "cities", type: "line", filter, paint: {
      "line-color": hoverExpression(C.colors.ink, color),
      "line-width": C.outlines.city,
      "line-opacity": 1,
    } });
  }
  // White dimming sits above each non-selected city's relief, fill and outline.
  for (const slug of CITY_SLUGS) {
    map.addLayer({ id: `city-dim-${slug}`, source: "cities", type: "fill", filter: ["==", ["get", "slug"], slug], paint: {
      "fill-color": C.colors.background,
      "fill-opacity": 0,
    } });
  }
  const cityColor: ExpressionSpecification = ["match", ["get", "city"], "wellington", C.colors.wellington, "porirua", C.colors.porirua, C.colors["lower-hutt"]];
  const unlockedFilter: ExpressionSpecification = ["in", ["get", "slug"], ["literal", [...C.unlockedSuburbs]]];
  map.addLayer({ id: "suburb-fills", type: "fill", source: "suburbs", filter: ["==", ["get", "city"], ""], paint: {
    "fill-color": ["case", unlockedFilter, cityColor, C.colors.lockedWash],
    "fill-opacity": 0,
  } });
  const roadCityFilter = (city: CitySlug | null): ExpressionSpecification => ["in", ["get", "suburb"], ["literal", suburbs.features.filter(f => f.properties.city === city).map(f => f.properties.slug)]];
  const roadClassOpacity: ExpressionSpecification = ["match", ["get", "class"], "main", C.roads.opacities.main, "secondary", C.roads.opacities.secondary, C.roads.opacities.local];
  const roadOpacity = (progress: number): ExpressionSpecification => ["*", ease(progress),
    ["case", ["in", ["get", "suburb"], ["literal", [...C.unlockedSuburbs]]], C.roads.unlockedOpacity, ["*", roadClassOpacity, C.roads.lockedMultiplier]]];
  map.addLayer({ id: "road-lines", type: "line", source: "roads", filter: roadCityFilter(null), layout: { "line-cap": "round", "line-join": "round" }, paint: {
    "line-color": C.colors.roads,
    "line-width": ["match", ["get", "class"], "main", C.roads.widths.main, "secondary", C.roads.widths.secondary, C.roads.widths.local],
    "line-opacity": roadOpacity(0),
  } });
  map.addLayer({ id: "unlocked-suburb-glow", type: "line", source: "suburbs",
    filter: ["all", ["==", ["get", "city"], ""], unlockedFilter], paint: {
      "line-color": cityColor,
      "line-width": S.hoverGlow.width,
      "line-blur": S.hoverGlow.blur,
      "line-opacity": ["*", ["coalesce", ["feature-state", "glow"], 0], S.hoverGlow.opacity],
    } });
  map.addLayer({ id: "suburb-outlines", type: "line", source: "suburbs", filter: ["==", ["get", "city"], ""], paint: { "line-color": ["case", unlockedFilter, cityColor, C.colors.ink], "line-width": C.outlines.suburb, "line-opacity": 0 } });
  const cityLayers = CITY_SLUGS.map(slug => `city-${slug}`);

  function setSuburbHover(slug: string, active: boolean) {
    map.setFeatureState({ source: "suburbs", id: slug }, { hover: active });
    if (!isSuburbUnlocked(slug)) return;
    for (const marker of markers) {
      const el = marker.getElement();
      if (el.dataset.slug === slug) el.classList.toggle("is-suburb-hovered", active);
    }
    const previous = glows.get(slug);
    if (previous) cancelAnimationFrame(previous.frame);
    const from = previous?.value ?? 0;
    const target = active ? 1 : 0;
    const start = performance.now();
    const state = { value: from, frame: 0 };
    glows.set(slug, state);
    const tick = (now: number) => {
      if (disposed) return;
      const t = reducedMotion ? 1 : Math.min(1, (now - start) / S.hoverDuration);
      state.value = from + (target - from) * ease(t);
      map.setFeatureState({ source: "roads", id: slug }, { glow: state.value });
      map.setFeatureState({ source: "suburbs", id: slug }, { glow: state.value });
      if (t < 1) state.frame = requestAnimationFrame(tick);
      else if (!active) glows.delete(slug);
    };
    state.frame = requestAnimationFrame(tick);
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
      if (hovered.source === "suburbs") setSuburbHover(hovered.id, false);
      else map.setFeatureState(hovered, { hover: false });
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
    if (city) el.textContent = p.name;
    else {
      const badge = document.createElement("span");
      badge.className = "suburb-badge";
      const dot = document.createElement("span");
      dot.className = "suburb-badge-dot";
      dot.setAttribute("aria-hidden", "true");
      badge.append(dot, document.createTextNode(p.name));
      el.append(badge);
      el.style.setProperty("--badge-lift", `${S.badgeLift}px`);
      el.style.setProperty("--badge-duration", `${reducedMotion ? 0 : S.hoverDuration}ms`);
    }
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
        clearHover();
        hovered = { source: "suburbs", id: p.slug };
        setSuburbHover(p.slug, true);
      });
      el.addEventListener("focus", () => {
        if (busy) return;
        clearHover();
        hovered = { source: "suburbs", id: p.slug };
        setSuburbHover(p.slug, true);
      });
      el.addEventListener("blur", () => clearHover());
      el.addEventListener("mouseleave", () => {
        clearHover();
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
    const revealed = opacity.suburbs;
    const hovering = ["boolean", ["coalesce", ["feature-state", "hover"], false], false] as ExpressionSpecification;
    const unlockedOpacity: ExpressionSpecification = ["case", hovering, S.unlocked.hoverOpacity, S.unlocked.opacity];
    const lockedOpacity: ExpressionSpecification = ["case", hovering, S.locked.hoverOpacity, 0];
    map.setPaintProperty("road-lines", "line-opacity", roadOpacity(progress));
    map.setPaintProperty("suburb-fills", "fill-opacity", ["*", revealed, ["case", unlockedFilter, unlockedOpacity, lockedOpacity]]);
    map.setPaintProperty("suburb-outlines", "line-opacity", revealed);
    for (const slug of CITY_SLUGS) {
      map.setPaintProperty(`city-dim-${slug}`, "fill-opacity", slug === city ? 0 : opacity.dim);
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
    for (const [slug, glow] of glows) {
      cancelAnimationFrame(glow.frame);
      map.setFeatureState({ source: "roads", id: slug }, { glow: 0 });
      map.setFeatureState({ source: "suburbs", id: slug }, { glow: 0, hover: false });
    }
    glows.clear();
    selected = inward ? city : null;
    callbacks.cityChanged(selected);
    if (inward) {
      map.setFilter("road-lines", roadCityFilter(city));
      map.setFilter("suburb-fills", ["==", ["get", "city"], city]);
      map.setFilter("unlocked-suburb-glow", ["all", ["==", ["get", "city"], city], unlockedFilter]);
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
          map.setFilter("road-lines", roadCityFilter(null));
          map.setFilter("suburb-fills", ["==", ["get", "city"], ""]);
          map.setFilter("unlocked-suburb-glow", ["all", ["==", ["get", "city"], ""], unlockedFilter]);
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
      clearHover(); hovered = { source, id: String(f.id) };
      if (selected) setSuburbHover(String(f.id), true);
      else map.setFeatureState(hovered, { hover: true });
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
    map.setFilter("road-lines", roadCityFilter(initialCity));
    map.setFilter("suburb-fills", ["==", ["get", "city"], initialCity]);
    map.setFilter("unlocked-suburb-glow", ["all", ["==", ["get", "city"], initialCity], unlockedFilter]);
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
    dispose: () => { disposed = true; cancelFeedback(); for (const glow of glows.values()) cancelAnimationFrame(glow.frame); cancelAnimationFrame(frame); canvas.removeEventListener("touchstart", onTouchStart); canvas.removeEventListener("touchend", onTouchEnd); clearMarkers(); popup.remove(); },
  };
}