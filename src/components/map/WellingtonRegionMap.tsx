import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as maplibregl from "maplibre-gl";
import mapWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadBoundaries } from "./data";
import { createMapController } from "./controller";
import { CITY_SLUGS, MAP_CONFIG as C, isCitySlug, type CitySlug } from "./config";
import { terrainRequest } from "./terrain";

maplibregl.setWorkerUrl(mapWorkerUrl);
maplibregl.setWorkerCount(2);

const WellingtonRegionMap = () => {
  const container = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createMapController> | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const initial = new URLSearchParams(location.search).get("city");
  const initialCity = useRef(isCitySlug(initial) ? initial : null);
  const [city, setCity] = useState<CitySlug | null>(initialCity.current);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [cityNames, setCityNames] = useState<Record<string, string>>({});
  const navigation = useRef(navigate);
  navigation.current = navigate;

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let disposed = false;
    let map: maplibregl.Map | undefined;
    let observer: ResizeObserver | undefined;
    setError(null); setReady(false);
    loadBoundaries().then(({ cities, suburbs }) => {
      if (disposed) return;
      setCityNames(Object.fromEntries(cities.features.map(f => [f.properties.slug, f.properties.name])));
      try {
        map = new maplibregl.Map({
          container: element,
          style: { version: 8, transition: { duration: 0, delay: 0 }, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": C.colors.background } }] },
          center: C.camera.center, zoom: C.camera.initialZoom,
          pitch: C.camera.overviewPitch, bearing: C.camera.bearing,
          minZoom: C.camera.minZoom, maxZoom: C.camera.maxZoom,
          attributionControl: false,
          transformRequest: terrainRequest,
          canvasContextAttributes: { preserveDrawingBuffer: true },
        });
        const instance = map;
        instance.addControl(new maplibregl.AttributionControl({ compact: false, customAttribution: C.attribution }), "bottom-right");
        instance.on("error", event => { console.error("Map rendering:", event.error.message); });
        instance.on("load", () => {
          if (disposed) return;
          try {
            controller.current = createMapController(instance, cities, suburbs, initialCity.current, {
              cityChanged: selected => {
                setCity(selected);
                initialCity.current = selected;
                const query = new URLSearchParams(window.location.search);
                if (selected) query.set("city", selected); else query.delete("city");
                navigation.current({ pathname: "/", search: query.size ? `?${query}` : "", hash: "#map" }, { replace: true });
              },
              busyChanged: setBusy,
              openSuburb: (slug, selected) => navigation.current(`/suburb/${slug}`, { state: { mapCity: selected } }),
            });
            setReady(true);
            observer = new ResizeObserver(() => controller.current?.resize());
            observer.observe(element);
          } catch (cause) { setError(cause instanceof Error ? cause.message : "The map could not be displayed."); }
        });
      } catch { setError("This device could not start the 3D map. Check that hardware acceleration is enabled."); }
    }).catch(cause => { if (!disposed) setError(cause instanceof Error ? cause.message : "The map could not be loaded."); });
    return () => { disposed = true; observer?.disconnect(); controller.current?.dispose(); controller.current = null; map?.remove(); };
  }, [retry]);

  useEffect(() => {
    if (ready && location.hash === "#map") document.getElementById("map")?.scrollIntoView({ block: "start" });
  }, [ready]);

  const theme = {
    "--map-background": C.colors.background,
    "--map-foreground": C.colors.label,
    "--map-muted": C.colors.muted,
    "--map-wellington": C.colors.wellington,
    "--map-porirua": C.colors.porirua,
    "--map-lower-hutt": C.colors["lower-hutt"],
    "--map-ink": C.colors.ink,
    "--map-border": C.colors.border,
    "--map-shadow": C.colors.badgeShadow,
    "--map-shadow-hover": C.colors.badgeHoverShadow,
    "--map-tooltip-shadow": C.colors.tooltipShadow,
    "--map-dot-size": `${C.labels.dotSize}px`,
  } as CSSProperties;

  return (
    <section id="map" className="relative w-full scroll-mt-20" style={theme}>
      <div className="container mx-auto px-6 py-12 md:py-16 text-center space-y-4">
        <span className="text-caption text-muted-foreground">Explore</span>
        <h2 className="text-headline">Shop by Region</h2>
      </div>
      <div className="region-map-surface" aria-label="Wellington region interactive 3D map" aria-busy={busy || !ready}>
        <div ref={container} className="region-map-canvas" />
        <div className="region-map-toolbar">
          {city ? <Button variant="outline" className="map-control" disabled={busy || !ready} onClick={() => controller.current?.back()}><ArrowLeft />Back to all cities</Button> : <span className="map-overview-title">Greater Wellington</span>}
          {city && <span className="map-city-title">{cityNames[city]}</span>}
        </div>
        <div className="region-map-zoom">
          <Button variant="outline" size="icon" className="map-control" aria-label="Zoom in" title="Zoom in" disabled={busy || !ready} onClick={() => controller.current?.zoom(1)}><Plus /></Button>
          <Button variant="outline" size="icon" className="map-control" aria-label="Zoom out" title="Zoom out" disabled={busy || !ready} onClick={() => controller.current?.zoom(-1)}><Minus /></Button>
        </div>
        {!ready && !error && <div className="map-status" role="status">Loading boundaries…</div>}
        {error && <div className="map-status" role="alert"><p>{error}</p><Button variant="outline" className="map-control mt-4" onClick={() => setRetry(value => value + 1)}>Try again</Button></div>}
        <span className="sr-only" role="status">{busy ? "Map transition in progress" : city ? `${cityNames[city]} suburbs` : "All cities"}</span>
      </div>
      {!city && <div className="container mx-auto px-6 py-8 flex flex-wrap justify-center gap-4">
        {CITY_SLUGS.map(slug => <Button key={slug} variant="outline" disabled={!ready || busy} onClick={() => controller.current?.selectCity(slug)}><span className="map-city-swatch" data-city={slug} />{cityNames[slug] ?? slug}</Button>)}
      </div>}
    </section>
  );
};

export default WellingtonRegionMap;