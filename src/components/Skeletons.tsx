export function CardSkeleton() {
  return <span className="card-image" data-loading aria-hidden="true" />;
}

// Same outline as the first creation step, shown while its code loads.
export function CreateSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement"
      className="mx-auto flex w-full max-w-md flex-1 flex-col px-4"
    >
      <span className="mt-7 ml-11 h-1 rounded-small bg-line" />
      <span className="mt-8 h-7 w-40 rounded-small bg-neutral" />
      <span className="mx-auto mt-6 aspect-square w-full max-w-72 bg-neutral" />
      <span className="mt-auto mb-4 h-12 rounded-control bg-neutral" />
    </div>
  );
}
