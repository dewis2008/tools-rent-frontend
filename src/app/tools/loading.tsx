import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading tool catalog"
      className="min-h-screen bg-bone"
    >
      <p className="sr-only" role="status">
        Loading tool catalog…
      </p>
      <div className="border-b border-charcoal/25 px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
        <Skeleton className="h-2.5 w-32" />
        <Skeleton className="mt-5 h-16 w-full max-w-3xl sm:h-24" />
        <Skeleton className="mt-5 h-6 w-full max-w-xl lg:ml-auto" />
      </div>
      <div className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Skeleton className="h-40 w-full" />
        <div className="mt-5 flex items-center justify-between border-b border-charcoal/20 pb-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-28" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="border border-charcoal/25 bg-bone-light" key={index}>
              <Skeleton className="aspect-[16/10]" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
