import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from './Hero';
import { DRAFTS } from './about-desk/deskDrafts';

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

test('the phone shows About rankings and restores keyboard focus on return', () => {
  mountHero();
  const phone = screen.getByRole('button', { name: /Explore Ryan/ });
  fireEvent.click(phone);
  for (const [key, label] of [
    ['designers', 'Designers'],
    ['tv', 'TV shows'],
    ['games', 'Video games'],
  ]) {
    const control = screen.getByRole('button', { name: 'Top 10 ' + label });
    fireEvent.click(control);
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(10);
    DRAFTS[key].picks.forEach((pick, index) => expect(rows[index]).toHaveTextContent(pick!.title));
    fireEvent.keyDown(screen.getByRole('button', { name: /Lists/ }), { key: 'Escape' });
    expect(control).toHaveFocus();
  }
  fireEvent.click(within(screen.getByRole('group', { name: 'PlayDraft' })).getByText('Back to pack'));
  expect(phone).toHaveFocus();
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
  expect(screen.getByRole('button', { name: /Explore Ryan/ })).toBeVisible();
});

test('a pack tap leaves the phone before a second tap opens the cards', () => {
  mountHero();
  fireEvent.click(within(screen.getByRole('button', { name: /Explore Ryan/ })).getByText('Video games'));
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(DRAFTS.games.picks[0]!.title);
  expect(screen.getByRole('link', { name: 'Read the PlayDraft case study' })).toBeVisible();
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
