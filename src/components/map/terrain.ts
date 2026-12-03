import { addProtocol } from "maplibre-gl";
import { MAP_CONFIG as C } from "./config";

const protocol = "sea-level-dem";

/** Terrarium: R * 256 + G + B / 256 - 32768; 128,0,0 encodes sea level. */
export function flattenTerrariumPixels(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] < 128) {
      pixels[i] = 128;
      pixels[i + 1] = 0;
      pixels[i + 2] = 0;
    }
  }
  return pixels;
}

// Keep the provider's actual tiles array in config; only DEM requests are transformed.
addProtocol(protocol, async (request, abortController) => {
  const response = await fetch(request.url.slice(`${protocol}://`.length), { signal: abortController.signal });
  if (!response.ok) throw new Error(`Terrain tile could not load (${response.status}).`);
  const bitmap = await createImageBitmap(await response.blob());
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Terrain tile could not be decoded.");
    context.drawImage(bitmap, 0, 0);
    const image = context.getImageData(0, 0, bitmap.width, bitmap.height);
    flattenTerrariumPixels(image.data);
    context.putImageData(image, 0, 0);
    return { data: await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer() };
  } finally { bitmap.close(); }
});

export function terrainRequest(url: string) {
  const isDem = C.terrain.source.tiles.some(template => {
    const prefix = template.slice(0, template.indexOf("{z}"));
    return url.startsWith(prefix);
  });
  return { url: isDem && C.terrain.flattenBelowSeaLevel && C.terrain.source.encoding === "terrarium" ? `${protocol}://${url}` : url };
}