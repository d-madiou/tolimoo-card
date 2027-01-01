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

const time = (at: number) =>
  new Date(at * 1000).toLocaleString("fr-FR", { timeZone: "Africa/Conakry" });
type Action = (
  name: string,
  extra?: { reason?: string; details?: Details },
) => void;
function Review({ order, act }: { order: AdminOrder; act: Action }) {
  const [details, update] = useState(order.details);
  const [editing, edit] = useState(false);
  const link = location.origin + "/commande/" + order.token;
  const message = `Bonjour, votre commande TolimooCard ${order.code} : ${statuses[order.status]}. ${order.reason ?? ""} Votre lien privé : ${link}`;
  return (
    <>
      <h2 className="text-section">
        {order.code} · {statuses[order.status]}
      </h2>
      <p>
        +{order.phone} · {order.template} · {amountText(order.amount)}
        <br />
        {time(order.created)}
      </p>
      {order.payments.map(({ operator, reference, submitted }, i) => (
        <p key={operator + reference} className={i === 0 ? "font-bold" : ""}>
          {operators[operator]} · {reference}
          <br />
          {time(submitted)}
        </p>
      ))}
      {order.reason && <p>{order.reason}</p>}
      {editing ? (
        <>
          <button className="action neutral-action" onClick={() => edit(false)}>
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
          <dl>
            {fields.map(({ key, label }) => (
              <div className="border-b border-line py-2" key={key}>
                <dt>{label}</dt>
                <dd className="font-semibold">{order.details[key] || "—"}</dd>
              </div>
            ))}
          </dl>
          <button className="action neutral-action" onClick={() => edit(true)}>
            Corriger le texte
          </button>
          {order.status === "a_verifier" && (
            <>
              <p>
                Vérifiez le montant et la dernière référence dans votre compte
                mobile money avant d’approuver.
              </p>
              <button
                className="action primary-action"
                onClick={() => act("approve")}
              >
                Approuver
              </button>
              <form
                className="grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  act("refuse", {
                    reason: String(new FormData(e.currentTarget).get("reason")),
                  });
                }}
              >
                <label>
                  Motif du refus
                  <input
                    className="field"
                    name="reason"
                    required
                    maxLength={300}
                  />
                </label>
                <button className="action neutral-action">Refuser</button>
              </form>
            </>
          )}
          {order.status === "refusee" && (
            <>
              <p>
                Refusé par erreur ? Vérifiez le montant et la dernière référence
                dans votre compte mobile money.
              </p>
              <button
                className="action neutral-action"
                onClick={() => act("approve")}
              >
                Annuler le refus et approuver
              </button>
            </>
          )}
          <a
            href={whatsapp(order.phone, message)}
            target="_blank"
            rel="noreferrer"
            className="action primary-action"
          >
            Prévenir le client
          </a>
          {order.audit.map(({ action, at }, i) => (
            <p key={i}>
              {time(at)} · {auditActions[action]}
            </p>
          ))}
        </>
      )}
    </>
  );
}
export default function Admin() {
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
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6 break-words">
      <h1 className="text-page">Commandes</h1>
      <fieldset className="grid min-w-0 gap-4 pt-4" disabled={busy}>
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
            <label>
              Mot de passe
              <input
                required
                name="password"
                autoComplete="current-password"
                type="password"
                className="field"
              />
            </label>
            <button className="action primary-action">Se connecter</button>
          </form>
        ) : (
          summary && (
            <>
              <button
                className="action neutral-action"
                onClick={() =>
                  void run(async () => {
                    await api("admin/logout", {});
                    reset();
                  })
                }
              >
                Se déconnecter
              </button>
              {order ? (
                <>
                  <button
                    className="action neutral-action"
                    onClick={() => void run(() => list(offset))}
                  >
                    Toutes les commandes
                  </button>
                  <Review
                    key={order.code + order.revision}
                    order={order}
                    act={(name, extra) => detail(order.code, name, extra)}
                  />
                </>
              ) : (
                <>
                  <p>
                    Commandes et recettes approuvées
                    <br />
                    Aujourd’hui · {summary.today} ·{" "}
                    {amountText(summary.todayRevenue)}
                    <br />
                    Ce mois · {summary.month} ·{" "}
                    {amountText(summary.monthRevenue)}
                  </p>
                  <form
                    className="grid gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void run(() => list());
                    }}
                  >
                    <label>
                      Code, téléphone ou référence
                      <input
                        className="field"
                        type="search"
                        maxLength={80}
                        value={search}
                        onChange={(e) => query(e.target.value)}
                      />
                    </label>
                    <button className="action neutral-action">
                      Rechercher
                    </button>
                  </form>
                  <div>
                    {summary.orders.map((item) => (
                      <button
                        key={item.code}
                        className="press w-full border-b border-line py-3 text-left"
                        onClick={() => detail(item.code)}
                      >
                        <b>
                          {item.code} · {statuses[item.status]}
                        </b>
                        <br />+{item.phone} · {time(item.created)}
                      </button>
                    ))}
                    {!summary.orders.length && <p>Aucune commande.</p>}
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
          )
        )}
      </fieldset>
      {error && (
        <p role="alert" className="sticky bottom-0 bg-surface py-4">
          {error}
        </p>
      )}
    </main>
  );
}
