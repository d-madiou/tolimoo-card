import { useState } from "react";
import type { Template } from "../templates/card";

export function CardImage({
  item,
  lazy = false,
}: {
  item: Template;
  lazy?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  return (
    <span className="card-image" data-loading={loading || undefined}>
      <img
        src={`/${item.id}.webp`}
        alt={`Carte de mariage ${item.name}`}
        width="540"
        height="675"
        loading={lazy ? "lazy" : "eager"}
        onLoad={() => setLoading(false)}
        onError={() => setLoading(false)}
      />
    </span>
  );
}
