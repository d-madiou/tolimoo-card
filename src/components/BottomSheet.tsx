import { useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import { XIcon } from "@phosphor-icons/react";

const closeDistance = 80;

export function BottomSheet({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const start = useRef<number | null>(null);
  useEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) {
      element.showModal();
      heading.current?.focus();
    } else if (!open) element.close();
  }, [open]);

  function drag(event: PointerEvent) {
    if (start.current === null) return;
    const distance = Math.max(0, event.clientY - start.current);
    dialog.current!.style.translate = `0 ${distance}px`;
  }
  function release(event: PointerEvent) {
    if (start.current === null) return;
    const distance = event.clientY - start.current;
    start.current = null;
    dialog.current!.style.translate = "";
    delete dialog.current!.dataset.dragging;
    if (event.type === "pointerup" && distance > closeDistance) onClose();
  }
  return (
    <dialog
      ref={dialog}
      className="bottom-sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(event) => {
        // Only the dimmed background targets the dialog itself.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet-body">
        <div
          className="sheet-head"
          onPointerDown={(event) => {
            if ((event.target as Element).closest("button")) return;
            start.current = event.clientY;
            dialog.current!.dataset.dragging = "";
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <span className="sheet-handle" aria-hidden="true" />
          <h2 id="sheet-title" ref={heading} tabIndex={-1}>
            {title}
          </h2>
          <button className="icon-button" aria-label="Fermer" onClick={onClose}>
            <XIcon size={24} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
