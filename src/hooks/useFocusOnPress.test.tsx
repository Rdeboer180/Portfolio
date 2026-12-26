import React from 'react';
import { render, screen } from '@testing-library/react';
import { useFocusOnPress } from './useFocusOnPress';

function Page() {
  useFocusOnPress();
  return <><button type="button"><svg data-testid="icon" /></button><a href="#here">Link</a><p>Text</p></>;
}

// fireEvent.click moves no focus, which is what Safari does with a mouse.
const click = (el: Element) => { el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true })); };

test('a pressed button or link takes focus, so an overlay can hand it back', () => {
  render(<Page />);
  click(screen.getByTestId('icon'));
  expect(screen.getByRole('button')).toHaveFocus();
  click(screen.getByText('Link'));
  expect(screen.getByText('Link')).toHaveFocus();
});

test('a press on plain text leaves focus where it was', () => {
  render(<Page />);
  screen.getByRole('button').focus();
  click(screen.getByText('Text'));
  expect(screen.getByRole('button')).toHaveFocus();
});
