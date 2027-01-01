import { valid, formTitles } from "../lib/details";
import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-600.css";
import { Preview } from "../components/Preview";
import { PhotoEditor } from "../components/PhotoEditor";
import { DetailsForm } from "../components/DetailsForm";
import { Checkout } from "../components/Checkout";
import { useDraft } from "../lib/drafts";
import type { Details, Template } from "../templates/card";
import { weddings } from "../templates/weddings";

const titles = ["Votre photo", ...formTitles, "Votre aperçu"];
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
  const step =
    !photo || ![1, 2, 3].includes(requested)
      ? 0
      : requested === 1 || !valid(data, 1)
        ? 1
        : requested === 2 || !valid(data, 2)
          ? 2
          : 3;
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
          {step + 1} sur {titles.length}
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
      {(step === 1 || step === 2) && (
        <DetailsForm
          key={step}
          page={step}
          data={data}
          update={(d) => update(photo, position, d)}
          next={next}
        />
      )}
      {step === 3 && photo && (
        <>
          <div className="mx-auto mt-4 w-full max-w-sm">
            <Preview
              design={design}
              photo={photo}
              data={data}
              position={position}
            />
          </div>
          <button onClick={back} className="action neutral-action my-4 w-full">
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
