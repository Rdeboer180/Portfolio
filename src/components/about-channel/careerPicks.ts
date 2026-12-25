// The words and pictures for the career top 10. Eras and client facts follow
// data/archiveCards.ts and data/projects.ts; nothing here is new information.
// Preserve the original project anchors when the displayed draft numbers change.
export const CAREER = {
  p01: 'Kendall', 'early-work': 'Early work', p02: 'The toy box', p03: 'Writing code',
  p04: 'WheelRack', p05: 'Figma plugins', p06: 'The Gremlins', p07: 'PlayDraft',
  p08: 'LoopStack', p09: 'Design taste',
} as const;
export const ORDER = [...(Object.keys(CAREER) as (keyof typeof CAREER)[]), 'next'] as const;
export type PickId = (typeof ORDER)[number] | 'video';

export interface Pick {
  tag: string;
  title: string;
  line: string;
  /** what the button says: it names what flies out */
  open: string;
  image?: string;
  alt?: string;
  focus?: string;
}

export const FILM_LENGTH = '1:37';
export const PICKS: Record<PickId, Pick> = {
  p01: { tag: '1.01 / Craft', title: 'Assembled or designed?', line: 'Kendall College taught me to see the difference.', open: 'See the four fixes' },
  'early-work': { tag: '1.02 / Craft', title: 'Early work', line: 'In 2009, I designed brochures, web ads and logos for Notre Dame’s technology department.', open: 'See all 8 projects' },
  p02: { tag: '1.03 / Craft', title: 'I used to design the box.', line: 'A Fantastic Four playset, 2013–14. Then graphics printed straight onto wooden toys.', open: 'See the box and the toys', image: '/images/about-channel/baxter-building-card.webp', alt: 'The Mighty World of Marvel Fantastic Four Baxter Building playset: the box front with the four heroes in comic panels, and the tower beside it', focus: '20% 50%' },
  p03: { tag: '1.04 / Code', title: 'I started building pages.', line: '12 years of HTML, CSS and Sass in production at Tire Rack.', open: 'Watch a page scroll', image: '/binder-home/heroes/landing-pages.webp', alt: 'Tire Rack landing pages I designed and built, standing as printed boards' },
  p04: { tag: '1.05 / Systems', title: 'My first product design, 2021.', line: 'I designed WheelRack so wheel shops and dealerships could show customers how different wheels would look on their car.', open: 'Open the full prototype' },
  p05: { tag: '1.06 / Systems', title: 'I built tools for the whole team.', line: 'Four Figma plugins automated project setup, proofing and file cleanup for 15+ designers.', open: 'Watch the plugins', image: '/binder-home/heroes/figma-template-governance.webp', alt: 'The four internal Figma plugins I built, listed in the Tools panel', focus: '50% 40%' },
  p06: { tag: '1.07 / After hours', title: 'I gave every team a mascot.', line: 'Our dynasty league is about ten years old. This one is mine.', open: 'See the crest', image: '/images/about-channel/grandville-gremlins.webp', alt: 'The Grandville Gremlins crest, a horned black mask with orange eyes over brushed orange lettering, beside a black tee printed with it' },
  p07: { tag: '1.08 / After hours', title: 'The clock was 30 seconds. My notification said two minutes.', line: 'I built PlayDraft with Claude, from brand sketch to TestFlight in twelve weeks. Then I shipped the wrong number.', open: 'Take a seat in the draft' },
  p08: { tag: '1.09 / After hours', title: 'My own data was sitting right there.', line: 'I have Type 1 diabetes. LoopStack compares what Loop predicted with what happened. Sample patient shown.', open: 'Try LoopStack', image: '/binder-home/heroes/loopstack.webp', alt: 'LoopStack’s dashboard with a sample patient’s data' },
  p09: { tag: '1.10 / Systems', title: 'An agent kept reaching for purple gradients.', line: 'So I wrote my judgment down once, as a skill it loads first.', open: 'See what it became' },
  video: { tag: 'How I work', title: 'I design in the build.', line: 'How I work through a finish that changes the size, in code.', open: `Watch, ${FILM_LENGTH}`, image: '/videos/about/wheel-detail.webp', alt: 'Ryan explaining a wheel selection beside the interface and its code' },
  next: { tag: '1.11 / On the clock', title: 'What I’d draft next.', line: 'A brand system to create or evolve, or product design with engineers in the PR, the prototype and the build.', open: 'See the whole board' },
};
