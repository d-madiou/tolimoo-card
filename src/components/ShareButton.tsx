import { useEffect, useState } from "react";
import { CheckIcon, ShareNetworkIcon } from "@phosphor-icons/react";

// Opens the phone's share menu, or copies the link where there is none.
export function ShareButton() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function share() {
    const url = location.origin;
    try {
      if ("share" in navigator)
        await navigator.share({ title: "TolimooCard", url });
      else {
        await (navigator as Navigator).clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      /* The user closed the share menu or refused clipboard access. */
    }
  }
  if (!("share" in navigator) && !("clipboard" in navigator)) return null;
  return (
    <>
      <button
        className="icon-button"
        aria-label="Partager TolimooCard"
        onClick={() => void share()}
      >
        {copied ? <CheckIcon size={24} /> : <ShareNetworkIcon size={24} />}
      </button>
      <span role="status" className="sr-only">
        {copied && "Lien copié"}
      </span>
    </>
  );
}
