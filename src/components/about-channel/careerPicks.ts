// The words and pictures for the career top 10. Eras and client facts follow
// data/archiveCards.ts and data/projects.ts; nothing here is new information.
export const ORDER = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p10', 'video', 'next'] as const;
export type PickId = (typeof ORDER)[number];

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

export const PICKS: Record<PickId, Pick> = {
  p01: { tag: '1.01 / Craft', title: 'Assembled or designed?', line: 'Kendall College taught me to see the difference.', open: 'See the four fixes' },
  p02: { tag: '1.02 / Craft', title: 'I used to design the box.', line: 'A Fantastic Four playset, 2013–14. Then graphics printed straight onto wooden toys.', open: 'See the box and the toys', image: '/images/about-channel/baxter-building-card.webp', alt: 'The Mighty World of Marvel Fantastic Four Baxter Building playset: the box front with the four heroes in comic panels, and the tower beside it', focus: '20% 50%' },
  p03: { tag: '1.03 / Code', title: 'I started building pages.', line: '12 years of HTML, CSS and Sass in production at Tire Rack.', open: 'Watch a page scroll', image: '/binder-home/heroes/landing-pages.webp', alt: 'Tire Rack landing pages I designed and built, standing as printed boards' },
  p04: { tag: '1.04 / Systems', title: 'Changing a finish can also change a wheel’s size.', line: 'I designed that state once, for ten WheelRack partners to share. Pick Gloss Silver.', open: 'Open the full prototype' },
  p05: { tag: '1.05 / Systems', title: 'Built to outlast the launch meeting.', line: 'One Figma template and four plugins for 15+ designers.', open: 'Watch the plugins', image: '/binder-home/heroes/figma-template-governance.webp', alt: 'The four internal Figma plugins I built, listed in the Tools panel', focus: '50% 40%' },
  p06: { tag: '1.06 / After hours', title: 'I gave every team a mascot.', line: 'Our dynasty league is about ten years old. This one is mine.', open: 'See the crest', image: '/images/about-channel/grandville-gremlins.webp', alt: 'The Grandville Gremlins crest, a horned black mask with orange eyes over brushed orange lettering, beside a black tee printed with it' },
  p07: { tag: '1.07 / After hours', title: 'The clock was 30 seconds. My notification said two minutes.', line: 'I built PlayDraft with Claude, from brand sketch to TestFlight in twelve weeks. Then I shipped the wrong number.', open: 'Take a seat in the draft' },
  p08: { tag: '1.08 / After hours', title: 'My own data was sitting right there.', line: 'I have Type 1 diabetes. LoopStack compares what Loop predicted with what happened. Sample patient shown.', open: 'Try LoopStack', image: '/binder-home/heroes/loopstack.webp', alt: 'LoopStack’s dashboard with a sample patient’s data' },
  p09: { tag: '1.09 / Systems', title: 'An agent kept reaching for purple gradients.', line: 'So I wrote my judgment down once, as a skill it loads first.', open: 'See what it became' },
  p10: { tag: '1.10 / Home', title: 'Sundays are for family dinner.', line: 'Show up. Stay invested. Build things that last.', open: 'Meet the family', image: '/images/about-channel/fetch.webp', alt: 'Marvel, our golden retriever, with a toy, ready to play' },
  video: { tag: 'How I work', title: 'I design in the build.', line: 'How I work through a finish that changes the size, in code.', open: 'Watch, 1:37', image: '/images/about-channel/work.jpg', alt: '', focus: '50% 42%' },
  next: { tag: '1.11 / On the clock', title: 'What I’d draft next.', line: 'A brand system to create or evolve, or product design with engineers in the PR, the prototype and the build.', open: 'See the whole board' },
};
