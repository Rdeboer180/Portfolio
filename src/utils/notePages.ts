import React from 'react';

// The index and the note load as separate chunks, but the stopwatch travels
// between them, so neither may flash the loading spacer on the way. Once a
// chunk is preloaded, its page renders in the same pass as the navigation.
function lazyPage(load: () => Promise<{ default: React.ComponentType }>) {
  let ready: { default: React.ComponentType } | undefined;
  let pending: Promise<{ default: React.ComponentType }> | undefined;
  const preload = () => (pending ??= load().then(
    (module) => { ready = module; return module; },
    (error) => { pending = undefined; throw error; },
  ));
  const Page = React.lazy(() => (ready
    // React reads a thenable that resolves at once without suspending.
    ? { then: (resolve: (m: unknown) => void) => resolve(ready) } as unknown as Promise<{ default: React.ComponentType }>
    : preload()));
  return { Page, preload: () => { preload().catch(() => { /* the click tries again */ }); } };
}

const index = lazyPage(() => import('../components/NotesPage'));
const note = lazyPage(() => import('../components/NotePage'));

export const NotesPage = index.Page;
export const NotePage = note.Page;
export const preloadNotesPage = index.preload;
export const preloadNotePage = note.preload;
