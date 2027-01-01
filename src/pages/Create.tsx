import { valid } from "../lib/details";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-600.css";
import { PhotoEditor } from "../components/PhotoEditor";
import { DetailsForm } from "../components/DetailsForm";
import { initialPosition, type Position } from "../lib/photo";
import { prepareTemplate, renderCard } from "../lib/renderCard";
import type { Details, Template } from "../templates/card";
import { weddings } from "../templates/weddings";

const titles = ["Votre photo", "Vos informations", "Votre aperçu"];
const empty: Details = {
  bride: "",
  groom: "",
  date: "",
  time: "",
  venue: "",
  city: "",
  families: "",
  message: "",
};

function Preview({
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
  const [status, setStatus] = useState("Préparation de votre aperçu…");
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
          { width: 540, height: 960 },
          true,
        );
        target.current.getContext("2d")!.drawImage(canvas, 0, 0);
        setStatus("");
      })
      .catch(() => {
        if (active)
          setStatus(
            "Impossible de créer l’aperçu. Revenez à vos informations et réessayez.",
          );
      });
    return () => {
      active = false;
    };
  }, [design, data, photo, position]);
  return (
    <>
      {status && (
        <p role="status" className="py-6">
          {status}
        </p>
      )}
      <canvas
        hidden={!!status}
        ref={target}
        width="540"
        height="960"
        className="mx-auto mt-4 w-full max-w-sm shadow-md"
        role="img"
        aria-label={`Aperçu du modèle ${design.name} pour ${data.bride} et ${data.groom}`}
      />
    </>
  );
}

export default function Create() {
  const [data, setData] = useState(empty);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [position, setPosition] = useState(initialPosition);
  const heading = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const id = new URLSearchParams(location.search).get("modele");
  const design = weddings.find((item) => item.id === id) ?? weddings[0];
  const requested = location.state?.step;
  const step = !photo
    ? 0
    : requested === 2 && valid(data)
      ? 2
      : requested === 1 || requested === 2
        ? 1
        : 0;
  function next() {
    void navigate("/creer" + location.search, { state: { step: step + 1 } });
  }
  function back() {
    void navigate(-1);
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  return (
    <main className="mx-auto w-full max-w-md pt-5 pb-8 text-left">
      <div className="flex items-center justify-between">
        <span className="text-section text-primary">TolimooCard</span>
        <span className="text-small text-muted">Étape {step + 1} sur 3</span>
      </div>
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {titles.map((title, i) => (
          <span
            key={title}
            className={`h-1 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-primary-soft"}`}
          />
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-page focus:outline-none"
        >
          {titles[step]}
        </h1>
        {step === 2 && (
          <button
            onClick={back}
            className="min-h-11 px-2 text-button text-primary"
          >
            Modifier
          </button>
        )}
      </div>
      {step === 0 && (
        <PhotoEditor
          photo={photo}
          area={design.photo}
          position={position}
          onChange={(image, pos) => {
            setPhoto(image);
            setPosition(pos);
          }}
          onNext={next}
        />
      )}
      {step === 1 && (
        <DetailsForm data={data} update={setData} back={back} next={next} />
      )}
      {step === 2 && photo && (
        <>
          <Preview
            design={design}
            photo={photo}
            data={data}
            position={position}
          />
          <button
            disabled
            className="action primary-action mt-6 w-full text-balance"
          >
            Obtenir ma carte HD - Bientôt disponible
          </button>
        </>
      )}
    </main>
  );
}
