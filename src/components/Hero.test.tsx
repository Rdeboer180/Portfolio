import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from './Hero';
import { DRAFTS } from './about-desk/deskDrafts';

const originalMatchMedia = window.matchMedia;
beforeEach(() => {
  jest.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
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
  fireEvent.click(screen.getByText('Back to pack'));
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
