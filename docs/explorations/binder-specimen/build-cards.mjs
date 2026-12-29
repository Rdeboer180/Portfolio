// Card data for the binder specimen, from the real project data and the
// chosen hero set. A public card's back is its study's intro video, and the
// fly-out it opens into carries the study's own opening copy.
//
//   node docs/explorations/binder-specimen/build-cards.mjs [heroFolder]
//
// Writes cards.js (window.BINDER_CARDS) and puts each card's hero in heroes/.
// Order is orderedProjects(), i.e. WORK_ORDER. Protected studies carry their
// back and panel too, marked locked: the page keeps them shut until the
// site's shared password opens them, the way the site's own courtesy gate
// does, and the site already ships all of this in its bundle.
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');
const require = createRequire(import.meta.url);
const ts = require(join(repo, 'node_modules/typescript'));

const heroDir = process.argv[2]
  ?? join(repo, 'plans/new/CardConceptHeros/Ryan_DeBoer_Case_Study_Preview_Graphics_Final');

// projects.ts has no imports, so it transpiles and evaluates on its own.
const source = readFileSync(join(repo, 'src/data/projects.ts'), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 },
}).outputText;
const mod = { exports: {} };
new Function('module', 'exports', 'require', js)(mod, mod.exports, require);
const P = mod.exports;

const manifest = JSON.parse(readFileSync(join(heroDir, 'manifest.json'), 'utf8'));
const heroBySlug = new Map(manifest.map((entry) => [entry.slug, entry]));

// Where each hero comes from, first match wins:
//   1. hero-overrides/<slug>.(webp|png|jpg), for a one-off file Ryan hands over;
//   2. the newest artwork/<slug>-preview-v<n>.png, the source Ryan named;
//   3. the manifest's web/ copy, which went stale for AEM and Seasonal content.
// PNGs become JPEGs through macOS sips to keep the page light; elsewhere the
// PNG is copied as it is.
const OVERRIDE_DIR = join(here, 'hero-overrides');
const overrideFor = (slug) => (slug === 'command-taste' ? CT_HERO : null) ?? ['webp', 'png', 'jpg'].map((ext) => join(OVERRIDE_DIR, `${slug}.${ext}`)).find((p) => existsSync(p));
const artworkFor = (slug) => {
  const dir = join(heroDir, 'artwork');
  const versions = readdirSync(dir)
    .map((f) => ({ f, m: f.match(new RegExp(`^${slug}-preview-v(\\d+)\\.png$`)) }))
    .filter((x) => x.m)
    .sort((a, b) => Number(b.m[1]) - Number(a.m[1]));
  return versions.length ? { file: join(dir, versions[0].f), version: Number(versions[0].m[1]) } : null;
};
const placeHero = (src, slug) => {
  if (src.endsWith('.png')) {
    const out = join(here, 'heroes', `${slug}.jpg`);
    const run = spawnSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', src, '--out', out], { encoding: 'utf8' });
    if (run.status === 0 && existsSync(out)) return `${slug}.jpg`;
  }
  const name = `${slug}${extname(src)}`;
  copyFileSync(src, join(here, 'heroes', name));
  return name;
};
// The manifest's alt text still describes the older AEM and Seasonal images.
// Command Taste's hero was the study's letterpress brain (Ryan's pick, 14 Dec
// 2026). Trying "The Shortcut" (16 Dec): the ⌘⇧T keycaps in front of the brain
// card. The study keeps the letterpress brain. It has no manifest entry.
const CT_HERO = join(repo, 'public/images/work/command-taste/shortcut-keys.jpg');

