/**
 * Employer and product names, stripped from any copy still visible while locked.
 *
 * Gating the sections wasn't enough on its own — the problem statement and the
 * next/prev pager both name the client in their own prose. Rather than gate the
 * last readable section too (which would leave the page with nothing to index),
 * the name is swapped for a neutral stand-in and the narrative survives intact.
 *
 * One rule for every surface that shows study copy before unlock: the study
 * page and the binder's cards both read it from here, so the two can never
 * disagree about what a locked visitor is told.
 */
// Only the employer's own name. "WheelRack" is deliberately NOT in here: it's a
// publicly launched product at wheelrack.com, so redacting it would mangle
// titles and page identity to hide something that isn't hidden.
export const CLIENT_PATTERN = /\bTire\s?Rack(?:’s|'s)?/g;

// ANON_CLIENT, the descriptor that stands in for the client on a locked page,
// lives in data/projects.ts so the homepage navigator can use the same one.

export const redactClient = (text: string, locked: boolean): string => {
  if (!locked) return text;
  return text.replace(CLIENT_PATTERN, (match) =>
    /(’s|'s)$/.test(match) ? 'the client’s' : 'the client'
  );
};
