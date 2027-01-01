import { ShortcutIcon } from "../components/ShortcutIcon";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  CaretDownIcon,
  CardsThreeIcon,
  EnvelopeOpenIcon,
  HouseIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  QuestionIcon,
  XIcon,
} from "@phosphor-icons/react";
import { BottomSheet } from "../components/BottomSheet";
import { Carousel } from "../components/Carousel";
import { CardImage } from "../components/CardImage";
import { InstallBanner } from "../components/InstallBanner";
import { ShareButton } from "../components/ShareButton";
import { Recovery } from "../components/Recovery";
import { lastDraft } from "../lib/drafts";
import { price } from "../config";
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
const upcomingEvents = ["Baptême", "Anniversaire", "Fiançailles"];
const questions = [
  [
    "Créer une carte",
    "Choisissez un modèle, ajoutez votre photo et vos informations, puis vérifiez l’aperçu.",
  ],
  [
    "Modifier une carte",
    "Avant le paiement, touchez Modifier sous l’aperçu. Après confirmation, ouvrez votre commande et touchez Modifier ma carte pour changer le texte, le modèle ou la photo.",
  ],
  ["Vos photos", "Votre photo reste sur votre téléphone."],
  [
    "Payer",
    "Depuis l’aperçu, commandez votre carte, puis payez par Orange Money ou MTN MoMo. Envoyez la référence et attendez la confirmation.",
  ],
];
const panels = {
  help: "Aide",
  payment: "Comment payer",
  cards: "Mes cartes",
};
type Panel = keyof typeof panels;
type Design = (typeof weddings)[number];
const createUrl = (item: Design) => "/creer?modele=" + item.id;
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

function greeting() {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";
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
          <CardImage item={weddings[1]} />
          <CardImage item={weddings[0]} />
          <CardImage item={weddings[2]} />
        </div>
      )}
      <div className="welcome-copy">
        <h1>Votre carte de mariage, prête en 2&nbsp;minutes.</h1>
        <p>L’aperçu est gratuit.</p>
        <button className="action accent-action" onClick={start}>
          Commencer
        </button>
      </div>
    </main>
  );
}