const CURRENT_ALT = {
  'command-taste': 'Three keycaps, Command, Shift and an orange T, in front of a cream card with the contour brain beside three saved clips: a mountain picture, a T for text and colour swatches.',
  loopstack: 'LoopStack dashboard tiles on a green tray: glucose now, time in range, variability, daily glucose, meal history, the week’s glucose pattern and a care-team review in progress.',
  'aem-component-system': 'An AEM teaser hero on clear acetate sheets, held in a red Figma MCP clamp, its seven parts numbered beside a panel of components and tokens.',
  'aem-retail-redesign': 'An AEM page editor open on a homepage hero, with its style options, a site-structure map and the button component states.',
  'seasonal-content-system': 'Standard and winter phone homepages beside the AEM folder of winter hero fragments.',
  'design-enablement': 'A laptop open on a published Tire Rack tire test page, beside the tr-tire-tests MCP workflow (read documents, build in stage, independent QA, human review) and the Hero Crop Simulator at desktop and mobile widths.',
};

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// Every header holds two lines: a one-line title over its subtitle, or a
// title alone that may wrap. That keeps the art windows level across a row.
const titleSize = (title, subtitle) => {
  if (!subtitle) return 'w';
  return title.length <= 12 ? 'l' : title.length <= 18 ? 'm' : 'n';
};
// A value may wrap between words, never inside "4–5/day" or "Owner-managed".
const joinValue = (value) => value.replace(/(\S)([–\-/])(?=\S)/g, '$1⁠$2⁠');
const stat = (metric) => ({ value: joinValue(metric.value), label: cap(metric.label) });

// The three results on a card's front. The figure is three characters at most, its
// unit and any "up to" go in the label (Ryan, 28 December 2026), and each one is
// stated in the study it opens, with its window or estimate beside it.
const CARD_ROWS = {
  wheelrack: [{ value: '12', label: 'Retail partners on the platform, up from 6' }, { value: '50+', label: 'Components on 200+ design tokens' }, { value: '~4', label: 'Months to build the design system' }],
  playdraft: [{ value: '1', label: 'Designer from first logo to the App Store' }, { value: '12', label: 'Weeks from first logo sketch to TestFlight' }, { value: '133', label: 'Components across 59 screens' }],
  'aem-component-system': [{ value: '3', label: 'Weeks with Claude Code, was 4 months by hand' }, { value: '44', label: 'Component sets, 23 linked to code' }, { value: '129', label: 'Variables that share the CSS names' }],
  loopstack: [{ value: '90', label: 'Days of real glucose history behind it' }, { value: '3–4', label: 'Weeks from concept to working build' }, { value: '0', label: 'Dosing directives in the app' }],
  'design-enablement': [{ value: '40+', label: 'Hours of routine work saved a month, my estimate' }, { value: '1', label: 'Steps to check a photo crop, was 3' }, { value: '0', label: 'Serious errors on the pilot page' }],
  'command-taste': [{ value: '1', label: 'Weeks from first commit to TestFlight' }, { value: '185', label: 'Built-in clues for sorting a save' }, { value: '33', label: 'Design checks, from voice to type' }],
  'tire-categories': [{ value: '50%', label: 'Conversion lift at the top end, vs. prior month' }, { value: '5×', label: 'Search entries at the top end, up 400%' }, { value: '30+', label: 'Category pages live in about 2 months' }],
  'aem-retail-redesign': [{ value: '60%', label: 'Faster page loads, WebPageTest' }, { value: '10+', label: 'Shared components in production' }, { value: '3', label: 'Homepage concepts with a hypothesis' }],
  'bolus-binder': [{ value: '1', label: 'Clinic sites live on the brand, since July' }, { value: '5', label: 'Dr. Huber recordings, the source for new copy' }, { value: '12', label: 'Color tokens in the design system' }],
  'landing-pages': [{ value: '1–2', label: 'Weeks per complex page, was about a month' }, { value: '50+', label: 'Landing pages I designed and built' }, { value: '2', label: 'Junior designers building on it, I review' }],
  'figma-template-governance': [{ value: '15+', label: 'Designers it is built for' }, { value: '4', label: 'Internal Figma plugins' }],
  'overscroll-tactics': [{ value: '~3', label: 'Weeks from mark to shipped intro' }, { value: '2', label: 'Places it ships: web and PlayDraft' }, { value: '~2', label: 'Seconds for the intro, once per cold launch' }],
  heatherwood: [{ value: '4–5', label: 'Inquiries a day, was 3–4 a month, rough count' }, { value: '0', label: 'Agencies needed, the owner runs it' }, { value: '~4', label: 'Months from first meeting to brand and site' }],
};
const rowsFor = (project) => {
  const rows = CARD_ROWS[project.slug];
  if (!rows) throw new Error(`build-cards: ${project.slug} needs its results in CARD_ROWS`);
  const long = rows.find((r) => [...r.value].length > 3);
  if (long) throw new Error(`build-cards: "${long.value}" on ${project.slug} is over three characters; put the unit in its label`);
  return rows;
};
// and a card's name, where the study's card title says more than Ryan wants
const CARD_TITLE = { 'landing-pages': 'AEM Landing Governance' };
// and its subtitle, where the study's is too long for one 12px line (about 24 characters)
const CARD_SUBTITLE = {
  wheelrack: 'Design system to product',
  'aem-component-system': 'One name, Figma to code',
  'command-taste': 'A clipboard that learns',
  'bolus-binder': 'Brand system and app',
};
// and a card's footer, where the study's eyebrow isn't what the card should say
// (the ⌘ Taste study keeps "Personal product"; Ryan, 16 Dec 2026)
const CARD_CATEGORY = { 'command-taste': 'Product design' };
// and the spine's disciplines: WheelRack was a full design-system build, so
// it is filed under System Design too, where work order puts it first. The
// site's groups (src/data/projects.ts) still say product only.
const CARD_GROUPS = { wheelrack: ['product', 'systems'] };
const groupsFor = (project) => CARD_GROUPS[project.slug] ?? project.groups ?? [];

