import React, { useRef, useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DeskNote } from './DeskNotes';
import { useDesk } from './useDesk';

function NotebookDesk() {
  const root = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState('');
  const desk = useDesk(root, { folderHeight: 0, onNote: setNote });
  return (
    <div ref={root}>
      <button onClick={event => desk.tap('book', event)}>Notebook</button>
      {note && <DeskNote note={note} side="right" onClose={() => setNote('')} open={setNote} back={null} />}
    </div>
  );
}

test('the notebook opens its notes links on successive visits', () => {
  jest.useFakeTimers();
  const original = window.matchMedia;
  window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener() {}, removeEventListener() {} });
  try {
    render(<MemoryRouter><NotebookDesk /></MemoryRouter>);
    for (let visit = 0; visit < 3; visit++) {
      fireEvent.click(screen.getByRole('button', { name: 'Notebook' }));
      act(() => { jest.advanceTimersByTime(1000); });
      const dialog = within(screen.getByRole('dialog', { name: 'Notes' }));
      expect(dialog.getByRole('link', { name: 'All notes' })).toHaveAttribute('href', '/notes/');
      expect(dialog.getAllByRole('listitem')).toHaveLength(5);
      fireEvent.click(dialog.getByRole('button', { name: 'Back to the desk' }));
      expect(screen.queryByRole('dialog')).toBeNull();
    }
  } finally {
    window.matchMedia = original;
    jest.useRealTimers();
  }
});
