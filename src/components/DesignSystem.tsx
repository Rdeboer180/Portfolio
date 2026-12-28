import LevelType from './LevelType';
import PrototypeFrame from './PrototypeFrame';
import React, { useState, useEffect } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import Tabs from './Tabs';
import SectionBadge from './SectionBadge';
import PageHeader from './PageHeader';
import TestimonialCard from './TestimonialCard';
import CaseStudyCard from './CaseStudyCard';
import { SystemsBoard } from './SystemsInPractice';
import SystemOverview from './SystemOverview';
import SystemCatalogExplorer from './SystemCatalogExplorer';
import HoloSticker from './HoloSticker';
import OverlayButton from './OverlayButton';
import snapshot from '../data/system-snapshot.json';
import '../styles/styles.scss';
import SiteNav from './SiteNav';
import NextRow from './NextRow';
import Footer from './Footer';

const STICKER_GLYPHS = ['typography', 'ui-design', 'animation', 'research', 'tokenization', 'component-libraries', 'accessibility', 'git-github', 'ship', 'agentic-design', 'code', 'react'];

// ============================================
// Data
// ============================================

// The colours come from DESIGN.md's front matter, joined to the Sass tokens by
// value at build time (scripts/system-catalog.mjs), so this page shows the
// roles the system names, not a copy of them.
const GROUPS: { title: string; test: (name: string) => boolean }[] = [
  { title: 'Signal Orange', test: (n) => n.includes('orange') },
  { title: 'Ink and paper', test: (n) => !n.includes('orange') && !/steel|cool/.test(n) },
  { title: 'Steel', test: (n) => /steel|cool/.test(n) },
];
const colorGroups = GROUPS.map((g) => ({
  title: g.title,
  colors: snapshot.colors
    .filter((c) => g.test(c.name))
    .map((c) => ({ name: c.name, value: c.value, css: c.token ? `$${c.token}` : 'no Sass token', light: luminance(c.value) < 0.4 })),
}));

const typeScale = [
  { name: 'H1', size: '38px', leading: '45.6px', weight: 700, font: 'heading', sample: 'Product Design Engineer' },
  { name: 'H2', size: '34px', leading: '40.8px', weight: 700, font: 'heading', sample: 'Section Heading' },
  { name: 'H3', size: '30px', leading: '36px', weight: 700, font: 'heading', sample: 'Card Title' },
  { name: 'H4', size: '26px', leading: '31.2px', weight: 700, font: 'heading', sample: 'Subsection' },
  { name: 'H5', size: '22px', leading: '26.4px', weight: 700, font: 'heading', sample: 'Small Heading' },
  { name: 'Body LG', size: '18px', leading: '28px', weight: 400, font: 'body', sample: 'Large body text for introductions and lead paragraphs.' },
  { name: 'Body', size: '16px', leading: '25.6px', weight: 400, font: 'body', sample: 'Standard body text used throughout the site for readable content.' },
  { name: 'Body SM', size: '14px', leading: '20px', weight: 400, font: 'body', sample: 'Smaller body text for secondary information and labels.' },
  { name: 'Caption', size: '12px', leading: '16px', weight: 400, font: 'body', sample: 'Caption text for metadata and fine print.' },
];

const spacingScale = [
  { name: 'xs', value: '6px' },
  { name: 'sm', value: '8px' },
  { name: 'md', value: '12px' },
  { name: 'lg', value: '16px' },
  { name: 'xl', value: '24px' },
  { name: '2xl', value: '32px' },
  { name: '3xl', value: '48px' },
  { name: '4xl', value: '64px' },
  { name: '5xl', value: '80px' },
  { name: '6xl', value: '96px' },
];

const radiusScale = [
  { name: 'sm', value: '6px' },
  { name: 'md', value: '8px' },
  { name: 'lg / btn', value: '10px' },
  { name: 'xl / card', value: '12px' },
  { name: '2xl / card-lg', value: '16px' },
  { name: 'full', value: '9999px' },
];

const iconSizes = [
  { name: 'sm', value: '16px' },
  { name: 'md', value: '24px' },
  { name: 'lg', value: '32px' },
  { name: 'xl', value: '48px' },
];

const mainTabs = [
  { label: 'How it works', value: 'how' },
  { label: 'Foundations', value: 'atoms' },
  { label: 'Components', value: 'molecules' },
  { label: 'Catalog', value: 'catalog' },
];

const demoTabs = [
  { label: 'Featured', value: 'featured' },
  { label: 'UX / UI', value: 'ux-ui' },
  { label: 'Design Systems', value: 'design-systems' },
  { label: 'Brand Identity', value: 'brand-identity' },
  { label: 'Icon Design', value: 'icon-design' },
  { label: 'Leadership Incentives', value: 'leadership' },
];

// ============================================
// Sub-sections
// ============================================