const SITE = 'https://www.rdeboerdesigns.com';
const playdraftJson = JSON.parse(readFileSync(join(repo, 'src/data/playdraft.json'), 'utf8'));

/** Pixel size of a local image, through macOS sips; null elsewhere. */
const imageSize = (file) => {
  const run = spawnSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  const w = run.stdout?.match(/pixelWidth: (\d+)/); const h = run.stdout?.match(/pixelHeight: (\d+)/);
  return w && h ? { width: Number(w[1]), height: Number(h[1]) } : null;
};

// The card's back is a portrait window on the intro's first frame. focus is
// where that window sits across the frame (object-position x), chosen so the
// back shows the frame's subject rather than an empty middle.
const BACK_FOCUS = {
  playdraft: 0.93,            // the Packs phone, right of the title
  loopstack: 0.5,             // the logo
  'bolus-binder': 0.5,        // the middle phone
  'overscroll-tactics': 0.41, // the head
  heatherwood: 0.08,          // the WordPress sidebar beside the page list
  // the protected studies, shown once unlocked
  wheelrack: 0.75,            // the wheel visualizer and the car
  'aem-component-system': 0.5, // the MCP clamp art, centred
  'aem-retail-redesign': 0.5,  // the Shop by Vehicle sheet
  'tire-categories': 0.5,     // the reel's poster: the Performance modal, centred
  'design-enablement': 0.55,  // the crop simulator's previews
  'figma-template-governance': 0.5, // the Tools panel
  'landing-pages': 0.5,       // the middle deal tile
  'seasonal-content-system': 0.25,  // the two phones in front of the laptop
};

// Where in its video each intro's poster was taken, in seconds. The fold is
// cut from the poster, so the video starts on that frame when it takes over
// rather than jumping back to its first. Found by comparing every frame with
// the poster (96×54 grayscale, least squared error); each lies inside a run of
// frames that match it, so a seek that lands a frame early or late still matches.
const POSTER_AT = {
  playdraft: 1.4,             // held from about 0.6s (30fps since the Oct 24 re-encode); its first frame is dark
  'bolus-binder': 2.3,        // the finished T1D Hub mark, before the plate fades into the app
  'seasonal-content-system': 3.5, // all three pages in winter; the split later draws dividers through the phones
  loopstack: 1.1,             // frames 30–46 of 30fps
  'overscroll-tactics': 2.56, // frames 58–92 of 25fps, the held last pose
  heatherwood: 0.6,           // frames 9–49 of 30fps
  // the protected studies' loops open from black; their posters are the
  // first lit frame (none matches exactly, nearest at 12 of 24fps)
  'tire-categories': 3.6,    // the reel's Performance modal with its chart built (keyframe there)
  'design-enablement': 6.9,    // the tools reel's held QA state (6.3–7.2s), with a keyframe there
  'landing-pages': 2.0,      // held from 0.8s; at 0.5s only one frame matched the poster, mid-fade
  'aem-component-system': 2.8, // the MCP reel's opening title, set on the canvas, held 1.2–3.6s
};

