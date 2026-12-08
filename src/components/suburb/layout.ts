// Size the street map so the whole first row plus part of the second fits in the space left under the
// header (80px) and banner (clamp(260px, 34svh, 420px), set in SuburbPage). About 620 of the 1938 map
// units must fit there: 1440 / 620 = 2.32. Capped at 1400px wide, never narrower than 720px.
export const MAP_MAX_WIDTH = "max(720px, min(1400px, calc((100svh - 80px - clamp(260px, 34svh, 420px)) * 2.32)))";

// The products sit 70 units in from the edge of the 1440-unit-wide map: 70 / 1440 = 4.861%.
// Anything above the map (header, banner) uses this inset so its edges line up with the products.
export const MAP_INSET = "4.861%";
