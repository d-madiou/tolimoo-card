import type { PhotoArea } from "../templates/card";

export type Position = { x: number; y: number; zoom: number };
export const initialPosition: Position = { x: 0, y: 0, zoom: 1 };

export async function readPhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("format");
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    // Decoded image dimensions include the EXIF orientation.
    const scale = Math.min(
      1,
      2000 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const photo = document.createElement("canvas");
    photo.width = Math.max(1, Math.round(image.naturalWidth * scale));
    photo.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = photo.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, photo.width, photo.height);
    return photo;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Offsets are in template units, relative to a centered cover crop.
export function crop(
  photo: HTMLCanvasElement,
  area: PhotoArea,
  position: Position,
) {
  const zoom = Math.max(1, Math.min(4, position.zoom));
  const scale =
    Math.max(area.width / photo.width, area.height / photo.height) * zoom;
  const width = photo.width * scale,
    height = photo.height * scale;
  const dx = (width - area.width) / 2,
    dy = (height - area.height) / 2;
  const x = Math.max(-dx, Math.min(dx, position.x));
  const y = Math.max(-dy, Math.min(dy, position.y));
  return { width, height, left: x - dx, top: y - dy, position: { x, y, zoom } };
}

export function drawPhoto(
  ctx: CanvasRenderingContext2D,
  photo: HTMLCanvasElement,
  area: PhotoArea,
  position: Position,
) {
  const { width, height, shape } = area;
  const box = crop(photo, area, position);
  ctx.save();
  ctx.translate(area.x, area.y);
  ctx.beginPath();
  if (shape === "oval")
    ctx.ellipse(
      width / 2,
      height / 2,
      width / 2,
      height / 2,
      0,
      0,
      2 * Math.PI,
    );
  else if (shape === "arch") {
    const radius = Math.min(width / 2, height);
    ctx.ellipse(width / 2, radius, width / 2, radius, 0, Math.PI, 2 * Math.PI);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
  } else ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.drawImage(photo, box.left, box.top, box.width, box.height);
  ctx.restore();
}