/** The video the study's fly-out opens on: its reel, or the cover loop ProjectPreview plays;
 *  a study with neither opens on its overview's opening image, held still. */
const introFor = (project) => {
  const reel = project.featuredReel;
  const src = (reel?.src ?? project.featuredVideo ?? '').split('?')[0];
  if (!src) {
    const still = project.overview?.opening;
    if (!still?.src || still.isVideo) return null;
    const file = still.src.split('?')[0];
    if (!existsSync(join(repo, 'public', file))) throw new Error(`Missing intro image ${file}`);
    const size = imageSize(join(repo, 'public', file)) ?? { width: 16, height: 9 };
    return {
      src: null,
      poster: `../../../public${file}`,
      captions: null,
      caption: still.caption ?? '',
      alt: still.alt ?? `${project.title} preview`,
      frame: 'preview',
      focus: BACK_FOCUS[project.slug] ?? 0.5,
      posterAt: 0,
      width: size.width,
      height: size.height,
    };
  }
  const poster = reel?.poster ?? src.replace(/\.mp4$/, '-poster.jpg');
  for (const f of [src, poster]) if (!existsSync(join(repo, 'public', f.split('?')[0]))) throw new Error(`Missing intro media ${f}`);
  const size = imageSize(join(repo, 'public', poster)) ?? { width: 16, height: 9 };
  return {
    src: `../../../public${src}`,
    poster: `../../../public${poster}`,
    captions: reel?.captions ? `../../../public${reel.captions}` : null,
    caption: reel?.caption ?? '',
    alt: reel?.alt ?? `${project.title} preview`,
    // the reel plays square-cornered on dark; a cover loop sits in a 10px frame
    frame: reel ? 'reel' : 'preview',
    focus: BACK_FOCUS[project.slug] ?? 0.5,
    posterAt: POSTER_AT[project.slug] ?? 0,
    width: size.width,
    height: size.height,
  };
};

/** One of the study's own images or loops, as ProjectOverview's OverviewMedia shows it. */
const mediaFor = (img) => {
  if (!img?.src || img.isOverlay) return null;
  const file = (p) => join(repo, 'public', p.split('?')[0]);
  for (const p of [img.src, img.videoPoster, img.displaySrc].filter(Boolean)) {
    if (!existsSync(file(p))) throw new Error(`Missing study media ${p}`);
  }
  const sized = img.isVideo ? img.videoPoster : img.displaySrc ?? img.src;
  const size = sized ? imageSize(file(sized)) : null;
  const local = (p) => (p ? `../../../public${p}` : null);
  return {
    src: local(img.src),
    display: local(img.displaySrc),
    poster: local(img.videoPoster),
    video: Boolean(img.isVideo),
    frame: img.frame ?? null,
    crop: img.crop ?? null,
    alt: img.alt ?? '',
    caption: img.caption ?? '',
    width: size?.width ?? null,
    height: size?.height ?? null,
  };
};
const mediaList = (list) => (list ?? []).filter(Boolean).map(mediaFor).filter(Boolean);

/** The fly-out's opening, from the same fields ProjectOverview reads. */
const panelFor = (project) => {
  const o = project.overview;
  const walkthrough = project.featuredVideo || project.featuredReel || o.opening?.isVideo ? 'Walkthrough' : 'Project evidence';
  const links = project.slug === 'playdraft'
    ? [{ label: 'Get PlayDraft for iPhone', url: playdraftJson.appStoreUrl }]
    : (project.outcomeLiveLinks ?? []).slice(0, 2).map((l) => ({ label: l.label, url: l.url.startsWith('/') ? `${SITE}${l.url}` : l.url }));
  return {
    eyebrow: `${o.category ?? (project.stream === 'professional' ? 'Professional work' : 'Independent work')} · ${project.year}`,
    title: o.title,
    status: o.status,
    role: o.role ?? project.role,
    nav: [walkthrough, 'Decisions', 'Outcome'],
    links,
    tools: project.tools ?? [],
    context: project.context ?? '',
    // what the project set out to solve, as the full study's Problem section has it
    problemPunch: project.problemPunch ?? '',
    problem: project.problem ?? [],
    deck: o.deck ?? '',
    ownership: o.ownership ?? '',
    // the study's own media, where the live overview puts it
    evidence: mediaList(o.evidence),
    decisions: (o.decisions ?? []).map((d) => ({
      title: d.title,
      body: d.body,
      link: d.bodyLink ? { text: d.bodyLink.text, url: d.bodyLink.to.startsWith('/') ? `${SITE}${d.bodyLink.to}` : d.bodyLink.to } : null,
      image: mediaFor(d.image),
      images: mediaList(d.images),
      wide: mediaFor(d.wide),
      artboards: mediaList(d.artboards),
      gallery: mediaList(d.gallery),
      points: d.points ?? [],
      quote: d.quote ?? null,
    })),
    outcomeMetric: o.outcomeMetric ?? null,
    outcome: o.outcome ?? '',
    outcomeImages: mediaList(o.outcomeImages),
    href: `${SITE}/work/${project.slug}/`,
  };
};

