// The playground (/prototypingPlayground/, framing /lab/playground/) and the case
// studies point at each other (30 Nov 2026). Each case study links to the snippet
// that grew out of it; the hash is handed to the frame, which scrolls the page to it.
export const PLAYGROUND_PATH = '/prototypingPlayground/';

const SNIPPET_BY_PROJECT: Record<string, string> = {
  wheelrack: 'motion',
  'aem-component-system': 'review',
  playdraft: 'draft',
  loopstack: 'loopstack',
  'tire-categories': 'sidewall',
  'figma-template-governance': 'curtain',
};

export const playgroundHref = (slug?: string) => {
  const snippet = slug ? SNIPPET_BY_PROJECT[slug] : undefined;
  return snippet ? `${PLAYGROUND_PATH}#${snippet}` : PLAYGROUND_PATH;
};

// the case studies' closing link, in the same voice as "See this site’s own design system"
export const PLAYGROUND_CTA = 'Open the playground';
