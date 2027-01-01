import { PaidEditor } from "../components/PaidEditor";
import { useEffect, useState } from "react";
import { AppBar } from "../components/AppBar";
import { CopyIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useParams } from "react-router";
import { PhotoEditor } from "../components/PhotoEditor";
import { CardSkeleton } from "../components/Skeletons";
import { api, whatsapp } from "../lib/api";
import { useDraft } from "../lib/drafts";
import { files } from "../lib/export";
import {
  operators,
  amountText,
  statuses,
  type Operator,
  type Order,
  type PaymentConfig,
} from "../lib/orders";
import { weddings } from "../templates/weddings";
import { formatDate, formatTime } from "../lib/details";

type Result = { order: Order; payment: PaymentConfig | null };
function PaymentForm({
  token,
  payment,
  refresh,
}: {
  token: string;
  payment: PaymentConfig;
  refresh: () => void;
}) {
  const [operator, select] = useState<Operator>("orange");
  const [busy, wait] = useState(false);
  const [message, report] = useState("");
  const account = payment[operator];
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        wait(true);
        const reference = new FormData(e.currentTarget).get("reference");
        void api("orders/pay", { token, operator, reference })
          .then(refresh)
          .catch((e) => report(e.message))
          .finally(() => wait(false));
      }}
    >
      <fieldset>
        <legend className="mb-2 text-small font-semibold">Opérateur</legend>
        <div className="operator-choice">
          {Object.entries(operators).map(([key, name]) => (
            <button
              type="button"
              key={key}
              className="press"
              aria-pressed={operator === key}
              onClick={() => {
                select(key as Operator);
                report("");
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="receipt">
        <div>
          <span>Destinataire</span>
          <strong>{account.name}</strong>
        </div>
        <div>
          <strong className="select-all text-section">{account.number}</strong>
          <button
            className="action bg-ink px-3 text-surface"
            aria-label="Copier le numéro"
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(account.number);
                report("Numéro copié.");
              } catch {
                report("Sélectionnez le numéro pour le copier.");
              }
            }}
          >
            <CopyIcon size={24} />
            Copier
          </button>
        </div>
      </div>
      <label>
        Référence de la transaction
        <input
          className="field"
          required
          name="reference"
          key={operator}
          autoComplete="off"
          spellCheck={false}
          minLength={3}
          maxLength={64}
        />
      </label>
      {message && <p role="status">{message}</p>}
      <button disabled={busy} className="action primary-action">
        {busy ? "Envoi…" : "J’ai payé"}
      </button>
    </form>
  );
}
function Downloads({ order, token }: { order: Order; token: string }) {
  const { photo, position, ready, update, warningText } = useDraft(order.code);
  const [editing, edit] = useState(false);
  const [error, report] = useState("");
  const [retry, setRetry] = useState(0);
  const [output, set] = useState<{
    image: File;
    document: File;
    width: number;
    src: string;
    pdf: string;
  }>();
  const design = weddings.find((t) => t.id === order.template)!;
  useEffect(() => {
    if (!photo || editing) return;
    let active = true;
    const urls: string[] = [];
    function url(file: File) {
      const value = URL.createObjectURL(file);
      urls.push(value);
      return value;
    }
    void files(order, token, design, photo, position)
      .then((data) => {
        if (active)
          set({ ...data, src: url(data.image), pdf: url(data.document) });
      })
      .catch((e) => {
        if (active) report(e.message);
      });
    return () => {
      active = false;
      urls.forEach((value) => URL.revokeObjectURL(value));
    };
  }, [photo, position, editing, order, token, design, retry]);
  if (!ready) return <CardSkeleton />;
  if (!photo || editing)
    return (
      <div>
        {!photo && (
          <p>Ajoutez votre photo sur cet appareil pour terminer la carte.</p>
        )}
        <PhotoEditor
          photo={photo}
          area={design.photo}
          position={position}
          onChange={(image, pos) => {
            edit(true);
            update(image, pos);
          }}
          onNext={() => edit(false)}
        />
      </div>
    );
  return (
    <>
      {warningText && <p role="alert">{warningText}</p>}
      {output ? (
        <>
          <img
            src={output.src}
            alt="Votre carte"
            width={540}
            height={675}
            className="w-full"
          />
          {output.width === 1080 && (
            <p>Format adapté à votre téléphone (1 080 × 1 350).</p>
          )}
          <a
            className="action primary-action"
            download={output.image.name}
            href={output.src}
          >
            Télécharger l'image
          </a>
          <a
            className="action primary-action"
            download={output.document.name}
            href={output.pdf}
          >
            Télécharger le PDF
          </a>
          {navigator.canShare?.({ files: [output.image] }) && (
            <button
              className="action neutral-action"
              onClick={() =>
                void navigator.share({ files: [output.image] }).catch((e) => {
                  if (e.name !== "AbortError")
                    report("Partage impossible. Téléchargez l’image.");
                })
              }
            >
              Partager la carte
            </button>
          )}
        </>
      ) : (
        !error && <CardSkeleton />
      )}
      {error && <p role="alert">{error}</p>}
      {error && !output && (
        <button
          className="action primary-action"
          onClick={() => {
            report("");
            setRetry(retry + 1);
          }}
        >
          Réessayer
        </button>
      )}
      <button
        className="action neutral-action"
        onClick={() => {
          edit(true);
          set(undefined);
          report("");
        }}
      >
        Repositionner la photo
      </button>
    </>
  );
}
function Tracking({ token }: { token: string }) {
  const [editing, edit] = useState<Order>();
  const [notice, notify] = useState("");
  const [result, set] = useState<Result>();
  const [error, report] = useState("");
  const [tick, bump] = useState(0);
  useEffect(() => {
    if (editing) return;
    let active = true,
      timer = 0;
    async function poll() {
      try {
        const next = await api<Result>("orders/status", { token });
        if (active) {
          set((old) =>
            old?.order.revision === next.order.revision
              ? { ...next, order: old.order }
              : next,
          );
          report("");
        }
      } catch (e) {
        if (active) report((e as Error).message);
      }
      if (active) timer = window.setTimeout(poll, 12000);
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [token, tick, editing]);
  const order = result?.order,
    payment = result?.payment;
  const refresh = () => bump((t) => t + 1);
  if (editing)
    return (
      <>
        <AppBar title="Modifier ma carte" />
        <main className="workspace">
          <PaidEditor
            order={editing}
            token={token}
            close={(saved, warning) => {
              notify(
                saved ? (warning ?? "Votre carte a été mise à jour.") : "",
              );
              if (saved)
                set((prev) => (prev ? { ...prev, order: saved } : prev));
              edit(undefined);
              window.scrollTo(0, 0);
            }}
          />
        </main>
      </>
    );

  return (
    <>
      <AppBar title="Ma commande" />
      <main className="workspace">
        <div>
          <h1 className="text-page">
            {order?.status === "en_attente_paiement" ||
            order?.status === "refusee"
              ? "Paiement"
              : "Suivi de commande"}
          </h1>
          {order && (
            <p className="mt-1 text-small">
              Commande <b>{order.code}</b>
            </p>
          )}
        </div>
        {error && (
          <>
            <p role="alert">{error}</p>
            <button className="action neutral-action" onClick={refresh}>
              Actualiser
            </button>
          </>
        )}
        {order && (
          <>
            {notice && (
              <p className="rounded-small bg-neutral p-3" role="status">
                {notice}
              </p>
            )}
            <div className="border-y border-line py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-page">
                  {amountText(order.amount)}
                </strong>
                <span aria-live="polite" className="text-small font-semibold">
                  {statuses[order.status]}
                </span>
              </div>
              <p className="mt-2 font-semibold">
                {order.details.bride} et {order.details.groom}
              </p>
              <p className="text-small">
                {formatDate(order.details.date)} à{" "}
                {formatTime(order.details.time)}
                <br />
                {order.details.venue}, {order.details.city}
              </p>
            </div>
            {order.reason && (
              <p>
                Motif du refus : {order.reason}. Envoyez une nouvelle référence.
              </p>
            )}
            {order.status === "a_verifier" ? (
              <p>
                Nous vérifions votre paiement. Cette page se met à jour
                automatiquement.
              </p>
            ) : order.status === "approuvee" ? (
              <>
                <button
                  className="action neutral-action"
                  onClick={() => edit(order)}
                >
                  Modifier ma carte
                </button>
                <Downloads key={order.revision} order={order} token={token} />
              </>
            ) : payment ? (
              <PaymentForm token={token} payment={payment} refresh={refresh} />
            ) : (
              <p>Paiement indisponible.</p>
            )}
            {payment && (
              <a
                className="action neutral-action"
                href={whatsapp(
                  payment.whatsapp,
                  "Bonjour, voici mon code de commande TolimooCard : " +
                    order.code,
                )}
              >
                <WhatsappLogoIcon size={24} />
                Prévenir sur WhatsApp
              </a>
            )}
          </>
        )}
        {order && (
          <p className="text-small">
            Conservez votre code de commande. Gardez ce lien privé.
          </p>
        )}
      </main>
    </>
  );
}
export default function OrderPage() {
  const { token = "" } = useParams();
  return <Tracking key={token} token={token} />;
}
