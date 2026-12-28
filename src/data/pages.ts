import { PLAYGROUND_PATH } from './playground';

// ============================================
// The site's own pages, each with the one name every link, label and browser
// tab uses, and the page that comes after it. The loop runs Home, About, Skill
// tree, Playground, Notes, then back to the work (components/NextRow.tsx).
// A page can still have a title of its own inside: OPEN. and Sunday notes.
// ============================================

export type PageKey = 'about' | 'work' | 'playground' | 'tree' | 'notes' | 'resume';

export const PAGES: Record<PageKey, { name: string; path: string }> = {
  about: { name: 'About', path: '/about/' },
  work: { name: 'Work', path: '/#projects' },
  playground: { name: 'Playground', path: PLAYGROUND_PATH },
  tree: { name: 'Skill tree', path: '/talent-tree/' },
  notes: { name: 'Notes', path: '/notes/' },
  resume: { name: 'Résumé', path: '/resume/' },
};

/** The bar holds four links (Ryan, 27 December 2026); the phone's menu holds all six. */
export const BAR: PageKey[] = ['about', 'work', 'notes', 'resume'];
export const MENU: PageKey[] = ['about', 'work', 'playground', 'tree', 'notes', 'resume'];
