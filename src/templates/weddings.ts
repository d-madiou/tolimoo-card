import { ivoire } from "./ivoire";
import type { Template, Slot } from "./card";

// Temporary preview frames. The position of each text block is in template units.
function frame(stroke: string, art: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 1080 1920"><g fill="none" stroke="${stroke}" stroke-width="4">${art}</g></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function slots(
  color: string,
  accent: string,
  names: number,
  details: number,
  modern = false,
): Slot[] {
  return ivoire.slots.map((slot) => {
    const { field, y } = slot;
    const identity =
      field === "bride" || field === "groom" || field === "separator";
    if (!identity) return { ...slot, y: y - 1360 + details, color };
    const style = modern
      ? { font: "Montserrat", weight: 600, maxSize: 88, minSize: 42 }
      : null;
    return {
      ...slot,
      ...style,
      y: y - 970 + names,
      color: field === "separator" ? accent : color,
    };
  });
}

const gold = "#ecce8e";
const jade: Template = {
  id: "jade",
  name: "Jade",
  background: "#073f35",
  photo: { x: 158, y: 110, width: 764, height: 764, shape: "oval" },
  frame: frame(
    gold,
    `<circle cx="540" cy="492" r="394"/><circle cx="540" cy="492" r="408" stroke-dasharray="3 11"/>
 <path d="M60 1840V240L240 60H840L1020 240V1840ZM240 1290H840"/>
 <path d="M60 460Q300 80 60 60Q80 310 420 60M1020 460Q780 80 1020 60Q1000 310 660 60"/>`,
  ),
  slots: slots("#fff9e7", gold, 982, 1360),
};
const rose: Template = {
  id: "rose",
  name: "Rosée",
  background: "#fce5df",
  photo: { x: 100, y: 456, width: 880, height: 752, shape: "rect" },
  frame: frame(
    "#973c4e",
    `<rect x="80" y="436" width="920" height="792"/><path d="M0 120Q180 140 200 0M1080 120Q900 140 880 0M0 1800Q180 1780 200 1920M1080 1800Q900 1780 880 1920"/>`,
  ),
  slots: slots("#79253e", "#c4656c", 118, 1330),
};
const nuit: Template = {
  id: "nuit",
  name: "Minuit",
  background: "#161c35",
  photo: { x: 0, y: 0, width: 1080, height: 812, shape: "rect" },
  frame: frame(
    "#fcfaf3",
    `<rect x="44" y="44" width="992" height="1832"/>
 <path d="M104 1068h328m216 0h328M104 1280h872M104 1296h872"/>`,
  ),
  slots: slots("#fff", "#d2dafa", 958, 1360, true),
};
const soleil: Template = {
  id: "soleil",
  name: "Soleil",
  background: "#ffe5af",
  photo: { x: 144, y: 144, width: 792, height: 682, shape: "arch" },
  frame: frame(
    "#923913",
    `<path d="M116 856V540a424 424 0 1 1 848 0V856Z"/>
 ${Array.from({ length: 41 }, (_, i) => `<path d="M540 98V14" transform="rotate(${(i - 20) * 4.5} 540 540)"/>`).join("")}
 <path d="M0 1284h1080M0 1860h1080" stroke-width="12"/>`,
  ),
  slots: slots("#812908", "#923913", 966, 1350, true),
};
const lagune: Template = {
  id: "lagune",
  name: "Lagune",
  background: "#d7eeff",
  photo: { x: 210, y: 484, width: 660, height: 728, shape: "oval" },
  frame: frame(
    "#244b84",
    `<ellipse cx="540" cy="848" rx="348" ry="382"/>
 <ellipse cx="540" cy="848" rx="378" ry="408" stroke-dasharray="3 12"/>
 <path d="M54 60H1026V1860H54Z M104 68V1852M976 68V1852"/>`,
  ),
  slots: slots("#153566", "#32579c", 124, 1328).map((s) => ({
    ...s,
    maxWidth: 822,
  })),
};
export const weddings = [ivoire, jade, rose, nuit, soleil, lagune];
