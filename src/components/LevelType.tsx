import React from 'react';
import '../styles/components/_level-type.scss';

// The scroll scene and React previews share the same display lettering.
// The fixed measure fits the variable font inside the artboard at any width.
export const levelType = '<svg class="level-type" preserveAspectRatio="none" viewBox="0 0 1350 256" aria-hidden="true"><text x="0" y="245" textLength="1338" lengthAdjust="spacingAndGlyphs">LEVEL <tspan>16.</tspan></text></svg>';

export const stackedLevelType = '<svg class="level-type" preserveAspectRatio="none" viewBox="0 0 1350 604" aria-hidden="true"><text x="0" y="247" textLength="1338" lengthAdjust="spacingAndGlyphs">LEVEL</text><text x="0" y="595" style="font-size:395px" textLength="1338" lengthAdjust="spacingAndGlyphs"><tspan>16.</tspan></text></svg>';

export default function LevelType() {
  return <span aria-label="Level 16" role="img" dangerouslySetInnerHTML={{ __html: levelType }} />;
}