function PanelContent({ panel }: { panel: Panel }) {
  if (panel === "cards")
    return (
      <>
        {lastDraft() ? (
          <Link
            className="action neutral-action mb-3 w-full"
            to={"/creer?modele=" + lastDraft()}
          >
            Reprendre ma carte
          </Link>
        ) : (
          <p>Aucune carte enregistrée sur ce téléphone.</p>
        )}
        <p>
          Effacer les données du navigateur supprime votre brouillon et vos
          photos.
        </p>
        <Recovery />
        <Link className="action neutral-action mt-3 w-full" to="/creer">
          Créer ma carte
        </Link>
      </>
    );
  if (panel === "payment")
    return (
      <>
        <dl className="rows">
          <div className="row">
            <dt>Aperçu</dt>
            <dd>Gratuit</dd>
          </div>
          <div className="row">
            <dt>Carte HD</dt>
            <dd className="price">{price}</dd>
          </div>
          <div className="row">
            <dt>Mobile money</dt>
            <dd>Orange Money ou MTN MoMo</dd>
          </div>
        </dl>
        <Recovery />
      </>
    );
  return (
    <>
      <div className="rows">
        {questions.map(([question, answer], i) => (
          <details key={question} name="aide" open={i === 0}>
            <summary className="row">
              {question}
              <CaretDownIcon size={24} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <Recovery />
    </>
  );
}

function Dashboard() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<Panel>("help");
  const [sheetOpen, setSheetOpen] = useState(false);
  const results = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const searching = !!normalize(query);
  const onDesigns = expanded && !searching;
  const [, , rose, nuit, , lagune, emeraude] = weddings;
  const matches = searching
    ? weddings.filter((t) =>
        normalize(t.name + " mariage").includes(normalize(query)),
      )
    : expanded
      ? weddings
      : weddings.filter((item) => item.id !== emeraude.id).reverse();
  function open(value: Panel) {
    setPanel(value);
    setSheetOpen(true);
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
        <div className="head-top">
          <img width="80" height="30" src="/logo-dark.svg" alt="TolimooCard" />
          <p className="greeting">{greeting()}</p>
          <ShareButton />
          <button
            className="icon-button"
            aria-label="Mes cartes"
            onClick={() => open("cards")}
          >
            <EnvelopeOpenIcon size={24} />
          </button>
          <button
            className="icon-button"
            aria-label="Aide"
            onClick={() => open("help")}
          >
            <QuestionIcon size={24} />
          </button>
        </div>
        <div className="head-title">
          <h1>Votre carte de mariage</h1>
          <p>Aperçu gratuit, carte HD à {price}</p>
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
          <MagnifyingGlassIcon size={24} />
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
              className="icon-button"
              aria-label="Effacer"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
            >
              <XIcon size={24} />
            </button>
          )}
        </form>
      </header>
      <div className="behind-sheet">
        <main className="page-sheet">
          {!searching && (
            <>
              <ul className="events rail">
                <li aria-current="true">Mariage</li>
                {upcomingEvents.map((name) => (
                  <li key={name}>
                    {name} <small>Bientôt</small>
                  </li>
                ))}
              </ul>
              <Carousel label="À la une" paused={sheetOpen}>
                <Link className="promo promo-green" to={createUrl(emeraude)}>
                  <span className="promo-copy">
                    <strong>{emeraude.name}</strong>
                    <span className="price">{price}</span>
                    <span className="promo-action">Créer</span>
                  </span>
                  <CardImage item={emeraude} />
                </Link>
                <Link className="promo promo-blue" to={createUrl(lagune)}>
                  <span className="promo-copy">
                    <strong>Aperçu gratuit</strong>
                    <span>Avec votre photo</span>
                    <span className="promo-action">Essayer</span>
                  </span>
                  <span aria-hidden="true">
                    <CardImage item={rose} lazy />
                  </span>
                  <CardImage item={lagune} lazy />
                </Link>
                <button
                  className="promo promo-orange"
                  onClick={() => open("help")}
                >
                  <span className="promo-copy">
                    <strong>En 3 étapes</strong>
                    <span>De la photo à la carte</span>
                    <span className="promo-action">Voir le guide</span>
                  </span>
                  <CardImage item={nuit} lazy />
                </button>
              </Carousel>
              <div className="shortcuts">
                <Link className="press" to="/creer">
                  <ShortcutIcon name="create" />
                  Créer
                </Link>
                <button className="press" onClick={showAll}>
                  <ShortcutIcon name="templates" />
                  Modèles
                </button>
                <button className="press" onClick={() => open("cards")}>
                  <ShortcutIcon name="cards" />
                  Mes&nbsp;cartes
                </button>
                <button className="press" onClick={() => open("payment")}>
                  <ShortcutIcon name="pay" />
                  Payer
                </button>
              </div>
            </>
          )}
          {lastDraft() && !searching && (
            <Link
              className="action neutral-action w-full"
              to={"/creer?modele=" + lastDraft()}
            >
              Reprendre ma carte
            </Link>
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
                  className="more press"
                  onClick={expanded ? () => setExpanded(false) : showAll}
                >
                  {expanded ? "Réduire" : "Voir tout"}
                </button>
              )}
            </div>
            {!matches.length && (
              <p role="status">
                Aucun modèle trouvé. Essayez «&nbsp;Jade&nbsp;».
              </p>
            )}
            <div
              className={expanded || searching ? "all-designs" : "designs rail"}
            >
              {matches.map((item) => (
                <Link className="press" key={item.id} to={createUrl(item)}>
                  <CardImage item={item} lazy />
                  <span className="design-name">{item.name}</span>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
      <nav aria-label="Navigation principale" className="tabs">
        <div>
          <button aria-current={onDesigns ? undefined : "page"} onClick={reset}>
            <HouseIcon size={24} weight={onDesigns ? "regular" : "fill"} />
            Accueil
          </button>
          <button
            aria-current={onDesigns ? "page" : undefined}
            onClick={showAll}
          >
            <CardsThreeIcon size={24} weight={onDesigns ? "fill" : "regular"} />
            Modèles
          </button>
          <Link to="/creer">
            <span>
              <PlusIcon size={24} weight="bold" />
            </span>
            Créer
          </Link>
          <button onClick={() => open("cards")}>
            <EnvelopeOpenIcon size={24} />
            Mes&nbsp;cartes
          </button>
          <button onClick={() => open("help")}>
            <QuestionIcon size={24} />
            Aide
          </button>
        </div>
      </nav>
      <InstallBanner />
      <BottomSheet
        title={panels[panel]}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      >
        <PanelContent panel={panel} />
      </BottomSheet>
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
    <div className="mobile-app">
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
