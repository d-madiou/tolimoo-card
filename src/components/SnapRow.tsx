import { useEffect, useRef, useState, type ReactNode } from "react";

export function SnapRow({
  label,
  items,
}: {
  label: string;
  items: ReactNode[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const sync = () => {
      const range = row.scrollWidth - row.clientWidth;
      setOverflow(range > 1);
      if (range <= 1) return;
      const center = row.getBoundingClientRect().left + row.clientWidth / 2;
      const distances = Array.from(row.children, (child) => {
        const box = child.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - center);
      });
      setActive(
        row.scrollLeft <= 1
          ? 0
          : row.scrollLeft >= range - 1
            ? distances.length - 1
            : distances.indexOf(Math.min(...distances)),
      );
    };
    const observer = new ResizeObserver(sync);
    observer.observe(row);
    row.addEventListener("scroll", sync);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", sync);
    };
  }, [items.length]);
  if (items.length === 1) return items[0];
  return (
    <>
      <div
        className="track"
        ref={track}
        role="region"
        aria-label={label}
        tabIndex={overflow ? 0 : undefined}
      >
        {items}
      </div>
      {overflow && (
        <div
          className="absolute inset-x-0 bottom-0 z-10 flex justify-center gap-2 py-2"
          aria-hidden="true"
        >
          {items.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full ${active === i ? "w-4 bg-surface" : "w-1.5 bg-surface/40"}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
