import type { Details, Slot } from "./card";

const text = {
  x: 540,
  maxWidth: 850,
  maxLines: 2,
  align: "center",
  font: "Montserrat",
  weight: 400,
  maxSize: 30,
  minSize: 22,
  lineHeight: 1.25,
} satisfies Omit<Slot, "field" | "y" | "color">;
const script = {
  ...text,
  font: "Great Vibes",
  maxSize: 84,
  minSize: 30,
  lineHeight: 1.4,
};
const modern = { ...text, weight: 600, maxSize: 62, minSize: 30 };

/** Title, names and details shared by every card. `top` moves the text below the photo. */
export function invitation({
  color,
  accent,
  strong = color,
  title = strong,
  style = "script",
  x = 540,
  titleY = 92,
  top = 748,
}: {
  color: string;
  accent: string;
  strong?: string;
  title?: string;
  style?: "script" | "modern";
  x?: number;
  titleY?: number;
  top?: number;
}): Slot[] {
  const name = {
    ...(style === "script" ? script : modern),
    x,
    color: strong,
    maxWidth: 560,
    maxLines: 1,
  };
  const detail = { ...text, x, color, maxWidth: 780 };
  return [
    {
      ...script,
      literal: "Vous êtes invités",
      x,
      y: titleY,
      color: title,
      maxWidth: 730,
      maxSize: 74,
      maxLines: 1,
    },
    {
      ...text,
      literal: "à notre mariage",
      x,
      y: titleY + 58,
      color: title,
      maxLines: 1,
    },
    { ...name, field: "bride", y: top },
    {
      ...name,
      field: "separator",
      y: top + 52,
      maxSize: 46,
      minSize: 40,
      color: accent,
    },
    { ...name, field: "groom", y: top + 106 },
    {
      ...detail,
      field: "date",
      y: top + 182,
      maxSize: 34,
      weight: 600,
      color: strong,
    },
    { ...detail, field: "time", y: top + 220 },
    { ...detail, field: "venue", y: top + 262, weight: 600 },
    { ...detail, field: "city", y: top + 300, maxSize: 28 },
    {
      ...detail,
      field: "families",
      y: top + 346,
      maxSize: 26,
      maxWidth: 560,
    },
    {
      ...detail,
      field: "message",
      y: top + 426,
      maxSize: 26,
      maxWidth: 440,
      maxLines: 3,
    },
  ];
}

/** Uses the space left by empty optional fields. */
export function spread(slots: Slot[], data: Details): Slot[] {
  const empty = [data.families, data.message].filter(
    (value) => !value.trim(),
  ).length;
  const start = slots.find(
    (slot) => "field" in slot && slot.field === "date",
  )!.y;
  return slots.map((slot) =>
    "literal" in slot || slot.y < start
      ? slot
      : {
          ...slot,
          y: start + (slot.y - start) * (1 + empty * 0.1) + empty * 10,
        },
  );
}