// ============================================
// Buttons (16 December 2026: V2, picked from three on /lab/button-specimen/)
// ============================================
// One button: the flat foil sticker, from one source (_button.scss with
// _pager.scss, _segmented.scss and _text-link.scss), compiled to
// /system/button.css for the playground and the binder. Every specimen here is
// the real part, so this page can't drift from what ships.
const PAGER_PAGES = 4;
const SEGMENTS = ['Reuse', 'Add style'];
const CTA_WORDS: { use: string; not: string }[] = [
  { use: 'Email me', not: 'Get in touch, Contact, Say hi: one contact label, everywhere' },
  { use: 'Open the playground →', not: 'Explore the playground ↗: Open is for something you use' },
  { use: 'Read the WheelRack study →', not: 'View case study, The WheelRack case study →: Read is for writing' },
  { use: 'Watch how I work, 1:37', not: 'Watch video: a video names its length' },
  { use: 'See the work ↓', not: 'Scroll down, Explore: See is for this page, with ↓' },
  { use: '→ to a page on this site', not: '↗ on an internal link: ↗ is a new tab or another site' },
];

const ButtonsSection: React.FC = () => {
  const [page, setPage] = useState(1);
  const [choice, setChoice] = useState(0);
  return (
    <section className="ds__section" id="buttons">
      <h2 className="ds__section-title">Buttons</h2>
      <p>At 640px and below, grouped actions stack in reading order and fill the row. Icon buttons and pagers stay compact.</p>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Primary · flat orange sticker</h3>
        <div className="ds__btn-row" data-button-row="">
          <button type="button" className="btn btn--primary btn--sm">Small</button>
          <button type="button" className="btn btn--primary btn--md">Medium</button>
          <button type="button" className="btn btn--primary btn--lg">See the work ↓</button>
          <button type="button" className="btn btn--primary btn--md" disabled>Disabled</button>
        </div>
        <div className="ds__btn-specs">
          <code>Orange Deep · 1.5px foil edge · 3px white die-cut · hover peels the corner (half the height) over 220ms on --ease-out · one per section</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Secondary · white die-cut sticker</h3>
        <div className="ds__btn-row" data-button-row="">
          <button type="button" className="btn btn--secondary btn--sm">Small</button>
          <button type="button" className="btn btn--secondary btn--md">Email me</button>
          <button type="button" className="btn btn--secondary btn--lg">Watch how I work, 1:37</button>
          <button type="button" className="btn btn--secondary btn--md" disabled>Disabled</button>
        </div>
        <div className="ds__btn-specs">
          <code>white · ink label · 1px foil kiss-cut 4px inside the white edge · hover peels the corner · every other action</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Sizes</h3>
        <div className="ds__spec-table">
          <div className="ds__spec-row"><span className="ds__spec-label">lg · 48px</span><code className="ds__spec-value">the hero&apos;s pair only</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">md · 40px</span><code className="ds__spec-value">every other CTA: a section&apos;s link-out, a dialog, the playground&apos;s controls</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">sm · 32px</span><code className="ds__spec-value">a tag, or a control inside a dense figure</code></div>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Square · new</h3>
        <div className="ds__btn-row">
          <button type="button" className="btn btn--secondary btn--square" aria-label="Previous">←</button>
          <button type="button" className="btn btn--secondary btn--square" aria-label="Next">→</button>
          <button type="button" className="btn btn--secondary btn--square" aria-label="Next" disabled>→</button>
        </div>
        <div className="ds__btn-specs">
          <code>.btn--square · icon-only secondary at 40px · for controls pressed in runs · never peels: hover inks the foil line, a press scales to 96% · label it with aria-label</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Pager · new</h3>
        <div className="ds__btn-row">
          <div className="pager">
            <output aria-live="polite">{`0${page} / 0${PAGER_PAGES}`}</output>
            <button type="button" className="btn btn--secondary btn--square" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}>←</button>
            <button type="button" className="btn btn--secondary btn--square" aria-label="Next page" disabled={page === PAGER_PAGES} onClick={() => setPage(page + 1)}>→</button>
          </div>
        </div>
        <div className="ds__btn-specs">
          <code>.pager · the count, then two squares · the notebook and the binder page with it (the binder&apos;s squares carry its sketched arrows)</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Segmented control · new</h3>
        <div className="ds__btn-row">
          <div className="segmented" role="group" aria-label="Decide">
            {SEGMENTS.map((label, i) => (
              <button key={label} type="button" aria-pressed={choice === i} onClick={() => setChoice(i)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="ds__btn-specs">
          <code>.segmented · a choice shown in place · cool-paper track, the chosen option in Ink · 32px · a sticker is an action, a segment is a state</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Text link · new</h3>
        <div className="ds__btn-row">
          <a className="text-link" href="#buttons">Read the WheelRack study <i aria-hidden="true">→</i></a>
          <a className="text-link" href="#buttons">All notes <i aria-hidden="true">→</i></a>
        </div>
        <div className="ds__btn-specs">
          <code>.text-link · the one standalone link that isn&apos;t a button · Inter 600, Ink, 1px underline · Orange Deep on hover, the arrow nudges 2px</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Icon button · glyph sticker</h3>
        <div className="ds__btn-row">
          <button type="button" className="btn btn--icon" aria-label="Email me">
            <HoloSticker name="communication" size={44} />
          </button>
          <button type="button" className="btn btn--icon" aria-label="Read the plan">
            <HoloSticker name="research" size={44} />
          </button>
          <button type="button" className="btn btn--icon" aria-label="Ship it">
            <HoloSticker name="ship" size={44} />
          </button>
        </div>
        <div className="ds__btn-specs">
          <code>48px target · the glyph&apos;s own die-cut is the edge · hover: the light moves (foil crossfades) · no peel</code>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Words · use this, not that</h3>
        <div className="ds__spec-table">
          {CTA_WORDS.map((w) => (
            <div key={w.use} className="ds__spec-row">
              <span className="ds__spec-label">{w.use}</span>
              <code className="ds__spec-value">not {w.not}</code>
            </div>
          ))}
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">One source</h3>
        <div className="ds__spec-table">
          <div className="ds__spec-row"><span className="ds__spec-label">Source</span><code className="ds__spec-value">src/styles/components/_button.scss · _pager · _segmented · _text-link</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">Outside the app</span><code className="ds__spec-value">/system/button.css, built from the same files · the playground links it, the binder loads it into its shadow root</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">Steel curtain</span><code className="ds__spec-value">BTN001 blocks a page restyling a sticker · BTN002 blocks a .btn with no variant · BTN003 reports ↗ on an internal link</code></div>
        </div>
      </div>

      <div className="ds__btn-group">
        <h3 className="ds__subsection-title">Fly out or modal</h3>
        <div className="ds__spec-table">
          <div className="ds__spec-row"><span className="ds__spec-label">Fly out</span><code className="ds__spec-value">something you read or browse · right edge, full height · 400ms in, 200ms out</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">Modal</span><code className="ds__spec-value">one thing to look at or answer · centered, 16px corners · 400ms in, gone at once</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">Both</span><code className="ds__spec-value">Ink at 55%, no blur · close, Escape or a click outside</code></div>
          <div className="ds__spec-row"><span className="ds__spec-label">Close, previous, next</span>
            <span className="ds__overlay-row" inert><OverlayButton glyph="previous" label="Previous (example)" /><OverlayButton glyph="next" label="Next (example)" /><OverlayButton glyph="close" label="Close (example)" /></span>
          </div>
          <div className="ds__spec-row"><span className="ds__spec-label">Steel curtain</span><code className="ds__spec-value">OVL001 blocks an overlay with its own dim or blur</code></div>
        </div>
      </div>
    </section>
  );
};

const AtomsContent: React.FC = () => (
  <>
    {/* ======================== COLORS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Colors</h2>
      {colorGroups.map((group) => (
        <div key={group.title} className="ds__color-group">
          <h3 className="ds__color-group-title">{group.title}</h3>
          <div className="ds__color-row">
            {group.colors.map((color) => (
              <div key={color.name} className="ds__color-card">
                <div
                  className="ds__color-swatch"
                  style={{ backgroundColor: color.value }}
                >
                  <span className={`ds__color-hex ${color.light ? 'ds__color-hex--light' : ''}`}>
                    {color.value}
                  </span>
                </div>
                <div className="ds__color-info">
                  <span className="ds__color-name">{color.name}</span>
                  <code className="ds__color-var">{color.css}</code>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>

    {/* ======================== TYPOGRAPHY ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Typography</h2>
      <div className="ds__type-info">
        <div className="ds__type-family">
          <h4 className="ds__type-family-name" style={{ fontFamily: 'var(--font-heading)' }}>
            Hubot Sans
          </h4>
          <p className="ds__type-family-role">Headings &amp; Buttons</p>
        </div>
        <div className="ds__type-family">
          <h4 className="ds__type-family-name" style={{ fontFamily: 'var(--font-body)' }}>
            Inter
          </h4>
          <p className="ds__type-family-role">Body &amp; UI Text</p>
        </div>
      </div>
      <div id="level-type">
        <h3 className="ds__section-title">Full-width display type</h3>
        <LevelType />
        <p className="ds__type-family-role">
          Hubot Sans 900, −0.06em tracking. Fit one short phrase to its container.
          Keep the words in ink and use orange for the number. Keep the page heading and instructions in the regular type scale.
        </p>
        <a className="text-link" href="/talent-tree/">See the skill tree</a>
      </div>
      <div className="ds__type-scale">
        {typeScale.map((item) => (
          <div key={item.name} className="ds__type-row">
            <div className="ds__type-meta">
              <span className="ds__type-label">{item.name}</span>
              <span className="ds__type-specs">
                {item.size} / {item.leading} · {item.weight}
              </span>
            </div>
            <p
              className="ds__type-sample"
              style={{
                fontSize: item.size,
                lineHeight: item.leading,
                fontWeight: item.weight,
                fontFamily: item.font === 'heading' ? 'var(--font-heading)' : 'var(--font-body)',
              }}
            >
              {item.sample}
            </p>
          </div>
        ))}
      </div>
    </section>

    {/* ======================== FONT WEIGHTS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Font Weights</h2>
      <div className="ds__weight-grid">
        {[
          { name: 'Regular', value: 400 },
          { name: 'Medium', value: 500 },
          { name: 'SemiBold', value: 600 },
          { name: 'Bold', value: 700 },
          { name: 'ExtraBold', value: 800 },
        ].map((w) => (
          <div key={w.value} className="ds__weight-card">
            <span className="ds__weight-sample" style={{ fontWeight: w.value, fontFamily: 'var(--font-heading)' }}>
              Aa
            </span>
            <span className="ds__weight-name">{w.name}</span>
            <code className="ds__weight-value">{w.value}</code>
          </div>
        ))}
      </div>
    </section>

    {/* ======================== SPACING ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Spacing</h2>
      <div className="ds__spacing-scale">
        {spacingScale.map((s) => (
          <div key={s.name} className="ds__spacing-row">
            <code className="ds__spacing-label">--space-{s.name}</code>
            <div className="ds__spacing-bar" style={{ width: s.value }} />
            <span className="ds__spacing-value">{s.value}</span>
          </div>
        ))}
      </div>
    </section>

    {/* ======================== COPY WIDTH ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Copy width</h2>
      <p className="copy-block">
        <code>--copy-max-width: 900px</code> is the shared maximum for prose and
        section introductions. Copy stays fluid below this width, and narrower
        cards or split-layout columns still constrain it. The homepage hero uses
        a separate 540px copy column.
      </p>
      <p className="copy-block">
        Don't cap a block at 66ch inside a full-width section. Body copy takes
        the width of its column, like the copy above and below it; one narrow
        block between full-width ones looks like a mistake.
      </p>
    </section>

    {/* ======================== BORDER RADIUS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Border Radius</h2>
      <div className="ds__radius-grid">
        {radiusScale.map((r) => (
          <div key={r.name} className="ds__radius-card">
            <div className="ds__radius-preview" style={{ borderRadius: r.value }} />
            <span className="ds__radius-name">{r.name}</span>
            <code className="ds__radius-value">{r.value}</code>
          </div>
        ))}
      </div>
    </section>

    {/* ======================== ICONS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Icon Sizes</h2>
      <div className="ds__icon-grid">
        {iconSizes.map((icon) => (
          <div key={icon.name} className="ds__icon-card">
            <div
              className="ds__icon-preview"
              style={{ width: icon.value, height: icon.value }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>
            </div>
            <span className="ds__icon-name">--icon-{icon.name}</span>
            <code className="ds__icon-value">{icon.value}</code>
          </div>
        ))}
      </div>
    </section>

    {/* ======================== SHADOWS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Shadows</h2>
      <div className="ds__shadow-grid">
        {['sm', 'md', 'lg', 'xl', 'room'].map((size) => (
          <div key={size} className="ds__shadow-card" style={{ boxShadow: `var(--shadow-${size})` }}>
            <span className="ds__shadow-name">--shadow-{size}</span>
          </div>
        ))}
      </div>
    </section>

    {/* ======================== ACCESSIBILITY ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Accessibility</h2>
      {/* Ratios are computed from the token values at render time, not typed
          in. Two of these were previously hand-written and wrong — "Primary on
          White" published 4.6:1 for a pair that measures 3.91:1, and "Muted on
          White" published 4.5:1 against a #7a7a7a that isn't even a token
          (the real one, #707070, passes at 4.95:1). A design-system page that
          certifies a failing ratio is worse than one that says nothing. */}
      <div className="ds__a11y-grid">
        {A11Y_PAIRS.map((pair) => {
          const ratio = contrastRatio(pair.fg, pair.bg);
          const passes = ratio >= (pair.large ? 3 : 4.5);
          return (
            <div className="ds__a11y-card" key={pair.label}>
              <div
                className="ds__a11y-contrast"
                style={{
                  backgroundColor: pair.bg,
                  color: pair.fg,
                  border: pair.bg === '#ffffff' ? '1px solid #e5e5e5' : undefined,
                }}
              >
                Aa
              </div>
              <span>{pair.label}</span>
              <code>
                {ratio.toFixed(2)}:1 {passes ? '✓' : '✗'}
              </code>
            </div>
          );
        })}
      </div>
      <p className="ds__a11y-note">Minimum contrast ratio: 4.5:1 (WCAG AA)</p>
    </section>
  </>
);

// Buttons have their own tab (16 Dec 2026): they were a section under Cards.
const moleculeTabs = [
  { label: 'Buttons', value: 'buttons' },
  { label: 'Navigation', value: 'navigation' },
  { label: 'Cards', value: 'cards' },
  { label: 'About', value: 'about' },
];

// --- SVG Icons for SectionBadge demos ---
const ThumbsUpIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 10v12" /><path d="M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88z" />
  </svg>
);
const CheckCircleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
const BriefcaseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

// --- Navigation Sub-tab Content ---
const NavigationContent: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState('featured');

  return (
    <>
      {/* ======================== SECTION BADGE ======================== */}
      <section className="ds__section">
        <h2 className="ds__section-title">Section Badge</h2>
        <div className="ds__component-showcase">
          <div className="ds__component-preview" style={{ gap: '16px' }}>
            <SectionBadge icon={<ThumbsUpIcon />} label="References" />
            <SectionBadge icon={<CheckCircleIcon />} label="Why Me?" />
            <SectionBadge icon={<BriefcaseIcon />} label="Case Studies" />
          </div>
          <div className="ds__component-meta">
            <h4 className="ds__subsection-title">Specs</h4>
            <div className="ds__spec-table">
              <div className="ds__spec-row">
                <span className="ds__spec-label">Container</span>
                <code className="ds__spec-value">bg: Cool Paper · radius: 9999px · padding: 8px 24px</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Icon</span>
                <code className="ds__spec-value">24px · color: #1b1b1b</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Label</span>
                <code className="ds__spec-value">Hubot Sans Bold · 14px · uppercase · letter-spacing: 0.08em</code>
              </div>
            </div>
          </div>
          <div className="ds__component-usage">
            <h4 className="ds__subsection-title">Usage</h4>
            <pre className="ds__code-block">
{`import SectionBadge from './components/SectionBadge';

<SectionBadge
  icon={<BriefcaseIcon />}
  label="Case Studies"
/>`}
            </pre>
          </div>
        </div>
      </section>

      {/* ======================== PAGE HEADER ======================== */}
      <section className="ds__section">
        <h2 className="ds__section-title">Page Header</h2>
        <div className="ds__component-showcase">
          <div className="ds__component-preview">
            <PageHeader
              title="About"
              subtitle="Hey there! I'm the face behind the designs. Get to know me, my journey, and what makes me tick."
              backLink={{ label: 'Back to Portfolio', href: '#' }}
            />
          </div>
          <div className="ds__component-meta">
            <h4 className="ds__subsection-title">Specs</h4>
            <div className="ds__spec-table">
              <div className="ds__spec-row">
                <span className="ds__spec-label">Title</span>
                <code className="ds__spec-value">Hubot Sans Bold · 38px / 45.6px · #1b1b1b</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Subtitle</span>
                <code className="ds__spec-value">Inter · 18px / 28px · #707070 · max-width: 600px</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Back link</span>
                <code className="ds__spec-value">Inter · 14px · #f03d01</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Divider</span>
                <code className="ds__spec-value">1px solid #e5e5e5 · margin-bottom: 48px</code>
              </div>
            </div>
          </div>
          <div className="ds__component-usage">
            <h4 className="ds__subsection-title">Usage</h4>
            <pre className="ds__code-block">
{`import PageHeader from './components/PageHeader';

<PageHeader
  title="About"
  subtitle="A brief introduction..."
  backLink={{ label: 'Back to Portfolio', href: '/' }}
/>`}
            </pre>
          </div>
        </div>
      </section>

      {/* ======================== TABS ======================== */}
      <section className="ds__section">
        <h2 className="ds__section-title">Tabs</h2>
        <div className="ds__component-showcase">
          <div className="ds__component-preview">
            <Tabs tabs={demoTabs} activeTab={activeDemo} onChange={setActiveDemo} />
          </div>
          <div className="ds__component-meta">
            <h4 className="ds__subsection-title">Specs</h4>
            <div className="ds__spec-table">
              <div className="ds__spec-row">
                <span className="ds__spec-label">Container</span>
                <code className="ds__spec-value">bg: white · border: 0.5px solid #707070 · radius: 12px · padding: 4.5px</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Tab</span>
                <code className="ds__spec-value">height: 36px · px: 24px · py: 8px · radius: 8px</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Font</span>
                <code className="ds__spec-value">Hubot Sans Medium · 14px / 20px</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Active</span>
                <code className="ds__spec-value">bg: #f03d01 · color: white</code>
              </div>
              <div className="ds__spec-row">
                <span className="ds__spec-label">Inactive</span>
                <code className="ds__spec-value">bg: transparent · color: #4a4a4a</code>
              </div>
            </div>
          </div>
          <div className="ds__component-usage">
            <h4 className="ds__subsection-title">Usage</h4>
            <pre className="ds__code-block">
{`import Tabs from './components/Tabs';

<Tabs
  tabs={[
    { label: 'Featured', value: 'featured' },
    { label: 'UX / UI', value: 'ux-ui' },
  ]}
  activeTab={activeTab}
  onChange={setActiveTab}
/>`}
            </pre>
          </div>
        </div>
      </section>
    </>
  );
};

// --- Cards Sub-tab Content ---
const CardsContent: React.FC = () => (
  <>
    {/* ======================== TESTIMONIAL CARD ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Testimonial Card</h2>
      <div className="ds__component-showcase">
        <div className="ds__component-preview">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '16px', width: '100%' }}>
            {/* Placeholder content, deliberately generic. This page is a
                component gallery, not a portfolio surface — inventing a named
                reviewer or a real employer here would read as an endorsement
                or as employment history, which PRODUCT.md forbids outright.
                The real, attributed testimonials live in Testimonials.tsx. */}
            <TestimonialCard
              name="Reviewer Name"
              role="Job Title"
              rating={5}
              quote="Placeholder quote text showing how a testimonial wraps across two or three lines inside the card at its default width."
            />
            <TestimonialCard
              name="Reviewer Name"
              role="Job Title"
              company="Company Name"
              rating={4}
              quote="Shorter placeholder quote, included so the card's vertical rhythm can be checked against an uneven pair."
            />
          </div>
        </div>
        <div className="ds__component-meta">
          <h4 className="ds__subsection-title">Specs</h4>
          <div className="ds__spec-table">
            <div className="ds__spec-row">
              <span className="ds__spec-label">Container</span>
              <code className="ds__spec-value">bg: white · border: 1px solid rgba(27,27,27,0.1) · radius: 12px · padding: 24px</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Avatar</span>
              <code className="ds__spec-value">48px circle · fallback: initial letter on Cool Paper</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Name</span>
              <code className="ds__spec-value">Inter SemiBold · 14px · #1b1b1b</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Role</span>
              <code className="ds__spec-value">Inter · 12px · #707070</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Rating</span>
              <code className="ds__spec-value">14px filled stars · color: #f03d01</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Quote</span>
              <code className="ds__spec-value">Inter · 14px / 20px · #4a4a4a</code>
            </div>
          </div>
        </div>
        <div className="ds__component-usage">
          <h4 className="ds__subsection-title">Usage</h4>
          <pre className="ds__code-block">
{`import TestimonialCard from './components/TestimonialCard';

<TestimonialCard
  avatarSrc={author.avatar}
  name={author.name}
  role={author.role}
  company={author.company}
  rating={author.rating}
  quote={author.quote}
/>`}
          </pre>
        </div>
      </div>
    </section>

    {/* ======================== CASE STUDY CARD ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Case Study Card</h2>
      <div className="ds__component-showcase">
        <div className="ds__component-preview" style={{ flexDirection: 'column', gap: '24px' }}>
          {/* Placeholder content. A real company name with real-looking
              metrics on a public page reads as employment history — see the
              note above the testimonial previews. Actual case studies are
              driven from src/data/projects.ts. */}
          <CaseStudyCard
            company="Company Name"
            title="Case study title, long enough to wrap onto a second line"
            description="Placeholder description showing how supporting copy sits under the title in the horizontal variant."
            tags={['Tag One', 'Tag Two', 'Tag Three']}
            metrics={[
              { value: '00%', label: 'Metric Label' },
              { value: '000', label: 'Metric Label' },
            ]}
            ctaPrimaryLabel="View Case Study"
            ctaSecondaryLabel="View Live"
            variant="horizontal"
          />
          <CaseStudyCard
            company="Company Name"
            title="Stacked variant title, shown for comparison"
            description="Placeholder description for the stacked layout."
            tags={['Tag One', 'Tag Two', 'Tag Three']}
            role="Role Title"
            year="Year"
            variant="stacked"
          />
        </div>
        <div className="ds__component-meta">
          <h4 className="ds__subsection-title">Specs</h4>
          <div className="ds__spec-table">
            <div className="ds__spec-row">
              <span className="ds__spec-label">Container</span>
              <code className="ds__spec-value">bg: #f4f6f7 · radius: 16px · overflow: hidden</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Layout</span>
              <code className="ds__spec-value">CSS Grid · horizontal: 1fr 1fr · stacked: 1fr 1.2fr</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Company</span>
              <code className="ds__spec-value">12px · uppercase · #707070 · letter-spacing: 0.06em</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Title</span>
              <code className="ds__spec-value">Hubot Sans Bold · 26px / 31.2px · #1b1b1b</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Tags</span>
              <code className="ds__spec-value">12px · pill: border 1px #e5e5e5 · radius: 9999px · padding: 4px 12px</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">CTA Primary</span>
              <code className="ds__spec-value">Hubot Sans ExtraBold · bg: #f03d01 · radius: 10px</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Responsive</span>
              <code className="ds__spec-value">Collapses to single column at 768px</code>
            </div>
          </div>
        </div>
        <div className="ds__component-usage">
          <h4 className="ds__subsection-title">Usage</h4>
          <pre className="ds__code-block">
{`import CaseStudyCard from './components/CaseStudyCard';

<CaseStudyCard
  company={project.company}
  title={project.title}
  description={project.summary}
  tags={project.tags}
  metrics={project.metrics}
  imageSrc={project.coverImage}
  ctaPrimaryLabel="View Case Study"
  variant="horizontal"
/>`}
          </pre>
        </div>
      </div>
    </section>

    {/* ======================== STICKERS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Sticker icons</h2>
      <div className="ds__sticker-grid">
        {STICKER_GLYPHS.map((k) => (
          <div key={k} className="ds__sticker-card holo-sticker-host">
            <HoloSticker name={k} size={72} />
            <code className="ds__icon-value">{k}</code>
          </div>
        ))}
      </div>
      <div className="ds__btn-specs">
        <code>talent glyph · steel kiss-cut · white die-cut (interiors filled) · brand orange foil · gloss from the upper left · 1.8 ink line · decorative unless labelled</code>
      </div>
    </section>

    {/* ======================== ECOSYSTEM NODE ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Ecosystem Board</h2>
      <div className="ds__component-showcase">
        {/* The grown board, drawn settled: the same eight nodes plus the
            playground and the production listener that isn't built yet. */}
        <div className="ds__component-preview sip sip--note">
          <SystemsBoard grown boardOnly revealed />
        </div>
        <div className="ds__component-meta">
          <h4 className="ds__subsection-title">Specs</h4>
          <div className="ds__spec-table">
            <div className="ds__spec-row">
              <span className="ds__spec-label">Container</span>
              <code className="ds__spec-value">radius: 12px · padding: 16px · border: 1px · hover: Shadow SM + border shift</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Hub tier</span>
              <code className="ds__spec-value">paper · 1px Ink border · selection-frame corner handles (Steel) · centred</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Pair tier</span>
              <code className="ds__spec-value">Figma: Orange Tint surface + 35% Orange border · Codebase: 50% Steel Light surface + 55% Steel border</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Surface tier</span>
              <code className="ds__spec-value">paper · Border Hairline · identical to one another by design</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Planned</span>
              <code className="ds__spec-value">no fill · 1px dashed Steel #8f9daf · meta says it isn’t built</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Title</span>
              <code className="ds__spec-value">Hubot Sans Bold · 17px (hub 19px) · #1b1b1b</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Meta</span>
              <code className="ds__spec-value">Menlo · 10px · uppercase · 0.08em · Steel Dark #5e6c7c (AA on all three surfaces)</code>
            </div>
            <div className="ds__spec-row">
              <span className="ds__spec-label">Body</span>
              <code className="ds__spec-value">Inter · 13px / 1.5 · #4a4a4a</code>
            </div>
          </div>
        </div>
        <div className="ds__component-usage">
          <h4 className="ds__subsection-title">Usage</h4>
          <pre className="ds__code-block">
{`import { SystemsBoard, SystemNode, SYSTEM_NODES } from './components/SystemsInPractice';

<SystemsBoard grown boardOnly revealed />  // the board above
<SystemNode node={SYSTEM_NODES[0]} />      // one node · tier: 'center' | 'pair' | 'surface'`}
          </pre>
        </div>
      </div>
    </section>

    {/* ======================== CARD VARIANTS ======================== */}
    <section className="ds__section">
      <h2 className="ds__section-title">Card Variants</h2>
      <div className="ds__card-grid">
        <div className="ds__example-card ds__example-card--guideline">
          <h4>Guideline Card</h4>
          <p>border-radius: 12px</p>
          <code>$card-border-radius / --radius-xl</code>
        </div>
        <div className="ds__example-card ds__example-card--project">
          <h4>Project Card</h4>
          <p>border-radius: 16px</p>
          <code>$card-border-radius-lg / --radius-2xl</code>
        </div>
      </div>
    </section>
  </>
);

const aboutExamples = [
  { name: 'AboutChannelPage', label: 'Carousel', anchor: 'opening',
    note: 'The photos come first. Only the eight lists get a number. Try TV series, eject the tape and push it back in. Back to photos returns to the start.' },
  { name: 'CareerGrid', label: 'Grid', anchor: 'picks',
    note: 'The Adobe tools come first. Ten career picks follow, even on phones. The skill tree and film close the page inside one selection.' },
  { name: 'EarlyWork', label: 'Early work', anchor: 'early-work',
    note: 'Choose one of eight projects to see the work. Notre Dame opens to the dates. Play moves the titles behind the worn cards when motion is on.' },
  { name: 'careerLive', label: 'Demos', anchor: 'p01',
    note: 'Try Assembled, Designed and Ryan’s taste on the Kendall card. The grid also runs the wheel selector, the PlayDraft clock and the design taste comparison.' },
  { name: 'FlyOut', label: 'Dialog', anchor: 'p02',
    note: 'Open the packaging story. Move between picks inside the dialog, then press Escape to return to the card you started from.' },
];

function AboutExamples({ initial }: { initial?: string }) {
  const [example, select] = useState(aboutExamples.find(item => item.name === initial) ?? aboutExamples[0]);
  return (
    <section className="ds__section sysx">
      <h2 className="ds__section-title">About</h2>
      <div className="segmented sysx__examples" role="group" aria-label="About examples">
        {aboutExamples.map(item => (
          <button key={item.name} type="button" aria-pressed={item === example} onClick={() => {
            select(item);
            window.history.replaceState(window.history.state, '', '?component=' + item.name);
          }}>{item.label}</button>
        ))}
      </div>
      <p className="sysx__lede"><code>{example.name}</code> {example.note}</p>
      <PrototypeFrame key={example.name} startOpen src={'/about/#' + example.anchor} title={'About page, ' + example.label} />
    </section>
  );
}

const MoleculesContent: React.FC<{ initial?: string }> = ({ initial }) => {
  const [activeMoleculeTab, setActiveMoleculeTab] = useState(initial ? 'about' : 'buttons');

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <Tabs tabs={moleculeTabs} activeTab={activeMoleculeTab} onChange={setActiveMoleculeTab} />
      </div>
      {activeMoleculeTab === 'buttons' && <ButtonsSection />}
      {activeMoleculeTab === 'navigation' && <NavigationContent />}
      {activeMoleculeTab === 'about' && <AboutExamples initial={initial} />}
      {activeMoleculeTab === 'cards' && <CardsContent />}
    </>
  );
};

