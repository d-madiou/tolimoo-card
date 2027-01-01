import { Children, useEffect, useRef, useState, type ReactNode } from "react";

const interval = 5000;

// Advances on its own until the user touches, scrolls or focuses it.
export function Carousel({
  label,
  paused,
  children,
}: {
  label: string;
  paused: boolean;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const slides = Children.toArray(children);
  const stop = () => setTouched(true);

  function offset(index: number) {
    const row = track.current!;
    const first = row.children[0] as HTMLElement;
    return (row.children[index] as HTMLElement).offsetLeft - first.offsetLeft;
  }
  function sync() {
    const row = track.current!;
    const atEnd = row.scrollLeft >= row.scrollWidth - row.clientWidth - 2;
    const step = offset(1);
    setActive(
      atEnd
        ? slides.length - 1
        : Math.min(slides.length - 1, Math.round(row.scrollLeft / step)),
    );
  }

  useEffect(() => {
    if (touched || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      const row = track.current!;
      // Nothing to advance on wide screens, where every slide is visible.
      if (row.scrollWidth <= row.clientWidth) return;
      row.scrollTo({
        left: offset((active + 1) % slides.length),
        behavior: "smooth",
      });
    }, interval);
    return () => clearTimeout(timer);
  }, [active, touched, paused, slides.length]);

  return (
    <section aria-label={label}>
      <div
        ref={track}
        className="promos rail"
        onScroll={sync}
        onPointerDown={stop}
        onWheel={stop}
        onFocus={stop}
      >
        {slides}
      </div>
      <div className="dots" aria-hidden="true">
        {slides.map((_, i) => (
          <span key={i} data-active={i === active || undefined} />
        ))}
      </div>
    </section>
  );
}
