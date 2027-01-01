import { AppBar } from "../components/AppBar";
import {
  ArrowLeftIcon,
  CaretRightIcon,
  MagnifyingGlassIcon,
  SignOutIcon,
  WhatsappLogoIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@phosphor-icons/react";
import { weddings } from "../templates/weddings";
import "./admin.css";
import { useState, useEffect } from "react";
import { DetailsForm } from "../components/DetailsForm";
import { api, ApiError, whatsapp } from "../lib/api";
import { fields } from "../lib/details";
import {
  auditActions,
  statuses,
  operators,
  amountText,
  type AdminOrder,
  type Summary,
} from "../lib/orders";
import type { Details } from "../templates/card";

const labels = {
  a_verifier: "À vérifier",
  en_attente_paiement: "En attente",
  approuvee: "Approuvée",
  refusee: "Refusée",
};
const time = (at: number) =>
  new Date(at * 1000).toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Africa/Conakry",
  });
type Action = (
  name: string,
  extra?: { reason?: string; details?: Details },
) => void;
function Review({ order, act }: { order: AdminOrder; act: Action }) {
  const [details, update] = useState(order.details);
  const [editing, edit] = useState(false);
  const link = location.origin + "/commande/" + order.token;
  const message = `Bonjour, votre commande TolimooCard ${order.code} : ${statuses[order.status]}. ${order.reason ?? ""} Votre lien privé : ${link}`;
  const [decision, choose] = useState<"approve" | "refuse">();
  useEffect(() => {
    if (decision) document.getElementById("decision")?.focus();
  }, [decision]);
  const latest = order.payments[0];
  const reviewable =
    order.status === "a_verifier" || order.status === "refusee";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-page">{order.code}</h1>
        <span className="state">{statuses[order.status]}</span>
      </div>
      <div className="review-grid">
        <section className="grid min-w-0 content-start gap-4">
          <div className="receipt">
            <div>
              <h2 className="font-semibold">Paiement</h2>
              <strong className="text-section">
                {amountText(order.amount)}
              </strong>
            </div>
            {latest ? (
              <div>
                <span>{operators[latest.operator]}</span>
                <time className="text-small">{time(latest.submitted)}</time>
                <strong
                  className="w-full min-w-0 select-all text-body font-semibold"
                  aria-label="Référence de la transaction"
                >
                  {latest.reference}
                </strong>
              </div>
            ) : (
              <p>Aucune référence reçue.</p>
            )}
          </div>
          {order.reason && <p>Motif du refus · {order.reason}</p>}
          {reviewable &&
            !editing &&
            (!decision ? (
              <div className="flex gap-3">
                {order.status === "a_verifier" && (
                  <button
                    className="action neutral-action flex-1"
                    onClick={() => choose("refuse")}
                  >
                    Refuser
                  </button>
                )}
                <button
                  className="action primary-action flex-1"
                  onClick={() => choose("approve")}
                >
                  {order.status === "refusee"
                    ? "Annuler le refus et approuver"
                    : "Approuver"}
                </button>
              </div>
            ) : (
              <form
                className="grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (decision === "approve") act("approve");
                  else
                    act("refuse", {
                      reason: String(
                        new FormData(e.currentTarget).get("reason"),
                      ),
                    });
                }}
              >
                {decision === "approve" ? (
                  <p id="decision" tabIndex={-1}>
                    Avez-vous vérifié le versement de{" "}
                    <b>{amountText(order.amount)}</b> et la référence sur le
                    compte mobile money ? L’approbation ouvre le téléchargement
                    HD.
                  </p>
                ) : (
                  <label>
                    Motif du refus
                    <textarea
                      id="decision"
                      name="reason"
                      className="field"
                      maxLength={300}
                      required
                    />
                  </label>
                )}
                <button className="action primary-action">
                  {decision === "approve"
                    ? "Confirmer l’approbation"
                    : "Confirmer le refus"}
                </button>
                <button
                  className="action neutral-action"
                  type="button"
                  onClick={() => choose(undefined)}
                >
                  Annuler
                </button>
              </form>
            ))}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <strong>+{order.phone}</strong>
            <time className="text-small">{time(order.created)}</time>
          </div>
          <a
            href={whatsapp(order.phone, message)}
            target="_blank"
            rel="noreferrer"
            className={
              reviewable ? "action neutral-action" : "action primary-action"
            }
          >
            <WhatsappLogoIcon size={24} />
            Prévenir le client
          </a>
        </section>
        <section className="grid min-w-0 content-start gap-3">
          <h2 className="text-section">
            Carte ·{" "}
            {weddings.find((t) => t.id === order.template)?.name ??
              order.template}
          </h2>
          {editing ? (
            <>
              <button
                className="action neutral-action"
                onClick={() => {
                  update(order.details);
                  edit(false);
                }}
              >
                Annuler
              </button>
              <DetailsForm
                admin
                data={details}
                update={update}
                next={() => act("correct", { details })}
              />
            </>
          ) : (
            <>
              <dl className="facts">
                {fields.map(({ key, label }) => (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{order.details[key] || "—"}</dd>
                  </div>
                ))}
              </dl>
              <button
                className="action neutral-action"
                onClick={() => {
                  choose(undefined);
                  edit(true);
                }}
              >
                Corriger le texte
              </button>
            </>
          )}
        </section>
      </div>
      {(order.payments.length > 0 || order.audit.length > 0) && (
        <section>
          <h2 className="text-section">Historique</h2>
          <dl className="facts">
            {[
              ...order.payments.map((p) => ({
                at: p.submitted,
                text: operators[p.operator] + " · " + p.reference,
              })),
              ...order.audit.map((a) => ({
                at: a.at,
                text: auditActions[a.action],
              })),
            ]
              .sort((a, b) => b.at - a.at)
              .map(({ at, text }, i) => (
                <div key={i}>
                  <dt>{time(at)}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
          </dl>
        </section>
      )}
    </>
  );
}
export default function Admin() {
  const [visible, reveal] = useState(false);
  const [summary, set] = useState<Summary>();
  const [login, showLogin] = useState(false);
  const [order, select] = useState<AdminOrder>();
  const [search, query] = useState("");
  const [offset, page] = useState(0);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  useEffect(() => {
    let live = true;
    void api<Summary>("admin/list", {})
      .then((data) => {
        if (live) set(data);
      })
      .catch((e) => {
        if (live) {
          showLogin(true);
          if (e.status !== 401) report(e.message);
        }
      });
    return () => {
      live = false;
    };
  }, []);
  function reset() {
    reveal(false);
    set(undefined);
    select(undefined);
    showLogin(true);
    query("");
    page(0);
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    report("");
    wait(true);
    try {
      await task();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) reset();
      report((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function list(start = 0) {
    set(await api<Summary>("admin/list", { search, offset: start }));
    page(start);
    select(undefined);
    showLogin(false);
  }
  function detail(code: string, name = "detail", extra = {}) {
    void run(async () =>
      select(
        await api<AdminOrder>("admin/" + name, {
          code,
          revision: order?.revision,
          ...extra,
        }),
      ),
    );
  }
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [order, offset, login]);
  return (
    <>
      <AppBar title="Administration">
        {summary ? (
          <button
            disabled={busy}
            className="icon-button"
            title="Se déconnecter"
            aria-label="Se déconnecter"
            onClick={() =>
              void run(async () => {
                await api("admin/logout", {});
                reset();
              })
            }
          >
            <SignOutIcon size={24} />
          </button>
        ) : undefined}
      </AppBar>
      <main className={login ? "workspace pt-12" : "workspace console-page"}>
        <fieldset className="grid min-w-0 grid-cols-1 gap-5" disabled={busy}>
          {login ? (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                const password = new FormData(e.currentTarget).get("password");
                void run(async () => {
                  await api("admin/login", { password });
                  await list();
                });
              }}
            >
              <h1 className="text-page">Connexion</h1>
              <label>
                Mot de passe
                <div className="relative">
                  <input
                    required
                    name="password"
                    autoComplete="current-password"
                    type={visible ? "text" : "password"}
                    className="field pr-12"
                  />
                  <button
                    className="icon-button absolute top-0.5 right-1"
                    type="button"
                    aria-label={
                      visible
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    onClick={() => reveal(!visible)}
                  >
                    {visible ? (
                      <EyeSlashIcon size={24} />
                    ) : (
                      <EyeIcon size={24} />
                    )}
                  </button>
                </div>
              </label>
              <button className="action primary-action">
                {busy ? "Connexion…" : "Se connecter"}
              </button>
            </form>
          ) : summary ? (
            <>
              {order ? (
                <>
                  <button
                    className="action neutral-action justify-self-start"
                    onClick={() => void run(() => list(offset))}
                  >
                    <ArrowLeftIcon size={24} />
                    Commandes
                  </button>
                  <Review
                    key={order.code + order.revision}
                    order={order}
                    act={(name, extra) => detail(order.code, name, extra)}
                  />
                </>
              ) : (
                <>
                  <section className="ledger">
                    <h2>Recettes approuvées</h2>
                    {[
                      ["Aujourd’hui", summary.today, summary.todayRevenue],
                      ["Ce mois", summary.month, summary.monthRevenue],
                    ].map(([name, count, total]) => (
                      <div key={name}>
                        <p>{name}</p>
                        <strong>{amountText(Number(total))}</strong>
                        <p>
                          {count} commande{Number(count) > 1 ? "s" : ""}
                        </p>
                      </div>
                    ))}
                  </section>
                  <div className="queue-heading">
                    <h1 className="text-page">Commandes</h1>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void run(() => list());
                      }}
                    >
                      <input
                        className="field"
                        aria-label="Code, téléphone ou référence"
                        placeholder="Code, téléphone ou référence"
                        type="search"
                        maxLength={80}
                        value={search}
                        onChange={(e) => query(e.target.value)}
                      />
                      <button
                        aria-label="Rechercher"
                        className="action primary-action px-3"
                      >
                        <MagnifyingGlassIcon size={24} />
                      </button>
                    </form>
                  </div>
                  <div aria-busy={busy}>
                    {summary.orders.map((item) => (
                      <button
                        key={item.code}
                        className="press queue-row"
                        onClick={() => detail(item.code)}
                      >
                        <strong>{item.code}</strong>
                        <span>+{item.phone}</span>
                        <time>{time(item.created)}</time>
                        <span
                          className="state"
                          data-priority={item.status === "a_verifier"}
                        >
                          {labels[item.status]}
                        </span>
                        <CaretRightIcon size={24} />
                      </button>
                    ))}
                    {!summary.orders.length && (
                      <p className="border-y border-line py-6 text-center">
                        Aucune commande.
                      </p>
                    )}
                  </div>
                  {offset > 0 && (
                    <button
                      className="action neutral-action"
                      onClick={() => void run(() => list(offset - 50))}
                    >
                      Précédent
                    </button>
                  )}
                  {summary.orders.length === 50 && (
                    <button
                      className="action neutral-action"
                      onClick={() => void run(() => list(offset + 50))}
                    >
                      Suivant
                    </button>
                  )}
                </>
              )}
            </>
          ) : (
            <div
              className="h-36 rounded-control bg-neutral"
              role="status"
              aria-label="Chargement"
            />
          )}
        </fieldset>
        {error && (
          <p role="alert" className="sticky bottom-0 bg-surface py-4">
            {error}
          </p>
        )}
      </main>
    </>
  );
}
