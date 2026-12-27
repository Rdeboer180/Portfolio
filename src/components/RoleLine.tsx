import React from 'react';
import { ROLE_LINE } from '../data/site';

/** Who this is, in one line: the first thing a page says after the header. */
const RoleLine: React.FC<{ className?: string }> = ({ className }) => (
  <p className={`role-line${className ? ` ${className}` : ''}`}>{ROLE_LINE}</p>
);

export default RoleLine;
