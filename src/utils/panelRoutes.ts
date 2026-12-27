/** What you read opens in the reading panel: case studies and notes. */
export const isPanelRoute = (pathname: string) => /^\/(work|notes)\/[^/]+\/?$/.test(pathname);
export const isNoteRoute = (pathname: string) => /^\/notes\/[^/]+\/?$/.test(pathname);
/** The page behind a reading panel opened by its own address, and where it closes to. */
export const panelHome = (pathname: string) => (isNoteRoute(pathname) ? '/notes' : '/#projects');
