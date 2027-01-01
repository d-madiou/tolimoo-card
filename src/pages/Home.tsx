import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { MessageCircle, Plus } from "lucide-react";
import { price, contact } from "../config";
import { ivoire } from "../templates/ivoire";
import { SnapRow } from "../components/SnapRow";
import "./home.css";

const styles = [
  {
    id: ivoire.id,
    name: ivoire.name,
    preview: "/ivoire.webp",
    couple: "Aïcha et Ali",
  },
];
const steps = [
  [
    "Choisissez votre photo",
    "Cadrez-la à votre goût. Elle reste sur votre téléphone.",
  ],
  [
    "Ajoutez vos informations",
    "Indiquez vos prénoms, la date et le lieu du mariage.",
  ],
  [
    "Vérifiez votre carte",
    "Relisez votre carte. Pour la corriger, touchez « Modifier ».",
  ],
];
const questions = [
  [
    "Comment payer ?",
    "Le paiement par mobile money sera bientôt disponible. Pour le moment, seul l’aperçu gratuit est proposé.",
  ],
  [
    "Comment recevoir ma carte ?",
    "Après le paiement, vous pourrez télécharger votre carte en haute qualité et la partager sur WhatsApp.",
  ],
  [
    "Comment corriger une erreur ?",
    "Touchez « Modifier » sur votre aperçu pour corriger vos informations. Pour changer la photo, touchez ensuite « Retour à la photo ».",
  ],
  [
    "Où va ma photo ?",
    "Elle reste sur votre téléphone. Si vous rechargez la page, votre brouillon est effacé.",
  ],
];
function Help({ compact = false }: { compact?: boolean }) {
  if (!contact) return null;
  return (
    <a
      href={contact}
      aria-label="Nous contacter sur WhatsApp"
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-button"
    >
      <MessageCircle />
      {!compact && "Nous contacter sur WhatsApp"}
    </a>
  );
}
function Start() {
  return (
    <Link className="start" to="/creer">
      Créer ma carte
    </Link>
  );
}
export function Home() {
  const hero = useRef<HTMLDivElement>(null);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setPastHero(entry.boundingClientRect.bottom <= 56),
      { rootMargin: "-56px 0px 0px" },
    );
    observer.observe(hero.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="landing -mx-5 text-left">
      <header>
        <div className="measure flex h-14 items-center justify-between">
          <img width="84" height="32" src="/logo-dark.svg" alt="TolimooCard" />
          <div className="flex items-center gap-4">
            <Help compact />
            {pastHero && (
              <div className="header-start">
                <Start />
              </div>
            )}
          </div>
        </div>
      </header>
      <main>
        <section className="opening">
          <div className="measure spread">
            <div className="copy">
              <h1>
                Votre carte
                <br />
                de mariage
              </h1>
              <p>Votre aperçu gratuit en 2 minutes.</p>
              <div className="desktop-start" ref={hero}>
                <Start />
              </div>
            </div>
            <div className="stage">
              <SnapRow
                label="Choisissez votre style"
                items={styles.map(({ id, name, preview, couple }, index) => (
                  <Link
                    className="invitation"
                    to={`/creer?modele=${id}`}
                    key={id}
                    aria-label={`Créer ma carte avec le modèle ${name}`}
                  >
                    <img
                      src={preview}
                      width="540"
                      height="960"
                      alt={`Invitation de mariage de ${couple} à Conakry`}
                      fetchPriority={index ? "auto" : "high"}
                      loading={index ? "lazy" : "eager"}
                    />
                  </Link>
                ))}
              />
              <div className="fold" aria-hidden="true">
                <span />
                <img src="/favicon.svg" width="40" height="40" alt="" />
              </div>
            </div>
          </div>
        </section>
        <div className="measure instructions">
          <h2>En trois étapes</h2>
          <ol>
            {steps.map(([title, description], i) => (
              <li key={title}>
                <span aria-hidden="true">{i + 1}.</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <section className="cost">
          <div className="measure">
            <div>
              <h2>Votre carte en HD</h2>
              <p>Un seul paiement par carte.</p>
            </div>
            <p className="price">{price}</p>
            <p>Le téléchargement sera bientôt disponible.</p>
          </div>
        </section>
        <section className="measure answers">
          <h2>Vos questions</h2>
          <div>
            {questions.map(([q, a]) => (
              <details className="group" key={q}>
                <summary>
                  {q}
                  <Plus className="group-open:rotate-45" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="measure">
        <p>Bientôt aussi pour vos baptêmes et anniversaires.</p>
        <Help />
        <p>Un produit de Tolimoo Group</p>
      </footer>
      <div className="dock">
        <Start />
      </div>
    </div>
  );
}
