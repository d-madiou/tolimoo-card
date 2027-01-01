import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { MagnifyingGlassIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { api, type Settings, type LinkResult } from "../lib/api";
import { AppBar } from "./AppBar";

export function Recovery({ page = false }: { page?: boolean }) {
  const [error, report] = useState("");
  const [contact, set] = useState("");
  const [busy, wait] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    void api<Settings>("config")
      .then(({ payment }) => set(payment?.whatsapp || ""))
      .catch(() => {});
  }, []);
  const help = contact && (
    <a className="action neutral-action" href={"https://wa.me/" + contact}>
      <WhatsappLogoIcon size={24} />
      Écrire sur WhatsApp
    </a>
  );
  if (!page)
    return (
      <div className="order-actions">
        <Link className="action primary-action" to="/retrouver">
          <MagnifyingGlassIcon size={24} />
          Retrouver ma commande
        </Link>
        {help}
      </div>
    );
  return (
    <>
      <AppBar title="Mes cartes" />
      <main className="workspace">
        <div>
          <h1 className="text-page">Retrouver ma commande</h1>
          <p className="mt-2">
            Utilisez le code et le numéro WhatsApp indiqués lors de la commande.
          </p>
        </div>
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (busy) return;
            wait(true);
            report("");
            void api<LinkResult>(
              "orders/lookup",
              Object.fromEntries(new FormData(e.currentTarget)),
            )
              .then(({ token }) => navigate("/commande/" + token))
              .catch((e) => report(e.message))
              .finally(() => wait(false));
          }}
        >
          <label>
            Code de commande
            <input
              required
              name="code"
              className="field uppercase"
              placeholder="TC-XXXXXX"
              autoCapitalize="characters"
              spellCheck={false}
            />
          </label>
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
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="action primary-action">
            {busy ? "Recherche…" : "Afficher ma commande"}
          </button>
        </form>
        {help}
      </main>
    </>
  );
}
