import React from 'react';

/** Ryan's own prompts, copied as typed (DESIGN.md, Prompt display). Several in a row share one avatar and one name. */
const Prompt: React.FC<{ said: string[] }> = ({ said }) => (
  <div className="notes__prompt">
    <span className="notes__prompt-who" aria-hidden="true">RD</span>
    <div className="notes__prompt-said">
      {said.map((line, i) => (
        <blockquote key={line}>
          {i === 0 && <span className="notes__prompt-name">Ryan</span>}
          <p>{line}</p>
        </blockquote>
      ))}
    </div>
  </div>
);

export default Prompt;
