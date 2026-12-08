import { BLOCKS, StreetRoads } from "./streetData";

// Placeholder products: swap for real data (name, price, image, link) later.
const PLACEHOLDERS = Array.from({ length: 12 }, (_, i) => ({
  id: String(i + 1).padStart(2, "0"),
  name: `PRODUCT ${String(i + 1).padStart(2, "0")}`,
  price: ["$39", "$45", "$49", "$59", "$55", "$89", "$35", "$65", "$79", "$42", "$52", "$95"][i],
}));

const TEE_PATH =
  "M-62,-70 L-26,-82 C-20,-62 20,-62 26,-82 L62,-70 L100,-30 L72,-4 L52,-20 L52,86 L-52,86 L-52,-20 L-72,-4 L-100,-30 Z";

const Tee = ({ className = "" }: { className?: string }) => (
  <g className={className}>
    <path d={TEE_PATH} fill="#fff" stroke="#d4d4d0" strokeWidth="2" strokeLinejoin="round" />
    <path d="M-26,-82 C-20,-62 20,-62 26,-82" fill="none" stroke="#d4d4d0" strokeWidth="2" />
  </g>
);

// Size the map so the whole first row plus part of the second fits in the space left under the
// header (80px) and banner (clamp(260px, 34svh, 420px), set in SuburbPage). About 620 of the 1938 map
// units must fit there: 1440 / 620 = 2.32. Capped at 1400px wide, never narrower than 720px.
const MAP_MAX_WIDTH = "max(720px, min(1400px, calc((100svh - 80px - clamp(260px, 34svh, 420px)) * 2.32)))";

interface Props {
  suburbName: string;
}

/** Birds-eye street map of product blocks. Layout comes from the Illustrator export (1440 x 1938). */
const SuburbStreetGrid = ({ suburbName }: Props) => (
  <>
    {/* Desktop: street map. Width is capped so the products stay a sensible size on wide screens;
        roads are allowed to run past the edges of the map (overflow-visible) and are cut off by the page edge. */}
    <div className="hidden md:block overflow-hidden bg-background" aria-label={`${suburbName} products`}>
      <svg viewBox="0 0 1440 1938" className="mx-auto block h-auto w-full overflow-visible" style={{ maxWidth: MAP_MAX_WIDTH }} preserveAspectRatio="xMidYMin meet" role="list">
        {BLOCKS.map((b, i) => {
          const p = PLACEHOLDERS[i];
          return (
            <g key={b.id} role="listitem" className="group cursor-pointer">
              <path
                d={b.d}
                className="fill-[#f0f0ee] group-hover:fill-[#e3e3e0] transition-colors duration-300 ease-out"
              />
              <g transform={`translate(${b.cx},${b.cy - 20}) scale(1.35)`}>
                <Tee />
              </g>
              <text
                x={b.cx}
                y={b.ty}
                textAnchor="middle"
                className="fill-foreground text-[22px] font-bold tracking-[0.14em] transition-opacity duration-300 group-hover:opacity-0"
              >
                {p.name}
              </text>
              <text
                x={b.cx}
                y={b.ty}
                textAnchor="middle"
                className="fill-foreground text-[22px] font-bold tracking-[0.14em] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              >
                {`${p.price} · SHOP`}
              </text>
            </g>
          );
        })}
        <StreetRoads />
      </svg>
    </div>

    {/* Phone: simple 2-across grid until the phone street layout is designed */}
    <div className="md:hidden grid grid-cols-2 gap-3 px-3 py-3" aria-label={`${suburbName} products`}>
      {PLACEHOLDERS.map((p) => (
        <div
          key={p.id}
          className="group flex aspect-[4/5] flex-col items-center justify-center bg-[#f0f0ee] transition-colors duration-300 active:bg-[#e3e3e0]"
        >
          <svg viewBox="-110 -95 220 190" className="w-3/5">
            <Tee />
          </svg>
          <span className="mt-3 text-xs font-bold tracking-[0.14em]">{p.name}</span>
        </div>
      ))}
    </div>
  </>
);

export default SuburbStreetGrid;
