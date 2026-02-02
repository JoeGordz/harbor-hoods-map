import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import mapImage from "@/assets/wide-map-v4.png";

interface Region {
  id: string;
  name: string;
  color: string;
  glowColor: string;
  polygon: string;
  cardPosition: { x: number; y: number };
}

const regions: Region[] = [
  {
    id: "region-wellington",
    name: "Wellington",
    color: "rgb(5, 133, 189)",
    glowColor: "rgba(5, 133, 189, 0.4)",
    polygon: "1299.545,1182.159 1289.323,1160.825 1289.323,1127.048 1260.434,1107.048 1266.212,1071.048 1265.767,1058.603 1203.989,1031.937 1177.323,1021.27 1171.545,1015.492 1154.656,1033.27 1143.545,1038.603 1104.878,1023.048 1075.989,1019.492 1058.656,1049.27 1030.656,1091.492 1012.878,1116.825 996.434,1145.27 988.878,1176.825 980.434,1200.825 959.545,1207.048 938.212,1223.492 892.73,1247.196 853.026,1251.937 845.915,1305.862 819.249,1346.751 802.063,1365.122 783.101,1378.159 770.656,1430.307 739.841,1483.64 735.101,1504.974 721.471,1537 702.508,1590.899 688.878,1599.196 688.286,1634.751 678.804,1644.233 642.063,1634.159 615.397,1619.937 568.582,1652.529 545.471,1662.011 553.175,1688.085 541.323,1731.937 517.026,1764.529 480.286,1778.751 438.804,1782.307 424.582,1814.899 391.397,1840.974 372.434,1863.492 370.063,1871.788 335.693,1867.64 326.212,1811.344 309.026,1817.862 290.063,1852.825 272.286,1854.011 255.693,1803.048 238.508,1804.233 186.952,1895.492 147.249,1929.862 111.693,1985.566 83.841,2056.677 61.915,2093.418 46.508,2181.714 63.101,2238.603 77.323,2290.751 130.063,2284.233 153.175,2294.307 158.508,2319.788 143.693,2354.751 158.508,2392.677 156.138,2435.344 172.73,2458.455 182.804,2469.122 192.878,2499.937 245.026,2530.159 262.212,2539.048 275.841,2572.825 300.73,2591.196 313.767,2601.27 309.619,2634.455 326.212,2639.196 332.73,2674.751 351.101,2652.233 386.063,2666.455 447.101,2668.825 475.545,2708.529 496.878,2718.011 557.323,2720.974 570.952,2732.233 570.952,2745.27 619.545,2805.714 654.508,2808.085 672.286,2822.899 686.508,2843.64 706.656,2835.344 723.841,2811.64 749.915,2806.899 777.175,2765.418 794.063,2735.64 841.175,2733.862 869.619,2723.64 901.619,2736.085 937.175,2732.529 947.841,2709.862 970.063,2709.862 997.175,2737.418 1010.508,2733.418 1044.286,2699.64 1067.841,2697.418 1079.397,2707.196 1112.286,2703.64 1123.841,2686.751 1140.286,2691.64 1152.286,2709.862 1173.175,2717.862 1173.915,2680.381 1187.545,2662.603 1169.767,2636.529 1177.471,2576.677 1197.619,2567.788 1245.026,2572.529 1252.73,2612.825 1261.026,2636.529 1283.545,2648.381 1281.767,2700.529 1303.693,2683.344 1339.841,2690.455 1352.878,2704.677 1389.026,2653.122 1389.026,2605.714 1410.36,2598.603 1423.397,2580.825 1466.656,2588.529 1471.989,2538.751 1460.138,2516.233 1407.397,2494.899 1396.138,2474.751 1429.915,2389.27 1428.434,2315.196 1450.36,2290.011 1426.952,2265.714 1431.101,2233.122 1399.841,2221.122 1386.952,2201.122 1355.397,2265.566 1361.175,2294.011 1332.73,2325.122 1338.952,2340.233 1288.286,2454.455 1259.397,2468.677 1224.286,2454.455 1200.286,2429.122 1235.397,2373.122 1261.175,2346.455 1245.175,2246.899 1244.73,2206.455 1188.73,2245.122 1158.063,2245.566 1139.397,2236.677 1114.063,2242.455 1089.619,2203.788 1106.656,2163.64 1128.286,2163.937 1134.804,2168.974 1159.693,2162.751 1157.026,2093.418 1141.323,2046.899 1146.36,2022.899 1172.73,2003.937 1179.693,1990.011 1192.138,1964.677 1266.804,1936.233 1346.804,1861.122 1355.249,1856.233 1430.508,1776.974 1543.841,1703.64 1571.841,1692.974 1599.841,1650.307 1607.397,1615.196 1597.619,1573.418 1617.175,1531.64 1612.73,1503.196 1631.397,1458.751 1654.508,1446.307 1654.508,1402.751 1647.397,1383.196 1690.063,1339.64 1730.063,1271.196 1770.063,1202.751 1825.915,1106.751 1822.804,1084.085 1812.582,1076.974 1789.915,1061.418 1753.471,1053.862 1741.471,1070.751 1733.915,1072.085 1708.138,1067.64 1690.36,1092.085 1683.249,1107.64 1662.36,1104.974 1656.582,1117.862 1620.138,1116.085 1602.36,1151.64 1585.026,1158.307 1536.582,1140.974 1517.026,1117.862 1481.471,1105.862 1482.36,1059.196 1468.138,1058.751 1445.915,1074.751 1425.026,1074.751 1408.582,1094.751 1390.804,1114.751 1365.026,1125.862 1333.026,1164.085 1310.36,1180.974 1299.545,1182.159",
    cardPosition: { x: 35, y: 60 },
  },
  {
    id: "region-porirua",
    name: "Porirua",
    color: "rgb(237, 28, 36)",
    glowColor: "rgba(237, 28, 36, 0.4)",
    polygon: "1097.026,1002.751 1132.582,1014.011 1144.434,1022.307 1163.397,1002.751 1185.323,1002.751 1204.286,1018.159 1255.249,1035.937 1281.915,1056.677 1281.915,1086.307 1281.915,1101.714 1299.693,1116.529 1307.397,1140.233 1310.952,1158.011 1360.138,1113.566 1392.73,1094.011 1411.101,1062.603 1429.471,1053.714 1441.323,1060.233 1472.138,1041.862 1495.249,1048.974 1498.804,1094.603 1532.582,1102.899 1551,1131.344 1584.138,1145.566 1598.36,1133.714 1610.804,1106.455 1645.175,1101.714 1655.249,1092.233 1674.212,1092.233 1704.434,1051.937 1734.063,1056.085 1747.101,1038.899 1796.878,1050.751 1834.952,1072.974 1861.915,1071.492 1898.063,1081.566 1904.286,1061.122 1916.73,1006.899 1858.063,999.788 1853.323,965.122 1862.212,927.492 1884.878,891.937 1902.656,879.937 1926.212,826.603 1960.434,786.603 1953.767,767.048 1943.989,752.381 1944.434,721.27 1919.989,714.159 1906.656,712.825 1891.989,704.825 1847.989,711.937 1818.212,705.27 1736.878,709.714 1737.323,692.825 1747.989,671.048 1732.434,667.492 1694.656,698.603 1677.323,703.937 1658.656,700.381 1587.101,801.714 1565.767,835.048 1531.989,872.381 1514.656,903.937 1481.767,907.937 1459.989,903.492 1468.878,887.937 1465.323,864.825 1487.545,798.159 1521.323,784.381 1564.434,760.825 1565.767,733.714 1582.656,729.714 1614.212,679.937 1612.286,648.085 1600.952,618.085 1564.952,607.196 1560.063,592.529 1546.063,592.529 1530.73,580.307 1501.397,606.085 1475.841,621.196 1461.397,626.529 1442.508,656.085 1430.286,674.974 1437.397,690.751 1454.508,703.64 1447.619,724.307 1425.175,724.974 1395.841,713.196 1370.508,715.64 1339.175,729.418 1323.619,733.122 1312.286,762.677 1288.508,758.899 1280.063,769.566 1252.952,771.122 1245.397,792.455 1253.397,819.122 1237.767,859.788 1200.73,862.455 1164.582,917.566 1155.989,924.677 1154.508,954.603 1122.508,987.788 1097.026,1002.751",
    cardPosition: { x: 50, y: 28 },
  },
  {
    id: "region-lower-hutt",
    name: "Lower Hutt",
    color: "rgb(10, 176, 75)",
    glowColor: "rgba(10, 176, 75, 0.4)",
    polygon: "1935.471,1009.048 1921.693,1030.825 1917.249,1074.381 1905.693,1094.825 1865.693,1092.159 1839.471,1097.048 1829.249,1130.825 1805.249,1174.381 1766.582,1231.27 1717.545,1322.381 1683.175,1368.603 1661.249,1386.381 1673.101,1411.862 1668.952,1460.455 1641.693,1474.677 1628.063,1502.529 1623.915,1546.974 1612.063,1584.899 1622.138,1626.974 1612.656,1663.714 1577.693,1705.788 1600.804,1705.788 1655.915,1720.011 1692.656,1729.492 1744.212,1756.751 1796.952,1782.233 1825.989,1799.418 1834.286,1813.048 1853.249,1796.455 1850.878,1870.529 1854.434,1893.64 1869.249,1913.196 1896.508,1949.344 1919.026,1980.159 1918.434,1997.344 1905.397,2010.974 1914.878,2032.307 1892.952,2072.603 1891.175,2101.048 1872.804,2128.899 1878.138,2144.899 1888.212,2156.751 1884.656,2188.159 1857.397,2210.085 1830.73,2233.196 1796.36,2252.159 1796.952,2316.159 1767.323,2349.344 1756.063,2372.455 1744.804,2380.159 1735.915,2427.566 1713.989,2449.492 1684.36,2477.937 1663.026,2485.048 1652.952,2552.603 1631.026,2576.307 1601.989,2594.677 1590.138,2608.899 1579.471,2663.418 1561.693,2720.307 1556.36,2744.603 1533.841,2781.937 1518.434,2825.196 1533.841,2843.64 1551,2869.048 1564.063,2869.048 1574.73,2838.825 1574.138,2894.529 1590.138,2908.159 1599.619,2922.381 1610.286,2946.677 1622.73,2953.196 1632.212,2907.566 1631.619,2957.344 1657.101,2982.233 1680.804,3005.937 1706.286,3005.937 1722.286,2995.27 1723.471,2969.196 1735.323,2946.677 1756.656,2924.751 1772.063,2857.788 1778.582,2837.64 1772.063,2790.825 1797.545,2721.492 1821.841,2673.492 1828.952,2626.677 1829.545,2569.788 1846.73,2517.64 1872.212,2473.196 1896.212,2451.862 1931.175,2450.677 1957.841,2429.344 1959.026,2412.159 1916.36,2400.307 1918.138,2380.159 1957.841,2317.937 1956.656,2301.937 1976.212,2263.418 2206.73,2347.566 2222.73,2302.529 2288.36,2314.974 2301.397,2298.381 2307.323,2266.381 2291.915,2258.085 2301.397,2212.455 2285.841,2192.603 2281.397,2146.381 2314.73,2179.714 2322.73,2206.825 2346.286,2231.714 2382.73,2244.159 2400.952,2241.937 2426.286,2231.27 2454.73,2243.714 2467.175,2259.714 2493.841,2267.714 2558.73,2253.492 2578.286,2253.492 2581.841,2273.048 2571.175,2318.381 2568.508,2380.603 2572.063,2438.381 2598.73,2462.381 2630.73,2474.825 2660.952,2465.048 2720.508,2470.381 2747.175,2490.825 2772.063,2489.937 2780.952,2478.381 2783.619,2449.937 2815.175,2429.788 2837.841,2399.122 2848.508,2369.788 2875.175,2351.566 2882.73,2316.455 2913.397,2302.233 2943.619,2284.455 2947.619,2251.122 2971.175,2210.677 2991.175,2197.344 2995.619,2173.788 3021.249,2169.344 3022.582,2140.455 2996.804,2097.344 2992.36,2055.122 3022.582,2026.677 3017.619,2006.603 2991.619,1991.048 2973.841,1934.159 2953.175,1908.381 2956.286,1854.825 2982.952,1839.048 2990.656,1817.048 2992.212,1777.27 3001.989,1748.159 3008.952,1730.677 2998.286,1711.122 2977.397,1700.011 2968.508,1675.862 2976.804,1661.937 2990.73,1650.677 2986.878,1632.603 2977.693,1610.381 2958.138,1599.122 2937.397,1606.529 2929.989,1618.381 2912.508,1631.418 2909.249,1654.825 2891.471,1660.751 2856.508,1658.085 2826.286,1644.455 2802.286,1631.122 2782.73,1634.085 2751.323,1667.566 2731.767,1677.048 2717.545,1668.159 2694.434,1648.603 2647.323,1646.825 2619.767,1634.381 2596.656,1641.492 2580.656,1606.825 2555.767,1606.825 2533.545,1622.825 2480.212,1622.825 2433.989,1565.937 2423.545,1550.159 2421.323,1508.381 2445.767,1504.603 2457.323,1498.825 2475.101,1493.937 2504.434,1401.566 2573.989,1391.566 2583.989,1322.677 2585.026,1316.233 2526.212,1304.233 2506.656,1280.233 2501.323,1256.233 2473.175,1229.122 2498.508,1197.344 2427.841,1079.64 2466.952,1056.529 2466.286,1046.529 2447.175,1038.751 2384.73,1025.862 2351.619,1008.529 2328.952,954.529 2311.619,952.751 2301.841,962.085 2309.619,995.64 2301.175,1011.196 2274.508,1028.974 2255.619,1053.64 2249.175,1059.64 2171.397,1041.64 2147.304,1103.788 2102.193,1094.899 2087.971,1090.011 2074.86,1099.566 2055.526,1085.344 2031.304,1091.788 2012.193,1072.677 1962.193,1064.011 1935.471,1009.048",
    cardPosition: { x: 75, y: 55 },
  },
];