const GROUP_LABEL = { product: 'Product design', systems: 'System design', aem: 'AEM', client: 'Client site' };
// The badge at a card's top right names what kind of thing the work is, not
// its discipline (the spine's tabs file by discipline). Ryan's four types,
// 21 October 2026; every card must have one.
const TYPE = {
  wheelrack: 'web', playdraft: 'mobile', 'aem-component-system': 'aem', 'aem-retail-redesign': 'aem', 'tire-categories': 'aem',
  loopstack: 'mobile', 'design-enablement': 'tools', 'figma-template-governance': 'tools',
  'landing-pages': 'aem', 'seasonal-content-system': 'aem', 'bolus-binder': 'mobile',
  'overscroll-tactics': 'web', heatherwood: 'web',
  'command-taste': 'mac', // a Mac app first, opened with ⌘⇧T (Ryan, 16 Dec 2026: the Shortcut card)
};
const TYPE_LABEL = { web: 'Web', mobile: 'Mobile app', mac: 'macOS app', aem: 'AEM', tools: 'Internal tools' };

// Each card's hue comes from its hero: the strongest saturated hue measured
// in the image, moved to the hero's second hue only where two neighbours on a
// page would otherwise match. s scales how much colour the silver takes.
const THEME = {
  wheelrack: { h: 35, s: 0.8 },                   // the amber and orange palette rows
  playdraft: { h: 310, s: 0.8 },                  // Psychic, after the Espeon card: pink to lilac (Ryan, 23 Oct)
  'aem-component-system': { h: 4, s: 0.9 },       // the header red
  'aem-retail-redesign': { h: 215, s: 0.3 },      // second hue, the editor's steel; red stays the system's
  'tire-categories': { h: 350, s: 0.9 },          // the category page's red
  loopstack: { h: 128, s: 0.85 },                 // the chart green
  'design-enablement': { h: 205, s: 0.8 },        // second hue; amber would repeat WheelRack
  'figma-template-governance': { h: 35, s: 0.35 }, // the same paper as Overscroll Tactics (Ryan, 23 Oct)
  'landing-pages': { h: 22, s: 1 },               // the sunset
  'seasonal-content-system': { h: 205, s: 0.85 }, // second hue, the snow; red would fill the row
  'bolus-binder': { h: 224, s: 0.8 },             // the nutrition rings
  'overscroll-tactics': { h: 35, s: 0.35 },       // the paper, nearly neutral
  heatherwood: { h: 85, s: 0.6 },                 // second hue, the sage ground
  'command-taste': { h: 22, s: 0.55 },            // the ⌘ centre's orange on cream paper (Ryan, 14 Dec; kept over charcoal, 16 Dec)
};

// A study split from another keeps that study's manifest entry (its own art
// comes from hero-overrides/): the AEM redesign was the AEM entry until 8 Dec 2026.
const HERO_FROM = { 'aem-retail-redesign': 'aem-component-system' };

// heroes/ is generated; clear it so a renamed or retired file never lingers.
rmSync(join(here, 'heroes'), { recursive: true, force: true });
mkdirSync(join(here, 'heroes'), { recursive: true });

