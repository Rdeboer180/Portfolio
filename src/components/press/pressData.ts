// Content for the press-proof homepage (Inflight frame "Press proof · The full
// story"). Copy is the frame's, word for word; links are the site's own routes.
import { NOTES_BY_DATE, Note } from '../../data/notes';

export const PRESS_IMG = '/images/press';

/** A study in the binder: name, slug, the line under the modal title, the meta line. */
export interface BinderStudy {
  name: string;
  slug: string;
  copy: string;
  meta: string;
  /** The open studies get a case study link; the locked ones an overview. */
  caseStudy?: boolean;
}

export const BINDER: BinderStudy[] = [
  { name: 'WheelRack', slug: 'wheelrack', meta: '6 → 12 retail partners', copy: 'I designed the dealer experience from vehicle search through checkout. Cheryl and I worked from the same library of 200+ tokens and 50+ Storybook components.' },
  { name: 'PlayDraft', slug: 'playdraft', meta: 'iOS · Personal build', caseStudy: true, copy: 'I built a drafting game for friends with XP and competitive modes. I’m cutting XP and competitive modes to get everyone to the first pick sooner.' },
  { name: 'AEM Design System', slug: 'aem-component-system', meta: 'Authoring at Tire Rack', copy: 'I gave our AEM components the same rules in Figma and production Sass. SEO authors can build pages without waiting on me.' },
  { name: 'LoopStack', slug: 'loopstack', meta: 'Personal build · HealthKit', caseStudy: true, copy: 'I wanted to see how the same meal played out on different days. I built LoopStack with agents using my own meal and glucose history.' },
  { name: 'Internal Tools', slug: 'design-enablement', meta: 'Design enablement', copy: 'I built tools to help our team catch issues in design files and get work ready for review.' },
  { name: 'Tire Categories', slug: 'tire-categories', meta: 'Up to 50% higher conversion', copy: 'I redesigned how shoppers compare tires. In the first month, purchase conversion rose up to 50% on the top pages.' },
  { name: 'AEM Retail Redesign', slug: 'aem-retail-redesign', meta: 'Retail · AEM', copy: 'I paired each proposed redesign with its evidence and a plan for how we’d test it before asking for engineering time.' },
  { name: 'T1D Hub & Bolus Binder', slug: 'bolus-binder', meta: 'Brand system · Companion app', caseStudy: true, copy: 'I designed a brand system for a Type 1 diabetes practice and carried it into a companion app.' },
  { name: 'Figma template and plugins', slug: 'figma-template-governance', meta: 'Design enablement', copy: 'I built a starter file and four plugins to put shared standards in the hands of 15+ Web and UX designers.' },
  { name: 'AEM Landing Governance', slug: 'landing-pages', meta: 'Campaigns · AEM', copy: 'I brought recurring campaign decisions into a shared set of rules so the team could reuse what worked.' },
  { name: 'Overscroll Tactics', slug: 'overscroll-tactics', meta: 'Studio identity', caseStudy: true, copy: 'I built the studio mark from a game board. You can see it play out when you launch PlayDraft.' },
  { name: 'Heatherwood', slug: 'heatherwood', meta: 'Independent client work', caseStudy: true, copy: 'I designed a brand and a site the owner could run herself, with a clearer path from interest to inquiry.' },
];

export const binderCard = (i: number) => `${PRESS_IMG}/cards/card-${i}.webp`;

/** The binder's index tabs ("layers"): which studies each one holds, in order. */
export const BINDER_LAYERS: { name: string; studies: number[] }[] = [
  { name: 'All work', studies: BINDER.map((_, i) => i) },
  { name: 'Product design', studies: [0, 1, 3, 5, 6, 7] },
  { name: 'Systems', studies: [0, 2, 4, 8, 9, 10] },
  { name: 'AEM', studies: [2, 5, 6, 9] },
  { name: 'Personal builds', studies: [1, 3, 7] },
];

/** Under each card in the opened pack, the two studies it leads to. */
export const PACK_STUDIES: [string, string][][] = [
  [['Tire Categories', 'tire-categories'], ['LoopStack', 'loopstack']],
  [['Retail Design System', 'aem-component-system'], ['Wholesale Design System', 'wheelrack']],
  [['AEM Retail Redesign', 'aem-retail-redesign'], ['PlayDraft', 'playdraft']],
];

