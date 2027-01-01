import { valid } from "../lib/details";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-600.css";
import { CardSkeleton } from "../components/Skeletons";
import { PhotoEditor } from "../components/PhotoEditor";
import { DetailsForm } from "../components/DetailsForm";
import { Checkout } from "../components/Checkout";
import { useDraft } from "../lib/drafts";
import { type Position } from "../lib/photo";
import { prepareTemplate, renderCard } from "../lib/renderCard";
import { card, type Details, type Template } from "../templates/card";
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

export default function Create() {
  const location = useLocation();
  const id = new URLSearchParams(location.search).get("modele");
  const design = weddings.find((item) => item.id === id) ?? weddings[0];
  return <Editor key={design.id} design={design} />;
}
function Editor({ design }: { design: Template }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    data = empty,
    photo,
    position,
    update,
    ready,
    warningText,
  } = useDraft("draft:" + design.id, empty);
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
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4">
      <div className="-mx-3 flex items-center gap-2 pt-2">
        {step === 0 ? (
          <Link to="/" aria-label="Retour à l’accueil" className="icon-button">
            <ArrowLeftIcon size={24} />
          </Link>
        ) : (
          <button onClick={back} aria-label="Retour" className="icon-button">
            <ArrowLeftIcon size={24} />
          </button>
        )}
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {titles.map((title, i) => (
            <span
              key={title}
              className={`h-1 flex-1 rounded-small ${i <= step ? "bg-primary" : "bg-line"}`}
            />
          ))}
        </div>
        <span className="price px-3 text-small">
          <span className="sr-only">Étape </span>
          {step + 1} sur 3
        </span>
      </div>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-3 text-page focus:outline-none"
      >
        {titles[step]}
      </h1>
      {warningText && <p role="alert">{warningText}</p>}
      {ready && step === 0 && (
        <PhotoEditor
          photo={photo}
          area={design.photo}
          position={position}
          onChange={(image, pos) => {
            update(image, pos);
          }}
          onNext={next}
        />
      )}
      {step === 1 && (
        <DetailsForm
          data={data}
          update={(d) => update(photo, position, d)}
          next={next}
        />
      )}
      {step === 2 && photo && (
        <>
          <div className="mx-auto mt-4 w-full max-w-sm">
            <Preview
              design={design}
              photo={photo}
              data={data}
              position={position}
            />
          </div>
          <button onClick={back} className="action neutral-action mt-6 w-full">
            Modifier
          </button>
          <Checkout
            details={data}
            photo={photo}
            position={position}
            template={design.id}
          />
        </>
      )}
    </main>
  );
}
