import type { Slot, Template } from "./card";

// Decorative preview artwork only. No production template assets.
const gold = "#b38a43";
const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 1080 1920">
<g fill="none" stroke="${gold}" stroke-width="3">
<rect x="32" y="32" width="1016" height="1856"/>
<path d="M64 124V64H124 M956 64H1016V124 M64 1796V1856H124 M956 1856H1016V1796"/>
<path d="M168 852V458a372 372 0 0 1 744 0V852Z"/>
<path d="M350 1080h120m140 0h120"/>
<path d="M390 1284h126m48 0h126"/>
<path fill="${gold}" d="M540 1271l10 13-10 13-10-13Z"/>
</g></svg>`;
const detail = {
  x: 540,
  maxWidth: 888,
  maxLines: 2,
  align: "center",
  font: "Montserrat",
  weight: 400,
  maxSize: 40,
  minSize: 28,
  color: "#403528",
  lineHeight: 1.28,
} satisfies Omit<Slot, "field" | "y">;
const name = {
  ...detail,
  font: "Great Vibes",
  maxSize: 116,
  minSize: 50,
  lineHeight: 1.5,
  maxWidth: 866,
};

export const ivoire: Template = {
  id: "ivoire",
  name: "Ivoire",
  background: "#fffaf0",
  frame: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(frame),
  photo: { x: 180, y: 98, width: 720, height: 742, shape: "arch" },
  layout(slots, data) {
    const empty = [data.families, data.message].filter(
      (value) => !value.trim(),
    ).length;
    if (!empty) return slots;
    const offsets: Partial<Record<Slot["field"], number>> = {
      date: empty * 24,
      time: empty * 34,
      venue: empty * 54,
      city: empty * 64,
      families: 50,
      message: -60,
    };
    return slots.map((slot) => ({
      ...slot,
      y: slot.y + (offsets[slot.field] ?? 0),
    }));
  },
  slots: [
    { ...name, field: "bride", y: 970 },
    { ...name, field: "separator", y: 1080, maxSize: 66, color: gold },
    { ...name, field: "groom", y: 1182 },
    { ...detail, field: "date", y: 1360, maxSize: 46, weight: 600 },
    { ...detail, field: "time", y: 1420, maxSize: 38 },
    { ...detail, field: "venue", y: 1515, weight: 600, minSize: 27 },
    { ...detail, field: "city", y: 1596, maxSize: 36 },
    {
      ...detail,
      field: "families",
      y: 1700,
      maxSize: 34,
      minSize: 25,
      maxLines: 3,
    },
    {
      ...detail,
      field: "message",
      y: 1810,
      maxSize: 32,
      minSize: 24,
      maxLines: 3,
    },
  ],
};
