export default function Loading() {
  return (
    <div className="container-page py-20" role="status" aria-label="Loading page">
      <div className="skeleton h-4 w-32" />
      <div className="skeleton mt-6 h-14 w-full max-w-2xl" />
      <div className="skeleton mt-3 h-14 w-2/3 max-w-xl" />
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card p-3">
            <div className="skeleton aspect-[16/10] w-full rounded-md" />
            <div className="skeleton mt-5 h-5 w-1/2" />
            <div className="skeleton mt-3 h-4 w-full" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
