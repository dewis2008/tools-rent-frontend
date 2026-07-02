export function toolImageUrl(toolId: string): string {
  return `/api/tool-images/${encodeURIComponent(toolId)}`;
}
