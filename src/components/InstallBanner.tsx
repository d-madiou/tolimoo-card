import { useEffect, useState, useSyncExternalStore } from "react";
import { XIcon } from "@phosphor-icons/react";
import {
  install,
  installMode,
  recentlyDismissed,
  rememberDismissal,
  subscribe,
} from "../lib/install";

// Counted from the page load, so it appears once the splash is gone.
const delay = 4000;

export function InstallBanner() {
  const mode = useSyncExternalStore(subscribe, installMode);
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(recentlyDismissed);
  useEffect(() => {
    const timer = setTimeout(
      () => setReady(true),
      Math.max(1000, delay - performance.now()),
    );
    return () => clearTimeout(timer);
  }, []);
  if (!mode || !ready || dismissed) return null;
  function close() {
    rememberDismissal();
    setDismissed(true);
  }
  return (
    <section className="install-banner" aria-label="Installer l’application">
      <img src="/icons/pwa-192.png" alt="" width="44" height="44" />
      <div>
        <h2>TolimooCard</h2>
        <p>
          {mode === "manual"
            ? "Pour l’installer, touchez Partager puis « Sur l’écran d’accueil »."
            : "Installez l’app"}
        </p>
      </div>
      {mode === "prompt" && (
        <button
          className="install-action"
          onClick={() => {
            close();
            void install();
          }}
        >
          Installer
        </button>
      )}
      <button className="icon-button" aria-label="Fermer" onClick={close}>
        <XIcon size={24} />
      </button>
    </section>
  );
}
