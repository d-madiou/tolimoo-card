import { formatDate, formatTime } from "./details";
import {
  card,
  type Details,
  type Slot,
  type Template,
} from "../templates/card";
import { spread } from "../templates/layout";
import { drawPhoto, type Position } from "./photo";

type LoadedTemplate = Template & { image: HTMLImageElement };
const font = (slot: Slot, size: number) =>
  `${slot.weight} ${size}px "${slot.font}"`;
const watermarkFont = '400 31px "Montserrat"';

export async function prepareTemplate(
  template: Template,
): Promise<LoadedTemplate> {
  const image = new Image();
  image.src = template.frame;
  const fonts = new Set(template.slots.map((slot) => font(slot, slot.maxSize)));
  fonts.add(watermarkFont);
  await Promise.all([
    image.decode(),
    ...Array.from(fonts, (f) => document.fonts.load(f, "Aïcha")),
  ]);
  return { ...template, image };
}

function linesFor(ctx: CanvasRenderingContext2D, slot: Slot, text: string) {
  const width = (value: string) => {
    const m = ctx.measureText(value);
    return Math.max(
      m.width,
      m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
    );
  };
  for (let size = slot.maxSize; size >= slot.minSize; size--) {
    ctx.font = font(slot, size);
    if (width(text) <= slot.maxWidth) return { size, lines: [text] };
  }
  const lines: string[] = [];
  const chars = Array.from(
    new Intl.Segmenter("fr", { granularity: "grapheme" }).segment(text),
    (s) => s.segment,
  );
  // Prefer a word break near the ideal width, reserving room for the rest.
  while (lines.length < slot.maxLines - 1) {
    const remaining = width(chars.join(""));
    if (remaining <= slot.maxWidth) break;
    const count = Math.min(
      slot.maxLines - lines.length,
      Math.ceil(remaining / slot.maxWidth),
    );
    const target = remaining / count;
    let best = 1,
      score = Infinity;
    for (let i = 1; i < chars.length; i++) {
      const w = width(chars.slice(0, i).join("").trim());
      const overflow = Math.max(
        0,
        w - slot.maxWidth,
        remaining - w - slot.maxWidth * (count - 1),
      );
      const splitWord = chars[i] !== " " && chars[i - 1] !== " ";
      const cost =
        Math.abs(target - w) + overflow * 3 + (splitWord ? target * 0.45 : 0);
      if (cost < score) {
        score = cost;
        best = i;
      }
    }
    lines.push(chars.splice(0, best).join("").trim());
    if (chars[0] === " ") chars.shift();
  }
  lines.push(chars.join("").trim());
  return { size: slot.minSize, lines };
}

function drawSlot(ctx: CanvasRenderingContext2D, slot: Slot, text: string) {
  ctx.save();
  ctx.textAlign = "left";
  ctx.fillStyle = slot.color;
  const { size, lines } = linesFor(ctx, slot, text);
  const spacing = size * slot.lineHeight;
  lines.forEach((line, index) => {
    const m = ctx.measureText(line);
    const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const anchor =
      slot.align === "center" ? 0.5 : slot.align === "right" ? 1 : 0;
    ctx.save();
    ctx.translate(slot.x, slot.y + (index - (lines.length - 1) / 2) * spacing);
    // Fit even an unbroken final line without dropping letters or script flourishes.
    ctx.scale(
      Math.min(1, slot.maxWidth / Math.max(1, width)),
      Math.min(1, spacing / Math.max(1, height)),
    );
    ctx.fillText(
      line,
      m.actualBoundingBoxLeft - anchor * width,
      (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
    ctx.restore();
  });
  ctx.restore();
}

function watermark(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(card.width / 2, card.height / 2);
  ctx.rotate(-Math.PI / 6);
  ctx.font = watermarkFont;
  ctx.textAlign = "center";
  for (let row = -6; row <= 6; row++) {
    for (let col = -3; col <= 3; col++) {
      const x = col * 445 + (row % 2) * 222,
        y = row * 210;
      const label = "TolimooCard - Aperçu";
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      ctx.fillText(label, x + 1, y + 1);
      ctx.fillStyle = "rgba(68,53,31,0.16)";
      ctx.fillText(label, x, y);
    }
  }
  ctx.restore();
}

// All inputs are ready to draw. Only the newly allocated canvas is mutated.
export function renderCard(
  template: LoadedTemplate,
  data: Details,
  photo: HTMLCanvasElement,
  position: Position,
  size: { width: number; height: number },
  marked: boolean,
) {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(size.width / card.width, size.height / card.height);
  ctx.fillStyle = template.background;
  ctx.fillRect(0, 0, card.width, card.height);
  drawPhoto(ctx, photo, template.photo, position);
  ctx.drawImage(template.image, 0, 0, card.width, card.height);
  const fields = {
    ...data,
    separator: "&",
    date: formatDate(data.date),
    time: formatTime(data.time),
  };
  for (const slot of spread(template.slots, data)) {
    const value = ("literal" in slot ? slot.literal : fields[slot.field])
      .trim()
      .replace(/\s+/g, " ");
    if (value) drawSlot(ctx, slot, value);
  }
  if (marked) watermark(ctx);
  return canvas;
}
