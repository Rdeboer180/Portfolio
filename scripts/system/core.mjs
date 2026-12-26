// The system's judgment, as pure functions: no file system, no network. The
// PR review (scripts/system-review.mjs), the catalog build and the MCP server
// all import this one file, so an agent asking the MCP and the comment on a
// pull request can never disagree about what counts as drift.
//
// The catalog build also copies this file, with the server, into
// /system/mcp.mjs, so it must stay free of imports.

// Codes are append-only: an agent or a script may match on them, so a code is
// never reused for a different rule.
export const CODES = {
  SYS001: 'Raw colour outside the token files',
  SYS002: 'Class block with no stylesheet',
  SYS003: 'Inline style colour',
  SYS004: 'Custom property defined nowhere (ghost token)',
  COPY001: 'Phrase on the never list (ryan-taste)',
  COPY002: 'Heading is a label, not a claim (ryan-taste)',
  A11Y001: 'Image without alt',
  A11Y002: 'New tab without rel',
  A11Y003: 'Positive tabIndex',
  A11Y004: 'Click handler on a non-interactive element',
  REG001: 'New component not in the registry',
  REG002: 'Production component not documented',
  BTN001: 'A second button: .btn restyled outside its source',
  BTN002: 'A .btn with no variant',
  BTN003: 'An external arrow (↗) on a link that stays on the site',
  OVL001: 'An overlay with its own dim or blur',
};

/** What the steel curtain stops a merge on: deterministic and unambiguous. Everything else is reported. */
export const blocksMerge = (f) =>
  ((f.code === 'SYS001' || f.code === 'SYS003') && f.verdict !== 'none') ||
  f.code === 'SYS002' || f.code === 'SYS004' || f.code === 'A11Y001' || f.code === 'A11Y003' ||
  f.code === 'BTN001' || f.code === 'BTN002' || f.code === 'OVL001';

export const COMMON_BLOCKS = new Set(['reveal-fade', 'reveal-mask', 'sr-only', 'btn', 'animated-bold']);

// "PlayDraftClockPrototype" → playdraft, clock, prototype.
export const words = (name) =>
  name.split(/(?<=[a-z0-9])(?=[A-Z])/).map((w) => w.toLowerCase()).filter((w) => w.length > 2);

export const blockOf = (cls) => cls.split(/__|--/)[0];

export const rgb = (hex) => {
  const h = hex.length === 4 ? hex.slice(1).split('').map((c) => c + c).join('') : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};

/** The token a raw hex value should have been, with how far off it is. */
export const nearestToken = (hex, tokens) => {
  const [r, g, b] = rgb(hex.toLowerCase());
  let best = null;
  for (const [name, value] of Object.entries(tokens)) {
    const [r2, g2, b2] = rgb(value);
    const d = Math.hypot(r - r2, g - g2, b - b2);
    if (!best || d < best.d) best = { name, value, d: Math.round(d) };
  }
  if (!best) return null;
  best.verdict = best.d === 0 ? 'exact' : best.d < 24 ? 'close' : 'none';
  return best;
};

export const tokenLine = (hex, tokens) => {
  const t = nearestToken(hex, tokens);
  if (!t) return `\`${hex}\``;
  const how = t.verdict === 'exact' ? 'is exactly' : t.verdict === 'close' ? 'is close to' : 'has no close token; nearest is';
  return `\`${hex}\` ${how} \`$${t.name}\` (\`${t.value}\`)`;
};

