import React, { useEffect, useRef } from 'react';
import { attachCardLight } from '../utils/cardLight';
import { rememberSealKeyFor } from '../utils/sealedMedia';
import { BINDER_VERSION } from '../data/binderVersion';
import { useNavigate } from 'react-router-dom';
import { useUnlock } from '../context/UnlockContext';
import { isReviewPath, reviewHref } from '../utils/reviewRoutes';

// The case studies as the collectible binder, lying open under the hero
// (docs/explorations/binder-specimen). build-home.mjs writes the
// specimen to public/binder-home/ in three parts; this mounts them in a shadow
// root, so the binder's styles and the site's never meet, and runs its script
// against a document that answers from that root. The binder is built once a
// visit: coming back to the homepage moves the same element back in, so its
// listeners and its page are never set up twice.

declare global {
  interface Window {
    mountBinder?: (doc: Document) => void;
    __binderCss?: string;
    __binderNavigate?: (slug: string) => void;
    __binderOverview?: (slug: string) => void;
    __binderUnlocked?: (password?: string) => void;
    /** Where a visitor without the password can write: a mailto href. */
    binder?: { unlock?: (on?: boolean) => void };
  }
}

// A study opens in the site's own panel, by a real /work/<slug>/ link clicked
// on the binder's behalf: the site's panel navigation (usePanelNavigation)
// handles it as any reading link, password prompt, return state and all,
// and data-from-binder tells the study its top is the binder's (BinderTop).
// A locked card asks for the password in the binder's own dialog, so the link
// for its public overview says not to ask again (data-skip-unlock).
const followLink = (slug: string, data: Record<string, string>) => {
  const link = document.createElement('a');
  link.href = `/work/${slug}/`;
  Object.assign(link.dataset, data);
  link.hidden = true;
  (document.querySelector('#projects') ?? document.body).appendChild(link);
  link.click();
  link.remove();
};
// Under /dive (the review mirror) a study is a full page inside it, reached
// through the router as the site's own links are (its basename adds /dive);
// a plain /work/ link would leave the review for the public site.
let routerNavigate: ((to: string) => void) | null = null;
const openStudy = (slug: string) => {
  if (isReviewPath() && routerNavigate) { routerNavigate(`/work/${slug}`); return; }
  followLink(slug, { fromBinder: slug });
};
const openOverview = (slug: string) => {
  if (isReviewPath() && routerNavigate) { routerNavigate(`/work/${slug}`); return; }
  followLink(slug, { skipUnlock: 'true' });
};

const BASE = `${process.env.PUBLIC_URL}/binder-home`;
// The three files change together; their version (build-home.mjs writes
// it) keeps a returning visitor from pairing a new binder.html with a
// cached binder.js, since the server caches scripts for a year.
const VERSION = `?v=${BINDER_VERSION}`;

// PressHome loads Caveat for the binder and the other handwritten notes.
const NOTE = 'pick one, it flies out';

let host: HTMLDivElement | null = null;
let detachLight: (() => void) | undefined;
function lightPockets(el: HTMLDivElement) {
  const grid = el.shadowRoot?.querySelector<HTMLElement>('#pockets');
  if (!grid || !el.isConnected) return;
  detachLight = attachCardLight(grid, { selector: '.pocket--raised:not(.is-flying, .is-open) .face--front' });
}

// The sticker sheet's two are site links. A click goes through the router;
// the address itself keeps a new tab inside /dive too.
const pointStickers = (el: HTMLDivElement) => {
  el.shadowRoot?.querySelectorAll<HTMLAnchorElement>('a[data-route]').forEach((link) => {
    link.setAttribute('href', reviewHref(link.dataset.route || '/'));
  });
  // The cards are links too; their own click is the binder's (it flies the card out).
  el.shadowRoot?.querySelectorAll<HTMLAnchorElement>('.pocket[data-slug] a.card').forEach((link) => {
    link.setAttribute('href', reviewHref(`/work/${link.closest<HTMLElement>('.pocket')?.dataset.slug}/`));
  });
};

// once a visit: a returning homepage (or a strict-mode remount) reuses it
let scriptLoad: Promise<void> | null = null;
const loadScript = () => {
  if (window.mountBinder) return Promise.resolve();
  if (!scriptLoad) scriptLoad = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `${BASE}/binder.js${VERSION}`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { scriptLoad = null; reject(new Error('binder.js did not load')); };
    document.head.appendChild(s);
  });
  return scriptLoad;
};

// A missing file is an error, not markup: a 404 page never lands in the binder.
const fetchText = (file: string) => fetch(`${BASE}/${file}${VERSION}`).then((r) => {
  if (!r.ok) throw new Error(`${file} answered ${r.status}`);
  return r.text();
});

