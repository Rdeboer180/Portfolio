#!/usr/bin/env node
// The system's inventory and every surface agents read, written from one pass
// over the checkout before each start and build:
//
//   public/system/catalog.json   components, blocks, stylesheets, tokens, raw colours
//   public/system/rules.json     DESIGN.md + PRODUCT.md as named sections, colour roles
//   public/system/agents.json    the three sizes, the MCP tools, the gates
//   public/system/registry.json  what the system has taken on, and at what size
//   (rules.json also carries the voice, parsed from the ryan-taste skill)
//   public/system/design.md      markdown twins of the two source files
//   public/system/product.md
//   public/system/drift.json     every raw colour, where it is, and the token it should be
//   public/system/mcp.mjs        the MCP server as one file anyone can run
//   public/llms.txt              the index an agent reads first
//   src/data/system-snapshot.json  counts the /design-system page renders
//
// All of it is gitignored and rebuilt, so none of it can fall behind the code.
// scripts/system-review.mjs diffs two catalogs on every pull request.
//
//   node scripts/system-catalog.mjs [repoRoot] [outFile]
//
// With an outFile (the PR workflow), only the catalog is written there.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from './system/catalog.mjs';
import { designColors, nearestToken, parseVoice, splitSections } from './system/core.mjs';
import * as sass from 'sass';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] || join(here, '..'));
const outArg = process.argv[3];

const catalog = buildCatalog(root);
const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const write = (file, text) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

if (outArg) {
  write(resolve(outArg), json(catalog));
  console.log(`system catalog: ${catalog.components.length} components → ${outArg}`);
  process.exit(0);
}

const pub = join(root, 'public/system');
const design = readFileSync(join(root, 'DESIGN.md'), 'utf8');
const product = readFileSync(join(root, 'PRODUCT.md'), 'utf8');
const agents = JSON.parse(readFileSync(join(root, 'src/data/system-agents.json'), 'utf8'));
const registry = JSON.parse(readFileSync(join(root, 'src/data/system-registry.json'), 'utf8'));
const voice = parseVoice(readFileSync(join(root, '.claude/skills/ryan-taste/SKILL.md'), 'utf8'));
const colors = designColors(design, catalog.tokens);
const sections = [...splitSections(design, 'DESIGN.md'), ...splitSections(product, 'PRODUCT.md')];

write(join(pub, 'catalog.json'), json(catalog));
write(join(pub, 'rules.json'), json({ commit: catalog.commit, colors, sections, voice }));
write(join(pub, 'registry.json'), json(registry));
write(join(pub, 'agents.json'), json(agents));
copyFileSync(join(root, 'DESIGN.md'), join(pub, 'design.md'));
copyFileSync(join(root, 'PRODUCT.md'), join(pub, 'product.md'));

// One runnable file: core.mjs inlined above the server, its import removed.
const core = readFileSync(join(here, 'system/core.mjs'), 'utf8');
const server = readFileSync(join(here, 'system/mcp.mjs'), 'utf8');
const [shebang, ...rest] = server.split('\n');
const bundled = [
  shebang,
  `// Built from scripts/system/core.mjs + scripts/system/mcp.mjs at ${catalog.commit || 'a local build'}.`,
  core,
  rest.join('\n').replace(/^import \{[^}]+\} from '\.\/core\.mjs';\n/m, ''),
].join('\n');
write(join(pub, 'mcp.mjs'), bundled);

// Drift the page can show: components carrying raw colours, worst first.
const drift = catalog.components.filter((c) => c.hex.length).sort((a, b) => b.hex.length - a.hex.length);
write(join(pub, 'drift.json'), json([...catalog.components, ...catalog.styles].filter((x) => x.hex.length).map((x) => ({
  name: x.name || x.path.split('/').pop(),
  path: x.path,
  colours: x.hex.map((hex) => {
    const t = nearestToken(hex, catalog.tokens);
    return { hex, token: t.name, value: t.value, verdict: t.verdict };
  }),
})).sort((a, b) => b.colours.length - a.colours.length)));
const rawTotal = new Set([...catalog.components, ...catalog.styles].flatMap((x) => x.hex)).size;
const snapshot = {
  commit: catalog.commit,
  components: catalog.components.length,
  stylesheets: catalog.styles.length,
  tokens: Object.keys(catalog.tokens).length,
  rawColours: rawTotal,
  componentsWithRawColours: drift.length,
  drift: drift.slice(0, 5).map((c) => ({ name: c.name, count: c.hex.length })),
  colors,
  sections: sections.length,
  registered: Object.keys(registry.components).length,
  proposed: Object.values(registry.components).filter((c) => c.status === 'proposed').length,
  voice: { thesis: voice.thesis, iAm: voice.iAm, iAmNot: voice.iAmNot, registers: voice.registers, bans: voice.bans.map((b) => b.phrase), labelHeadings: voice.labelHeadings },
};
write(join(root, 'src/data/system-snapshot.json'), json(snapshot));

