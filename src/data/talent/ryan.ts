// ============================================
// Skill tree: Ryan's own tree (v7.3, 2026-12-26)
// 91 points: 4 per year for sixteen years, the bachelor's in graphic design
// (16, locked to Design and systems), the web minor (4, locked to Code), 5 for
// the hours outside the day job, and 2 for studying motion. Scored by the same rules the tree has
// always used; nothing here is hand-set except the card lines in
// RYAN_OVERRIDES and the notes in RYAN_NODE_NOTES.
//
// v7 reworked the Technical lane into five pairs, each crown grown out of its
// foundation (see trees.ts). v7.1 gives the code its due: Git 4 (twelve
// years), Automation 2, JavaScript 2, TypeScript 3, React 3 (WheelRack's
// foundation), React Native 3 and Production ownership 2. TypeScript and
// React Native are agent-built, and their notes say so. Research is 2 for the
// A/B tests and user studies run with the research team. The budget moved from
// 63 to 89 to hold it (economy.ts), and Prototyping, QA, Layout, HTML and CSS
// went back up rather than paying for the code.
//
// v7.2 levels it out, Ryan's numbers: Handoff 4, Storybook 2, Skills and
// plugins 4, CMS 5, QA and analytics 2, Internal tools 4, Governance 4,
// Research 3, Interaction 3, Motion 1. That is 8 more than the 89 the intake
// earns, so the code pays it back around its two gates (React needs
// TypeScript at 3, Production ownership needs React Native at 3): React 1,
// Production ownership 0, Git 3, Automation 1, JavaScript 1, CSS 2.
// Storybook at 2 drops Lossless Handoff and Systemsmith.
//
// v7.3 adds two motion skills to Dive, Ryan's call: Expressive motion, and Light
// and atmosphere (history.ts names them). Motion goes 1 to 3 and nothing pays
// for it, so the total goes 89 to 91.
// ============================================

import type { Allocation, Intake } from './types';

export const RYAN_INTAKE: Intake = {
  name: 'Ryan DeBoer',
  degree: 'bachelors',
  major: 'graphic',
  minor: 'web',
  years: 16,
  hours: 5,
  study: 2,
};

/**
 * Design and systems (35): Typography 5 / Layout 4 · Interaction 3 / Motion 3 ·
 * Tokens 5 / Components 4 · Accessibility 4 / Governance 4 · Research 3 / IA 0
 * Technical (37): Figma 5 / Prototyping 5 · Handoff 4 / Storybook 2 ·
 * Documentation 3 / Skills and plugins 4 · CMS 5 / QA and analytics 2 ·
 * AI tools 3 / Internal tools 4
 * Code (19): HTML 5 / CSS 2 · Git 3 / Automation 1 · JavaScript 1 /
 * Performance 0 · TypeScript 3 / React 1 · React Native 3 / Production
 * ownership 0
 */
export const RYAN_ALLOCATION: Allocation = {
  // Design and systems
  typography: 5,
  layout: 4,
  interaction: 3,
  motion: 3,
  tokens: 5,
  components: 4,
  accessibility: 4,
  governance: 4,
  research: 3,
  'information-architecture': 0,
  // Technical
  figma: 5,
  prototyping: 5,
  handoff: 4,
  storybook: 2,
  documentation: 3,
  'skills-and-plugins': 4,
  cms: 5,
  'qa-and-analytics': 2,
  'ai-tools': 3,
  'internal-tools': 4,
  // Code
  html: 5,
  css: 2,
  git: 3,
  automation: 1,
  javascript: 1,
  performance: 0,
  typescript: 3,
  react: 1,
  'react-native': 3,
  'production-ownership': 0,
};

/**
 * Ryan's own word on a skill, printed under the skill tree when the skill is
 * hovered or picked. `agent` marks code agents write while he directs and
 * reads it; the caption opens with "Agent-built" for it.
 */
