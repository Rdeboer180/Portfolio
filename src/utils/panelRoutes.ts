import projects from '../data/projects';
import { getNote } from '../data/notes';

/** What you read opens in the reading panel: case studies and notes. An address that names neither is a 404. */
export const isPanelRoute = (pathname: string) => {
  const [, kind, slug] = pathname.match(/^\/(work|notes)\/([^/]+)\/?$/) ?? [];
  return kind === 'work' ? projects.some((p) => p.slug === slug) : kind === 'notes' && !!getNote(slug);
};
/** What a study or note is called, for the moment before its page has loaded. */
export const panelTitle = (pathname: string) => {
  const slug = pathname.split('/')[2];
  return isNoteRoute(pathname) ? getNote(slug)?.title : projects.find((p) => p.slug === slug)?.title;
};
export const isNoteRoute = (pathname: string) => /^\/notes\/[^/]+\/?$/.test(pathname);
/** The page behind a reading panel opened by its own address, and where it closes to. */
export const panelHome = (pathname: string) => (isNoteRoute(pathname) ? '/notes/' : '/#projects');
