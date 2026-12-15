// "Craft. Care. Curiosity." The margin note, in my hand, inks itself the
// first time it comes into view and again on hover; the mentor's question
// carries the write-up beside it.
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRESS_IMG } from './pressData';

const PressCraft: React.FC = () => {
  const note = useRef<HTMLElement>(null);
  const [draw, setDraw] = useState(false);
  useEffect(() => {
    const el = note.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setDraw(true); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="craft" aria-labelledby="craft-title">
      <div className="wrap">
        <div>
          <h2 id="craft-title">Craft<i>.</i> Care<i>.</i> Curiosity<i>.</i></h2>
          <p>AI made the first draft cheap. It’s a good starting point and a poor finish line.</p>
          <p>My mentor’s question takes a little longer, and I take it to everything I build. When I set design direction, I want the answer to be a principle the team can use when I’m out of the room. <Link className="draftNote" to="/notes/visual-problem-solver/">Read the note →</Link></p>
          <p>On <Link className="draftNote" to="/notes/simplifying-playdraft-without-losing-the-game/">PlayDraft</Link>, that meant getting friends into a draft with fewer decisions up front. I cut the store. I kept the avatars because they help you spot yourself in the lineup.</p>
          <Link to="/about" className="buttonline"><img src={`${PRESS_IMG}/me.webp`} alt="" width={28} height={28} />More about me ↗</Link>
        </div>
        <aside ref={note} className={draw ? 'draw' : undefined} onAnimationEnd={() => setDraw(false)}>
          <span className="hand hand--aside">The cost of good has never been cheaper.</span>
          <span className="hand">What does better look like?</span>
          <svg viewBox="0 0 295 22" preserveAspectRatio="none" aria-hidden="true"><path d="M2 13 Q90 2 290 7 Q170 9 114 17" stroke="currentColor" strokeWidth="3" fill="none" pathLength={1} strokeLinecap="round" /></svg>
        </aside>
      </div>
    </section>
  );
};

export default PressCraft;