export const RYAN_NODE_NOTES: Record<string, { note: string; agent?: boolean }> = {
  research: { note: 'I work with our research team on A/B tests and user studies for real customer feedback: building the questions, then tracking the feedback all the way through the build.' },
  motion: { note: 'I’m going deeper on motion: how it feels, and how light behaves.' },
  git: { note: 'Twelve years of it, from my own repos to the pull requests I open at Tire Rack every week.' },
  automation: { note: 'My pull request to our design-system skill automates new components and changes.' },
  javascript: { note: 'Thirteen years designing alongside engineers on platforms built largely in JavaScript.' },
  typescript: { agent: true, note: 'Agents write the TypeScript while I direct them, and I have learned to read the output.' },
  react: { note: 'React was the foundation of WheelRack. I learned the terminology and the codebase well enough to design, direct, and build within the system.' },
  'react-native': { agent: true, note: 'Agents wrote PlayDraft’s React Native while I directed them, and I have learned to read the output.' },
  css: { note: 'I write production Sass for our AEM components and ship it through pull requests.' },
  // The three below hold no points: the tree has 91, and the code's two gates
  // took the last of them. The work is real, so the card shows the work.
  'information-architecture': { note: 'On Tire Categories I put the comparison first and cut each category to three takeaways, for someone arriving straight from search.' },
  performance: { note: 'I worked with AEM engineers on 10+ reusable components. WebPageTest measured the pages loading 60% faster.' },
  'production-ownership': { note: 'PlayDraft, this portfolio, and Heatherwood went to production from my own builds, and I work through pull requests at Tire Rack every week.' },
};

/**
 * Where a skill shipped: the work a visitor can open from the skill's caption,
 * with one fact from that study's own copy. Drafted from projects.ts on
 * 9 November 2026 for Ryan to confirm; ryan.test.ts holds every link to a
 * real, visible page. A skill with nothing here prints nothing.
 */
export interface Proof {
  to: string;
  label: string;
  detail: string;
}