// The binder holds twelve. Figma template gave its sleeve to Command Taste
// (Ryan, 14 Dec 2026); the study itself stays on the site.
const OFF_BINDER = new Set(['figma-template-governance']);
/** A locked study's words say "my employer", as its page does; this file is public. */
const noName = (value) => JSON.parse(JSON.stringify(value)
  .replace(/Tire Rack/g, (_, at, all) => (/("|[.!?] )$/.test(all.slice(0, at)) ? 'My employer' : 'my employer'))
  .replace(/ on tirerack\.com/g, ' on my employer’s site'));
const unnamed = (panel) => noName({ ...panel, links: panel.links.filter((l) => !/tirerack\.com/.test(l.url)) });
const cards = P.orderedProjects().filter((project) => !OFF_BINDER.has(project.slug)).map((project, i) => {
  const locked = project.stream === 'professional';
  const hero = heroBySlug.get(HERO_FROM[project.slug] ?? project.slug);
  const override = overrideFor(project.slug);
  if (!hero && !override) throw new Error(`No hero in the manifest for ${project.slug}`);
  const artwork = override ? null : artworkFor(project.slug);
  const heroFile = override ?? artwork?.file ?? join(heroDir, hero.web);
  const heroName = placeHero(heroFile, project.slug);
  const heroSource = override ? 'supplied file' : artwork ? `artwork v${artwork.version}` : 'web copy';
  const alt = CURRENT_ALT[project.slug] ?? hero?.alt ?? '';

  const [title, studySubtitle = ''] = (CARD_TITLE[project.slug] ?? P.cardTitleFor(project)).split(/:\s+/);
  const subtitle = CARD_SUBTITLE[project.slug] ?? studySubtitle;
  const titleClass = titleSize(title, subtitle);
  const group = groupsFor(project)[0] ?? 'client';
  if (!TYPE[project.slug]) throw new Error(`build-cards: ${project.slug} has no project type (TYPE)`);
  // Locked studies never name the client; the manifest's alt text sometimes does.
  const heroAlt = locked ? alt.replace(/Tire Rack('s)?\s/g, '') : alt;

  const card = {
    slug: project.slug,
    index: String(i + 1).padStart(2, '0'),
    title,
    subtitle,
    titleSize: titleClass,
    locked,
    group,
    groupLabel: GROUP_LABEL[group],
    type: TYPE[project.slug],
    typeLabel: TYPE_LABEL[TYPE[project.slug]],
    groups: groupsFor(project),   // the disciplines the spine's tabs filter by
    theme: THEME[project.slug] ?? { h: 215, s: 0 },
    hero: `heroes/${heroName}`,
    heroAlt,
    heroSource,
    stats: rowsFor(project).map(stat),
    year: P.yearSpanFor(project),
    category: CARD_CATEGORY[project.slug] ?? project.overview?.category ?? project.clientLabel ?? '',
  };

  const intro = introFor(project);
  if (intro) card.back = { intro: locked ? noName(intro) : intro };
  card.panel = locked ? unnamed(panelFor(project)) : panelFor(project);
  return card;
});

// The site's courtesy gate, from its one source of truth (src/utils/unlock.ts):
// the SHA-256 of the shareable password and the storage keys the unlock is
// kept under. The page checks the password the way the site does; the
// private password's hash lives in .env.local and never comes here.
const unlockSource = readFileSync(join(repo, 'src/utils/unlock.ts'), 'utf8');
const field = (re, what) => { const m = unlockSource.match(re); if (!m) throw new Error(`unlock.ts: no ${what}`); return m[1]; };
const unlock = {
  hash: field(/SHOW_WORK_HASH\s*=\s*\n?\s*'([0-9a-f]{64})'/, 'shared password hash'),
  key: field(/UNLOCK_KEY = '([^']+)'/, 'unlock key'),
  legacyKey: field(/LEGACY_SESSION_KEY = '([^']+)'/, 'legacy unlock key'),
};

const banner = `// Generated by build-cards.mjs from src/data/projects.ts, src/utils/unlock.ts and the hero manifest. Do not edit by hand.\n`;
writeFileSync(join(here, 'cards.js'), `${banner}window.BINDER_CARDS = ${JSON.stringify(cards, null, 2)};\nwindow.BINDER_UNLOCK = ${JSON.stringify(unlock)};\n`);
console.log(`wrote ${cards.length} cards; ${cards.filter((c) => c.locked).length} locked, ${cards.filter((c) => c.back).length} with backs`);
