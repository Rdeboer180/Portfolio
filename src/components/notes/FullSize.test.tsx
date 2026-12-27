import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { NoteFigure } from './FullSize';

const mount = () => render(<NoteFigure src="/images/a.webp" alt="A binder" width={1600} height={1000}>The binder.</NoteFigure>);
const width = (px: number) => { Object.defineProperty(window, 'innerWidth', { value: px, configurable: true }); };

afterEach(() => width(1024));

test('a picture opens full size, holds focus, and hands it back on Escape', () => {
  mount();
  const link = screen.getByRole('link', { name: /A binder Opens full size/ });
  fireEvent.click(link);
  const dialog = screen.getByRole('dialog', { name: 'Image lightbox' });
  expect(within(dialog).getByRole('img', { name: 'A binder' })).toHaveAttribute('src', '/images/a.webp');
  expect(within(dialog).getByRole('button', { name: 'Close lightbox' })).toHaveFocus();
  expect(within(dialog).queryByRole('button', { name: 'Next image' })).not.toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(link).toHaveFocus();
});

test('a phone, and a click for a new tab, get the file itself', () => {
  mount();
  const link = screen.getByRole('link', { name: /A binder/ });
  expect(link).toHaveAttribute('href', '/images/a.webp');
  fireEvent.click(link, { metaKey: true });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  width(390);
  fireEvent.click(link);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
