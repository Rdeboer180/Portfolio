import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import SkillTreeGames from './SkillTreeGames';

const frame = () => screen.getByTitle(/playable$/) as HTMLIFrameElement;
const level = (name: RegExp) => screen.getByRole('button', { name });
const say = (source: Window | null, data: unknown) =>
  act(() => { window.dispatchEvent(new MessageEvent('message', { source, data })); });

test('a level button tells the game where to go', () => {
  render(<SkillTreeGames />);
  const post = jest.spyOn(frame().contentWindow!, 'postMessage').mockImplementation(() => {});
  fireEvent.click(level(/Level 16, Dive/));
  expect(post).toHaveBeenCalledWith({ go: 6 }, window.location.origin);
  expect(level(/Level 16/)).toHaveAttribute('aria-pressed', 'true');
});

test('the row follows the game, and nothing else that posts to the page', () => {
  render(<SkillTreeGames />);
  say(window, { lv: 5 });
  expect(level(/Level 1,/)).toHaveAttribute('aria-pressed', 'true');
  say(frame().contentWindow, { lv: 4 });
  expect(level(/Level 8, How/)).toHaveAttribute('aria-pressed', 'true');
});

test('picking another game starts it at Level 1', () => {
  render(<SkillTreeGames />);
  fireEvent.click(level(/Level 8, How/));
  fireEvent.click(screen.getByRole('button', { name: 'Board game' }));
  expect(frame()).toHaveAttribute('src', '/lab/skill-tree-games/board-game/');
  expect(level(/Level 1,/)).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('link', { name: /Open it full size/ })).toHaveAttribute('href', '/lab/skill-tree-games/board-game/');
});