// The site's one button, compiled from src/styles (scripts/system-catalog.mjs):
// a shadow root doesn't see the page's stylesheet, so the binder's pager and
// lock dialog load the same .btn sticker the rest of the site uses (16 Dec 2026).
const fetchButtonCss = () => fetch(`${process.env.PUBLIC_URL}/system/button.css${VERSION}`).then((r) => {
  if (!r.ok) throw new Error(`button.css answered ${r.status}`);
  return r.text();
});

const build = (el: HTMLDivElement, attempt = 0) => {
  const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
  Promise.all([
    fetchText('binder.css'),
    fetchText('binder.html'),
    fetchButtonCss(),
    loadScript(),
  ]).then(([css, markup, buttonCss]) => {
    root.innerHTML = `<style>${buttonCss}</style><style>${css}</style>${markup}`;
    window.__binderCss = css;
    window.__binderNavigate = openStudy;
    window.__binderOverview = openOverview;
    // The script's page is the shadow root, and its root element the host:
    // the classes it sets there (binder-open, is-unlocked) are :host() rules.
    const doc = new Proxy(document, {
      get(target, key) {
        if (key === 'documentElement') return el;
        if (key === 'getElementById') return (id: string) => root.getElementById(id);
        if (key === 'querySelector') return (s: string) => root.querySelector(s);
        if (key === 'querySelectorAll') return (s: string) => root.querySelectorAll(s);
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    window.mountBinder?.(doc);
    el.classList.add('is-ready');
    lightPockets(el);
    root.querySelectorAll<HTMLAnchorElement>('a[data-route]').forEach((link) => {
      const to = link.getAttribute('href') ?? '/';
      link.dataset.route = to;
      link.addEventListener('click', (e) => {
        if (!routerNavigate || link.target === '_blank' || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        routerNavigate(to);
      });
    });
    pointStickers(el);
    // Reading a study locks the page's scroll, which the script asks of its
    // root element; the site's own page is the one that scrolls.
    new MutationObserver(() => {
      document.documentElement.style.overflow = el.classList.contains('is-reading') ? 'hidden' : '';
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  }).catch((err) => {
    console.error('CaseStudyBinder:', err);
    // One more try: a connection dropped on a slow, far network (the server is
    // in Virginia) shouldn't leave the binder empty for the rest of the visit.
    if (attempt < 1) window.setTimeout(() => build(el, attempt + 1), 2000);
  });
};

const CaseStudyBinder: React.FC = () => {
  const slot = useRef<HTMLDivElement>(null);
  // The binder's dialog checks the password itself; the site learns of it
  // here, so the nav, the studies and other pages unlock in the same moment.
  const { unlock, unlocked } = useUnlock();
  const navigate = useNavigate();
  useEffect(() => {
    routerNavigate = (to) => navigate(to);
    return () => { routerNavigate = null; };
  }, [navigate]);
  useEffect(() => {
    // the password comes along so sealed media (the real-file reels) can open
    const onUnlock = (password?: string) => {
      if (password) rememberSealKeyFor(password);
      unlock();
    };
    window.__binderUnlocked = onUnlock;
    return () => { if (window.__binderUnlocked === onUnlock) delete window.__binderUnlocked; };
  }, [unlock]);
  // and the other way: the site's own prompt unlocking tells the binder, which
  // only hears another tab's unlock (storage events skip the page that wrote),
  // so its cards drop "Password protected" in the same moment
  useEffect(() => {
    if (unlocked) window.binder?.unlock?.(true);
  }, [unlocked]);
  useEffect(() => {
    const at = slot.current;
    if (!at) return undefined;
    const place = () => {
      const fresh = !host;
      if (!host) {
        host = document.createElement('div');
        host.className = 'case-binder__host';
      }
      at.appendChild(host);
      if (fresh) build(host);
      else { lightPockets(host); pointStickers(host); }
    };
    // Built once it is about to be seen (a screen early), so the hero and the
    // page's first paint never wait on it; at once when it is already built,
    // or when the visit is headed straight for the work (#projects, #showWork).
    let watch: IntersectionObserver | null = null;
    if (host || /^#(projects|showwork)/i.test(window.location.hash) || !('IntersectionObserver' in window)) place();
    else {
      watch = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        watch?.disconnect(); watch = null;
        place();
      }, { rootMargin: '100% 0px' });
      watch.observe(at);
    }
    return () => { watch?.disconnect(); detachLight?.(); host?.remove(); };
  }, []);
  return (
    <section id="projects" className="case-binder" aria-labelledby="case-binder-title">
      <div className="case-binder__intro">
        <div className="case-binder__head">
          <h2 id="case-binder-title" className="case-binder__title">Systems, products, and tools I&rsquo;ve shipped</h2>
          <span className="case-binder__note" aria-hidden="true">
            <svg viewBox="0 0 54 46" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M50 6c-18 2-34 12-42 34" /><path d="M16 34l-8 7-3-10" /></svg>
            {NOTE}
          </span>
        </div>
      </div>
      <div ref={slot} className="case-binder__slot" />
    </section>
  );
};

export default CaseStudyBinder;
