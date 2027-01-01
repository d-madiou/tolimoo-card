import { Children, useEffect, useRef, useState, type ReactNode } from "react";

const interval = 5000;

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

  function go(index: number) {
    const row = track.current;
    const target = row?.children[index];
    if (!row || !target) return;
    const item = target.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    // Center interior slides. Native scroll limits align the ends to the page margin.
    row.scrollTo({
      left:
        row.scrollLeft +
        item.left +
        item.width / 2 -
        bounds.left -
        bounds.width / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    const row = track.current!;
    function sync() {
      const mid = row.scrollLeft + row.clientWidth / 2;
      const distances = Array.from(row.children, (slide) =>
        Math.abs(
          (slide as HTMLElement).offsetLeft + slide.clientWidth / 2 - mid,
        ),
      );
      setActive(distances.indexOf(Math.min(...distances)));
    }
    const observer = new ResizeObserver(sync);
    sync();
    observer.observe(row);
    row.addEventListener("scroll", sync, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", sync);
    };
  }, []);
  useEffect(() => {
    if (touched || paused || slides.length < 2) return;
    const row = track.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const timer = setTimeout(() => {
      if (
        !document.hidden &&
        !reduced.matches &&
        row.scrollWidth > row.clientWidth
      )
        go((active + 1) % slides.length);
    }, interval);
    return () => clearTimeout(timer);
  }, [active, touched, paused, slides.length]);

  return (
    <section
      aria-label={label}
      aria-roledescription="carrousel"
      onPointerDown={stop}
      onWheel={stop}
      onKeyDown={stop}
      onFocus={stop}
      onMouseEnter={stop}
    >
      <div ref={track} className="promos rail">
        {slides}
      </div>
      <div className="dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className="press"
            aria-label={`Afficher la bannière ${i + 1} sur ${slides.length}`}
            aria-current={i === active ? "true" : undefined}
            onClick={() => {
              stop();
              go(i);
            }}
          />
        ))}
      </div>
    </section>
  );
}
