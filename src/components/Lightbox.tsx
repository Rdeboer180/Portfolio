import React, { useEffect, useRef } from 'react';
import OverlayButton from './OverlayButton';

export interface LightboxState { src: string; alt: string; index: number; }

/** One picture at a time over a dark page: the case studies' figures and the notes' (DESIGN.md, Overlays). */
const Lightbox: React.FC<{
  images: { src: string; alt: string }[];
  current: LightboxState;
  onClose: () => void;
  onNav: (index: number) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}> = ({ images, current, onClose, onNav, triggerRef }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Move focus to close button on open; restore to trigger on close.
  // Capture the trigger element at mount (it's stable for the lightbox's life)
  // so the cleanup doesn't read a ref that may have changed.
  useEffect(() => {
    closeRef.current?.focus();
    const trigger = triggerRef?.current;
    return () => {
      trigger?.focus();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard: Escape/Arrows + Tab trap
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Closes the picture only: left alone, the study's own dialog took the
      // same press and closed too.
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key === 'ArrowRight') { onNav((current.index + 1) % images.length); return; }
      if (e.key === 'ArrowLeft') { onNav((current.index - 1 + images.length) % images.length); return; }

      if (e.key === 'Tab') {
        // Collect focusable buttons inside the dialog
        const focusable: HTMLButtonElement[] = [closeRef.current!].filter(Boolean);
        if (images.length > 1) {
          if (prevRef.current) focusable.push(prevRef.current);
          if (nextRef.current) focusable.push(nextRef.current);
        }
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [current.index, images.length, onClose, onNav]);

  return (
    <div
      className="cs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image lightbox"
      onClick={onClose}
    >
      <OverlayButton glyph="close" label="Close lightbox" ref={closeRef} className="cs-lightbox__close" onClick={onClose} />
      <div className="cs-lightbox__content" onClick={(e) => e.stopPropagation()}>
        <img src={current.src} alt={current.alt} className="cs-lightbox__img" />
      </div>
      {images.length > 1 && (
        <>
          <OverlayButton glyph="previous" label="Previous image" ref={prevRef} className="cs-lightbox__prev" onClick={(e) => { e.stopPropagation(); onNav((current.index - 1 + images.length) % images.length); }} />
          <OverlayButton glyph="next" label="Next image" ref={nextRef} className="cs-lightbox__next" onClick={(e) => { e.stopPropagation(); onNav((current.index + 1) % images.length); }} />
          <div className="cs-lightbox__counter" aria-live="polite" aria-atomic="true">{current.index + 1} / {images.length}</div>
        </>
      )}
    </div>
  );
};

export default Lightbox;
