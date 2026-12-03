# Architecture
- Use MapLibre with an empty style and source-controlled GeoJSON in public/data for geographic navigation; no basemap or external map credentials are needed.
- Bundle MapLibre's worker with Vite's worker URL import and limit it to two workers; this avoids preview dependency-worker failures and keeps mobile memory bounded.
- Keep terrain provider, exaggeration, shading, colors, opacity transitions, timing, and camera defaults in one map config; the renderer and tests consume the same values.
- Preserve the selected city in the home URL query when opening a suburb; browser history and direct return links then restore the same city without persistent storage.
- Resolve HTML marker collisions after camera movement, showing eligible labels as space permits; this keeps dense suburb clusters readable while polygon tooltips cover every suburb.
- Drape flat GeoJSON fills and outlines over raster DEM terrain, and use MapLibre's terrain-aware HTML markers; elevation must come from terrain rather than population or extruded blocks.
- Transform Terrarium tile requests through a cancellable browser protocol that clamps negative elevations to zero; this flattens the harbour without changing the configurable provider tiles array.
