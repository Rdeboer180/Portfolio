import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Lightbox from '../Lightbox';

const PHONE = 768; // $breakpoint-md

/** A link to a picture that opens it full size over the note. A phone, and a click for a new tab, get the file itself, which zooms. */
export const FullSize: React.FC<{ src: string; alt: string; className?: string; children: React.ReactNode }> = ({ src, alt, className, children }) => {
  const [open, setOpen] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const show = (event: React.MouseEvent) => {
    if (window.innerWidth < PHONE || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(true);
  };
  return (
    <>
      <a href={src} className={className} ref={link} onClick={show} target="_blank" rel="noopener noreferrer">{children}</a>
      {open && createPortal(
        <Lightbox images={[{ src, alt }]} current={{ src, alt, index: 0 }} onClose={() => setOpen(false)} onNav={() => {}} triggerRef={link} />,
        document.body,
      )}
    </>
  );
};

/** A picture in a note: the column's width, its caption under it, full size on a click. */
export const NoteFigure: React.FC<{
  src: string;
  alt: string;
  width: number;
  height: number;
  /** A phone screen: narrower than the column, so it sits centred on Cool Paper. */
  phone?: boolean;
  /** The caption. Left out when the next line of the note is the caption. */
  children?: React.ReactNode;
}> = ({ src, alt, width, height, phone, children }) => (
  <figure className={`notes__figure${phone ? ' notes__figure--plate' : ''}`}>
    <FullSize src={src} alt={alt} className="notes__zoom">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      <span className="sr-only"> Opens full size.</span>
    </FullSize>
    {children && <figcaption>{children}</figcaption>}
  </figure>
);
