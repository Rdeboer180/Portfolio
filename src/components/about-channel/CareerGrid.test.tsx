import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import CareerGrid from './CareerGrid';
import { CAREER, PICKS, type PickId } from './careerPicks';

const originalMatchMedia = window.matchMedia;
beforeEach(() => {
  window.matchMedia = jest.fn().mockReturnValue(Object.assign(new EventTarget(), { matches: true }));
});
afterEach(() => { window.matchMedia = originalMatchMedia; });

test('the ten notebook links match the displayed picks and retain existing project anchors', () => {
  render(<CareerGrid />);
  const ids = Object.keys(CAREER) as PickId[];
  expect(ids).toHaveLength(10);
  expect(ids.slice(0, 3)).toEqual(['p01', 'early-work', 'p02']);
  expect(screen.getAllByRole('article').map(tile => tile.id)).toEqual([...ids, 'video', 'next']);
  ids.forEach((id, i) => expect(PICKS[id].tag).toMatch(`1.${String(i + 1).padStart(2, '0')} /`));
});

test('a card opens its artwork, all four projects are browsable, and Next goes to the toy box', async () => {
  // jsdom has a dialog element but does not implement the native dialog methods.
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.scrollTo = jest.fn();
  render(<CareerGrid />);
  const fan = within(screen.getByRole('group', { name: 'Early work' }));
  expect(fan.getAllByRole('button')).toHaveLength(4);
  fireEvent.click(fan.getByRole('button', { name: /Open Fusion/ }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Early work' }));
  expect(dialog.getByRole('img')).toHaveAttribute('src', '/images/archive/fusion.webp');
  const choices = within(dialog.getByRole('group', { name: 'Early projects' }));
  expect(choices.getAllByRole('button')).toHaveLength(4);
  fireEvent.click(choices.getByRole('button', { name: 'Grand LAN' }));
  expect(dialog.getByRole('img')).toHaveAttribute('src', '/images/archive/grand-lan.webp');
  fireEvent.click(dialog.getByRole('button', { name: 'Next pick' }));
  expect(dialog.getByRole('heading')).toHaveTextContent('I used to design the box.');
});
