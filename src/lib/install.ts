type InstallEvent = Event & { prompt: () => Promise<unknown> };
const dismissedKey = "tolimoocard:install-dismissed";
const week = 7 * 24 * 60 * 60 * 1000;

// Browsers can offer installation before React mounts, so listen right away.
let event: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  event = e as InstallEvent;
  notify();
});
addEventListener("appinstalled", () => {
  event = null;
  notify();
});

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function manualInstall() {
  const agent = navigator.userAgent;
  const apple =
    /iPhone|iPad|iPod/.test(agent) ||
    (agent.includes("Macintosh") && navigator.maxTouchPoints > 1);
  // Browsers inside other apps cannot add to the home screen.
  return apple && !/FBAN|FBAV|Instagram|WhatsApp/.test(agent);
}

/** "manual" is for iPhone, where only the user can start the installation. */
export function installMode(): "prompt" | "manual" | null {
  if (matchMedia("(display-mode: standalone)").matches) return null;
  if (event) return "prompt";
  return manualInstall() ? "manual" : null;
}
export async function install() {
  const current = event;
  event = null;
  notify();
  await current?.prompt();
}
export function recentlyDismissed() {
  try {
    return Date.now() - Number(localStorage.getItem(dismissedKey)) < week;
  } catch {
    return false;
  }
}
export function rememberDismissal() {
  try {
    localStorage.setItem(dismissedKey, String(Date.now()));
  } catch {
    /* Private browsing can disable storage. */
  }
}
