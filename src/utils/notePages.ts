import React from 'react';

// The note is a chunk of its own, with every note's text in it. Preloaded when a
// pointer reaches a link to one, it renders in the same pass as the navigation,
// so the panel slides in with the words already on it.
type NoteModule = { default: React.ComponentType<{ panel?: boolean }> };
let ready: NoteModule | undefined;
let pending: Promise<NoteModule> | undefined;
const load = () => (pending ??= import('../components/NotePage').then(
  (module) => { ready = module; return module; },
  (error) => { pending = undefined; throw error; },
));

export const NotePage = React.lazy(() => (ready
  // React reads a thenable that resolves at once without suspending.
  ? { then: (resolve: (m: unknown) => void) => resolve(ready) } as unknown as Promise<NoteModule>
  : load()));
export const preloadNotePage = () => { load().catch(() => { /* the click tries again */ }); };
