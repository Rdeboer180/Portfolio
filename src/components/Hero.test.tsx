import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from './Hero';
import { LATEST, MASTERED, SKILLS, totalAt } from './talent/historyTree';

const originalMatchMedia = window.matchMedia;
beforeEach(() => {
  jest.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
  window.matchMedia = jest.fn().mockReturnValue(Object.assign(new EventTarget(), { matches: true }));
});
afterEach(() => {
  jest.restoreAllMocks();
  window.matchMedia = originalMatchMedia;
});

function mountHero() {
  return render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );
}

test('the document head preloads the exact foil textures used by the hero', () => {
  const { container } = mountHero();
  const hero = container.querySelector<HTMLElement>('.pocketHero')!;
  const links = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="image"]'));
  for (const [media, property] of [
    ['(max-width: 719px)', '--phone-pack-image'],
    ['not all and (max-width: 719px)', '--pack-image'],
  ]) {
    const link = links.find(item => item.media === media);
    expect(link).toHaveAttribute('fetchpriority', 'high');
    expect(hero.style.getPropertyValue(property)).toBe(`url(${link?.getAttribute('href')})`);
  }
});

test('notebook links stay inside the review site on every page', () => {
  const { container } = render(
    <MemoryRouter basename="/dive" initialEntries={['/dive/']}>
      <Hero />
    </MemoryRouter>,
  );
  expect(Array.from(container.querySelectorAll('#heroSketch a'), link => link.getAttribute('href'))).toEqual([
    '/dive/prototypingPlayground/#sidewall',
    '/dive/prototypingPlayground/#motion',
    '/dive/prototypingPlayground/#draft',
  ]);
});

test('the notebook changes the story, remembers picks and returns focus without resizing the pack', () => {
  const { container } = mountHero();
  const button = (name: RegExp) => screen.getByRole('button', { name });
  const lift = button(/Open the playground notebook/);
  const foil = container.querySelector<HTMLElement>('.newPack')!;
  const pose = foil.style.transform;
  fireEvent.click(lift);
  expect(foil.style.transform).toBe(pose);
  expect(button(/Close/)).toHaveFocus();
  fireEvent.keyDown(button(/^225$/), { key: 'ArrowRight' });
  expect(button(/^65$/)).toHaveFocus();
  expect(screen.getByText('65 percent')).toBeVisible();
  fireEvent.click(button(/Turn to wheel/));
  fireEvent.click(button(/^Bronze$/));
  expect(screen.getByText('+15 mm')).toBeVisible();
  expect(screen.getByText('Try bronze.')).toBeVisible();
  fireEvent.click(button(/Turn to PlayDraft/));
  fireEvent.click(button(/Legendary/));
  expect(screen.getByText('Try tier V.')).toBeVisible();
  expect(screen.getByRole('link', { name: /Try PlayDraft/ })).toHaveAttribute(
    'href',
    '/prototypingPlayground/#draft',
  );
  fireEvent.click(button(/Previous page/));
  expect(button(/^Bronze$/)).toHaveAttribute('aria-pressed', 'true');
  fireEvent.keyDown(button(/^Bronze$/), { key: 'Escape' });
  expect(lift).toHaveFocus();
  expect(lift).toHaveAttribute('aria-expanded', 'false');
  expect(foil.style.transform).toBe(pose);
});

test('reduced motion opens, switches cards and reseals without timers', () => {
  mountHero();
  const turn = screen.getByRole('button', { name: /Open the pack/ });
  fireEvent.click(turn);
  for (const title of ['Systems', 'Code', 'Product design']) {
    const card = screen.getByRole('group', { name: new RegExp('^' + title) });
    expect(within(card).getAllByRole('link')).toHaveLength(2);
    fireEvent.click(turn);
  }
  fireEvent.click(screen.getByText('Reseal'));
  expect(turn).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: /Open the playground notebook/ })).toBeVisible();
});

test('a pack tap closes the notebook before a second tap opens the cards', () => {
  mountHero();
  fireEvent.click(screen.getByRole('button', { name: /Open the playground notebook/ }));
  const pack = screen.getByRole('button', { name: 'Return to the sealed pack' });
  fireEvent.click(pack);
  expect(screen.getByText('Reseal')).not.toBeVisible();
  fireEvent.click(pack);
  expect(screen.getByRole('button', { name: 'Reseal' })).toBeVisible();
});

test('enabling reduced motion during playback settles the pack and releases its controls', () => {
  const preference = Object.assign(new EventTarget(), { matches: false });
  window.matchMedia = jest.fn().mockReturnValue(preference);
  mountHero();
  const turn = screen.getByRole('button', { name: /Open the pack/ });
  fireEvent.click(turn);
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  expect(turn).toHaveAttribute('aria-expanded', 'true');
  expect(turn).toHaveAttribute('aria-disabled', 'false');
  preference.matches = false;
  preference.dispatchEvent(new Event('change'));
  fireEvent.click(screen.getByText('Reseal'));
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  expect(turn).toHaveAttribute('aria-expanded', 'false');
  expect(turn).toHaveAttribute('aria-disabled', 'false');
});

test('a fourth card shows only after all three have been in front, and leads back to the work', () => {
  const { container } = mountHero();
  const pack = container.querySelector<HTMLElement>('.packLayout')!;
  const card = container.querySelector<HTMLElement>('.fourth')!;
  const night = container.querySelector<HTMLElement>('.nightCopy')!;
  const next = container.querySelector<HTMLElement>('#turn')!;
  fireEvent.click(next);
  fireEvent.click(next);
  expect(card.dataset.found).toBeUndefined();
  fireEvent.click(next);
  expect(card.dataset.found).toBe('');

  fireEvent.keyDown(card, { key: 'Enter' });
  expect(pack).toHaveClass('is-turned');
  expect(within(night).getByRole('heading', { name: 'I started with a pencil.' })).toHaveFocus();
  expect(within(night).getByRole('link', { name: /See the work/ })).toHaveClass('btn--primary');
  expect(within(night).getByRole('link', { name: /See the work/ })).toHaveAttribute('href', '#projects');

  // The reset button puts this card away first, and leaves the pack open.
  const reset = container.querySelector<HTMLElement>('.packReset')!;
  expect(reset).toHaveTextContent('Back to cards');
  fireEvent.click(reset);
  expect(pack).not.toHaveClass('is-turned');
  expect(pack).toHaveClass('open');
  expect(card).toHaveFocus();
  expect(reset).toHaveTextContent('Reseal');

  fireEvent.click(card);
  fireEvent.keyDown(night, { key: 'Escape' });
  expect(pack).not.toHaveClass('is-turned');
});

test('the fourth card quotes the skill tree’s own totals', () => {
  const { container } = mountHero();
  const totals = Array.from(container.querySelectorAll('.fourth__stats b'), (b) => Number(b.textContent));
  expect(totals).toEqual([SKILLS.length, MASTERED.length, totalAt(LATEST)]);
});
