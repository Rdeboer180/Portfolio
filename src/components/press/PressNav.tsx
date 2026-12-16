// The site's own primary nav (hero__nav, fixed, with the layer-row menu on
// phones), as LabDemoPage carries it; the frame adds Playground beside Work.
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EMAIL_HREF } from '../../data/site';
import { PLAYGROUND_PATH } from '../../data/playground';

const PressNav: React.FC<{ onHeight?: (h: number) => void }> = ({ onHeight }) => {
  const nav = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = nav.current;
    if (!el || !onHeight) return undefined;
    const ro = new ResizeObserver(() => onHeight(Math.round(el.getBoundingClientRect().height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const close = () => setOpen(false);
  return (
    <nav ref={nav} className="hero__nav" aria-label="Primary">
      <a href="#top" className="hero__nav-logo">Ryan DeBoer</a>
      <div className="hero__nav-links">
        <Link to="/about">About</Link>
        <a href="#projects">Work</a>
        <Link to={PLAYGROUND_PATH}>Playground</Link>
        <Link to="/notes">Notes</Link>
        <Link to="/resume">Resume</Link>
        <a href={EMAIL_HREF} className="hero__nav-cta">Get in touch</a>
        <button
          type="button"
          className={`hero__nav-toggle${open ? ' hero__nav-toggle--open' : ''}`}
          aria-expanded={open}
          aria-controls="press-nav-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="hero__nav-toggle-box" aria-hidden="true">
            <span className="hero__nav-toggle-line" />
            <span className="hero__nav-toggle-line" />
            <span className="hero__nav-toggle-line" />
            <span className="hero__nav-toggle-handle hero__nav-toggle-handle--tl" />
            <span className="hero__nav-toggle-handle hero__nav-toggle-handle--tr" />
            <span className="hero__nav-toggle-handle hero__nav-toggle-handle--bl" />
            <span className="hero__nav-toggle-handle hero__nav-toggle-handle--br" />
          </span>
        </button>
      </div>
      {open && (
        <div id="press-nav-menu" className="hero__nav-menu">
          <Link to="/about" onClick={close}>About</Link>
          <a href="#projects" onClick={close}>Work</a>
          <Link to={PLAYGROUND_PATH} onClick={close}>Playground</Link>
          <Link to="/notes" onClick={close}>Notes</Link>
          <Link to="/resume" onClick={close}>Resume</Link>
          <a href={EMAIL_HREF} className="hero__nav-menu-cta" onClick={close}>Get in touch</a>
        </div>
      )}
    </nav>
  );
};

export default PressNav;
