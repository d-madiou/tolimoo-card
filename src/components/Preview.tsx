import { useRef, useState, useEffect } from "react";
import { CardSkeleton } from "./Skeletons";
import type { Position } from "../lib/photo";
import { prepareTemplate, renderCard } from "../lib/renderCard";
import { card, type Details, type Template } from "../templates/card";
export function Preview({
  design,
  data,
  photo,
  position,
}: {
  design: Template;
  data: Details;
  photo: HTMLCanvasElement;
  position: Position;
}) {
  const target = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  useEffect(() => {
    let active = true;
    prepareTemplate(design)
      .then((template) => {
        if (!active || !target.current) return;
        const canvas = renderCard(
          template,
          data,
          photo,
          position,
          { width: card.width / 2, height: card.height / 2 },
          true,
        );
        target.current.getContext("2d")!.drawImage(canvas, 0, 0);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [design, data, photo, position]);
  return (
    <>
      {status === "loading" && (
        <div role="status" aria-label="Préparation de l’aperçu">
          <CardSkeleton />
        </div>
      )}
      {status === "error" && (
        <p role="alert" className="py-6">
          Impossible de créer l’aperçu. Revenez à vos informations et réessayez.
        </p>
      )}
      <canvas
        hidden={status !== "ready"}
        ref={target}
        width={card.width / 2}
        height={card.height / 2}
        className="aspect-9/16 w-full shadow-card"
        role="img"
        aria-label={`Aperçu du modèle ${design.name} pour ${data.bride} et ${data.groom}`}
      />
    </>
  );
}
