// "Peer review", graded like a card: each recommendation is a slab with its
// label plate, and the whole set carries one overall grade.
import React, { useEffect, useRef, useState } from 'react';
import { PEERS, RECOMMENDATIONS_HREF } from './pressData';
import { useArrival } from './useArrival';

const initials = (name: string) => name.split(' ').map((s) => s[0]).join('');

const PressReview: React.FC = () => {
  const [who, setWho] = useState(0);
  const section = useRef<HTMLElement>(null);
  const slab = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useArrival(slab, section, 75, 36);
  // A new card settles into the slab.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.current?.animate([{ opacity: 0.55, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }, [who]);
  const p = PEERS[who];
  return (
    <section className="dots slabBand" id="reviews" ref={section} aria-labelledby="reviews-title">
      <div className="wrap">
        <div>
          <span className="meta">PSA-style grading &nbsp; / &nbsp; 2026</span>
          <div className="gradeTitle">
            <h2 id="reviews-title">Peer review</h2>
            <div className="seal"><small>OVERALL</small><strong>10</strong>GEM MINT</div>
          </div>
          <p>Pick a card to hear from the people I worked with at Tire Rack.</p>
          <div className="people">
            {PEERS.map((peer, i) => (
              <button key={peer.name} type="button" className={`peerpick${i === who ? ' active' : ''}`} aria-pressed={i === who} onClick={() => setWho(i)}>
                <span className="avatar">{initials(peer.name)}</span>
                <span>{peer.name}<span className="subject">{peer.topic}</span></span>
              </button>
            ))}
          </div>
          <a className="text-link" href={RECOMMENDATIONS_HREF} target="_blank" rel="noopener noreferrer">Read the full recommendations ↗</a>
          <p className="gradeNote">The quotes are theirs. The grade is my nod to the cards in my binder.</p>
        </div>
        <article className="slab" aria-live="polite" ref={slab}>
          <div className="plate">
            <div><small>RYAN DEBOER &nbsp; / &nbsp; 2026</small><b>{p.topic.toUpperCase()}</b><div className="bars" /><small>RD–26–00{who + 1}</small></div>
            <div className="mint"><small>CARD</small><strong>0{who + 1}</strong><b>OF 04</b></div>
          </div>
          <div className="gradecard" ref={card}>
            <div className="rdProof"><b>RD</b><small>PEER REVIEW &nbsp; / &nbsp; 0{who + 1}</small></div>
            <p>“{p.quote}”</p>
            <div className="sign">
              <span className="avatar">{initials(p.name)}</span>
              <div><b>{p.name}</b><small>{p.role} · Tire Rack</small></div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};

export default PressReview;
