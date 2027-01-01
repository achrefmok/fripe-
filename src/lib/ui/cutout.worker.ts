import { cutPixels, MAX_SIDE } from "./cutout-core";

// Le détourage hors du fil de la page : le défilement et les gestes ne l'attendent jamais. Le navigateur
// a déjà la photo en cache, elle n'est pas téléchargée deux fois.
type Scope = { postMessage: (message: unknown) => void; onmessage: ((event: MessageEvent<{ id: number; src: string }>) => void) | null };
const scope = self as unknown as Scope;

async function cut(src: string): Promise<Blob | null> {
  const response = await fetch(src);
  if (!response.ok) return null;
  const image = await createImageBitmap(await response.blob());
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const width = Math.max(16, Math.round(image.width * scale));
  const height = Math.max(16, Math.round(image.height * scale));
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
  image.close();

  const pixels = context.getImageData(0, 0, width, height);
  const box = cutPixels(pixels.data, width, height);
  if (!box) return null;
  context.putImageData(pixels, 0, 0);

  const output = new OffscreenCanvas(box.width, box.height);
  output.getContext("2d")?.drawImage(canvas, box.left, box.top, box.width, box.height, 0, 0, box.width, box.height);
  return output.convertToBlob({ type: "image/webp", quality: 0.85 });
}

scope.onmessage = async ({ data }) => {
  const blob = await cut(data.src).catch(() => null);
  scope.postMessage({ id: data.id, blob });
};
