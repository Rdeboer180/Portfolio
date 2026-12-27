import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PROTECTED_WORK } from '../data/protectedWork';
import { useUnlock } from '../context/UnlockContext';
import { isNoteRoute, isPanelRoute, panelHome } from '../utils/panelRoutes';
import { isUnlocked } from '../utils/unlock';

/** Preserve the source page for every internal reading link, including prose links. */
export function usePanelNavigation(enabled = true) {
  const location = useLocation();
  const navigate = useNavigate();
  const { unlocked, skipAutomaticPrompt, openPrompt } = useUnlock();
  // the location a reading link last opened from, until the router moves:
  // one open per click. Cleared on every move, because a close goes back to
  // the very entry it opened from (same key), and the next open must work.
  const opened = useRef<string | null>(null);
  useEffect(() => { opened.current = null; }, [location.key]);
  // A Back or Forward clears it too: React can batch a push and a Back that
  // land before it renders into one commit at the same key, and the effect
  // above would never see the move.
  useEffect(() => {
    const clear = () => { opened.current = null; };
    window.addEventListener('popstate', clear);
    return () => window.removeEventListener('popstate', clear);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const open = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || !isPanelRoute(url.pathname)) return;
      // Same-page anchors retain their own scrolling behavior.
      if (url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) return;
      event.preventDefault();
      // One panel per click. A second reading link before the router has
      // moved (a double-click, or a second binder card while the first lifts)
      // would push a second entry from this stale `location`, and the panel's
      // close then backs onto the duplicate: a modal nobody can see or close.
      if (opened.current === location.key) return;
      const state = isPanelRoute(location.pathname) ? {
        ...location.state,
        readingDepth: (location.state?.readingDepth ?? 0) + 1,
        previousReading: isNoteRoute(location.pathname) ? 'note' : 'project',
        readingOrigin: location.state?.readingOrigin ?? panelHome(location.pathname),
      } : {
        readingDepth: 0,
        // the homepage binder asked for this study (CaseStudyBinder): its top is the binder's
        ...(anchor.dataset.fromBinder ? { fromBinder: anchor.dataset.fromBinder } : {}),
        backgroundLocation: location,
        returnScroll: window.scrollY,
        returnFocusHref: anchor.getAttribute('href'),
        returnFocusClass: anchor.className,
        returnMeta: {
          title: document.title,
          canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
          tags: Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')).map(meta => ({ name: meta.name, property: meta.getAttribute('property'), content: meta.content })),
        },
      };
      // Preserve browser history while keeping one panel and one return destination.
      const href = url.pathname.replace(/\/$/, '') + '/' + url.search + url.hash;
      const slug = url.pathname.match(/^\/work\/([^/]+)/)?.[1];
      const protectedWork = Boolean(slug && PROTECTED_WORK.has(slug));
      // isUnlocked(): the binder's dialog may have unlocked a moment ago, before
      // this render's `unlocked` caught up; data-skip-unlock: it already asked
      if (protectedWork && !unlocked && !isUnlocked() && !skipAutomaticPrompt && !anchor.dataset.skipUnlock) {
        openPrompt(href, { state });   // the prompt may be closed, and another link clicked, from this same location
        return;
      }
      opened.current = location.key;
      // Closing hands focus back to this link. Safari never focuses a clicked
      // link, and the notebook's drag stops other browsers doing it.
      if (!anchor.dataset.fromBinder) anchor.focus({ preventScroll: true });
      navigate(href, { state });
    };
    document.addEventListener('click', open, true);
    return () => document.removeEventListener('click', open, true);
  }, [enabled, location, navigate, unlocked, skipAutomaticPrompt, openPrompt]);
}
