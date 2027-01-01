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
  minSize: 44,
  lineHeight: 1.4,
};
const modern = { ...text, weight: 600, maxSize: 62, minSize: 34 };

/** Names and details as two blocks, positioned by their first line. */
export function textSlots({
  names,
  details,
  color,
  accent,
  strong = color,
  style = "script",
}: {
  names: number;
  details: number;
  color: string;
  accent: string;
  strong?: string;
  style?: "script" | "modern";
}): Slot[] {
  const name = { ...(style === "script" ? script : modern), color: strong };
  const detail = { ...text, color };
  return [
    { ...name, field: "bride", y: names },
    {
      ...name,
      field: "separator",
      y: names + 56,
      maxSize: 46,
      minSize: 40,
      color: accent,
    },
    { ...name, field: "groom", y: names + 114 },
    {
      ...detail,
      field: "date",
      y: details,
      maxSize: 34,
      weight: 600,
      color: strong,
    },
    { ...detail, field: "time", y: details + 40 },
    { ...detail, field: "venue", y: details + 84, weight: 600 },
    { ...detail, field: "city", y: details + 124, maxSize: 28 },
    {
      ...detail,
      field: "families",
      y: details + 174,
      maxSize: 26,
      maxWidth: 600,
    },
    {
      ...detail,
      field: "message",
      y: details + 242,
      maxSize: 26,
      maxWidth: 450,
      maxLines: 3,
    },
  ];
}

/** Uses the space left by empty optional fields. */
export function spread(slots: Slot[], data: Details): Slot[] {
  const empty = [data.families, data.message].filter(
    (value) => !value.trim(),
  ).length;
  const start = slots.find((slot) => slot.field === "date")!.y;
  return slots.map((slot) =>
    slot.y < start
      ? slot
      : {
          ...slot,
          y: start + (slot.y - start) * (1 + empty * 0.1) + empty * 10,
        },
  );
}
