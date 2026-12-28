// ============================================
// Skill tree: the version history (24 December 2026)
// Where the 91 points in RYAN_ALLOCATION were earned, oldest first. The tree
// page plays these back as saved versions. `points` is what each stop added;
// history.test.ts holds the seven of them equal to the allocation, so a point
// can move between stops but never appear or go missing here.
//
// The split between stops is an estimate from Ryan's own account of the years.
// Conferences carry no years or cities: he has not dated them.
// ============================================

import type { Allocation } from './types';

export const DIVE_CHANNEL = 'https://www.youtube.com/@joindiveclub';
export const DIVE_STORY = 'I’m 150+ hours into Dive Club and Dive Radio. I haven’t missed a Dive Radio episode. I found a whole community of designers who build the way I do.';

export interface Version {
  id: string;
  name: string;
  /** As printed. Empty when there is nothing sure to print. */
  date: string;
  /** What was learned. */
  what: string;
  /** How it was learned: the big line under the tree. */
  how: string;
  points: Allocation;
  /** What the points in a skill were for, one entry a point, when Ryan has named them. */
  learned?: Record<string, Learned[]>;
}

export interface Learned {
  id: 'expressive' | 'light';
  name: string;
  line: string;
}

export const HISTORY: Version[] = [
  {
    id: 'high-school',
    name: 'High school',
    date: '',
    what: 'Photoshop and Illustrator.',
    how: 'Set out to master both.',
    points: { typography: 1, layout: 1 },
  },
  {
    id: 'kendall',
    name: 'Kendall',
    date: 'BFA 2013',
    what: 'Composition, hierarchy, type.',
    how: 'Assembled isn’t designed.',
    points: { typography: 3, layout: 2, motion: 1, html: 1 },
  },
  {
    id: 'round-2',
    name: 'Round 2',
    date: '2013',
    what: 'A playset box, then wooden toys.',
    how: 'Print gives you one shot.',
    points: { typography: 1, layout: 1 },
  },
  {
    id: 'tire-rack',
    name: 'Tire Rack',
    date: '2014',
    what: 'Everyone around me had 10+ years of code.',
    how: 'Asked why and how, hundreds of times.',
    points: {
      html: 4, cms: 5, css: 2, git: 2, javascript: 1, accessibility: 2, research: 2,
      handoff: 2, 'qa-and-analytics': 2, interaction: 1,
    },
  },
  {
    id: 'conferences',
    name: 'Conferences',
    date: 'along the way',
    what: 'HOW, Smashing, An Event Apart, Config.',
    how: 'Kept showing up.',
    points: { interaction: 1, accessibility: 1, prototyping: 1, governance: 1 },
  },
  {
    id: 'mizko',
    name: 'Mizko’s course',
    date: '2021',
    what: 'Figma to Storybook, designed for React.',
    how: 'Went and found the teacher.',
    points: {
      figma: 5, tokens: 5, components: 4, storybook: 2, handoff: 2, react: 1, documentation: 2,
      governance: 1, accessibility: 1, interaction: 1, prototyping: 1,
    },
  },
  {
    id: 'dive-club',
    name: 'Dive Club',
    date: '2025–26',
    what: '150+ hours of Dive Club and Dive Radio.',
    how: 'What does better look like?',
    points: {
      prototyping: 3, motion: 2, 'ai-tools': 3, 'skills-and-plugins': 4, 'internal-tools': 4, typescript: 3,
      'react-native': 3, automation: 1, git: 1, documentation: 1, governance: 2, research: 1,
    },
    learned: {
      motion: [
        { id: 'expressive', name: 'Expressive motion', line: 'Timing and weight, fine-tuned with predictive tools.' },
        { id: 'light', name: 'Light and atmosphere', line: 'Reflections, shadows and haze.' },
      ],
    },
  },
];

/** The row above the newest version, in Ryan's words (28 December 2026). */
export const NEXT_VERSION = 'I’m exploring motion design. The story no longer needs to remain static.';
