import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { NOTE_BODIES } from './notesBodies';

// The first letter of a note drops to the baseline of line two (_sunday-edition.scss), so the
// opening has to reach a second line. The column holds about 100 characters.
test.each(Object.entries(NOTE_BODIES))('the opening of %s fills two lines', (_slug, body) => {
  const page = document.createElement('div');
  page.innerHTML = renderToStaticMarkup(<MemoryRouter>{body}</MemoryRouter>);
  const [first, second] = Array.from(page.children);
  const opening = first.classList.contains('notes__updated') ? second : first;
  if (opening.tagName !== 'P') return;
  const needs = opening.classList.contains('notes__opening--short') ? 70 : 120;
  expect((opening.textContent ?? '').trim().length).toBeGreaterThanOrEqual(needs);
});
