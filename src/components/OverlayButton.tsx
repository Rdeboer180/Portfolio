import React from 'react';

const GLYPHS = {
  close: 'M5 5l14 14M19 5 5 19',
  previous: 'M20 12H5m6-7-7 7 7 7',
  next: 'M4 12h15m-6-7 7 7-7 7',
};

type OverlayButtonProps = Omit<React.ComponentProps<'button'>, 'children' | 'aria-label'> & {
  glyph: keyof typeof GLYPHS;
  /** Names what it closes or moves to, for anyone who can't see the glyph. */
  label: string;
};

/** The one round control in every overlay: close, previous, next (DESIGN.md, Overlays). */
export default function OverlayButton({ glyph, label, className, ...rest }: OverlayButtonProps) {
  return (
    <button type="button" className={`overlay-button${className ? ` ${className}` : ''}`} aria-label={label} {...rest}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={GLYPHS[glyph]} /></svg>
    </button>
  );
}
