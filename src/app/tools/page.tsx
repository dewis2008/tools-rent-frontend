import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type ToolsRedirectSearchParams = Record<string, string | string[] | undefined>;

export default async function ToolsRedirectPage({
  searchParams,
}: {
  searchParams: Promise<ToolsRedirectSearchParams>;
}) {
  const params = await searchParams;
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") {
      search.set(key, value);
    } else if (Array.isArray(value)) {
      for (const item of value) {
        search.append(key, item);
      }
    }
  }

  const query = search.toString();
  redirect(query ? `/?${query}` : "/");
}
