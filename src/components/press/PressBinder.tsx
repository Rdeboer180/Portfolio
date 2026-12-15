// "01 / Selected work": the work as a leather binder. Index tabs on the left
// pick a layer of the work, two pages of six sleeves hold the cards, and a
// card lifts out into a dialog with its study. The frame's motion: the page
// swings in from the spine on every turn, and the sleeves catch the light
// where the pointer is.
import React, { useEffect, useRef, useState } from 'react';
import { EMAIL_HREF } from '../../data/site';
import { BINDER, BINDER_LAYERS, binderCard } from './pressData';

const ACCESS_HREF = `${EMAIL_HREF}?subject=Portfolio%20access`;
const PER_PAGE = 6;

const PressBinder: React.FC = () => {
  const [layer, setLayer] = useState(0);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const first = useRef(true);
  const list = BINDER_LAYERS[layer].studies;
  const twoPages = list.length > PER_PAGE;

  // Every turn, the page swings in from the spine.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    grid.current?.animate(
      [{ opacity: 0.3, transform: 'perspective(1400px) rotateY(-28deg)' }, { opacity: 1, transform: 'none' }],
      { duration: 400, easing: 'cubic-bezier(.2,.8,0,1)' },
    );
  }, [layer, page]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const chooseLayer = (i: number) => { if (i === layer && page === 0) return; setLayer(i); setPage(0); };
  const light = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.currentTarget.querySelectorAll<HTMLElement>('.sleeve').forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--light', `${32 + ((e.clientX - r.left - r.width / 2) / r.width) * 33}%`);
    });
  };
  const study = open === null ? null : BINDER[open];

  return (
    <section className="archive" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <header className="chapter">
          <div><span className="meta">01 / Selected work</span><h2 id="work-title">Systems, products, and tools I’ve shipped</h2></div>
          <em>Pick one, it lifts out ↓</em>
        </header>
        <div className="album">
          <aside className="leather">
            <div className="emboss">RDB</div>
            <div>
              <small>Pages</small>
              <div className="pagers">
                {[0, 1].map((n) => (
                  <button key={n} type="button" aria-pressed={page === n} disabled={n === 1 && !twoPages} onClick={() => setPage(n)}>
                    Page {n + 1} <span>{n ? '07–12' : `01–0${Math.min(PER_PAGE, list.length)}`}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="indexes">
              <small>Layers</small>
              {BINDER_LAYERS.map((l, i) => (
                <button key={l.name} type="button" aria-pressed={layer === i} onClick={() => chooseLayer(i)}>{l.name}<span>{l.studies.length}</span></button>
              ))}
            </div>
            <div className="safe">
              <svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></svg> 7 private studies
            </div>
            <a className="ask" href={ACCESS_HREF}>Request access ↗</a>
          </aside>
          <div className="hinge" aria-hidden="true"><i /><i /><i /></div>
          <div className="plastic" onPointerMove={light}>
            <div className="sleevegrid" ref={grid}>
              {Array.from({ length: PER_PAGE }, (_, k) => {
                const j = list[PER_PAGE * page + k];
                return (
                  <div className="sleeve" key={k}>
                    {j !== undefined && (
                      <button type="button" className="card" aria-label={`Open ${BINDER[j].name}`} onClick={() => setOpen(j)}>
                        <img src={binderCard(j)} alt={BINDER[j].name} loading="lazy" width={268} height={373} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="pagebar">
          <small aria-live="polite">{BINDER_LAYERS[layer].name} / {list.length} studies</small>
          <button type="button" className="link" onClick={() => (twoPages ? setPage(1 - page) : chooseLayer(0))}>
            {twoPages ? (page ? '← Previous page' : 'Turn the page →') : 'Show all work ↗'}
          </button>
        </div>
      </div>
      <dialog ref={dialog} onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dialog.current) setOpen(null); }} aria-label={study ? study.name : 'Study'}>
        <button type="button" className="close" aria-label="Close" onClick={() => setOpen(null)}>×</button>
        {study && open !== null && (
          <div className="inside">
            <img alt={study.name} src={binderCard(open)} />
            <div>
              <span className="meta">{study.meta}</span>
              <h2>{study.name}</h2>
              <p>{study.copy}</p>
              <a className="link" href={`/work/${study.slug}/`} onClick={() => setOpen(null)}>
                {study.caseStudy ? 'Read the case study' : 'View project overview'} ↗
              </a>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default PressBinder;
