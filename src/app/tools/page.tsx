import { formatDistanceToNowStrict, isValid } from "date-fns";
import { LogOut } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";

import { logoutAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { listTools, toolImageUrl, type Tool } from "@/features/tools/api";
import { LaravelApiError } from "@/lib/server/laravel";

export const dynamic = "force-dynamic";

function lastUpdated(value?: string | null): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return isValid(date)
    ? formatDistanceToNowStrict(date, { addSuffix: true })
    : null;
}

function ToolCard({ tool }: { tool: Tool }) {
  const updated = lastUpdated(tool.updated_at);

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="relative aspect-[4/3] bg-stone-100">
        <Image
          alt=""
          className="object-cover"
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          src={toolImageUrl(tool.id)}
          unoptimized
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
          {tool.is_available ? "Available" : "Unavailable"}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-5">
          <h2 className="text-lg font-semibold tracking-tight">{tool.name}</h2>
          <p className="whitespace-nowrap font-mono text-sm">
            €{tool.daily_rate.toFixed(2)}/day
          </p>
        </div>
        {tool.description ? (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">
            {tool.description}
          </p>
        ) : null}
        {updated ? (
          <p className="mt-5 text-xs text-stone-400">Updated {updated}</p>
        ) : null}
      </div>
    </article>
  );
}

export default async function ToolsPage() {
  let tools: Tool[];

  try {
    tools = await listTools();
  } catch (error) {
    if (error instanceof LaravelApiError && error.status === 401) {
      redirect("/auth/session-expired?next=/login");
    }

    throw error;
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-8 text-stone-950 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-stone-200 pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-stone-500">
              Tools Rent
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
              Available equipment
            </h1>
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="outline">
              <LogOut data-icon="inline-start" /> Sign out
            </Button>
          </form>
        </header>

        {tools.length > 0 ? (
          <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </section>
        ) : (
          <p className="mt-16 text-center text-stone-500">
            No tools are available yet.
          </p>
        )}
      </div>
    </main>
  );
}
