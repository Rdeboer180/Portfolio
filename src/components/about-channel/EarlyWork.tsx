import React, { useEffect, useRef, useState } from 'react';
import { ARCHIVE_CARDS } from '../../data/archiveCards';
import { attachCardLight } from '../../utils/cardLight';
import ArchiveCard from '../ArchiveCard';

// The four pieces before the toy packaging, in the archive's printed order.
const hand = ARCHIVE_CARDS.filter((card) => card.year === 'Before 2013');

interface HandProps {
  onOpen: (index: number) => React.MouseEventHandler<HTMLButtonElement>;
}

export function EarlyWorkHand({ onOpen }: HandProps) {
  const fan = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (fan.current) return attachCardLight(fan.current, { selector: '[data-foil-card]', hand: true });
  }, []);

  return (
    <div className="early-work">
      <div className="early-work__fan" ref={fan} role="group" aria-label="Early work">
        {hand.map((card, i) => (
          <div key={card.slug} data-card-slot="">
            {/* The button stays put while the card lifts. Overlapping edges never steal hover. */}
            <button type="button" aria-label={`Open ${card.title}, ${card.subtitle}`} aria-haspopup="dialog" onClick={onOpen(i)} />
            <div className="early-work__pose" aria-hidden="true">
              <div data-foil-card="">
                <ArchiveCard card={card} total={hand.length} />
                <span className="card-light card-light--matte" aria-hidden="true" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EarlyWorkGallery({ initialCard }: { initialCard?: number }) {
  const [index, setIndex] = useState(initialCard);
  // A direct click on a card in the hand still goes to its original artwork.
  if (index !== undefined) {
    const card = hand[index];
    return (
      <>
        <div className="segmented" role="group" aria-label="Early projects">
          {hand.map((item, i) => (
            <button key={item.slug} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.title}</button>
          ))}
        </div>
        <figure className="fly__shot" aria-live="polite">
          <img src={card.hero} alt={card.heroAlt} />
          <figcaption><b>{card.title}</b> · {card.subtitle} · {card.year}</figcaption>
        </figure>
        <button type="button" className="text-link" onClick={() => setIndex(undefined)}>See all seven cards <i aria-hidden="true">→</i></button>
      </>
    );
  }

  return <WornCards />;
}

function WornCards() {
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let active = true;
    import('./earlyBill').then(({ mountBill }) => {
      if (active && list.current && toggle.current) stop = mountBill(list.current, toggle.current);
    });
    return () => { active = false; stop?.(); };
  }, []);
  return (
    <div className="fly__archive">
      <div className="fly__links">
        <p className="tag">Now showing</p>
        <button ref={toggle} type="button" className="btn btn--secondary btn--md"><b>Play</b></button>
      </div>
      <ul className="fly__bill" aria-label="Seven early projects" ref={list} />
    </div>
  );
}
