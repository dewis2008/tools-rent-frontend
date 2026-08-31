export default function AdminLoading() {
  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10" aria-busy="true">
      <div className="h-4 w-28 animate-pulse rounded-full bg-amber-500/20" />
      <div className="mt-3 h-8 w-64 animate-pulse rounded-lg bg-gray-200" />
      <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded-lg bg-gray-100" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div
            className="h-36 animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-2xs"
            key={item}
          >
            <div className="flex items-center justify-between">
              <div className="size-10 rounded-xl bg-gray-100" />
              <div className="h-5 w-16 rounded-full bg-gray-100" />
            </div>
            <div className="mt-4 h-6 w-24 rounded-lg bg-gray-200" />
            <div className="mt-2 h-3.5 w-32 rounded-lg bg-gray-100" />
          </div>
        ))}
      </div>
    </main>
  );
}

