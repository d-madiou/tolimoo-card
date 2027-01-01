import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Baby,
  CakeSlice,
  Check,
  ChevronRight,
  CircleHelp,
  CreditCard,
  Files,
  Gem,
  Heart,
  House,
  LayoutGrid,
  LockKeyhole,
  MessageCircle,
  PencilLine,
  Plus,
  Search,
  X,
} from "lucide-react";
import { contact, price } from "../config";
import { weddings } from "../templates/weddings";
import "./home.css";

const enteredAtHome = location.pathname === "/";
const welcomeKey = "tolimoocard:welcomed";
function needsWelcome() {
  if (!enteredAtHome || location.search || location.hash) return false;
  try {
    return !localStorage.getItem(welcomeKey);
  } catch {
    return true;
  }
}
const events = [
  ["Mariage", Heart],
  ["Baptême", Baby],
  ["Anniversaire", CakeSlice],
  ["Fiançailles", Gem],
] as const;
const info = {
  help: [
    "Besoin d’aide ?",
    "Choisissez un modèle, ajoutez votre photo et vos informations, puis vérifiez votre aperçu. Vous pouvez revenir en arrière pour le modifier.",
  ],
  payment: [
    "Comment payer ?",
    "L’aperçu est gratuit. Le paiement par mobile money et le téléchargement de la carte HD seront bientôt disponibles.",
  ],
  cards: [
    "Mes cartes",
    "Vous n’avez pas encore de carte enregistrée sur cet appareil.",
  ],
};
type Panel = keyof typeof info;
type Design = (typeof weddings)[number];
const createUrl = (item: Design) => "/creer?modele=" + item.id;
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
function Card({ item, lazy = false }: { item: Design; lazy?: boolean }) {
  return (
    <img
      src={`/${item.id}.webp`}
      alt={`Carte de mariage ${item.name}`}
      width="360"
      height="640"
      loading={lazy ? "lazy" : "eager"}
    />
  );
}
function Welcome({ start }: { start: () => void }) {
  const [photo, setPhoto] = useState(Boolean(import.meta.env.HAS_WELCOME));
  return (
    <main className="welcome">
      {import.meta.env.HAS_WELCOME && (
        <img
          className="welcome-photo"
          src="/welcome.webp"
          alt=""
          hidden={!photo}
          onError={() => setPhoto(false)}
        />
      )}
      <img
        className="wordmark"
        src="/logo-dark.svg"
        alt="TolimooCard"
        width="96"
        height="36"
      />
      {!photo && (
        <div className="showcase" aria-hidden="true">
          <Card item={weddings[1]} />
          <Card item={weddings[2]} />
          <Card item={weddings[0]} />
        </div>
      )}
      <div className="welcome-copy">
        <h1>Votre carte de mariage, prête en 2&nbsp;minutes.</h1>
        <p>Votre aperçu est gratuit.</p>
        <button className="orange" onClick={start}>
          Commencer <ArrowRight />
        </button>
      </div>
    </main>
  );
}
function Dashboard() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<Panel>("help");
  const dialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const searching = !!normalize(query);
  const featured = weddings[0];
  const matches = searching
    ? weddings.filter((t) =>
        normalize(t.name + " mariage").includes(normalize(query)),
      )
    : expanded
      ? weddings
      : weddings.slice(1);
  function open(value: Panel) {
    setPanel(value);
    dialog.current?.showModal();
  }
  function showAll() {
    setQuery("");
    setExpanded(true);
    requestAnimationFrame(() =>
      results.current?.scrollIntoView({ block: "start" }),
    );
  }
  function search() {
    input.current?.blur();
    results.current?.scrollIntoView({ block: "start" });
  }
  function reset() {
    setQuery("");
    setExpanded(false);
    window.scrollTo(0, 0);
  }
  return (
    <div className="dashboard">
      <header className="app-head">
        <div className="app-width">
          <div className="flex items-center justify-between">
            <div>
              <p className="greeting">
                <img
                  width="64"
                  height="24"
                  src="/logo-dark.svg"
                  alt="TolimooCard"
                />
                Bonjour&nbsp;!
              </p>
              <h1>Votre carte de mariage</h1>
            </div>
            {contact ? (
              <a
                className="support"
                href={contact}
                aria-label="Aide sur WhatsApp"
              >
                <MessageCircle />
              </a>
            ) : (
              <button
                className="support"
                aria-label="Aide"
                onClick={() => open("help")}
              >
                <MessageCircle />
              </button>
            )}
          </div>
          <form
            className="lookup"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (!searching) showAll();
              else search();
            }}
          >
            <Search />
            <input
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Rechercher un modèle"
              placeholder="Rechercher un modèle"
              enterKeyHint="search"
            />
            {query && (
              <button
                type="button"
                aria-label="Effacer"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
              >
                <X />
              </button>
            )}
          </form>
        </div>
      </header>
      <main className="sheet app-width">
        {!searching && (
          <>
            <ul className="events rail">
              {events.map(([name, Icon], i) => (
                <li key={name}>
                  <Icon />
                  <span>
                    {name}
                    {i > 0 && <small>Bientôt</small>}
                  </span>
                </li>
              ))}
            </ul>
            <div className="highlights">
              <Link className="feature" to={createUrl(featured)}>
                <div>
                  <h2>{featured.name}</h2>
                  <p className="price">{price}</p>
                  <span className="feature-cta">
                    Créer <ArrowRight />
                  </span>
                </div>
                <Card item={featured} />
              </Link>
              <div className="shortcuts">
                <Link to="/creer">
                  <span>
                    <PencilLine />
                  </span>
                  Créer
                </Link>
                <button onClick={showAll}>
                  <span>
                    <LayoutGrid />
                  </span>
                  Modèles
                </button>
                <button onClick={() => open("cards")}>
                  <span>
                    <Files />
                  </span>
                  Mes&nbsp;cartes
                </button>
                <button onClick={() => open("payment")}>
                  <span>
                    <CreditCard />
                  </span>
                  Comment payer
                </button>
              </div>
            </div>
          </>
        )}
        <section ref={results} className="results">
          <div className="flex items-center justify-between">
            <h2>
              {searching
                ? "Résultats"
                : expanded
                  ? "Tous les modèles"
                  : "Nouveaux modèles"}
            </h2>
            {!searching && (
              <button
                className="more"
                onClick={expanded ? () => setExpanded(false) : showAll}
              >
                {expanded ? "Réduire" : "Voir tout"}
                <ChevronRight />
              </button>
            )}
          </div>
          {!matches.length && (
            <p role="status">Aucun modèle trouvé. Essayez «&nbsp;Jade&nbsp;».</p>
          )}
          <div
            className={expanded || searching ? "all-designs" : "designs rail"}
          >
            {matches.map((item) => (
              <Link key={item.id} to={createUrl(item)}>
                <Card item={item} lazy />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </section>
        {!searching && (
          <div className="banners rail">
            <Link to="/creer">
              <Check />
              Aperçu gratuit
              <ChevronRight />
            </Link>
            <p>
              <LockKeyhole />
              Votre photo reste sur votre téléphone.
            </p>
            {contact ? (
              <a href={contact}>
                <MessageCircle />
                Aide sur WhatsApp
                <ChevronRight />
              </a>
            ) : (
              <button onClick={() => open("help")}>
                <CircleHelp />
                Comment ça marche&nbsp;?
                <ChevronRight />
              </button>
            )}
          </div>
        )}
      </main>
      <nav aria-label="Navigation principale" className="tabs">
        <div className="app-width">
          <button aria-current="page" onClick={reset}>
            <House fill="currentColor" />
            Accueil
          </button>
          <button onClick={showAll}>
            <LayoutGrid />
            Modèles
          </button>
          <Link to="/creer">
            <span>
              <Plus />
            </span>
            Créer
          </Link>
          <button onClick={() => open("cards")}>
            <Files />
            Mes&nbsp;cartes
          </button>
          <button onClick={() => open("help")}>
            <CircleHelp />
            Aide
          </button>
        </div>
      </nav>
      <dialog ref={dialog} aria-labelledby="panel-title">
        <div className="flex items-center justify-between">
          <h2 id="panel-title">{info[panel][0]}</h2>
          <button aria-label="Fermer" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p>{info[panel][1]}</p>
        {panel === "cards" && <Link to="/creer">Créer ma carte</Link>}
        {contact && <a href={contact}>Aide sur WhatsApp</a>}
      </dialog>
    </div>
  );
}
export function Home() {
  const [welcome, setWelcome] = useState(needsWelcome);
  useEffect(() => {
    if (welcome) {
      try {
        localStorage.setItem(welcomeKey, "1");
      } catch {
        /* Private browsing can disable storage. */
      }
    }
  }, [welcome]);
  return (
    <div className="mobile-app -mx-5 text-left">
      {welcome ? (
        <Welcome
          start={() => {
            window.scrollTo(0, 0);
            setWelcome(false);
          }}
        />
      ) : (
        <Dashboard />
      )}
    </div>
  );
}