// ============================================
// Main Component
// ============================================

// WCAG relative luminance, so the page cannot drift from the tokens it shows.
function channel(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function contrastRatio(a: string, b: string): number {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const A11Y_PAIRS: { label: string; fg: string; bg: string; large?: boolean }[] = [
  { label: 'Ink on White', fg: '#1b1b1b', bg: '#ffffff' },
  { label: 'Neutral on White', fg: '#4a4a4a', bg: '#ffffff' },
  { label: 'Muted on White', fg: '#707070', bg: '#ffffff' },
  { label: 'Link accent on White', fg: '#c23001', bg: '#ffffff' },
  { label: 'White on Brand Orange (display only)', fg: '#ffffff', bg: '#f03d01', large: true },
];

const DesignSystem: React.FC = () => {
  // The only page component that never set its own meta, so the built file
  // shipped the homepage's <title> and a canonical pointing at "/".
  usePageMeta({
    title: 'Design system | Ryan DeBoer',
    description:
      'The rules, tokens and components this site ships, how agents read them over MCP, and the checks every change passes.',
    canonical: 'https://www.rdeboerdesigns.com/design-system/',
  });
  const [activeSection, setActiveSection] = useState('how');
  const [initial, setInitial] = useState<string>();
  useEffect(() => {
    if (window.location.hash === '#level-type') {
      setActiveSection('atoms');
      return;
    }
    const name = new URLSearchParams(window.location.search).get('component');
    if (name && aboutExamples.some(item => item.name === name)) {
      setInitial(name);
      setActiveSection('molecules');
    }
  }, []);

  useEffect(() => {
    if (activeSection === 'atoms' && window.location.hash === '#level-type') {
      document.getElementById('level-type')?.scrollIntoView();
    }
  }, [activeSection]);

  return (
    <>
    <SiteNav />
    <div className="ds">
      <header className="ds__header">
        <h1 className="ds__title">Design system</h1>
        <p className="ds__subtitle">
          The rules, tokens and components this site ships. Written once in DESIGN.md and PRODUCT.md,
          inventoried from the code on every build, and read here by people and over MCP by agents.
        </p>
        {/* Counts from the build that made this page (src/data/system-snapshot.json). */}
        <p className="sysx__status" aria-label="This build of the system">
          <span className="sysx__tag">[ build {snapshot.commit} ]</span>
          <span>{snapshot.components} components</span>
          <span>{snapshot.tokens} colour tokens</span>
          <span>{snapshot.sections} rule sections</span>
          <span>{snapshot.rawColours} colors to move onto tokens</span>
        </p>
      </header>

      <div className="ds__nav">
        <Tabs tabs={mainTabs} activeTab={activeSection} onChange={setActiveSection} />
      </div>

      {activeSection === 'how' && <SystemOverview onOpenCatalog={() => setActiveSection('catalog')} />}
      {activeSection === 'atoms' && <AtomsContent />}
      {activeSection === 'molecules' && <MoleculesContent initial={initial} />}
      {activeSection === 'catalog' && <SystemCatalogExplorer />}
    </div>
    <NextRow page to="/notes/how-this-site-works/" title="How this site works" meta="Note" />
    <Footer />
    </>
  );
};

export default DesignSystem;
