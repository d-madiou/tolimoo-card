import type { Template } from "./card";
import { textSlots } from "./layout";

// Temporary preview frames, drawn in template units.
function frame(stroke: string, art: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="720" viewBox="0 0 1080 1440"><g fill="none" stroke="${stroke}" stroke-width="4">${art}</g></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

const ivoire: Template = {
  id: "ivoire",
  name: "Ivoire",
  background: "#fffaf0",
  photo: { x: 220, y: 84, width: 640, height: 690, shape: "arch" },
  frame: frame(
    "#b38a43",
    `<rect x="32" y="32" width="1016" height="1376"/>
 <path d="M64 124V64H124M956 64H1016V124M64 1316V1376H124M956 1376H1016V1316"/>
 <path d="M208 786V404a332 332 0 0 1 664 0V786Z"/>
 <path d="M350 926h130m120 0h130"/>`,
  ),
  slots: textSlots({
    names: 870,
    details: 1056,
    color: "#403528",
    accent: "#b38a43",
  }),
};
const jade: Template = {
  id: "jade",
  name: "Jade",
  background: "#073f35",
  photo: { x: 200, y: 88, width: 680, height: 680, shape: "oval" },
  frame: frame(
    "#ecce8e",
    `<circle cx="540" cy="428" r="352"/><circle cx="540" cy="428" r="366" stroke-dasharray="3 11"/>
 <path d="M60 1380V240L240 60H840L1020 240V1380Z"/>
 <path d="M60 460Q300 80 60 60Q80 310 420 60M1020 460Q780 80 1020 60Q1000 310 660 60"/>`,
  ),
  slots: textSlots({
    names: 872,
    details: 1060,
    color: "#fff9e7",
    accent: "#ecce8e",
  }),
};
const rose: Template = {
  id: "rose",
  name: "Rosée",
  background: "#fce5df",
  photo: { x: 100, y: 330, width: 880, height: 620, shape: "rect" },
  frame: frame(
    "#973c4e",
    `<rect x="80" y="310" width="920" height="660"/>
 <path d="M0 120Q180 140 200 0M1080 120Q900 140 880 0M0 1320Q180 1300 200 1440M1080 1320Q900 1300 880 1440"/>`,
  ),
  slots: textSlots({
    names: 116,
    details: 1040,
    color: "#79253e",
    accent: "#c4656c",
    // The corner curves narrow the space around the names.
  }).map((slot) => (slot.y < 300 ? { ...slot, maxWidth: 670 } : slot)),
};
const nuit: Template = {
  id: "nuit",
  name: "Minuit",
  background: "#161c35",
  photo: { x: 0, y: 0, width: 1080, height: 750, shape: "rect" },
  frame: frame(
    "#fcfaf3",
    `<rect x="44" y="44" width="992" height="1352"/>
 <path d="M104 906h328m216 0h328M104 1020h872M104 1036h872"/>`,
  ),
  slots: textSlots({
    names: 840,
    details: 1092,
    color: "#fff",
    accent: "#d2dafa",
    style: "modern",
  }).map((slot) =>
    slot.field === "separator"
      ? { ...slot, y: 906 }
      : slot.field === "groom"
        ? { ...slot, y: 970 }
        : slot,
  ),
};
const soleil: Template = {
  id: "soleil",
  name: "Soleil",
  background: "#ffe5af",
  photo: { x: 190, y: 150, width: 700, height: 610, shape: "arch" },
  frame: frame(
    "#923913",
    `<path d="M162 788V500a378 378 0 0 1 756 0V788Z"/>
 ${Array.from({ length: 41 }, (_, i) => `<path d="M540 102V30" transform="rotate(${(i - 20) * 4.5} 540 500)"/>`).join("")}
 <path d="M0 1034h1080M0 1396h1080" stroke-width="12"/>`,
  ),
  slots: textSlots({
    names: 858,
    details: 1090,
    color: "#812908",
    accent: "#923913",
    style: "modern",
  }),
};
const lagune: Template = {
  id: "lagune",
  name: "Lagune",
  background: "#d7eeff",
  photo: { x: 270, y: 350, width: 540, height: 590, shape: "oval" },
  frame: frame(
    "#244b84",
    `<ellipse cx="540" cy="645" rx="286" ry="311"/>
 <ellipse cx="540" cy="645" rx="310" ry="335" stroke-dasharray="3 12"/>
 <path d="M54 54H1026V1386H54ZM104 62V1378M976 62V1378"/>`,
  ),
  slots: textSlots({
    names: 136,
    details: 1046,
    color: "#153566",
    accent: "#32579c",
  }).map((slot) => ({ ...slot, maxWidth: Math.min(slot.maxWidth, 822) })),
};
// The frame is a low resolution preview with a transparent photo opening.
// The HD artwork must stay private.
const emeraude: Template = {
  id: "emeraude",
  name: "Émeraude",
  background: "#f6f2eb",
  photo: { x: 206, y: 52, width: 668, height: 664, shape: "arch" },
  frame: "/emeraude-cadre.webp",
  slots: textSlots({
    names: 870,
    details: 1056,
    color: "#2c2a22",
    accent: "#a8782a",
    strong: "#0b3d26",
  }),
};
export const weddings = [ivoire, jade, rose, nuit, soleil, lagune, emeraude];
