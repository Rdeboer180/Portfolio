import React, { useEffect, useRef } from 'react';
import { useUnlock } from '../context/UnlockContext';
import { openSealed, SEAL_KEY_EVENT, storedSealKey, type SealedAssets } from '../utils/sealedMedia';

// The top of a study opened from the homepage binder (CaseStudyBinder.tsx):
// the binder builds it here (window.binderHome.mountTop) in a shadow root
// with its own styles, the sleeve its card tucks into, the reel that unfolds
// beside it and the walkthrough video, so the card lands in the site's real
// panel. When the panel is about to slide away it asks first
// (portfolio:panel-closing), and the binder folds the reel and takes the card
// home.

declare global {
  interface Window {
    binderHome?: {
      mountTop: (el: HTMLElement, slug: string) => void;
      unmountTop: (el: HTMLElement) => void;
      closing: () => Promise<void>;
    };
  }
}

const BinderTop: React.FC<{ slug: string; id?: string; sealed?: { src: string; alt: string; caption?: string } }> = ({ slug, id, sealed }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { unlocked } = useUnlock();
  useEffect(() => {
    const el = ref.current;
    const home = window.binderHome;
    if (!el || !home) return undefined;
    home.mountTop(el, slug);
    const ask = (event: Event) => {
      const wait = (event as CustomEvent<{ wait: (p: Promise<unknown>) => void }>).detail?.wait;
      wait?.(home.closing());
    };
    document.addEventListener('portfolio:panel-closing', ask);
    return () => {
      document.removeEventListener('portfolio:panel-closing', ask);
      home.unmountTop(el);
    };
  }, [slug]);

  // A study with a sealed reel: the binder builds its top with the public cut,
  // so once the key opens the real one it takes that video's place, and again
  // whenever the binder redraws the frame.
  useEffect(() => {
    const root = ref.current?.shadowRoot;
    if (!root || !sealed || !unlocked) return undefined;
    const { src, alt, caption } = sealed;
    let live = true;
    let assets: SealedAssets | null = null;
    const apply = () => {
      const video = root.querySelector('video');
      if (!video || !assets || video.dataset.sealed) return;
      const playing = !video.paused;
      video.dataset.sealed = 'true';
      video.querySelector('source')?.remove();
      const track = video.querySelector('track');
      if (track && assets.captions) track.src = assets.captions;
      video.poster = assets.poster;
      const still = video.parentElement?.querySelector('img');
      if (still) still.src = assets.poster;
      video.setAttribute('aria-label', alt);
      const note = video.closest('figure')?.querySelector('figcaption');
      if (note && caption) note.textContent = caption;
      video.src = assets.video;
      if (playing) video.play().catch(() => {});
    };
    const open = () => {
      const key = storedSealKey();
      if (!key || assets) return;
      openSealed(src, key)
        .then((a) => { if (live) { assets = a; apply(); } else Object.values(a).forEach((u) => URL.revokeObjectURL(u)); })
        .catch(() => { /* the public cut keeps playing */ });
    };
    open();
    window.addEventListener(SEAL_KEY_EVENT, open);
    const watch = new MutationObserver(apply);
    watch.observe(root, { childList: true, subtree: true });
    return () => {
      live = false;
      window.removeEventListener(SEAL_KEY_EVENT, open);
      watch.disconnect();
      if (assets) Object.values(assets).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [sealed, unlocked, slug]);

  return <div ref={ref} id={id} className="project-overview__binder-top" />;
};

export default BinderTop;
