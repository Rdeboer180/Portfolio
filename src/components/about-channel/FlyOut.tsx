import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import DismissStrip from '../DismissStrip';
import LoopVideo from '../LoopVideo';
import OverlayButton from '../OverlayButton';
import PrototypeFrame from '../PrototypeFrame';
import WheelRackFitmentPrototype from '../WheelRackFitmentPrototype';
import PlayDraftClockPrototype from '../PlayDraftClockPrototype';
import { FIT_SAMPLE, SnapLayout, type SnapProps } from './careerLive';
import { ORDER, PICKS, type PickId } from './careerPicks';
import { EarlyWorkGallery } from './EarlyWork';

export type OpenFrom = { id: PickId; from: DOMRect | null; card?: number };

const SAFE = '/assets/portfolio-safe';
const Shot = ({ src, alt, children }: { src: string; alt: string; children?: React.ReactNode }) => (
  <figure className="fly__shot"><img src={src} alt={alt} />{children && <figcaption>{children}</figcaption>}</figure>
);
const Go = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="text-link" href={href}>{children} <i aria-hidden="true">→</i></a>;

interface DetailProps { jump: (id: PickId) => void; card?: number; snap: SnapProps }

const BODY: Record<PickId, (props: DetailProps) => React.ReactNode> = {
  p01: ({ snap }) => (
    <div className="fly__two">
      <SnapLayout {...snap} />
      {snap.layout === 'taste' ? (
        <div className="fly__links">
          <p className="fly__say">I wrote the feedback I kept giving my AI agents into a Markdown file. They load it as a skill before they design. It tells them how much to show, when to use motion and which parts of my design system to reuse.</p>
          <p className="fly__say">I make the last call in the browser. Here I cut “Marvel has not said no yet.” Look at his face. You know his answer.</p>
          <Go href="/notes/ryan-design-taste-skill/">Read my design taste rules</Go>
        </div>
      ) : (
        <ol className="fly__calls">
          <li><b>One left edge.</b> Four things started in four places.</li>
          <li><b>One gap.</b> Every space is now the same size.</li>
          <li><b>One loud line.</b> The headline leads and the rest steps back.</li>
          <li><b>One thing to press.</b> It is the only orange.</li>
        </ol>
      )}
    </div>
  ),
  'early-work': ({ card }) => <EarlyWorkGallery initialCard={card} />,
  p02: () => (
    <div className="fly__pair">
      <Shot src="/images/about-channel/baxter-building.webp" alt="The Baxter Building playset box and tower">The four heroes in comic panels, and the tower cut away to its labelled floors.</Shot>
      <Shot src="/images/archive/veggietales-toys.webp" alt="Three VeggieTales wooden toys on wood plinths: an alphabet block wagon, a pull-along racer and a standing nativity scene">VeggieTales, 2013–14. Art laid straight onto the grain. <Go href="https://poshmark.com/listing/Larryboy-LarryMobile-Wooden-Pull-Car-2013-Veggie-Tales-VeggieTales-Toy-SEE-DESCR-67a7876ce825d180b4272f2f">See photos of the 2013 LarryMobile</Go></Shot>
    </div>
  ),
  p03: () => (
    <>
      <LoopVideo src={`${SAFE}/landing-pages/cover-loop-v2.mp4`} poster={`${SAFE}/landing-pages/cover-loop-v2-poster.jpg`} label="a Tire Rack landing page scrolling" />
      <p className="fly__say">I started judging a decision by how it behaved in production, and stopped trusting how it looked in a file.</p>
      <Go href="/work/landing-pages/">Read the landing pages study</Go>
    </>
  ),
  p04: () => (
    <>
      <WheelRackFitmentPrototype {...FIT_SAMPLE} />
      <p className="fly__say">200+ tokens and 50+ components in one library. Cheryl Carpenter, who built it in React, called it “one vocabulary to work from instead of two.”</p>
      <Go href="/notes/prototyping-wheelrack-fitment/">Read the note</Go>
    </>
  ),
  p05: () => (
    <>
      <LoopVideo src={`${SAFE}/figma-template-governance/plugin-quicklook.mp4`} poster={`${SAFE}/figma-template-governance/plugin-quicklook-poster.jpg`} label="the four Figma plugins" />
      <p className="fly__say">Project Checklist, Proof Assist, Title Card Generator and Layer Cleanup, all beside one starter template.</p>
      <Go href="/work/figma-template-governance/">Read the study</Go>
    </>
  ),
  p06: () => <Shot src="/images/about-channel/grandville-gremlins.webp" alt="The Grandville Gremlins crest and a black tee printed with it">Grandville Gremlins, crest and tee. Every other team in the league got one too.</Shot>,
  p07: () => (
    <>
      <PlayDraftClockPrototype seconds={30} />
      <p className="fly__say">Simulate before shipping, measure before diagnosing, and treat a confident explanation as the thing most in need of a number.</p>
      <div className="fly__links"><Go href="/notes/eight-wrong-first-drafts/">Read the note</Go><Go href="/work/playdraft/">See PlayDraft</Go></div>
    </>
  ),
  p08: () => (
    <>
      <PrototypeFrame src="/loopstack-desktop-demo/" title="LoopStack desktop app with a sample patient" caption="The real app, with a made-up patient." phoneAlt={{ label: 'Try the phone app demo', href: '/loopstack-demo/' }} />
      <Go href="/work/loopstack/">Read the study</Go>
    </>
  ),
  p09: () => (
    <>
      <LoopVideo src="/images/work/command-taste/command-taste-film.mp4" poster="/images/work/command-taste/command-taste-film-poster.webp" label="the Command Taste film" />
      <p className="fly__say">Command Taste keeps what I copy and turns the pieces I like into rules for my agents. The Mac app is live and the iPhone app is on TestFlight.</p>
      <div className="fly__links"><Go href="/work/command-taste/">See Command Taste</Go><Go href="/notes/ryan-design-taste-skill/">Read the skill note</Go></div>
    </>
  ),
  video: () => (
    // eslint-disable-next-line jsx-a11y/media-has-caption -- the captions are burned into the film
    <video className="fly__film" src="/videos/about/how-i-work.mp4" poster={PICKS.video.image} controls autoPlay playsInline />
  ),
  next: ({ jump }) => (
    <>
      <ol className="fly__board">
        {ORDER.slice(0, 10).map((id) => (
          <li key={id}><span>{PICKS[id].tag.split(' / ')[0]}</span><button type="button" onClick={() => jump(id)}>{PICKS[id].title}</button><small>{PICKS[id].tag.split(' / ')[1]}</small></li>
        ))}
        <li className="is-open"><span>1.11</span><b>On the clock</b><small>Open to remote roles (US)</small></li>
      </ol>
      <Go href="/resume/">Read my resume</Go>
    </>
  ),
};

