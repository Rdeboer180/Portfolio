// The rules the MCP server, the catalog build and the pull-request review
// share. Run: node --test scripts/system/core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blocksMerge, checkButtons, checkOverlays, checkSource, designColors, nearestToken, relatives, reviewCatalogs, searchSystem, splitSections } from './core.mjs';

const tokens = { 'color-primary': '#f03d01', 'color-neutral-dark': '#1b1b1b', 'color-white': '#ffffff' };
const catalog = {
  commit: 'abc',
  tokens,
  components: [
    { name: 'TestimonialCard', path: 'src/components/TestimonialCard.tsx', blocks: ['testimonial-card'], hex: [] },
    { name: 'ArchiveCard', path: 'src/components/ArchiveCard.tsx', blocks: ['archive-card'], hex: ['#f04a00'] },
  ],
  styles: [{ path: 'src/styles/components/_testimonial-card.scss', blocks: ['testimonial-card'], mentions: ['testimonial-card'], hex: [] }],
};

test('nearestToken says exact, close or none', () => {
  assert.equal(nearestToken('#f03d01', tokens).verdict, 'exact');
  assert.equal(nearestToken('#f04a00', tokens).verdict, 'close');
  assert.equal(nearestToken('#3fb950', tokens).verdict, 'none');
  assert.equal(nearestToken('#FFF', tokens).name, 'color-white');
});

test('checkSource flags raw colours, inline colours and unstyled blocks, with stable codes', () => {
  const found = checkSource('<div className="promo-tile testimonial-card is-open" style={{ color: "#f04a00" }} />\n.x { color: #1b1b1b; }\n// #ff0000 in a comment', catalog);
  assert.deepEqual(found.map((f) => f.code), ['SYS003', 'SYS002', 'SYS001']);
  assert.match(found[0].suggestion, /\$color-primary/);
  assert.equal(found[1].found, 'promo-tile');
  assert.equal(found[2].line, 2);
});

test('relatives finds the nearest existing component by name and blocks', () => {
  const rel = relatives({ name: 'QuoteCard', path: 'x', blocks: ['testimonial-card'] }, catalog.components);
  assert.equal(rel[0].name, 'TestimonialCard');
});