/** The existing components a component most resembles, by name and blocks. */
export const relatives = (component, components, limit = 3) => {
  const mine = new Set(words(component.name));
  const myBlocks = new Set(component.blocks.filter((b) => !COMMON_BLOCKS.has(b)));
  return components
    .filter((other) => other.path !== component.path)
    .map((other) => {
      const sharedWords = words(other.name).filter((w) => mine.has(w));
      const sharedBlocks = other.blocks.filter((b) => myBlocks.has(b));
      return { name: other.name, path: other.path, score: sharedWords.length * 2 + sharedBlocks.length, sharedWords, sharedBlocks };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

export const definedBlocks = (catalog) => new Set(catalog.styles.flatMap((s) => s.mentions || s.blocks));

const HEX = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

// ---------------------------------------------------------------- ghost tokens
// Brad Frost's ds-token-architecture, check 8: a var(--name) that nothing
// defines fails silently, the property gets no value and the browser falls
// back. A definition is anything that could set one: `--x:` in a stylesheet
// or a template string, a quoted '--x' in code (style={{ '--x': ... }},
// ['--x' as string], setProperty('--x')), or @property --x. Interpolated
// names (--shadow-#{$s}, `--fp-${k}`) define a prefix. Lenient on purpose:
// a missed ghost is reported by the next audit, a false block stops a merge.
const DEF_PLAIN = /(?<![\w&-])(--[a-zA-Z0-9_-]+)\s*:(?!:)/g;
const DEF_QUOTED = /['"`](--[a-zA-Z0-9_-]+)['"`]/g;
const DEF_AT_PROPERTY = /@property\s+(--[a-zA-Z0-9_-]+)/g;
const DEF_PREFIX = /(?<!var\(\s*)(?<![\w&-])(--[a-zA-Z0-9_-]*)(?:#\{|\$\{)/g;
const VAR_REF = /var\(\s*(--[a-zA-Z0-9_-]+)(#\{|\$\{)?\s*(,)?/g;

/** Every custom property a file could define, and the prefixes it defines by interpolation. */
export const customPropertyDefs = (text) => {
  const names = new Set();
  const prefixes = new Set();
  for (const re of [DEF_PLAIN, DEF_QUOTED, DEF_AT_PROPERTY]) for (const m of text.matchAll(re)) names.add(m[1]);
  for (const m of text.matchAll(DEF_PREFIX)) prefixes.add(m[1]);
  return { names, prefixes };
};

/**
 * SYS004: var(--name) with no fallback, where --name is defined nowhere in
 * src (catalog.customProperties) or in the code itself. Skipped when the
 * catalog predates the list, so an old published catalog never false-blocks.
 */
export const checkCustomProperties = (code, catalog) => {
  if (!catalog || !catalog.customProperties) return [];
  const own = customPropertyDefs(code);
  const names = new Set([...catalog.customProperties.names, ...own.names]);
  const prefixes = [...catalog.customProperties.prefixes, ...own.prefixes];
  const findings = [];
  code.split('\n').forEach((line, i) => {
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) return;
    for (const m of line.matchAll(VAR_REF)) {
      const [, name, interpolated, fallback] = m;
      if (interpolated || fallback || names.has(name) || prefixes.some((p) => name.startsWith(p))) continue;
      findings.push({ code: 'SYS004', line: i + 1, found: `var(${name})`, rule: CODES.SYS004,
        suggestion: `Nothing in src defines ${name}, so this resolves to nothing. Use a token that exists, define it, or give var() a fallback.` });
    }
  });
  return findings;
};
const CLASS_WORD = /^[a-z][a-z0-9-]*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?$/;

/**
 * Deterministic check of a snippet of TSX or SCSS against the catalog: raw
 * colours get their token, class blocks with no stylesheet get flagged, and
 * custom properties nothing defines are ghosts (SYS004). The
 * same rules the pull-request review applies, run before the code is written.
 */
export const checkSource = (code, catalog) => {
  const findings = [];
  const lines = code.split('\n');
  const known = definedBlocks(catalog);
  lines.forEach((line, i) => {
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) return;
    for (const m of line.matchAll(HEX)) {
      const hex = m[0].toLowerCase();
      const t = nearestToken(hex, catalog.tokens);
      const inStyle = /style=\{\{/.test(line);
      findings.push({
        code: inStyle ? 'SYS003' : 'SYS001',
        line: i + 1,
        found: hex,
        verdict: t ? t.verdict : 'none',
        suggestion: t ? `$${t.name} (${t.value}), ${t.verdict === 'exact' ? 'an exact match' : t.verdict === 'close' ? 'a close match' : `the nearest, ${t.d} away`}` : null,
      });
    }
    for (const m of line.matchAll(/className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) {
      const text = (m[1] || m[2] || m[3] || '').replace(/\$\{[^}]*\}/g, ' ');
      for (const cls of text.split(/\s+/)) {
        if (!CLASS_WORD.test(cls) || /^(?:is|has)-/.test(cls)) continue;
        const block = blockOf(cls);
        if (!known.has(block)) findings.push({ code: 'SYS002', line: i + 1, found: cls, suggestion: `No stylesheet defines .${block}. Reuse an existing block or add src/styles/components/_${block}.scss.` });
      }
    }
  });
  return [...findings, ...checkCustomProperties(code, catalog)]
    .map((f) => ({ ...f, rule: CODES[f.code] }))
    .sort((a, b) => a.line - b.line);
};

/**
 * Two catalogs in, the pull-request comment out. Suggestions, never a gate.
 * With the registry, a new component already documented there says where,
 * instead of asking for what's done.
 */
export const reviewCatalogs = (base, head, registry = null) => {
  const byPath = (list) => new Map(list.map((item) => [item.path, item]));
  const baseComponents = byPath(base.components);
  const headComponents = byPath(head.components);
  const baseStyles = byPath(base.styles);

  const added = head.components.filter((c) => !baseComponents.has(c.path));
  const removed = base.components.filter((c) => !headComponents.has(c.path));
  const newHex = [];
  for (const item of [...head.components, ...head.styles]) {
    const before = (baseComponents.get(item.path) || baseStyles.get(item.path) || { hex: [] }).hex;
    const fresh = item.hex.filter((h) => !before.includes(h));
    if (fresh.length) newHex.push({ path: item.path, fresh });
  }
  const known = definedBlocks(head);
  const unstyled = added.flatMap((c) => c.blocks.filter((b) => !known.has(b)).map((b) => ({ c, b })));

  const lines = ['<!-- system-review -->', '## System review', ''];
  const total = added.length + removed.length + newHex.length + unstyled.length;
  if (!total) {
    lines.push('No new components, removals or raw colours. Nothing for the system to absorb from this PR.');
  } else {
    lines.push(`${added.length} new, ${removed.length} removed, ${newHex.length} file${newHex.length === 1 ? '' : 's'} with new raw colours. Suggestions only; nothing here blocks the merge.`, '');
  }

  if (added.length) {
    lines.push('### New components', '');
    for (const c of added) {
      const entry = registry && registry.components[c.name];
      lines.push(`- **${c.name}** \`${c.path}\``);
      if (entry && entry.documented) {
        lines.push(`  - In the registry at ${entry.size} size, documented on ${entry.documented}.`);
        continue;
      }
      const rel = relatives(c, base.components);
      if (rel.length) {
        const list = rel.map((r) => `${r.name}${r.sharedBlocks.length ? ` (shares ${r.sharedBlocks.map((b) => `\`${b}\``).join(', ')})` : ''}`).join(', ');
        lines.push(`  - Looks related to ${list}. Reuse or extend one of those if it covers the job.`);
      }
      lines.push('  - If it is genuinely new, add it to /design-system so the next person finds it.');
    }
    lines.push('');
  }
  if (removed.length) {
    lines.push('### Removed components', '');
    removed.forEach((c) => lines.push(`- **${c.name}** \`${c.path}\`: take it off /design-system and out of any docs that still name it.`));
    lines.push('');
  }
  if (newHex.length) {
    lines.push('### New raw colours', '');
    for (const { path, fresh } of newHex) {
      lines.push(`- \`${path}\``);
      fresh.forEach((hex) => lines.push(`  - ${tokenLine(hex, head.tokens)}`));
    }
    lines.push('');
  }
  if (unstyled.length) {
    lines.push('### Blocks with no stylesheet', '');
    unstyled.forEach(({ c, b }) => lines.push(`- \`${b}\` in ${c.name} isn't defined in src/styles. Use an existing block or add its stylesheet.`));
    lines.push('');
  }
  lines.push(`<sub>Catalog ${base.commit || 'base'} → ${head.commit || 'head'}. Everything that exists: /system/catalog.json and /design-system.</sub>`);
  return `${lines.join('\n')}\n`;
};

/** DESIGN.md / PRODUCT.md split into sections an agent can ask for by name. */
export const splitSections = (markdown, file) => {
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');
  const out = [];
  let current = null;
  for (const line of body.split('\n')) {
    const h = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (h) {
      current = { file, level: h[1].length, heading: h[2].replace(/:$/, ''), text: '' };
      out.push(current);
    } else if (current) {
      current.text += `${line}\n`;
    }
  }
  return out.map((s) => ({ ...s, text: s.text.trim() })).filter((s) => s.text);
};

/** Named colours from DESIGN.md's front matter, joined to the Sass tokens by value. */
export const designColors = (markdown, tokens) => {
  const front = (markdown.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
  const block = (front.match(/^colors:\n((?: {2}.+\n?)+)/m) || [])[1] || '';
  return [...block.matchAll(/^ {2}([a-z0-9-]+):\s*"(#[0-9a-fA-F]{3,6})"/gm)].map((m) => {
    const value = m[2].toLowerCase();
    const token = Object.entries(tokens).find(([, v]) => v === value);
    return { name: m[1], value, token: token ? token[0] : null };
  });
};

const score = (haystack, terms) =>
  terms.reduce((n, t) => n + (haystack.includes(t) ? (haystack.startsWith(t) ? 3 : 1) : 0), 0);

/** One search over components, tokens and the written rules. */
export const searchSystem = (query, { catalog, sections, colors }, limit = 8) => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = [
    ...catalog.components.map((c) => ({ kind: 'component', name: c.name, path: c.path, s: score(`${c.name.toLowerCase()} ${c.blocks.join(' ')}`, terms) * 2 })),
    ...colors.map((c) => ({ kind: 'token', name: c.name, value: c.value, token: c.token, s: score(`${c.name} ${c.token || ''} ${c.value}`, terms) * 2 })),
    ...sections.map((s) => ({ kind: 'rule', name: s.heading, file: s.file, excerpt: s.text.slice(0, 160), s: score(`${s.heading.toLowerCase()} ${s.text.toLowerCase()}`, terms) })),
  ];
  return hits.filter((h) => h.s > 0).sort((a, b) => b.s - a.s).slice(0, limit).map(({ s, ...h }) => h);
};

// ---------------------------------------------------------------- voice
// How copy reads comes from Ryan's taste skill (.claude/skills/ryan-taste/
// SKILL.md), parsed at build time. The skill stays the one source: change a
// line there and the MCP, the page and the steel curtain all follow.

const unwrap = (text) => text.replace(/\s*\n\s*/g, ' ').trim();
const section = (md, title) => (md.match(new RegExp(`## \\d+\\. ${title}\\n([\\s\\S]*?)(?=\\n## |$)`)) || [])[1] || '';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Turn a quoted ban from the skill into a pattern: "thrilled/humbled to share" → two alternatives, "X"/"Y" → wildcards. */
const banPattern = (phrase) => {
  const p = phrase.replace(/[’']/g, "'");
  if (/\bX\b.*\bY\b/.test(p)) {
    return escapeRe(p).replace(/\\?'/g, "['’]?").replace(/\bX\b/, '.{1,60}?').replace(/\s*—\s*/, '\\s*[—–-]+\\s*').replace(/\bY\b/, '');
  }
  const slash = p.match(/^(\S+)\/(\S+)(.*)$/);
  const alts = slash ? [`${slash[1]}${slash[3]}`, `${slash[2]}${slash[3]}`] : [p];
  return alts.map((a) => escapeRe(a).replace(/'/g, "['’]")).map((a) => (/^\w/.test(a) ? `\\b${a}` : a)).map((a) => (/\w$/.test(a) ? `${a}\\b` : a)).join('|');
};

export const parseVoice = (skill) => {
  const never = section(skill, 'NEVER');
  const writing = unwrap((never.match(/\*\*In writing\*\* — ([\s\S]*?)(?=\n\n)/) || [])[1] || '');
  const bans = [...writing.matchAll(/"([^"]+?),?"/g)].map((m) => m[1].replace(/,$/, ''));
  const voice = section(skill, 'VOICE CONSTANTS');
  const list = (label) => unwrap((voice.match(new RegExp(`\\*\\*${label}\\*\\* ([\\s\\S]*?)\\.\\n`)) || [])[1] || '')
    .replace(/, or /, ', ').replace(/, and /, ', ').split(/,\s*/).filter(Boolean);
  const moves = [...voice.matchAll(/^\d+\.\s+([\s\S]*?)(?=\n\d+\.|\n*$)/gm)].map((m) => unwrap(m[1]));
  const invariants = [...section(skill, 'THE INVARIANTS').matchAll(/^\d+\.\s+\*\*(.+?)\*\*[ \t]*([\s\S]*?)(?=\n\d+\.|\n---|\n*$)/gm)].map((m) => ({ rule: m[1], detail: unwrap(m[2]) }));
  const labelHeadings = ((voice.match(/Never ((?:"[^"]+"\s*)+)/) || [])[1] || '').match(/"([^"]+?)[,.]?"/g)?.map((q) => q.replace(/[",.]/g, '')) || [];
  const registers = [...skill.matchAll(/^\| (Note|Rough cut \(LinkedIn\)|Case study|Positioning|System doc|Correspondence|Product copy) \|[^|]+\|[^|]+\|[^|]+\| ([^|]+) \|/gm)].map((m) => ({ register: m[1], rule: m[2].trim() }));
  return {
    source: '.claude/skills/ryan-taste/SKILL.md',
    thesis: unwrap((skill.match(/^> \*\*(.+?)\*\*/m) || [])[1] || ''),
    iAm: list('I am'),
    iAmNot: list('I am not'),
    moves,
    invariants,
    registers,
    bans: bans.map((phrase) => ({ phrase, pattern: banPattern(phrase) })),
    labelHeadings,
    alsoNever: writing.replace(/"[^"]+",?\s*/g, '').replace(/^,\s*/, '').split(/,\s*(?:or\s+)?/).map((s) => s.trim().replace(/\.$/, '')).filter(Boolean),
  };
};

/** Deterministic copy checks: the skill's banned phrases and label headings. */
export const checkCopy = (text, voice) => {
  const findings = [];
  const bans = voice.bans.map((b) => ({ ...b, re: new RegExp(b.pattern, 'i') }));
  const labels = new Set(voice.labelHeadings.map((l) => l.toLowerCase()));
  text.split('\n').forEach((line, i) => {
    if (/^\s*(?:\/\/|\*|\/\*|import\s)/.test(line)) return;
    for (const b of bans) {
      const m = line.match(b.re);
      if (m) findings.push({ code: 'COPY001', line: i + 1, found: m[0], suggestion: `"${b.phrase}" is on the never list in ryan-taste. Say the specific thing instead.` });
    }
    const h = line.match(/<h[1-6][^>]*>\s*([^<{]+?)\s*<\/h[1-6]>|^#{1,6}\s+(.+)$/);
    const heading = h && (h[1] || h[2]).trim().toLowerCase();
    if (heading && labels.has(heading)) findings.push({ code: 'COPY002', line: i + 1, found: heading, suggestion: 'Headings are claims, not labels. Say what the section concludes.' });
  });
  return findings.map((f) => ({ ...f, rule: CODES[f.code] }));
};

// ---------------------------------------------------------------- accessibility basics
// The cheap, deterministic part of an accessibility gate: what a line of JSX
// gets wrong on its face. Not an audit; the steel curtain says so.
/** JSX opening tags with their full attribute text, however many lines they span. */
export const jsxTags = (source, names) => {
  // Comments blanked to spaces (newlines kept) so line numbers still match.
  const text = source.replace(/\/\*[\s\S]*?\*\/|^[ \t]*\/\/[^\n]*/gm, (c) => c.replace(/[^\n]/g, ' '));
  const tags = [];
  const re = new RegExp(`<(${names.join('|')})\\b`, 'g');
  for (const m of text.matchAll(re)) {
    let i = m.index + m[0].length;
    let depth = 0;
    let quote = null;
    for (; i < text.length; i += 1) {
      const ch = text[i];
      if (quote) { if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'" || ch === '`') quote = ch;
      else if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      else if (ch === '>' && depth === 0) break;
    }
    tags.push({ tag: m[1], attrs: text.slice(m.index + m[0].length, i), line: text.slice(0, m.index).split('\n').length });
  }
  return tags;
};

/** Where the button is defined: the sticker, and the icon sticker's holo face. */
export const BUTTON_SOURCES = new Set(['src/styles/components/_button.scss', 'src/styles/components/_holo-sticker.scss']);

/**
 * The button system's rules (16 Dec 2026): one .btn, defined in _button.scss and
 * compiled to /system/button.css for the pages outside the app. A rule elsewhere
 * that changes how a .btn looks (its height, padding, fill, edge, label, shadow
 * or peel) is a second button (BTN001). Placing one (width, gap, margin,
 * alignment) is composition, and excluding it, as a reset's :where(:not(.btn))
 * does, is fine. Every .btn names its variant (BTN002). ↗ means a new tab or
 * another site (BTN003, reported, not blocking).
 */
const BUTTON_LOOK = /^(?:height|min-height|max-height|padding(?:-[a-z]+)?|background(?:-[a-z]+)?|border(?:-[a-z]+)*|color|font(?:-[a-z]+)?|letter-spacing|text-transform|box-shadow|outline(?:-[a-z]+)?|filter|clip-path|--peel(?:-[a-z]+)?|--cut|--h)$/;
export const checkButtons = (text, file = '') => {
  const findings = [];
  const add = (code, line, found, suggestion) => findings.push({ code, line, found, suggestion, rule: CODES[code] });
  const style = /\.(s?css)$/.test(file);
  const lines = text.split('\n');
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line || /^(?:\/\/|\*|\/\*)/.test(line)) return;
    if (style && !BUTTON_SOURCES.has(file) && line.includes('{')) {
      const selector = line.slice(0, line.indexOf('{')).replace(/:(?:not|where)\((?:[^()]|\([^()]*\))*\)/g, '');
      const hit = selector.match(/\.btn(?:--[a-z0-9-]+)?(?![\w-])/);
      if (hit && !selector.trim().startsWith('@')) {
        // the block's own declarations, up to its first closing brace
        let body = raw.slice(raw.indexOf('{') + 1);
        for (let j = i + 1; !body.includes('}') && j < lines.length; j += 1) body += `\n${lines[j]}`;
        const looks = [...body.slice(0, body.indexOf('}') + 1 || undefined).matchAll(/([a-z-]+)\s*:(?!:)/g)].map((m) => m[1]).filter((prop) => BUTTON_LOOK.test(prop));
        if (looks.length) add('BTN001', i + 1, `${hit[0]} { ${looks.join(', ')} }`, 'Use the .btn variants and sizes as they are. A new variant or size goes in src/styles/components/_button.scss, so every page gets it.');
      }
    }
    if (/\.tsx$/.test(file)) {
      for (const m of raw.matchAll(/className=(?:"([^"]*)"|'([^']*)')/g)) {
        const words = (m[1] ?? m[2]).split(/\s+/);
        if (words.includes('btn') && !words.some((w) => /^btn--(?:primary|secondary|icon)$/.test(w))) {
          add('BTN002', i + 1, m[1] ?? m[2], 'Name the variant: btn--primary (one per section) or btn--secondary, with a size (btn--lg, btn--md, btn--sm).');
        }
      }
      if (raw.includes('↗') && /(?:\bto=|href=["'{]+\/)/.test(raw) && !/_blank/.test(raw)) {
        add('BTN003', i + 1, '↗', 'Use → for a page on this site. ↗ is for a new tab or another site.');
      }
    }
  });
  return findings;
};

/**
 * The overlay rules (DESIGN.md, Overlays, 26 Dec 2026): every ::backdrop is the
 * one dim, $color-overlay-dim, with no blur (OVL001). Its opacity, transition
 * and animation are the overlay's own business.
 */
export const checkOverlays = (text) => {
  const findings = [];
  const lines = text.split('\n');
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line.includes('::backdrop') || !line.includes('{') || /^(?:\/\/|\*|\/\*)/.test(line)) return;
    let body = raw.slice(raw.indexOf('{', raw.lastIndexOf('::backdrop')) + 1);
    for (let j = i + 1; !body.includes('}') && j < lines.length; j += 1) body += `\n${lines[j]}`;
    for (const [, prop, value] of body.slice(0, body.indexOf('}') + 1 || undefined).matchAll(/(?:^|[\s;{])((?:-webkit-)?backdrop-filter|background(?:-color)?)\s*:\s*([^;}]+)/g)) {
      const own = prop.endsWith('filter') ? value.trim() !== 'none' : !value.includes('$color-overlay-dim');
      if (own) findings.push({ code: 'OVL001', line: i + 1, found: `::backdrop { ${prop}: ${value.trim()} }`, suggestion: 'Use $color-overlay-dim and no blur, so every overlay sets the page aside the same way.', rule: CODES.OVL001 });
    }
  });
  return findings;
};

export const checkA11y = (text) => {
  const findings = [];
  const add = (code, line, found, suggestion) => findings.push({ code, line, found, suggestion, rule: CODES[code] });
  for (const { tag, attrs, line } of jsxTags(text, ['img', 'a', 'div', 'span', 'button', 'section', 'li'])) {
    if (tag === 'img' && !/\balt=/.test(attrs)) add('A11Y001', line, '<img> without alt', 'Add alt text, or alt="" if the image is decorative.');
    if (/target=["'{]?_blank/.test(attrs) && !/\brel=/.test(attrs)) add('A11Y002', line, 'target="_blank" without rel', 'Add rel="noopener noreferrer".');
    const tab = attrs.match(/tabIndex=\{?["']?([1-9]\d*)/);
    if (tab) add('A11Y003', line, `tabIndex=${tab[1]}`, 'Positive tabIndex breaks the reading order. Use 0 or -1.');
    if ((tag === 'div' || tag === 'span') && /\bonClick=/.test(attrs) && !/\brole=/.test(attrs)) add('A11Y004', line, `onClick on a ${tag}`, 'Use a <button>, or give it a role, tabIndex and key handling.');
  }
  return findings;
};
