import { Skeleton } from "@/components/ui/skeleton";

export default function VendorLoading() {
  return (
    <main aria-busy="true" aria-label="Loading vendor profile" className="min-h-screen bg-[#FDFDFD] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[94rem]">
        <Skeleton className="h-4 w-48" />
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton className="h-72 w-full rounded-xl" key={index} />
          ))}
        </div>
      </div>
    </main>
  );
}
