import { Link } from "react-router";

export function Home() {
  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center py-12">
        <h1 className="font-serif text-5xl tracking-tight sm:text-6xl">
          TolimooCard
        </h1>
        <p className="mt-4 text-lg text-balance">
          Votre carte de mariage, prête en 2 minutes.
        </p>
        <Link
          className="mt-8 rounded-full bg-[#792745] px-8 py-3 font-semibold text-white hover:bg-[#581b32] focus-visible:outline-2 focus-visible:outline-offset-4"
          to="/creer"
        >
          Créer ma carte
        </Link>
      </main>
      <footer className="pb-6 text-sm">Un produit de Tolimoo Group</footer>
    </>
  );
}