const RegionMap = () => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  
  // Pan and zoom state
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleRegionClick = (regionId: string) => {
    if (isDragging) return;
    const urlId = regionId.replace("region-", "");
    navigate(`/region/${urlId}`);
  };

  // Pan handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target instanceof SVGPolygonElement) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Zoom handler
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(Math.max(scale * delta, 0.5), 3);
    setScale(newScale);
  }, [scale]);

  // Cleanup dragging on mouse leave
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  return (
    <section id="map" className="relative w-full overflow-hidden bg-background">
      {/* Header */}
      <div className="container mx-auto px-6 py-12 md:py-16">
        <div className="text-center space-y-4">
          <span className="text-caption text-muted-foreground">Explore</span>
          <h2 className="text-headline">Shop by Region</h2>
          <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto">
            Discover merchandise inspired by the Greater Wellington region. Hover over a region to preview, click to explore.
          </p>
        </div>
      </div>

      {/* Interactive Map Container */}
      <div
        ref={containerRef}
        className="relative w-full cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        style={{ touchAction: "none" }}
      >
        <div
          className="relative w-full transition-transform duration-100"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center center",
          }}
        >
          {/* Base Map Image (dims when hovering) */}
          <div 
            className="relative w-full transition-all duration-300 ease-out"
            style={{
              filter: hoveredRegion ? "brightness(0.5) saturate(0.7)" : "brightness(1)",
            }}
          >
            <img
              src={mapImage}
              alt="Wellington Region Map"
              className="w-full h-auto block pointer-events-none"
              draggable={false}
            />
          </div>

          {/* SVG with clipped region images */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 3102 3074"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Clip paths for each region */}
              {regions.map((region) => (
                <clipPath key={`clip-${region.id}`} id={`clip-${region.id}`}>
                  <polygon points={region.polygon} />
                </clipPath>
              ))}

              {/* Drop shadow filter */}
              <filter id="drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="15" stdDeviation="12" floodColor="rgba(0,0,0,0.4)" />
              </filter>

              {/* Glow filters for each region */}
              {regions.map((region) => (
                <filter key={`glow-${region.id}`} id={`glow-${region.id}`} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feFlood floodColor={region.color} floodOpacity="0.6" result="color" />
                  <feComposite in="color" in2="blur" operator="in" result="glow" />
                  <feMerge>
                    <feMergeNode in="glow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              ))}
            </defs>

            {/* Clipped region images that lift on hover */}
            {regions.map((region) => {
              const isHovered = hoveredRegion === region.id;

              return (
                <g
                  key={region.id}
                  clipPath={`url(#clip-${region.id})`}
                  className="transition-all duration-300 ease-out"
                  style={{
                    transform: isHovered ? "translateY(-8px)" : "translateY(0)",
                    filter: isHovered ? `url(#drop-shadow) url(#glow-${region.id})` : "none",
                    opacity: isHovered ? 1 : hoveredRegion ? 0.3 : 0,
                  }}
                >
                  <image
                    href={mapImage}
                    x="0"
                    y="0"
                    width="3102"
                    height="3074"
                    style={{
                      filter: isHovered ? "brightness(1.15) saturate(1.2)" : "brightness(1)",
                    }}
                  />
                </g>
              );
            })}

            {/* Invisible hit areas */}
            {regions.map((region) => (
              <polygon
                key={`hit-${region.id}`}
                points={region.polygon}
                fill="transparent"
                className="cursor-pointer pointer-events-auto"
                onMouseEnter={() => setHoveredRegion(region.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => handleRegionClick(region.id)}
              />
            ))}
          </svg>

          {/* Floating Region Cards */}
          {regions.map((region) => {
            const isHovered = hoveredRegion === region.id;

            return (
              <div
                key={`card-${region.id}`}
                className={`absolute pointer-events-none transition-all duration-300 ease-out z-10
                           transform -translate-x-1/2 -translate-y-1/2
                           ${isHovered ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}
                style={{
                  left: `${region.cardPosition.x}%`,
                  top: `${region.cardPosition.y}%`,
                }}
              >
                <div
                  className="bg-background/95 backdrop-blur-sm rounded-lg px-6 py-4 shadow-xl border-2"
                  style={{
                    borderColor: region.color,
                    boxShadow: `0 12px 40px -8px ${region.glowColor}`,
                  }}
                >
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Explore</p>
                  <h3 className="font-serif text-xl md:text-2xl text-foreground">{region.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">Click to discover →</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Region buttons */}
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-wrap justify-center gap-4">
          {regions.map((region) => (
            <button
              key={`btn-${region.id}`}
              onClick={() => handleRegionClick(region.id)}
              onMouseEnter={() => setHoveredRegion(region.id)}
              onMouseLeave={() => setHoveredRegion(null)}
              className={`px-6 py-3 rounded-lg border-2 transition-all duration-300 ease-out
                         hover:scale-105 ${
                           hoveredRegion === region.id
                             ? "bg-foreground text-background"
                             : "bg-transparent text-foreground hover:bg-muted"
                         }`}
              style={{
                borderColor: region.color,
                boxShadow: hoveredRegion === region.id
                  ? `0 4px 20px -4px ${region.glowColor}`
                  : undefined,
              }}
            >
              <span className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: region.color }}
                />
                {region.name}
              </span>
            </button>
          ))}
        </div>

        {/* Zoom controls */}
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => setScale(Math.min(scale * 1.2, 3))}
            className="px-4 py-2 rounded border border-border bg-background hover:bg-muted transition-colors"
          >
            Zoom In
          </button>
          <button
            onClick={() => setScale(Math.max(scale * 0.8, 0.5))}
            className="px-4 py-2 rounded border border-border bg-background hover:bg-muted transition-colors"
          >
            Zoom Out
          </button>
          <button
            onClick={() => { setScale(1); setPosition({ x: 0, y: 0 }); }}
            className="px-4 py-2 rounded border border-border bg-background hover:bg-muted transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    </section>
  );
};

export default RegionMap;
