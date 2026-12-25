import React from 'react';
import '../styles/components/_level-type.scss';

// Both the scroll scene and the React previews use this one line of real text.
// The fixed measure fits the variable font inside the artboard at any width.
export const levelType = '<svg class="level-type" viewBox="0 0 1350 256" aria-hidden="true"><text x="0" y="245" textLength="1338" lengthAdjust="spacingAndGlyphs">LEVEL <tspan>16.</tspan></text></svg>';

export default function LevelType() {
  return <span aria-label="Level 16" role="img" dangerouslySetInnerHTML={{ __html: levelType }} />;
}
