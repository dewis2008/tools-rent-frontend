import "server-only";

type QueryValue = boolean | number | string | null | undefined;

export function withQuery(
  path: string,
  parameters: Record<string, QueryValue>,
): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(parameters)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    query.set(key, String(value));
  }

  const serialized = query.toString();

  return serialized ? `${path}?${serialized}` : path;
}
