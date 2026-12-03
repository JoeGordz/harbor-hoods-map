# Architecture
- Use MapLibre with an empty style and source-controlled GeoJSON in public/data for geographic navigation; no basemap or external map credentials are needed.
- Bundle MapLibre's worker with Vite's worker URL import and limit it to two workers; this avoids preview dependency-worker failures and keeps mobile memory bounded.
- Keep terrain provider, exaggeration, shading, colors, opacity transitions, timing, and camera defaults in one map config; the renderer and tests consume the same values.
- Preserve the selected city in the home URL query when opening a suburb; browser history and direct return links then restore the same city without persistent storage.
- Keep permanent suburb markers only for config-unlocked slugs, offsetting collisions rather than hiding badges; availability badges must stay readable in the selected city.
- Drape flat GeoJSON fills and outlines over raster DEM terrain, with elevation-based color-relief whitening only sea level, greyscale hillshade, unlocked-only feature-state glow and an inner badge element for visual lift; this preserves surrounding land relief and MapLibre marker positioning.
- Derive maxBounds from the combined city extent with a public center-only transform constraint to preserve pitched overview framing, and build polygon-clipped outside fading only when configured above zero; surrounding land remains visible and noninteractive by default.
- Use the central unlocked-slug predicate for map labels, click navigation, and direct suburb pages; all entry points must agree on availability.
- Transform Terrarium tile requests through a cancellable browser protocol that clamps negative elevations to zero; this flattens the harbour without changing the configurable provider tiles array.

- Load source-controlled road GeoJSON with suburb-promoted IDs; filter by the selected city’s suburb slugs and mirror unlocked hover state without including roads in pointer hit queries.
