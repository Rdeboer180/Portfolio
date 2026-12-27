import React, { ReactNode, useId } from 'react';
import { Link } from 'react-router-dom';
import { EMAIL_HREF } from '../data/site';
import { BAR, MENU, PAGES, PageKey } from '../data/pages';
import { getHomeHref, HOME_TOP_STATE } from '../utils/homeSession';
import { useMobileMenu } from '../hooks/useMobileMenu';

// ============================================
// SiteNav: the one primary header, on every page (11 November 2026; the
// homepage and the framed prototypes joined 27 December). The wordmark goes
// home; About, Work, Notes and Résumé sit in the bar with "Email me" (the
// secondary sticker). Below 640px the links fold into the menu, which holds
// all six pages. `current` marks the page's own link with the orange square.
// `home` is the homepage: its bar is fixed over the hero, and Work scrolls to
// the binder without leaving the page.
// `panel` is the same header at the top of the reading panel, where `back` is
// the way to the last thing read and `end` is the way out.
// ============================================

interface Props { current?: PageKey | null; home?: boolean; panel?: boolean; back?: ReactNode; end?: ReactNode }

export default function SiteNav({ current = null, home = false, panel = false, back, end }: Props) {
  const { open, setOpen, toggle } = useMobileMenu();
  const menuId = useId();
  const close = () => setOpen(false);
  const link = (key: PageKey, onClick?: () => void) => {
    const { name, path } = PAGES[key];
    if (home && key === 'work') return <a key={key} href="#projects" onClick={onClick}>{name}</a>;
    return <Link key={key} to={path} onClick={onClick} aria-current={current === key ? 'page' : undefined}>{name}</Link>;
  };
  return (
    <nav className={`hero__nav${home ? '' : ' hero__nav--site'}${panel ? ' hero__nav--panel' : ''}`} aria-label="Primary">
      <Link to={getHomeHref()} state={HOME_TOP_STATE} className="hero__nav-logo">Ryan DeBoer</Link>
      {back}
      <div className="hero__nav-links">
        {BAR.map((key) => link(key))}
        <a href={EMAIL_HREF} className="hero__nav-cta btn btn--secondary btn--md">Email me</a>
        {/* Three "layer rows" that morph to an X; open reads as selected (corner
            handles and orange), the same grammar as the selection-frame cards. */}
        <button
          type="button"
          ref={toggle}
          className={`hero__nav-toggle${open ? ' hero__nav-toggle--open' : ''}`}
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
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
        {end}
      </div>
      {open && (
        <div id={menuId} className="hero__nav-menu">
          {MENU.map((key) => link(key, close))}
          <a href={EMAIL_HREF} className="hero__nav-menu-cta" onClick={close}>Email me</a>
        </div>
      )}
    </nav>
  );
}