export const RYAN_NODE_PROOF: Record<string, Proof[]> = {
  typography: [{ to: '/work/heatherwood/', label: 'Heatherwood', detail: 'Logo, color and typography rules carried from the site to the roadside sign.' }],
  layout: [{ to: '/work/tire-categories/', label: 'Tire Categories', detail: 'A redesigned layout and template across 30+ category pages.' }],
  interaction: [{ to: '/work/wheelrack/', label: 'WheelRack', detail: 'Front and rear sets, finishes and availability as explicit variants of one purchase component.' }],
  motion: [{ to: '/work/overscroll-tactics/', label: 'Overscroll Tactics', detail: 'A launch ident that obeys the game’s rules. Reduced motion goes straight to the finished mark.' }],
  tokens: [{ to: '/work/wheelrack/', label: 'WheelRack', detail: '200+ tokens in Tokens Studio, built before the components.' }],
  components: [{ to: '/work/wheelrack/', label: 'WheelRack', detail: '50+ components, each in every state the React build had to support.' }],
  accessibility: [{ to: '/work/tire-categories/', label: 'Tire Categories', detail: 'A CSS chart with reduced-motion behavior, a text fallback and screen-reader labels.' }],
  governance: [
    { to: '/work/figma-template-governance/', label: 'Figma Template Governance', detail: 'A checklist that saves progress and exports completion notes for senior review.' },
    { to: '/work/landing-pages/', label: 'Landing Page System', detail: 'Review matched to risk: senior, SEO, analytics and QA on high-impact pages.' },
  ],
  research: [{ to: '/work/aem-retail-redesign/', label: 'AEM Retail Redesign', detail: 'Each homepage concept carries a hypothesis, the data to request and a fifteen-topic customer survey.' }],
  figma: [{ to: '/work/figma-template-governance/', label: 'Figma Template Governance', detail: 'A starter template that keeps the cover, proofs, layer names and handoff checklist current.' }],
  prototyping: [
    { to: '/demo/tire-fitment/', label: 'Tire fitment prototype', detail: 'An idea taken past the canvas, in code you can use.' },
    { to: '/notes/prototyping-wheelrack-fitment/', label: 'WheelRack fitment note', detail: 'The state a spec frame could not show, rebuilt in code.' },
  ],
  handoff: [{ to: '/work/wheelrack/', label: 'WheelRack', detail: '40+ hours checking the React build against Figma, screen by screen.' }],
  storybook: [{ to: '/work/wheelrack/', label: 'WheelRack', detail: '50+ components in Storybook, named the way Figma names them.' }],
  documentation: [{ to: '/work/aem-component-system/', label: 'AEM Design System', detail: 'A spec on all 30 pages, facts first, then the rules an agent follows.' }],
  'skills-and-plugins': [{ to: '/work/figma-template-governance/', label: 'Figma Template Governance', detail: 'Title Card Generator, Layer Cleanup and Project Checklist, built as Figma plugins.' }],
  cms: [
    { to: '/work/landing-pages/', label: 'Landing Page System', detail: 'Governed AEM templates: permissions define what authors can edit.' },
  ],
  'qa-and-analytics': [{ to: '/work/aem-retail-redesign/', label: 'AEM Retail Redesign', detail: 'Each homepage concept names the data to request before its test runs.' }],
  'ai-tools': [{ to: '/work/design-enablement/', label: 'Internal tools', detail: 'Product design with an AI-assisted build.' }],
  'internal-tools': [{ to: '/work/design-enablement/', label: 'Internal tools', detail: 'On test 363: 12 saves, 115 ratings, 13 charts and 0 High findings.' }],
  css: [{ to: '/work/aem-retail-redesign/', label: 'AEM Retail Redesign', detail: 'Production Sass in the branch, including hero buttons that overflowed 375px phones.' }],
  react: [{ to: '/work/wheelrack/', label: 'WheelRack', detail: '50+ components, designed with the senior React developer who built them.' }],
  'react-native': [{ to: '/work/playdraft/', label: 'PlayDraft', detail: 'A social drafting game, from brand to App Store.' }],
  'information-architecture': [{ to: '/work/tire-categories/', label: 'Tire Categories', detail: 'One hierarchy across 30+ category pages.' }],
  performance: [{ to: '/work/aem-retail-redesign/', label: 'AEM Retail Redesign', detail: '60% faster page loads with the new components, measured in WebPageTest.' }],
  'production-ownership': [
    { to: '/work/playdraft/', label: 'PlayDraft', detail: 'On the iOS App Store.' },
    { to: '/work/heatherwood/', label: 'Heatherwood', detail: 'A WordPress site its owner runs.' },
  ],
};

/** The one thing to open for an unlocked ability: the claim, then the work. */
export const RYAN_ABILITY_PROOF: Record<string, { to: string; label: string }> = {
  'visual-problem-solver': { to: '/demo/tire-fitment/', label: 'Try the tire fitment prototype' },
  'guardrail-architect': { to: '/work/landing-pages/', label: 'See the governed AEM templates' },
  'system-memory': { to: '/work/figma-template-governance/', label: 'See the Figma starter kit' },
  'agent-wrangler': { to: '/work/design-enablement/', label: 'See the internal tools' },
};

/** The two authored card lines. Everyone else gets their primary ability's. */
export const RYAN_OVERRIDES = {
  passive: 'Turns complex workflows into clear product experiences and shared patterns teams can build on.',
  quest: 'Explore motion design, so the story no longer has to remain static.',
};

/**
 * The class as the hero chip and the section 05 title read it. Authored here
 * so the hero can print it without importing the scorer; ryan.test.ts holds
 * these equal to what buildResult computes from the allocation above.
 */
export const RYAN_CLASS_LABEL = 'Visual Problem Solver / Context Carrier';
export const RYAN_CLASS_SHORT = 'Visual Problem Solver';
