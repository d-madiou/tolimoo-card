import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  crop,
  drawPhoto,
  initialPosition,
  readPhoto,
  type Position,
} from "../lib/photo";
import type { PhotoArea } from "../templates/card";

type Point = { x: number; y: number };
function gesture(points: Map<number, Point>) {
  const [a, b = a] = points.values();
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

export function PhotoEditor({
  photo,
  area,
  position,
  onChange,
  onNext,
}: {
  photo: HTMLCanvasElement | null;
  area: PhotoArea;
  position: Position;
  onChange: (photo: HTMLCanvasElement, position: Position) => void;
  onNext: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Two pointer events can arrive before React paints the next crop.
  const latest = useRef(position);
  const pointers = useRef(new Map<number, Point>());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!canvas.current || !photo) return;
    const ctx = canvas.current.getContext("2d")!;
    ctx.clearRect(0, 0, area.width, area.height);
    drawPhoto(ctx, photo, { ...area, x: 0, y: 0 }, position);
  }, [photo, area, position]);

  async function choose(file: File) {
    setError("");
    setBusy(true);
    try {
      const next = await readPhoto(file);
      latest.current = initialPosition;
      onChange(next, initialPosition);
    } catch {
      setError(
        "Impossible d’ouvrir cette photo. Choisissez une autre image JPEG, PNG ou WebP.",
      );
    } finally {
      setBusy(false);
    }
  }
  function move(dx: number, dy: number, zoom = latest.current.zoom) {
    if (!photo) return;
    const previous = latest.current;
    const ratio = zoom / previous.zoom;
    latest.current = crop(photo, area, {
      x: previous.x * ratio + dx,
      y: previous.y * ratio + dy,
      zoom,
    }).position;
    onChange(photo, latest.current);
  }
  function drag(event: PointerEvent<HTMLCanvasElement>) {
    const points = pointers.current;
    if (!points.has(event.pointerId)) return;
    const before = gesture(points);
    points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gesture(points);
    const scale =
      area.width / event.currentTarget.getBoundingClientRect().width;
    const ratio = before.distance ? after.distance / before.distance : 1;
    move(
      (after.x - before.x) * scale,
      (after.y - before.y) * scale,
      Math.max(1, Math.min(4, latest.current.zoom * ratio)),
    );
  }
  return (
    <>
      <p className="mt-2 text-muted" id="instructions">
        {photo
          ? "Déplacez la photo et ajustez le zoom."
          : "Choisissez une photo de vous deux."}
      </p>
      <input
        ref={input}
        hidden
        type="file"
        aria-label="Votre photo"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void choose(file);
        }}
      />
      <div className="mt-5 rounded-3xl bg-surface p-4 text-center shadow-sm">
        {photo ? (
          <canvas
            ref={canvas}
            width={area.width}
            height={area.height}
            className="mx-auto w-full max-w-64 cursor-grab touch-none rounded-md active:cursor-grabbing"
            tabIndex={0}
            role="group"
            aria-label="Cadrage de la photo. Utilisez les flèches pour la déplacer."
            aria-describedby="instructions"
            onPointerDown={(e) => {
              if (pointers.current.size >= 2) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            }}
            onPointerMove={drag}
            onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
            onKeyDown={(e) => {
              const delta: Record<string, [number, number]> = {
                ArrowLeft: [-20, 0],
                ArrowRight: [20, 0],
                ArrowUp: [0, -20],
                ArrowDown: [0, 20],
              };
              if (delta[e.key]) {
                e.preventDefault();
                move(...delta[e.key]);
              }
            }}
          />
        ) : (
          <div
            className="mx-auto flex aspect-square max-w-60 flex-col items-center justify-center gap-3 rounded-t-full border-2 border-dashed border-primary/30 bg-primary-soft text-primary"
            aria-hidden="true"
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <rect x="5" y="7" width="38" height="34" rx="6" />
              <circle cx="17" cy="18" r="4" />
              <path d="M6 35l10-9 6 5 10-11 11 12" />
            </svg>
            <span className="text-small">JPEG, PNG ou WebP</span>
          </div>
        )}
        {photo && (
          <label className="mt-3 flex items-center gap-3">
            Zoom
            <input
              type="range"
              min="1"
              max="4"
              step="0.01"
              value={position.zoom}
              aria-valuetext={Math.round(position.zoom * 100) + " %"}
              className="h-11 min-w-0 flex-1 accent-primary"
              onChange={(e) => move(0, 0, e.target.valueAsNumber)}
            />
          </label>
        )}
        <button
          type="button"
          disabled={busy}
          className={
            photo ? "action text-primary" : "action primary-action mt-5 w-full"
          }
          onClick={() => input.current?.click()}
        >
          {busy
            ? "Ouverture…"
            : photo
              ? "Changer de photo"
              : "Choisir une photo"}
        </button>
        {error && (
          <p role="alert" className="mt-2 text-small text-error">
            {error}
          </p>
        )}
      </div>
      <p className="my-5 text-center text-small text-muted">
        Votre photo reste sur votre téléphone.
      </p>
      {photo && (
        <button
          className="action primary-action w-full"
          disabled={busy}
          onClick={onNext}
        >
          Continuer
        </button>
      )}
    </>
  );
}
