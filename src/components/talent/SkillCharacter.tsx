import React from 'react';
import '../../styles/components/_skill-character.scss';

// The sheet supplies the body and face. Gear and cloth move independently.
export default function SkillCharacter({ level, children }: {
  level: 1 | 16;
  children?: React.ReactNode;
}) {
  return (
    <div className="skill-character" data-level={level} aria-hidden="true">
      {children}
      <div className="skill-character__figure" />
      <div className="skill-character__tool" />
    </div>
  );
}
