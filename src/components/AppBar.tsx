import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import { HouseIcon } from "@phosphor-icons/react";
import "./workspace.css";

export function AppBar({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <header className="workspace-bar">
      <div>
        <Link
          className="press flex min-h-11 items-center"
          to="/"
          aria-label="Accueil TolimooCard"
        >
          <img width="80" height="30" src="/logo-dark.svg" alt="TolimooCard" />
        </Link>
        <span>{title}</span>
        {children ?? (
          <Link className="icon-button" aria-label="Accueil" to="/">
            <HouseIcon size={24} />
          </Link>
        )}
      </div>
    </header>
  );
}
