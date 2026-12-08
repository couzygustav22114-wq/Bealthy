export function PageSkeleton() {
  return (
    <div className="container-x animate-pulse py-16" aria-busy="true">
      <div className="h-4 w-40 rounded bg-surface-2" />
      <div className="mt-6 h-10 w-3/4 max-w-2xl rounded-lg bg-surface-2" />
      <div className="mt-4 h-5 w-1/2 max-w-xl rounded bg-surface-2" />
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-56 rounded-[1.25rem] bg-surface-2" />
        ))}
      </div>
    </div>
  );
}
