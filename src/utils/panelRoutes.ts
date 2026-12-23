/** Case studies open in the reading panel. Notes are pages of their own (23 December 2026). */
export const isPanelRoute = (pathname: string) => /^\/work\/[^/]+\/?$/.test(pathname);