test('reviewCatalogs reports what a PR adds and stays quiet when nothing changed', () => {
  assert.match(reviewCatalogs(catalog, catalog), /Nothing for the system to absorb/);
  const head = { ...catalog, components: [...catalog.components, { name: 'QuoteCard', path: 'src/components/QuoteCard.tsx', blocks: ['quote-card'], hex: ['#ff0000'] }] };
  const report = reviewCatalogs(catalog, head);
  assert.match(report, /^<!-- system-review -->/);
  assert.match(report, /\*\*QuoteCard\*\*/);
  assert.match(report, /`quote-card` in QuoteCard isn't defined/);
  assert.match(report, /`#ff0000`/);
  const known = reviewCatalogs(catalog, head, { components: { QuoteCard: { size: 'production', documented: '/design-system' } } });
  assert.match(known, /In the registry at production size, documented on \/design-system/);
  assert.doesNotMatch(known, /If it is genuinely new/);
});

test('rules split into named sections and colours join their tokens', () => {
  const md = '---\ncolors:\n  signal-orange: "#f03d01"\n  steel: "#8f9daf"\n---\n## Colors\nOne voice.\n### Named Rules\nNo gradients.\n';
  const sections = splitSections(md, 'DESIGN.md');
  assert.deepEqual(sections.map((s) => s.heading), ['Colors', 'Named Rules']);
  assert.deepEqual(designColors(md, tokens), [
    { name: 'signal-orange', value: '#f03d01', token: 'color-primary' },
    { name: 'steel', value: '#8f9daf', token: null },
  ]);
  const hits = searchSystem('orange', { catalog, sections, colors: designColors(md, tokens) });
  assert.equal(hits[0].kind, 'token');
});

test('voice rules come from the ryan-taste skill and catch the never list', async () => {
  const { readFileSync } = await import('node:fs');
  const { checkCopy, parseVoice } = await import('./core.mjs');
  const voice = parseVoice(readFileSync(new URL('../../.claude/skills/ryan-taste/SKILL.md', import.meta.url), 'utf8'));
  assert.equal(voice.invariants.length, 10);
  assert.equal(voice.registers.length, 7);
  assert.deepEqual(voice.labelHeadings, ['Approach', 'Results', 'Takeaways']);
  const codes = checkCopy("<h2>Takeaways</h2>\nI'm humbled to share it.\nIt’s not just a library — it’s a habit.\nTen times better, not 10x more.", voice).map((f) => `${f.code}:${f.found}`);
  assert.deepEqual(codes, ['COPY002:takeaways', 'COPY001:humbled to share', 'COPY001:It’s not just a library — it’s ', 'COPY001:10x']);
  assert.equal(checkCopy('Show the decision, name the artifact.', voice).length, 0);
});

test('accessibility basics read whole elements, not lines, and skip comments', async () => {
  const { checkA11y, blocksMerge } = await import('./core.mjs');
  const found = checkA11y('// <img src="x">\n<a href="https://x.com"\n  target="_blank">x</a>\n<img src="y" />\n<div onClick={() => go(a > b)}>\n<span tabIndex={3} />');
  assert.deepEqual(found.map((f) => `${f.code}@${f.line}`), ['A11Y002@2', 'A11Y001@4', 'A11Y004@5', 'A11Y003@6']);
  assert.deepEqual(found.map(blocksMerge), [false, true, false, true]);
});

test('ghost tokens: a var() nothing defines blocks; fallbacks, inline sets and interpolation do not', async () => {
  const { checkCustomProperties, customPropertyDefs, blocksMerge } = await import('./core.mjs');
  const defs = customPropertyDefs(":root { --color-primary: #f03d01; }\n<div style={{ '--sw': x, ['--k' as string]: 1 }} />\nel.style.setProperty('--sway', '1deg');\n.x { --fp-#{$n}: 1; }\n@property --angle { syntax: '<angle>'; }\n.block--mod:hover {}\n&--on:focus {}");
  assert.deepEqual([...defs.names].sort(), ['--angle', '--color-primary', '--k', '--sw', '--sway']);
  assert.deepEqual([...defs.prefixes], ['--fp-']);
  const cat = { customProperties: { names: [...defs.names], prefixes: [...defs.prefixes] } };
  const code = [
    '.a { color: var(--color-primary); }',
    '.b { color: var(--nope-not-real); }',
    '.c { color: var(--nope, red); }',
    '.d { width: var(--fp-size); }',
    '<div style={{ boxShadow: `var(--shadow-${size})` }} />',
    '// var(--in-a-comment)',
    '.e { --local: 1px; margin: var(--local); padding: var(--color-primry); }',
  ].join('\n');
  const found = checkCustomProperties(code, cat);
  assert.deepEqual(found.map((f) => `${f.code}@${f.line}:${f.found}`), ['SYS004@2:var(--nope-not-real)', 'SYS004@7:var(--color-primry)']);
  assert.ok(found.every(blocksMerge));
  assert.deepEqual(checkCustomProperties(code, {}), [], 'an old catalog with no list never blocks');
});

test('Brad Frost lenses only show when their signal fired', async () => {
  const { lensesFor } = await import('./curtain.mjs');
  assert.deepEqual(lensesFor({ findings: [], proposals: [], changed: ['src/components/Hero.tsx'], newComponents: [] }), []);
  const raw = (n) => Array.from({ length: n }, () => ({ code: 'SYS001', area: 'system', file: 'src/components/QuoteCard.tsx' }));
  const lenses = lensesFor({
    findings: [...raw(3), { code: 'SYS004', area: 'system', file: 'src/styles/x.scss' }],
    proposals: [{ kind: 'component', name: 'QuoteCard' }, { kind: 'pattern', name: 'quote-card' }],
    changed: ['src/styles/_tokens.scss', 'CLAUDE.md', 'src/components/QuoteCard.tsx'],
    newComponents: [{ name: 'QuoteCard', path: 'src/components/QuoteCard.tsx' }],
  });
  assert.deepEqual(lenses.map((l) => l.skill), ['ds-token-architecture', 'ds-inspection', 'vibe-killer', 'ds-ai-rails']);
  assert.ok(lenses.every((l) => !/—/.test(l.why)), 'no em dashes in the copy');
});

test('checkOverlays: one dim behind every overlay, and no blur', () => {
  const scss = [
    '.a::backdrop { background: $color-overlay-dim; animation: dim $overlay-in $ease-out; }',
    '.b::backdrop { background: rgb(27 27 27 / .6); }',
    '.c {',
    '  &::backdrop {',
    '    background: $color-overlay-dim;',
    '    backdrop-filter: blur(8px);',
    '  }',
    '  &[open]::backdrop { opacity: 1; transition: opacity 1s; }',
    '}',
  ].join('\n');
  const found = checkOverlays(scss);
  assert.deepEqual(found.map((f) => [f.code, f.line, f.found]), [
    ['OVL001', 2, '::backdrop { background: rgb(27 27 27 / .6) }'],
    ['OVL001', 4, '::backdrop { backdrop-filter: blur(8px) }'],
  ]);
  assert.ok(found.every(blocksMerge));
});

test('checkButtons: one .btn, a variant on each, ↗ only off the site', () => {
  const scss = [
    '.press a:where(:not(.btn, .text-link)):hover { color: red }',
    '.hero .btn--primary { height: 52px }',
    '.pg-s .pg-open { transform: none }',
    '// .btn { in a comment }',
    '.hero__actions .btn {',
    '  width: 100%;',
    '  justify-content: center;',
    '}',
  ].join('\n');
  const s = checkButtons(scss, 'src/styles/components/_press.scss');
  assert.deepEqual(s.map((f) => [f.code, f.line, f.found]), [['BTN001', 2, '.btn--primary { height }']]);
  assert.equal(blocksMerge(s[0]), true);
  assert.deepEqual(checkButtons('.btn--square { width: 40px }', 'src/styles/components/_button.scss'), []);
  const tsx = [
    '<a className="btn btn--secondary btn--md" href="mailto:x">Email me</a>',
    '<button className="btn">Close</button>',
    '<Link to="/notes">All notes ↗</Link>',
    '<a href="https://x.com" target="_blank" rel="noopener">Thread ↗</a>',
  ].join('\n');
  const t = checkButtons(tsx, 'src/components/X.tsx');
  assert.deepEqual(t.map((f) => [f.code, f.line]), [['BTN002', 2], ['BTN003', 3]]);
  assert.equal(blocksMerge(t[1]), false);
});
