export function isStaleLocation(updatedAt: string): boolean {
  return Date.now() - new Date(updatedAt).getTime() > 15 * 60 * 1000;
}
