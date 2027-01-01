import type { Template } from "./card";
import { invitation } from "./layout";

// Frames are low resolution previews with a transparent photo opening.
// The HD artwork must stay private.
const cards: Omit<Template, "frame">[] = [
  {
    id: "ivoire",
    name: "Ivoire",
    background: "#fdf5e7",
    photo: { x: 295, y: 188, width: 490, height: 482, shape: "arch" },
    slots: invitation({
      color: "#403528",
      accent: "#a5782c",
      strong: "#7d1420",
    }),
  },
  {
    id: "jade",
    name: "Jade",
    background: "#07443a",
    photo: { x: 300, y: 188, width: 480, height: 480, shape: "oval" },
    slots: invitation({
      color: "#fff9e7",
      accent: "#ecce8e",
      title: "#ffedc4",
    }),
  },
  {
    id: "rose",
    name: "Rosée",
    background: "#fde0da",
    photo: { x: 150, y: 196, width: 780, height: 470, shape: "rect" },
    slots: invitation({ color: "#6d1f35", accent: "#b3424f" }),
  },
  {
    id: "nuit",
    name: "Minuit",
    background: "#161d3d",
    photo: { x: 130, y: 188, width: 820, height: 480, shape: "rect" },
    slots: invitation({ color: "#fff", accent: "#d2dafa", style: "modern" }),
  },
  {
    id: "soleil",
    name: "Soleil",
    background: "#ffe0a0",
    photo: { x: 300, y: 188, width: 480, height: 482, shape: "arch" },
    slots: invitation({
      color: "#6b2408",
      accent: "#923913",
      strong: "#8a1f0c",
      style: "modern",
    }),
  },
  {
    id: "lagune",
    name: "Lagune",
    background: "#e6f3ff",
    photo: { x: 325, y: 184, width: 430, height: 490, shape: "oval" },
    slots: invitation({ color: "#153566", accent: "#a5782c" }),
  },
  {
    id: "emeraude",
    name: "Émeraude",
    background: "#f6f2eb",
    photo: { x: 310, y: 184, width: 460, height: 456, shape: "arch" },
    slots: invitation({
      color: "#2c2a22",
      accent: "#a8782a",
      strong: "#0b3d26",
      title: "#fae8b7",
      top: 776,
    }),
  },
  {
    id: "cuivre",
    name: "Cuivre",
    background: "#f9eddf",
    photo: { x: 357, y: 172, width: 376, height: 446, shape: "oval" },
    slots: invitation({
      color: "#422915",
      accent: "#986328",
      strong: "#713315",
      title: "#823517",
      x: 545,
      titleY: 76,
      top: 704,
    }),
  },
];

export const weddings: Template[] = cards.map((item) => ({
  ...item,
  frame: "/frames/" + item.id + ".webp",
}));
