import { FileQuestion } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-500/20">
          <FileQuestion className="size-6" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-amber-700">
          Record Unavailable
        </p>
        <h1 className="mt-2 text-xl font-bold text-gray-950">
          This administration record no longer exists.
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          It may have been deleted or you may not have access to it.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-5 shadow-2xs"
            render={<Link href="/admin" />}
          >
            Return to overview
          </Button>
        </div>
      </section>
    </main>
  );
}

