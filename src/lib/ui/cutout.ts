import { cutPixels, MAX_SIDE } from "./cutout-core";

// Détourage d'une photo de pièce, dans le navigateur et sans service extérieur : voir cutout-core.ts.
// Le calcul se fait dans un fil à part ; les navigateurs anciens le font dans la page.
const cache = new Map<string, Promise<string | null>>();

let worker: Worker | null | undefined;
let last = 0;
const waiting = new Map<number, (blob: Blob | null) => void>();

function getWorker() {
  if (worker !== undefined) return worker;
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") return (worker = null);

  try {
    worker = new Worker(new URL("./cutout.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; blob: Blob | null }>) => {
      waiting.get(data.id)?.(data.blob);
      waiting.delete(data.id);
    };
    worker.onerror = () => {
      worker = null;
      waiting.forEach((done) => done(null));
      waiting.clear();
    };
  } catch {
    worker = null;
  }
  return worker;
}

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = src;
  });
}

async function cutInPage(src: string): Promise<Blob | null> {
  const image = await load(src);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(16, Math.round(image.naturalWidth * scale));
  const height = Math.max(16, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height);
  const box = cutPixels(pixels.data, width, height);
  if (!box) return null;
  context.putImageData(pixels, 0, 0);

  const output = document.createElement("canvas");
  output.width = box.width;
  output.height = box.height;
  output.getContext("2d")?.drawImage(canvas, box.left, box.top, box.width, box.height, 0, 0, box.width, box.height);
  return new Promise((resolve) => output.toBlob(resolve, "image/png"));
}

async function cut(src: string): Promise<string | null> {
  const thread = getWorker();
  const blob = thread
    ? await new Promise<Blob | null>((resolve) => {
        const id = ++last;
        waiting.set(id, resolve);
        thread.postMessage({ id, src: new URL(src, location.href).href });
      })
    : await cutInPage(src);
  return blob ? URL.createObjectURL(blob) : null;
}

// L'adresse d'une version détourée de l'image, ou null quand le détourage n'est pas fiable.
export function cutoutUrl(src: string): Promise<string | null> {
  let pending = cache.get(src);
  if (!pending) {
    pending = cut(src).catch(() => null);
    cache.set(src, pending);
  }
  return pending;
}