export interface Peer { name: string; role: string; topic: string; quote: string }
export const PEERS: Peer[] = [
  { name: 'Cheryl Carpenter', role: 'React Front-End Developer', topic: 'Collaboration', quote: 'WheelRack had no shared foundation when we started, so Ryan built one from scratch, a full token set for color, spacing, and typography that grew into a documented component library. That gave us one vocabulary to work from instead of two, and it made my half of the work a lot easier to do well.' },
  { name: 'Adam Payne', role: 'Web Design Manager', topic: 'Delivery', quote: 'He runs large projects from a design perspective, coordinates with leaders and ICs from corresponding teams on his own, and has a strong record of delivering large bodies of work without issue. He writes good, clean code and cares passionately about making sure the vision gets realized.' },
  { name: 'Patrick Stines', role: 'AEM Development Manager', topic: 'Implementation', quote: 'He has been an excellent partner throughout our transition and upgrade to AEM Core Components, helping ensure that designs are both visually strong and technically effective.' },
  { name: 'Rob Oxley', role: 'Senior Web Designer', topic: 'Curiosity', quote: 'He is always looking for better and more efficient ways to do things. He loves trying new tools and refining existing processes.' },
];
export const RECOMMENDATIONS_HREF = 'https://www.linkedin.com/in/ryandeboerdesigns/details/recommendations/';

/**
 * The desk's five exhibits. `id` is the playground snippet the laptop frames
 * (public/lab/playground, article.pg-s#id); `width` is the board's natural
 * width, so the frame scales it to the screen instead of reflowing it.
 */
/**
 * One thing on the desk. A playground board by default; `src` frames another lab page instead, and
 * `height` fits the whole page on the screen (contain) rather than filling its width. `href` is where
 * the exhibit's own link goes, when it isn't its playground section.
 */
export interface Exhibit { id: string; title: string; kind: string; desc: string; action: string; note: string; width: number; height?: number; src?: string; href?: string }
export const EXHIBITS: Exhibit[] = [
  // First, and the whole page in view: Ryan's favorite exploration (14 Dec 2026). The page tours the
  // four vehicles on its own until you touch it (public/lab/fitment-confidence, ?embed=pdp).
  { id: 'fitment', title: 'Tire size picker', kind: 'Commerce prototype', width: 1440, height: 1120, src: '/lab/fitment-confidence/?embed=pdp', href: '/demo/tire-fitment/', desc: 'Tire buyers can’t read the size on their own sidewall. I built a product page that narrows to the sizes that fit your vehicle and checks the match on the sidewall itself.', action: 'Open the Tire Fitment Prototype', note: 'Pick a vehicle and watch the sizes narrow' },
  { id: 'motion', title: 'WheelRack picker', kind: 'Product motion', width: 820, desc: 'What happens when the finish you want doesn’t come in your size? I built a picker that finds the closest alternative and shows exactly what changed.', action: 'See the motion code', note: 'Try bronze and watch the code light up' },
  { id: 'curtain', title: 'Steel curtain', kind: 'Design systems', width: 900, desc: 'My own redesign tripped the color check on a pull request. I wanted to see which colors the system could match and which needed a closer look.', action: 'Follow the pull request', note: 'One check, 46 flagged colors' },
  { id: 'snow', title: '25 feet on snow', kind: 'Data visualization', width: 640, desc: 'How far is 25 feet when you’re behind the wheel? I drew two runs from Tire Rack’s snow test to scale so you can watch the gap open up.', action: 'Open the snow test', note: 'One test, two stopping points' },
  { id: 'icons', href: '/lab/playground/?embed=icons', title: 'PlayDraft icons', kind: 'Interaction design', width: 720, desc: 'If every icon shines, what makes a win feel special? I built five levels of finish for PlayDraft and saved the last one for a single moment in each flow.', action: 'Explore all five levels', note: 'Promote an icon and watch the finish change' },
];
/** The playground page, framed as one snippet: only that board, no page around it. `full` is a phone's full-screen view. */
export const snippetSrc = (ex: Exhibit, full = false) => `${ex.src ?? `/lab/playground/?embed=${ex.id}`}${full ? '&full=1' : ''}`;

export const NOTE_LABELS: Record<'all' | Note['kind'], string> = {
  all: 'Everything', practice: 'Practice', reflection: 'Reflections', exploration: 'Explorations', skill: 'Agent skills', system: 'Systems',
};
/** The notebook reads the published notes, newest first. */
export const NOTEBOOK: Note[] = NOTES_BY_DATE.filter((n) => n.status !== 'draft');
