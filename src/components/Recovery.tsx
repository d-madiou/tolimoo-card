import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api, type Settings, type LinkResult } from "../lib/api";
export function Recovery() {
  const [error, report] = useState("");
  const [contact, set] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    void api<Settings>("config")
      .then(({ payment }) => set(payment?.whatsapp || ""))
      .catch(() => {});
  }, []);
  return (
    <>
      <details name="aide">
        <summary className="row">Retrouver ma commande</summary>
        <form
          className="grid gap-3 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            void api<LinkResult>(
              "orders/lookup",
              Object.fromEntries(new FormData(e.currentTarget)),
            )
              .then(({ token }) => navigate("/commande/" + token))
              .catch((e) => report(e.message));
          }}
        >
          <label>
            Code de commande
            <input
              required
              name="code"
              className="field"
              autoCapitalize="characters"
            />
          </label>
          <label>
            Numéro WhatsApp
            <input
              required
              name="phone"
              type="tel"
              className="field"
              defaultValue="+224 "
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="action primary-action">
            Retrouver ma commande
          </button>
        </form>
      </details>
      {contact && (
        <a className="row" href={"https://wa.me/" + contact}>
          Écrire sur WhatsApp
        </a>
      )}
    </>
  );
}
