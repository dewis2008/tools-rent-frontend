export default function AdminLoading() {
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
      <div className="h-3 w-32 animate-pulse bg-charcoal/10" />
      <div className="mt-3 h-10 w-64 animate-pulse bg-charcoal/10" />
      <div className="mt-8 grid gap-px border border-charcoal/15 bg-charcoal/15 sm:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => <div className="h-32 animate-pulse bg-bone-light" key={item} />)}
      </div>
    </main>
  );
}