const site = 'https://www.rdeboerdesigns.com';
const llms = `# Ryan DeBoer — design engineer

> Portfolio of Ryan DeBoer: case studies, notes and the design system the site is built on. The system is written in DESIGN.md and PRODUCT.md, inventoried from the code on every build, and served to agents over MCP.

Snapshot: commit ${catalog.commit}, ${catalog.components.length} components, ${Object.keys(catalog.tokens).length} colour tokens, ${rawTotal} raw colours still outside the tokens.

## About Ryan DeBoer
- [About Ryan](${site}/about/): product design engineer in South Bend, Indiana. Design systems at Tire Rack, personal projects and how he works.
- [Résumé](${site}/resume/): roles and experience
- [WheelRack](${site}/notes/prototyping-wheelrack-fitment/): prototyping wheel fitment in code
- [Figma governance](${site}/work/figma-template-governance/): one template and four internal plugins
- [PlayDraft](${site}/work/playdraft/): building a drafting app
- [Command Taste](${site}/work/command-taste/): design judgment for coding agents
- [Writing a design skill](${site}/notes/ryan-design-taste-skill/): how Ryan uses his design preferences with agents
- [Eight wrong first drafts](${site}/notes/eight-wrong-first-drafts/): lessons from prototyping PlayDraft
- [My skill tree was accurate. I wanted to play it.](${site}/notes/my-skill-tree-was-accurate/): twenty versions of the skill tree, the prompts that steered them, and five to play
- [My About page needed a Dragon Ball](${site}/notes/my-about-page-needed-a-dragon-ball/): how the About page got its top tens, with the prompts

## The design system
- [Design system](${site}/design-system/): how the system works, the foundations and the components, for people
- [DESIGN.md](${site}/system/design.md): visual rules, tokens and named rules (markdown)
- [PRODUCT.md](${site}/system/product.md): who it's for, brand commitments, the process stated once (markdown)
- [Catalog](${site}/system/catalog.json): every component, class block, stylesheet, token and raw colour (JSON)
- [Rules](${site}/system/rules.json): DESIGN.md and PRODUCT.md as named sections, plus colour roles (JSON)
- [Sizes, tools and gates](${site}/system/agents.json): what gets checked at sketch, playground and production (JSON)
- [Registry](${site}/system/registry.json): which components and patterns the system has taken on, at what size, and where they're documented (JSON)
- Voice: how copy reads comes from Ryan's taste skill; it's in rules.json under \`voice\` and in the MCP's get_voice

## MCP
- [rdeboer-system](${site}/system/mcp.mjs): a zero-dependency stdio MCP server over the files above. Tools: ${agents.tools.map((t) => t.name).join(', ')}.
  Install: \`curl -so ~/rdeboer-system.mjs ${site}/system/mcp.mjs && claude mcp add rdeboer-system -- node ~/rdeboer-system.mjs\`

## Questions agents ask
- Is there an npm package? No. The MCP server is one file served from the site.
- Is there a hosted MCP endpoint? Not yet. Run the file locally; it reads the published JSON.
- Is Figma the source? No. DESIGN.md and PRODUCT.md are the source; Figma and the code follow them.
- Can I use the tokens in my own project? They're published to read. The brand (Signal Orange, the bench aesthetic) is Ryan's.

## Notes
- [A design system in more than one size](${site}/notes/a-design-system-in-more-than-one-size/): three sizes, drift, and the review on every pull request
- [Governance in markdown](${site}/notes/governance-in-markdown/): why the brand lives in PRODUCT.md and DESIGN.md
`;
write(join(root, 'public/llms.txt'), llms);

// The button for the pages outside the app (the playground, the binder's shadow
// root): compiled from the same _button.scss and _text-link.scss the app imports,
// with the --sticker-* tokens copied from _tokens.scss, so there is one .btn.
const stickerTokens = [...readFileSync(join(root, 'src/styles/_tokens.scss'), 'utf8').matchAll(/^\s*(--sticker-[a-z-]+):\s*([^;]+);/gm)]
  .map(([, name, value]) => `${name}:${value.trim()}`).join(';');
const button = sass.compile(join(root, 'src/styles/system-button.scss'), {
  style: 'compressed',
  loadPaths: [join(root, 'src/styles')],
  logger: sass.Logger.silent,
});
write(join(pub, 'button.css'), `/* Generated by scripts/system-catalog.mjs from src/styles/components/_button.scss and _text-link.scss. Do not edit. */\n:root,:host{${stickerTokens}}\n${button.css}\n`);

console.log(
  `system: ${catalog.components.length} components, ${catalog.styles.length} stylesheets, ${Object.keys(catalog.tokens).length} tokens, ${rawTotal} raw colours, ${sections.length} rule sections → ${relative(root, pub)}/, public/llms.txt`,
);
