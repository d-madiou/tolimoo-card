export type Details = Record<
  | "bride"
  | "groom"
  | "date"
  | "time"
  | "venue"
  | "city"
  | "families"
  | "message",
  string
>;
export type PhotoArea = {
  x: number;
  y: number;
  width: number;
  height: number;
  shape: "rect" | "oval" | "arch";
};
export type Slot = (
  { field: keyof Details | "separator" } | { literal: string }
) & {
  x: number;
  /** Vertical center of the text block. */
  y: number;
  maxWidth: number;
  maxLines: number;
  align: "center" | "left" | "right";
  font: string;
  weight: number;
  maxSize: number;
  minSize: number;
  color: string;
  lineHeight: number;
};
/** Template units. Preview and download use 9:16. */
export const card = { width: 1080, height: 1920 };
export type Template = {
  id: string;
  name: string;
  background: string;
  frame: string;
  photo: PhotoArea;
  slots: Slot[];
};
