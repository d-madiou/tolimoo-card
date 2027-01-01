import type { Template } from "./card";
import { textSlots, invitation } from "./layout";

const ivoire: Omit<Template, "frame"> = {
  id: "ivoire",
  name: "Ivoire",
  background: "#fffaf0",
  photo: { x: 220, y: 84, width: 640, height: 690, shape: "arch" },
  slots: textSlots({
    names: 870,
    details: 1056,
    color: "#403528",
    accent: "#b38a43",
  }),
};
const jade: Omit<Template, "frame"> = {
  id: "jade",
  name: "Jade",
  background: "#073f35",
  photo: { x: 200, y: 88, width: 680, height: 680, shape: "oval" },
  slots: textSlots({
    names: 872,
    details: 1060,
    color: "#fff9e7",
    accent: "#ecce8e",
  }),
};
const rose: Omit<Template, "frame"> = {
  id: "rose",
  name: "Rosée",
  background: "#fce5df",
  photo: { x: 100, y: 330, width: 880, height: 620, shape: "rect" },
  slots: textSlots({
    names: 116,
    details: 1040,
    color: "#79253e",
    accent: "#c4656c",
    // The corner curves narrow the space around the names.
  }).map((slot) => (slot.y < 300 ? { ...slot, maxWidth: 670 } : slot)),
};
const nuit: Omit<Template, "frame"> = {
  id: "nuit",
  name: "Minuit",
  background: "#161c35",
  photo: { x: 0, y: 0, width: 1080, height: 750, shape: "rect" },
  slots: textSlots({
    names: 840,
    details: 1092,
    color: "#fff",
    accent: "#d2dafa",
    style: "modern",
  }).map((slot) =>
    "field" in slot && slot.field === "separator"
      ? { ...slot, y: 906 }
      : "field" in slot && slot.field === "groom"
        ? { ...slot, y: 970 }
        : slot,
  ),
};
const soleil: Omit<Template, "frame"> = {
  id: "soleil",
  name: "Soleil",
  background: "#ffe5af",
  photo: { x: 190, y: 150, width: 700, height: 610, shape: "arch" },
  slots: textSlots({
    names: 858,
    details: 1090,
    color: "#812908",
    accent: "#923913",
    style: "modern",
  }),
};
const lagune: Omit<Template, "frame"> = {
  id: "lagune",
  name: "Lagune",
  background: "#d7eeff",
  photo: { x: 270, y: 350, width: 540, height: 590, shape: "oval" },
  slots: textSlots({
    names: 136,
    details: 1046,
    color: "#153566",
    accent: "#32579c",
  }).map((slot) => ({ ...slot, maxWidth: Math.min(slot.maxWidth, 822) })),
};
// The frame is a low resolution preview with a transparent photo opening.
// The HD artwork must stay private.
const emeraude: Omit<Template, "frame"> = {
  id: "emeraude",
  name: "Émeraude",
  background: "#f6f2eb",
  photo: { x: 206, y: 52, width: 668, height: 664, shape: "arch" },
  slots: textSlots({
    names: 870,
    details: 1056,
    color: "#2c2a22",
    accent: "#a8782a",
    strong: "#0b3d26",
  }),
};
const copperLayout = {
  bride: { y: 1044, maxSize: 98, minSize: 36 },
  separator: { y: 1126 },
  groom: { y: 1208, maxSize: 98, minSize: 36 },
  date: { y: 1340 },
  time: { y: 1384 },
  venue: { y: 1438 },
  city: { y: 1498 },
  families: { y: 1560 },
  message: { y: 1640 },
};
const cuivre: Template = {
  id: "cuivre",
  name: "Cuivre",
  background: "#f9eddf",
  frame: "/frames/cuivre.webp",
  photo: { x: 294, y: 208, width: 482, height: 568, shape: "oval" },
  slots: [
    ...invitation("#823517", 545, 870),
    ...textSlots({
      names: 1044,
      details: 1340,
      color: "#422915",
      strong: "#713315",
      accent: "#986328",
    }).map((slot) => ({
      ...slot,
      x: 552,
      maxWidth: Math.min(slot.maxWidth, 725),
      ...("field" in slot ? copperLayout[slot.field] : {}),
    })),
  ],
};
const titleColors: Record<string, string> = {
  ivoire: "#684726",
  jade: "#ffedc4",
  rose: "#79253e",
  nuit: "#ffffff",
  soleil: "#812908",
  lagune: "#153566",
  emeraude: "#fae8b7",
};
// Center the original artwork on the taller portrait canvas.
const originals: Template[] = [
  ivoire,
  jade,
  rose,
  nuit,
  soleil,
  lagune,
  emeraude,
].map((t) => ({
  ...t,
  frame: "/frames/" + t.id + ".webp",
  photo: { ...t.photo, y: t.photo.y + 240 },
  slots: [
    ...invitation(titleColors[t.id]),
    ...t.slots.map((slot) => ({ ...slot, y: slot.y + 240 })),
  ],
}));

export const weddings: Template[] = [...originals, cuivre];
