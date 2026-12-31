import React from 'react';
import '../../styles/components/_featured-project.scss';

const projects = [
  {
    stage: 'First sketch',
    title: 'Grand LAN',
    description:
      'I worked a G and an L into one mark for a gaming center. The same mark had to fit on a business card and stand out on three event flyers.',
    img: '/images/archive/grand-lan.webp',
    alt: 'Grand LAN flyers and black business cards with the green chevron mark.',
    url: '/about/#early-work',
    cta: 'See my early work',
  },
  {
    stage: 'Design school',
    title: 'Fusion',
    description:
      'I designed a label for three flavors. The colors changed, but the name, flavor and nutrition panel stayed in the same place.',
    img: '/images/archive/fusion.webp',
    alt: 'Three Fusion cans beside their flat labels.',
    url: '/about/#early-work',
    cta: 'See my early work',
  },
  {
    stage: 'Print & packaging',
    title: 'Baxter Building',
    description:
      'How do you fit a two-foot building on a box? I used a cutaway to show all three floors and the working elevator.',
    img: '/images/archive/marvel-baxter-building.webp',
    alt: 'Baxter Building playset packaging showing the floors in cutaway.',
    url: '/about/#p02',
    cta: 'See the toy box',
  },
  {
    stage: 'Web design',
    title: 'Tire Rack landing pages',
    description:
      'After writing HTML and Sass for more than 50 Tire Rack pages, I turned the layouts I kept building into templates other designers could use.',
    img: '/images/skill-tree/pages.jpg',
    alt: 'A selection of Tire Rack landing pages.',
    url: '/work/landing-pages/',
    cta: 'Read the case study',
  },
  {
    stage: 'Conferences',
    title: 'Seasonal content',
    description:
      'In 2018, I looked at which pages people visited most to decide where a winter version would make a difference.',
    img: '/images/skill-tree/seasonal.jpg',
    alt: 'The winter version of a Tire Rack page.',
    url: '/work/seasonal-content-system/',
    cta: 'Read the case study',
  },
  {
    stage: 'Systems',
    title: 'WheelRack',
    description:
      'Changing a wheel’s finish can rule out a size a dealer already picked. I designed that interaction in Figma and worked it through in code.',
    img: '/images/skill-tree/wheelrack.jpg',
    alt: 'WheelRack wheel configurator and fitment controls.',
    url: '/work/wheelrack/',
    cta: 'Read the case study',
  },
  {
    stage: 'Prototyping',
    title: 'PlayDraft',
    description: 'I took PlayDraft from the first logo sketch to TestFlight in twelve weeks of nights and weekends.',
    img: '/images/skill-tree/play.jpg',
    alt: 'PlayDraft’s pack picker and draft screen.',
    url: '/work/playdraft/',
    cta: 'Read the case study',
  },
  {
    stage: 'What’s next?',
    title: 'Why I filmed my hand',
    description:
      'When I animated the pen release, my elbow moved like a hinge. I filmed myself letting go of a pole to see what I’d missed.',
    img: '/images/skill-tree/hand-preview.webp',
    alt: 'My hands on a pole beside the same pose in the Level 16 animation.',
    url: '/notes/my-skill-tree-was-accurate/#i-filmed-my-hand',
    cta: 'See the case study behind the animation',
  },
];

export default function FeaturedProject({ chapter }: { chapter: number }) {
  const item = projects[chapter];
  const film = chapter === 7;
  return (
    <section id="feature" aria-labelledby="featured-title" data-film={film || undefined}>
      <div className="featured-inner">
        <div className="featured-intro">
          <p className="featured-label">
            Featured project <span>{item.stage}</span>
          </p>
          <h2 id="featured-title">{item.title}</h2>
          <p className="featured-body">{item.description}</p>
          <a href={item.url}>
            {item.cta}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 18L18 6M6 6H18V18" />
            </svg>
          </a>
        </div>
        <figure className="featured-visual">
          <img src={item.img} alt={item.alt} loading="lazy" />
          {film && (
            <span className="runtime" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="currentColor">
                <path d="M2 1L11 6 2 11Z" />
              </svg>
              0:03
            </span>
          )}
        </figure>
      </div>
    </section>
  );
}
