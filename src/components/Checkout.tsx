import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api, type Settings, type LinkResult } from "../lib/api";
import { amountText, phoneNumber } from "../lib/orders";
import { formatDate, formatTime } from "../lib/details";
import { savePhoto } from "../lib/drafts";
import type { Details } from "../templates/card";
import type { Position } from "../lib/photo";
import { BottomSheet } from "./BottomSheet";

export function Checkout({
  details,
  template,
  photo,
  position,
}: {
  details: Details;
  template: string;
  photo: HTMLCanvasElement;
  position: Position;
}) {
  const [open, show] = useState(false);
  const [settings, set] = useState<Settings>();
  const [error, report] = useState("");
  const [busy, wait] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (open)
      void api<Settings>("config")
        .then(set)
        .catch((e) => report(e.message));
  }, [open]);
  async function submit(phone: string) {
    if (!phoneNumber(phone))
      return report("Indiquez un numéro WhatsApp avec son indicatif.");
    wait(true);
    try {
      const { code, token } = await api<LinkResult>("orders/create", {
        details,
        template,
        phone,
      });
      try {
        localStorage.setItem(code, JSON.stringify({ position }));
        await savePhoto(code, photo);
      } catch {
        /* The order page asks for the photo if storage failed. */
      }
      void navigate("/commande/" + token);
    } catch (e) {
      report((e as Error).message);
      wait(false);
    }
  }
  return (
    <>
      <button
        className="action primary-action w-full mb-4"
        onClick={() => {
          report("");
          show(true);
        }}
      >
        Obtenir ma carte HD
      </button>
      <BottomSheet
        title="Vérifiez votre carte"
        open={open}
        onClose={() => {
          if (!busy) show(false);
        }}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(String(new FormData(e.currentTarget).get("phone")));
          }}
        >
          <div className="break-words">
            <b>
              {details.bride} et {details.groom}
            </b>
            <p>
              {formatDate(details.date)} à {formatTime(details.time)}
            </p>
            {details.venue}, {details.city}
          </div>
          <p>
            Une fois le paiement confirmé, vous pourrez modifier le texte, la
            photo et le modèle.
          </p>
          <label>
            Numéro WhatsApp
            <input
              required
              name="phone"
              type="tel"
              autoComplete="tel"
              className="field"
              defaultValue="+224 "
            />
          </label>
          {settings && !settings.payment && (
            <p>Les commandes ne sont pas encore ouvertes.</p>
          )}
          {error && <p role="alert">{error}</p>}
          <button
            className="action primary-action disabled:bg-primary disabled:text-surface"
            disabled={busy || !settings?.payment}
          >
            Commander {settings && amountText(settings.amount)}
          </button>
        </form>
      </BottomSheet>
    </>
  );
}
