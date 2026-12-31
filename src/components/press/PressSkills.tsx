import React, { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ReactComponent as Sketch } from '../../assets/desk/objects/skill-sketch.svg';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { drawFigure, loadArt, useNearView } from '../talent/figure';
import { stickerPeel } from './skillPeel';
import '../../styles/components/_press-skills.scss';

export default function PressSkills() {
  const stage = useRef<HTMLAnchorElement>(null);
  const portrait = useRef<SVGGElement>(null);
  const peel = useRef<ReturnType<typeof stickerPeel> | null>(null);
  const near = useNearView(stage);
  const reduced = useReducedMotion();
  const id = 'sketch' + useId().replace(/:/g, '');

  useEffect(() => {
    if (!near) return;
    const mount = portrait.current!;
    let disposed = false;
    loadArt().then(art => {
      if (disposed) return;
      drawFigure(art, mount, 6, id);
      const drawing = mount.firstElementChild!;
      drawing.setAttribute('width', '384');
      drawing.setAttribute('height', '512');
      drawing.querySelector(':scope > ellipse')?.remove();
    }).catch(() => {
      // The annotated sketch and the link still work if the art chunk is offline.
      if (!disposed) mount.replaceChildren();
    });
    return () => { disposed = true; };
  }, [id, near]);

  useEffect(() => {
    const motion = stickerPeel(stage.current!);
    if (!reduced) peel.current = motion;
    return () => {
      motion.stop();
      peel.current = null;
    };
  }, [reduced]);

  const trigger = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== 'touch') peel.current?.play();
    },
    onFocus: (event: React.FocusEvent) => {
      if (event.currentTarget.matches(':focus-visible')) peel.current?.play();
    },
  };

  return (
    <section className="skills" id="skill-tree" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="copy">
          <small>04　 /　 Skill tree</small>
          <h2 id="skills-title">I sketched my career as a skill tree<em>.</em></h2>
          <p>
            I started with type and layout. Sixteen years later, I’m building prototypes in code.
            Here’s how one skill led to the next.
          </p>
          <Link to="/talent-tree/" className="goTree" {...trigger}>
            Explore all 30 skills
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12H20M13 5L20 12L13 19" />
            </svg>
          </Link>
        </div>
        <Link className="skillSketch" to="/talent-tree/" ref={stage} {...trigger}
          aria-label="Explore the skill tree. My sketch branches into design, technical skills and code beside my Level 16 character.">
          <div className="sketchPaper" aria-hidden="true">
            <Sketch />
            <i className="sketchTape" />
          </div>
          <svg className="sketchSticker" viewBox="55 0 274 512" aria-hidden="true">
            <defs>
              <filter id={id + 'die'} x="-35%" y="-35%" width="170%" height="180%" colorInterpolationFilters="sRGB">
                <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="edge" />
                <feFlood floodColor="var(--sticker-die-cut)" />
                <feComposite in2="edge" operator="in" result="border" />
                <feMerge><feMergeNode in="border" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <clipPath id={id + 'front'}><polygon points="40,-15 345,-15 345,458 261,527 40,527" /></clipPath>
              <linearGradient id={id + 'glue'} gradientUnits="userSpaceOnUse" x1="329">
                <stop stopColor="var(--rd-steel)" />
                <stop offset=".08" stopColor="var(--rd-cool-paper)" />
                <stop offset=".21" stopColor="var(--rd-paper)" />
                <stop offset=".73" stopColor="var(--rd-cool-paper)" />
                <stop offset="1" stopColor="var(--rd-steel-light)" />
              </linearGradient>
              <g id={id + 'cut'} filter={`url(#${id}die)`} ref={portrait} />
              <mask id={id + 'mask'} maskUnits="userSpaceOnUse" x="35" y="-15" width="315" height="545"
                style={{ maskType: 'alpha' }}>
                <use href={'#' + id + 'cut'} />
              </mask>
            </defs>
            <use href={'#' + id + 'cut'} clipPath={`url(#${id}front)`} />
            <path data-fold="" mask={`url(#${id}mask)`} fill={`url(#${id}glue)`} />
          </svg>
          <svg className="sketchLines" aria-hidden="true" viewBox="0 0 79 72">
            <path fill="none" stroke="var(--rd-signal-orange)" strokeWidth="6" strokeLinecap="round"
              d="M17 30Q21 22 26 4 M32 40Q52 19 61 16 M47 55Q62 50 74 50" />
          </svg>
          <img className="sketchPencil" src="/images/notes/sunday/pencil.svg" alt="" />
        </Link>
      </div>
    </section>
  );
}
