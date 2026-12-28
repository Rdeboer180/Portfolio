// ============================================
// Site / contact — single source of truth
// Name, email, and social URLs referenced across the site. Update here, not in
// individual components.
// ============================================

export const SITE = {
  name: 'Ryan DeBoer',
  email: 'rdeboer180@gmail.com',
  /** Home, as the résumé's contact line gives it. The Tire Rack job is in South Bend. */
  location: 'Granger, Indiana',
  portfolioUrl: 'https://www.rdeboerdesigns.com',
  /** Canonical LinkedIn profile URL (profile root — activity deep links are auth-walled). */
  linkedinUrl: 'https://www.linkedin.com/in/ryandeboerdesigns/',
  /**
   * Recommendations tab. The one deliberate exception to the profile-root rule:
   * it's where the testimonials actually live, so the CTA points straight at it.
   * LinkedIn may ask a logged-out visitor to sign in before showing the list.
   */
  linkedinRecommendationsUrl:
    'https://www.linkedin.com/in/ryandeboerdesigns/details/recommendations/',
} as const;

/** Ready-to-use mailto: href. */
export const EMAIL_HREF = `mailto:${SITE.email}`;

// ── Who Ryan is, in one line ────────────────────────────────────────────────
/** The role, wherever a page names Ryan. */
export const ROLE = 'Product Design Engineer';
/** The name and role line at the top of a page (components/RoleLine.tsx). */
export const ROLE_LINE = `${SITE.name} / ${ROLE}`;
/** The longer line a hiring manager reads: the role, the title held, and how long. About and the résumé. */
export const HEADLINE = `${ROLE} · Senior Web Designer at Tire Rack · 16 years in design`;
/** Three results a visitor meets before scrolling (components/Hero.tsx). Each is public in its study, which gives the full comparison. */
export const PROOF = [
  { value: 'Up to 50%', label: 'conversion lift on top pages, first month' },
  { value: 'PlayDraft', label: 'on the App Store' },
  { value: '200+', label: 'design tokens behind 50+ components' },
];
/** What Ryan is open to, in full: the FAQ and About's last pick. The footer has just followed the FAQ, so it says OPEN_TO. */
export const AVAILABILITY =
  'Senior product design, design systems or design engineering, close to the build. 100% remote in the US.';
/** What matters most to me in a team, in one line under the offer. */
export const LOOKING_FOR = 'What matters most to me is the culture: a team with a growth mindset.';
/** The same offer in the footer, without how I work. */
export const OPEN_TO =
  'Open to senior product design, design systems or design engineering. 100% remote in the US.';
/** And on the first screen, in one line at every width. The FAQ and footer name the lanes. */
export const OPEN_TO_SHORT = 'Open to senior product design. 100% remote.';