const HOUSE = 'cubic-bezier(.2,.8,0,1)';

// Fly out or modal (DESIGN.md, Overlays). Early work is a shelf to browse, so it
// flies out from the right, with its own arrows. Every other pick is one thing to
// look at, so it opens in the middle, and its arrows move between those only:
// an arrow never changes the shape of what is open.
const isFlyOut = (id: PickId) => id === 'early-work';
const MODALS: PickId[] = ORDER.filter((id) => !isFlyOut(id));

/** One dialog for every tile. A modal grows out of the tile that opened it. */
export default function FlyOut({ open, snap, onMove, onClose }: { open: OpenFrom; snap: SnapProps; onMove: (id: PickId) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const still = useReducedMotion();
  const title = useRef<HTMLHeadingElement>(null);
  const [leaving, setLeaving] = useState(false);
  const out = isFlyOut(open.id);
  const at = MODALS.indexOf(open.id), pick = PICKS[open.id];
  const go = (d: number) => onMove(MODALS[(at + d + MODALS.length) % MODALS.length]);
  // A fly out slides back the way it came. A modal just goes.
  const leave = () => {
    const el = box.current;
    if (!el?.open || leaving) return;
    if (!out || still) { el.close(); return; }
    setLeaving(true);
    const opts: KeyframeAnimationOptions = { duration: 200, easing: HOUSE, fill: 'forwards' };
    el.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, pseudoElement: '::backdrop' });
    el.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], opts).onfinish = () => el.close();
  };

  useEffect(() => {
    const el = box.current;
    if (!el || el.open) return undefined;
    const back = document.activeElement as HTMLElement | null;
    el.showModal();
    // the title first, as in a case study, not whichever button comes first
    title.current?.focus({ preventScroll: true });
    if (open.from && !still) {
      const to = el.getBoundingClientRect(), a = open.from;
      el.animate(out ? [
        { transform: 'translateX(100%)' },
        { transform: 'translateX(0)' },
      ] : [
        { transform: `translate(${a.left + a.width / 2 - to.left - to.width / 2}px, ${a.top + a.height / 2 - to.top - to.height / 2}px) scale(${a.width / to.width}, ${a.height / to.height})`, opacity: 0.4 },
        { transform: 'none', opacity: 1 },
      ], { duration: 400, easing: HOUSE });
    }
    return () => { back?.focus({ preventScroll: true }); };
  // the dialog opens once; moving between picks only changes its content
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { box.current?.scrollTo({ top: 0 }); }, [open.id]);

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- Escape and the Close button do the same
    <dialog ref={box} className={`fly${out ? ' fly--out' : ''}`} data-pick={open.id} aria-labelledby="fly-title" onClose={onClose} onCancel={(e) => { if (e.target !== box.current) return; e.preventDefault(); leave(); }} onClick={(e) => { if (e.target === box.current) leave(); }}>
      {out && <DismissStrip label="Back to About" open={!leaving} onDismiss={leave} width="var(--fly-width)" />}
      <div className="fly__in">
        <header>
          <div><p className="tag">{pick.tag}</p><h2 id="fly-title" ref={title} tabIndex={-1}>{pick.title}</h2></div>
          <nav aria-label={at >= 0 ? 'Picks' : 'Close'}>
            {at >= 0 && <>
              <OverlayButton glyph="previous" label="Previous pick" onClick={() => go(-1)} />
              <OverlayButton glyph="next" label="Next pick" onClick={() => go(1)} />
            </>}
            <OverlayButton glyph="close" label="Close" onClick={leave} />
          </nav>
        </header>
        <div className="fly__body" key={open.id}>
          {BODY[open.id]({ card: open.card, snap, jump: (id) => { box.current?.close(); requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' })); } })}
        </div>
      </div>
    </dialog>
  );
}
