import { Link } from "react-router";

export function Home() {
  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center py-12">
        <h1 className="text-hero">TolimooCard</h1>
        <p className="mt-4 text-body text-balance">
          Votre carte de mariage, prête en 2 minutes.
        </p>
        <Link
          className="mt-8 rounded-full bg-primary px-8 py-3.5 text-button text-surface hover:bg-primary-dark active:bg-primary-dark"
          to="/creer"
        >
          Créer ma carte
        </Link>
      </main>
      <footer className="pb-6 text-small text-muted">
        Un produit de Tolimoo Group
      </footer>
    </>
  );
}
