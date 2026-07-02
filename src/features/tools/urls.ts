export function toolImageUrl(imageId: string): string {
  return `/api/tool-images/${encodeURIComponent(imageId)}`;
}
