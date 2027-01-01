import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { api } from "../lib/api";
import type { Order } from "../lib/orders";
import { formTitles } from "../lib/details";
import { savePhoto, useDraft } from "../lib/drafts";
import { initialPosition } from "../lib/photo";
import { weddings } from "../templates/weddings";
import { DetailsForm } from "./DetailsForm";
import { Preview } from "./Preview";
import { PhotoEditor } from "./PhotoEditor";
import { CardImage } from "./CardImage";
import { CardSkeleton } from "./Skeletons";

type Props = {
  order: Order;
  token: string;
  close: (saved?: Order, warning?: string) => void;
};
export function PaidEditor(props: Props) {
  const draft = useDraft(props.order.code);
  if (!draft.ready) return <CardSkeleton />;
  return <Edit {...props} draft={draft} />;
}
function Edit({
  order,
  token,
  close,
  draft,
}: Props & { draft: ReturnType<typeof useDraft> }) {
  const [data, update] = useState(order.details);
  const [photo, setPhoto] = useState(draft.photo);
  const [position, move] = useState(draft.position);
  const [design, choose] = useState(
    weddings.find((t) => t.id === order.template)!,
  );
  const [step, go] = useState(1);
  const [error, report] = useState("");
  const [busy, wait] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const selected = rail.current?.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );
    if (rail.current && selected)
      rail.current.scrollLeft = selected.offsetLeft - 8;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  async function save() {
    if (busy) return;
    wait(true);
    try {
      const saved = await api<Order>("orders/edit", {
        token,
        revision: order.revision,
        details: data,
        template: design.id,
      });
      try {
        if (photo && photo !== draft.photo) await savePhoto(order.code, photo);
        localStorage.setItem(order.code, JSON.stringify({ position }));
      } catch {
        close(
          saved,
          "Le texte et le modèle sont enregistrés. Vérifiez la photo et son cadrage avant de télécharger la carte.",
        );
        return;
      }
      close(saved);
    } catch (e) {
      report((e as Error).message);
      wait(false);
    }
  }
  return (
    <fieldset
      className="flex min-h-[calc(100dvh-116px)] flex-col gap-3"
      disabled={busy}
    >
      <div className="flex items-center justify-between">
        <button
          className="action neutral-action px-3"
          onClick={() => (step === 1 ? close() : go(step - 1))}
        >
          <ArrowLeftIcon size={24} />
          {step === 1 ? "Annuler" : "Retour"}
        </button>
        {step > 1 && (
          <button
            className="action neutral-action px-3"
            onClick={() => close()}
          >
            Annuler
          </button>
        )}
      </div>
      <h1 className="text-page focus:outline-none" ref={heading} tabIndex={-1}>
        {step === 4
          ? "Votre photo"
          : step === 3
            ? "Votre modèle"
            : formTitles[step - 1]}
      </h1>
      {(step === 1 || step === 2) && (
        <DetailsForm
          key={step}
          page={step}
          data={data}
          originalDate={order.details.date}
          update={update}
          next={() => go(step + 1)}
        />
      )}
      {step === 3 && (
        <>
          <div
            ref={rail}
            className="relative flex snap-x gap-3 overflow-x-auto p-2 [scrollbar-width:none]"
            aria-label="Modèles"
          >
            {weddings.map((item) => (
              <button
                key={item.id}
                aria-pressed={design.id === item.id}
                className="press w-22 shrink-0 snap-start rounded-small p-2 text-small font-semibold aria-pressed:bg-primary aria-pressed:text-surface"
                onClick={() => {
                  if (item.id !== design.id) {
                    choose(item);
                    move(
                      item.id === order.template && photo === draft.photo
                        ? draft.position
                        : initialPosition,
                    );
                  }
                }}
              >
                <CardImage item={item} lazy />
                <span className="mt-2 block">{item.name}</span>
              </button>
            ))}
          </div>
          <button className="action neutral-action" onClick={() => go(4)}>
            {photo ? "Modifier la photo" : "Ajouter ma photo"}
          </button>
          {photo ? (
            <div className="mx-auto w-full max-w-64">
              <Preview
                key={design.id}
                design={design}
                data={data}
                photo={photo}
                position={position}
              />
            </div>
          ) : (
            <p>
              Vous pourrez ajouter votre photo sur cet appareil avant le
              téléchargement.
            </p>
          )}
          <p className="text-small">
            Votre carte sera remplacée sans nouveau paiement. Les fichiers déjà
            téléchargés restent inchangés.
          </p>
          <div className="step-action">
            {error && <p role="alert">{error}</p>}
            <button
              className="action primary-action w-full"
              disabled={busy}
              onClick={() => void save()}
            >
              {busy ? "Enregistrement…" : "Enregistrer ma carte"}
            </button>
          </div>
        </>
      )}
      {step === 4 && (
        <PhotoEditor
          photo={photo}
          position={position}
          area={design.photo}
          onChange={(image, pos) => {
            setPhoto(image);
            move(pos);
          }}
          onNext={() => go(3)}
        />
      )}
    </fieldset>
  );
}
