import React, { useEffect, useRef, useState } from 'react';
import HoloSticker from './HoloSticker';
import '../styles/components/_dismiss-strip.scss';

// The way back: Ryan's notched chevron pointing left to the page behind (25
// October, replacing the block arrow of 21 October), white with a 1px ink
// edge so it holds on both the homepage and the backdrop over it. Two 45°
// bars, mirror images about the middle: the upper one runs to the point and
// is cut square there, the lower one stops short of it, leaving the notch.
// Traced from his drawing at 96px (98% overlap) and set on a 57×94 box.
export const ReturnArrow = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 57 94" aria-hidden="true" focusable="false">
    <path d="M2.25 47 L14 58.75 L55 17.75 V7.53 A5.5 5.5 0 0 0 45.61 3.64 Z M17.75 62.5 L29.5 50.75 L55 76.25 V86.47 A5.5 5.5 0 0 1 45.61 90.36 Z" />
  </svg>
);

const EXIT_ARROW = '<path d="M19 12H5M11 6l-6 6 6 6"/>';

function BackSticker({ label }: { label: string }) {
  return <span className="dismiss-strip__sticker">
    <HoloSticker markup={EXIT_ARROW} size={42} weights={{ kiss: 9.6, cut: 8.6, foil: 3.6, ink: 2.5 }} />
    <span className="dismiss-strip__label">{label}</span>
  </span>;
}

type DismissStripProps = {
  label: string;
  open: boolean;
  onDismiss: () => void;
  side?: 'left' | 'right';
  width: string;
  children?: React.ReactNode;
};

export default function DismissStrip({ label, open, onDismiss, side = 'right', width, children }: DismissStripProps) {
  // Pointer-driven UI must not exist in the first client render, which has
  // to equal the prerendered HTML (see the mounted gates in
  // CaseStudyPlayground.tsx). Hover can only begin after mount anyway; the
  // gate makes that a guarantee instead of a timing accident.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [hovering, setHovering] = useState(false);
  const point = useRef({ x: 0, y: 0 });
  const cursor = useRef<HTMLSpanElement | null>(null);
  // Position is written straight to the element: a pointermove per frame is
  // no reason to re-render React.
  const place = (x: number, y: number) => {
    point.current = { x, y };
    if (cursor.current) cursor.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  // Touch and hoverless devices never get the custom cursor. A finger has no
  // pointer to replace, and a tap on the strip simply closes.
  const canHover = (event: React.PointerEvent) => event.pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches;
  const track = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!mounted || !canHover(event)) return;
    place(event.clientX, event.clientY);
    if (!hovering) setHovering(true);
  };
  // Only while the drawer is settled open: during the slide in or out the
  // strip is moving with the dialog and the native cursor should come back.
  const showCursor = mounted && hovering && open;
  return <>
    <button
      type="button"
      className={`dismiss-strip${side === 'left' ? ' dismiss-strip--left' : ''}`}
      style={{ '--dismiss-width': width } as React.CSSProperties}
      aria-label={label}
      data-cursor={showCursor ? 'return' : undefined}
      onClick={onDismiss}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerLeave={() => setHovering(false)}
    >
      {children ?? <span className="dismiss-strip__mark" aria-hidden="true"><BackSticker label={label} /></span>}
    </button>
    {showCursor && <span
      className={`dismiss-strip__cursor${side === 'left' ? ' dismiss-strip__cursor--left' : ''}`}
      aria-hidden="true"
      ref={el => { cursor.current = el; if (el) el.style.transform = `translate3d(${point.current.x}px, ${point.current.y}px, 0)`; }}
    ><span className="dismiss-strip__cursor-body"><BackSticker label={label} /></span></span>}
  </>;
}
