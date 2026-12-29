import React from 'react';

export type Take = { src: string; alt: string; width: number; height: number; label: string; said?: string };

/** Passes at one part of a drawing, in the order they were made, each with what Ryan said when he saw it. */
const Takes: React.FC<{ takes: Take[]; children?: React.ReactNode }> = ({ takes, children }) => (
  <figure className="notes__takes">
    <ol>
      {takes.map(({ src, alt, width, height, label, said }) => (
        <li key={src}>
          <img src={src} alt={alt} width={width} height={height} loading="lazy" />
          <span className="notes__takes-label">{label}</span>
          {said && <q>{said}</q>}
        </li>
      ))}
    </ol>
    {children && <figcaption>{children}</figcaption>}
  </figure>
);

export default Takes;
