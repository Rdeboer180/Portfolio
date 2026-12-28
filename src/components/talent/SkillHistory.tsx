// ============================================
// The skill tree as a version history (/talent-tree/)
// Upgrade concept "Version history", picked by Ryan on 24 December 2026. The
// 91 points sit in three isometric sheets; the panel beside them is the career,
// saved one version at a time. Press a version and the tree goes back to it,
// every point returning to the row that earned it. Six skills at 5 hold the
// cards, on the home pack's pressed paper.
//
// The resting page is all here in markup. historyMotion.ts moves it.
// ============================================

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DIVE_CHANNEL, DIVE_STORY, HISTORY, NEXT_VERSION } from '../../data/talent/history';
import { PROTECTED_WORK } from '../../data/protectedWork';
import { PAPERS } from '../../utils/pressedPaper';
import { RYAN_CLASS_LABEL, RYAN_NODE_NOTES, RYAN_NODE_PROOF } from '../../data/talent/ryan';
import { TREES } from '../../data/talent/trees';
import ProjectLink from '../ProjectLink';
import { ClassLabel } from './ClassName';
import Glyph, { GlyphShapes } from './Glyph';
import { FILM_SECONDS, HistoryMotion, createHistoryMotion } from './historyMotion';
import {
  ABILITY_ROWS, DRAWING, LATEST, MASTERED, Mode, PAINT_ORDER, SKILLS, Skill, VERSION_POINTS,
  nameLines, r2, rankAt, sheetCount, sheetTotal, skillLabel, stackPose, totalAt,
} from './historyTree';

const [CLASS_PRIMARY, CLASS_SECONDARY] = RYAN_CLASS_LABEL.split(' / ');
const VERSIONS = HISTORY.map((_, i) => i);
const FILM_LENGTH = `0:${FILM_SECONDS}`;

// ── The drawing. Rendered once, finished; the motion takes it from there. ────

const Art: React.FC<{ mode: Mode }> = React.memo(({ mode }) => {
  const g = DRAWING[mode];
  const id = (part: string) => `skill-history-${mode}-${part}`;
  const small = mode === 'small';
  return (
    <svg className="skill-history__art" viewBox={`0 0 ${g.width} ${g.height}`} aria-hidden="true" focusable="false">
      <defs>
        <path id={id('top')} d={g.chipTop} />
        <path id={id('side')} d={g.chipSide} />
        <linearGradient id={id('foil')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--rd-steel)' }} />
          <stop offset=".25" style={{ stopColor: 'var(--rd-paper)' }} />
          <stop offset=".45" style={{ stopColor: 'var(--rd-orange-soft)' }} />
          <stop offset=".68" style={{ stopColor: 'var(--rd-steel-light)' }} />
          <stop offset=".85" style={{ stopColor: 'var(--rd-paper)' }} />
          <stop offset="1" style={{ stopColor: 'var(--rd-steel)' }} />
        </linearGradient>
        <filter id={id('shade')} x="-10%" y="-20%" width="120%" height="160%">
          <feDropShadow dx="0" dy="9" stdDeviation="9" floodOpacity=".09" />
        </filter>
      </defs>
      {TREES.map((tree, i) => {
        const words = tree.name.split(' and ');
        const lines = small ? [words[0]] : words.map((w, n) => (n < words.length - 1 ? `${w} and` : w));
        return (
          <g key={tree.id} transform={`translate(0 ${g.top + i * g.gap})`}>
            <path className="skill-history__sheet-edge" d={g.sheetEdge} filter={`url(#${id('shade')})`} />
            <path className="skill-history__sheet" d={g.sheet} />
            <text className="skill-history__sheet-name" x={small ? 0 : g.width} y={small ? g.across[1] + 21 : g.along[1] + 4}>
              {lines.map((line, n) => <tspan key={line} x={small ? 0 : g.width} dy={n ? 16 : 0}>{line}</tspan>)}
              <tspan
                className="skill-history__sheet-count"
                data-count={i}
                {...(small ? { dx: 8 } : { x: g.width, dy: 17 })}
              >
                {sheetCount(sheetTotal(i, LATEST), mode)}
              </tspan>
            </text>
          </g>
        );
      })}
      {PAINT_ORDER.map((s) => {
        const rank = rankAt(s, LATEST);
        const pose = stackPose(s, g, rank);
        const fresh = s.points.some((p) => p.version === LATEST);
        const ink = rank === 5 ? ' is-mastered' : fresh ? ' is-new' : rank ? ' is-on' : '';
        return (
          <g key={s.id} className="skill-history__stack" data-skill={s.i} transform={`translate(${g.at[s.i].map(r2).join(' ')})`}>
            <use className="skill-history__foot" href={`#${id('top')}`} />
            <g className="skill-history__shadow" opacity={pose.shadow}>
              <use href={`#${id('top')}`} transform="translate(5 4)" />
            </g>
            {s.points.map((p) => (
              <g
                key={p.i}
                className={`skill-history__chip${p.level === 4 ? ' is-mastered' : p.version === LATEST ? ' is-new' : ''}`}
                data-point={p.i}
                transform={`translate(0 ${-(p.level + 1) * g.chip})`}
              >
                <use className="skill-history__chip-side" href={`#${id('side')}`} />
                <use className="skill-history__chip-top" href={`#${id('top')}`} />
                {p.level === 4 && <use className="skill-history__chip-foil" href={`#${id('top')}`} stroke={`url(#${id('foil')})`} />}
              </g>
            ))}
            <g className={`skill-history__glyph${ink}`} transform={pose.glyph}>
              <g transform={g.glyphMatrix}><GlyphShapes name={s.glyph} /></g>
            </g>
            <text className={`skill-history__name${fresh ? ' is-new' : rank ? '' : ' is-empty'}`} transform={pose.name}>
              {nameLines(s, mode).map((line, n) => <tspan key={line} x={0} dy={n ? 12 : 0}>{line}</tspan>)}
            </text>
          </g>
        );
      })}
      <g className="skill-history__thread" />
      <path className="skill-history__ring" d={g.ring} visibility="hidden" />
    </svg>
  );
});
Art.displayName = 'Art';

interface NodesProps {
  mode: Mode;
  version: number;
  /** The one skill in the tab order; arrows move it. */
  stop: number;
  picked: number;
  onPick: (skill: number) => void;
  onHover: (skill: number) => void;
}

/** One tab stop for the tree. Arrows walk it the way it is drawn. */
const Tree: React.FC<NodesProps> = ({ mode, version, stop, picked, onPick, onHover }) => {
  const g = DRAWING[mode];
  const box = useRef<HTMLDivElement>(null);
  const skillOf = (target: EventTarget) => {
    const b = (target as Element).closest('button[data-skill]');
    return b ? SKILLS[Number(b.getAttribute('data-skill'))] : null;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const s = skillOf(e.target);
    const [dx, dy] = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, number[]>)[e.key] || [0, 0];
    if (!s || (!dx && !dy)) return;
    e.preventDefault();
    const next = SKILLS.find((z) => z.col === s.col + dx && z.sheet * 2 + z.row === s.sheet * 2 + s.row + dy);
    if (!next || !box.current) return;
    if (picked !== next.i) onPick(next.i);
    (box.current.querySelector(`button[data-skill="${next.i}"]`) as HTMLElement).focus();
  };
  return (
    <div
      ref={box}
      className={`skill-history__tree skill-history__tree--${mode}`}
      data-tree={mode}
      role="group"
      aria-label="Skills"
      onKeyDown={onKeyDown}
      onPointerOver={(e) => { if (e.pointerType === 'mouse') { const s = skillOf(e.target); onHover(s ? s.i : -1); } }}
      onPointerLeave={() => onHover(-1)}
    >
      <Art mode={mode} />
      {PAINT_ORDER.map((s) => (
        <button
          key={s.id}
          type="button"
          className="skill-history__node"
          data-skill={s.i}
          aria-label={skillLabel(s, rankAt(s, version))}
          aria-pressed={picked === s.i}
          tabIndex={stop === s.i ? 0 : -1}
          style={{ left: `${r2((100 * g.at[s.i][0]) / g.width)}%`, top: stackPose(s, g, rankAt(s, LATEST)).top }}
          onClick={() => onPick(picked === s.i ? -1 : s.i)}
        />
      ))}
    </div>
  );
};

// ── The caption under the tree ──────────────────────────────────────────────

const WorkLink: React.FC<{ to: string; label: string }> = ({ to, label }) => (
  <span className="skill-history__work">
    <ProjectLink to={to} className="text-link">{label} <i aria-hidden="true">→</i></ProjectLink>
    {PROTECTED_WORK.has(to.split('/')[2]) && <span className="skill-history__lock">password</span>}
  </span>
);

const SkillCaption: React.FC<{ skill: Skill; version: number }> = ({ skill, version }) => {
  const earned = VERSIONS.filter((v) => v <= version)
    .map((v) => ({ v, n: skill.points.filter((p) => p.version === v).length }))
    .filter((e) => e.n);
  const own = RYAN_NODE_NOTES[skill.id];
  const work = RYAN_NODE_PROOF[skill.id] || [];
  const line = own ? own.note : work.length ? work[0].detail : '';
  return (
    <>
      <b>{skill.name}</b>
      <span>{earned.length ? earned.map((e) => `${HISTORY[e.v].name} +${e.n}`).join(', ') : 'No points yet'}</span>
      {earned.length > 0 && line && <p>{own && own.agent && <em>Agent-built. </em>}{line}</p>}
      {earned.length > 0 && work.map((w) => <WorkLink key={w.to} to={w.to} label={w.label} />)}
    </>
  );
};

const AbilityCaption: React.FC<{ index: number; version: number }> = ({ index, version }) => {
  const a = ABILITY_ROWS[index];
  return version < a.opensAt
    ? <><b>{a.name}</b><span>Opens with {HISTORY[a.opensAt].name}.</span></>
    : <><b>{a.name}</b><span>{a.line}.</span><WorkLink to={a.proof.to} label={a.proof.label} /></>;
};

const met = (index: number, version: number) =>
  ABILITY_ROWS[index].recipe.filter((r) => rankAt(SKILLS[r.skill], version) >= r.min).length;

const bringUp = (e: HTMLElement, block: 'start' | 'end') => {
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  e.scrollIntoView({ block, behavior: still ? 'auto' : 'smooth' });
};

// ── The page ────────────────────────────────────────────────────────────────

const PlayButton: React.FC<{ playing: boolean; onClick: () => void }> = ({ playing, onClick }) => (
  <button type="button" className="skill-history__play btn btn--primary btn--md" onClick={onClick}>
    {playing ? 'Stop' : <>Watch it grow <span className="skill-history__time">{FILM_LENGTH}</span></>}
  </button>
);

const SkillHistory: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const motion = useRef<HistoryMotion | null>(null);
  const [version, setVersion] = useState(LATEST);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState(-1);
  const [hovered, setHovered] = useState(-1);
  const [ability, setAbility] = useState(-1);
  const [stop, setStop] = useState(0);

  useEffect(() => {
    if (!root.current) return undefined;
    const m = createHistoryMotion(root.current, { onVersion: setVersion, onPlaying: setPlaying });
    motion.current = m;
    return () => { motion.current = null; m.destroy(); };
  }, []);
  useEffect(() => { if (motion.current) motion.current.look(picked, ability); }, [picked, ability]);

  const clear = useCallback(() => { setPicked(-1); setHovered(-1); setAbility(-1); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') clear(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clear]);

  // Below 1024px the tree is under the bar, so a press brings the bar up to it.
  const showBar = () => { if (bar.current && bar.current.offsetParent) bringUp(bar.current, 'start'); };
  // An ability is drawn through the tree above it; bring that back into view.
  useEffect(() => {
    if (ability >= 0 && stage.current && stage.current.getBoundingClientRect().top < 0) bringUp(stage.current, 'end');
  }, [ability]);
  const toggleFilm = () => {
    if (!motion.current) return;
    if (playing) { motion.current.stop(); return; }
    clear();
    showBar();
    motion.current.play();
  };
  const go = (v: number) => { if (motion.current) motion.current.go(v); };
  const walk = (e: React.KeyboardEvent) => {
    const by = /^Arrow(Up|Right)$/.test(e.key) ? 1 : /^Arrow(Down|Left)$/.test(e.key) ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const v = Math.max(0, Math.min(LATEST, version + by));
    go(v);
    const next = e.currentTarget.querySelector(`[data-version="${v}"]`) as HTMLElement | null;
    if (next) next.focus();
  };
  const pick = (skill: number) => {
    setAbility(-1);
    setHovered(-1);
    setPicked(skill);
    if (skill >= 0) setStop(skill);
  };
  const follow = (i: number) => {
    setPicked(-1);
    setHovered(-1);
    setAbility(ability === i ? -1 : i);
  };

  const at = version >= 0 ? HISTORY[version] : null;
  // Hover previews a skill until something is picked; then the pick holds.
  const shown = picked >= 0 || ability >= 0 ? picked : hovered;
  const tree = { version, stop, picked, onPick: pick, onHover: setHovered };

  return (
    <div className="skill-history" ref={root}>
      <div className="skill-history__inner">
        <div className="skill-history__lead">
          <div className="skill-history__intro">
            <h1>Skill tree, <span><span data-total="">{totalAt(LATEST)}</span> points in.</span></h1>
            <p><ClassLabel primary={CLASS_PRIMARY} secondary={CLASS_SECONDARY} /></p>
          </div>
          <section className="skill-history__mastered">
            <h2>Mastered <span data-mastered="">{`${MASTERED.length} of ${MASTERED.length}`}</span></h2>
            <ol>
              {MASTERED.map((p, i) => {
                const s = SKILLS[p.skill];
                return (
                  <li key={s.id} data-slot="">
                    <Glyph name={s.glyph} size={28} />
                    <div className={`skill-history__card pressed pressed--${PAPERS[i % PAPERS.length]}`}>
                      <div className="skill-history__face">
                        <Glyph name={s.glyph} size={28} />
                        <strong>{s.name}</strong>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
          <div className="skill-history__bar" ref={bar}>
            <header>
              <h2>Version history</h2>
              <PlayButton playing={playing} onClick={toggleFilm} />
            </header>
            <ol onKeyDown={walk}>
              {HISTORY.map((v, i) => (
                <li key={v.id}>
                  <button
                    type="button"
                    className={i <= version ? 'is-saved' : undefined}
                    data-version={i}
                    data-segment={i}
                    aria-label={`${v.name}, ${VERSION_POINTS[i].length} points`}
                    aria-current={i === version}
                    onClick={() => go(i)}
                  />
                </li>
              ))}
            </ol>
            <div className="skill-history__now" aria-live="polite">
              {at ? (
                <>
                  <b>{at.name} <span className="skill-history__date">{at.date}</span></b>
                  <strong>{at.how}</strong>
                  <p>
                    {at.id === 'dive-club' ? (
                      <>
                        {DIVE_STORY}{' '}
                        <a className="text-link" href={DIVE_CHANNEL} target="_blank" rel="noopener noreferrer">
                          Dive Club on YouTube ↗
                        </a>
                      </>
                    ) : at.what}
                  </p>
                </>
              ) : <b>Before any of it</b>}
            </div>
          </div>
        </div>

        <section className="skill-history__stage" aria-label="The tree" ref={stage}>
          <Tree mode="wide" {...tree} />
          <Tree mode="small" {...tree} />
          <div className={`skill-history__caption${picked >= 0 || ability >= 0 ? ' is-open' : ''}`} aria-live="polite">
            {shown >= 0 && <SkillCaption skill={SKILLS[shown]} version={version} />}
            {shown < 0 && ability >= 0 && <AbilityCaption index={ability} version={version} />}
            {shown < 0 && ability < 0 && (
              <>
                {at && <strong>{at.how}</strong>}
                <span className="skill-history__key skill-history__key--new">Added in this version</span>
                <span className="skill-history__key">Already there</span>
                <span className="skill-history__key skill-history__key--mastered">Mastered</span>
              </>
            )}
          </div>
        </section>

        <section className="skill-history__unlocks">
          <h2>What they unlock</h2>
          <ul>
            {ABILITY_ROWS.map((a, i) => {
              const have = met(i, version);
              const open = have === a.recipe.length;
              return (
                <li key={a.id}>
                  <button type="button" className={open ? 'is-open' : undefined} aria-pressed={ability === i} onClick={() => follow(i)}>
                    <span>{a.name}</span>
                    {!open && <i>{`${have} of ${a.recipe.length}`}</i>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="skill-history__versions" aria-label="Version history">
          <header>
            <h2>Version history</h2>
            <PlayButton playing={playing} onClick={toggleFilm} />
          </header>
          <ol reversed onKeyDown={walk}>
            <li className="skill-history__next">
              <div className="skill-history__title"><span>Next</span><span className="skill-history__date">not saved yet</span></div>
              <p>{NEXT_VERSION}</p>
            </li>
            {VERSIONS.slice().reverse().map((i) => {
              const v = HISTORY[i];
              return (
                <li key={v.id}>
                  <button type="button" data-version={i} aria-current={i === version} onClick={() => { showBar(); go(i); }}>
                    <span className="skill-history__title"><span>{v.name}</span><span className="skill-history__date">{v.date}</span></span>
                    <span className="skill-history__what">{v.what}</span>
                    <span className="skill-history__cells" role="img" aria-label={`${VERSION_POINTS[i].length} points`} data-cells={i}>
                      {VERSION_POINTS[i].map((p) => <i key={p.i} className="is-saved" />)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <Link to="/#projects" className="skill-history__see text-link">See the work <i aria-hidden="true">→</i></Link>
        </section>
      </div>
    </div>
  );
};

export default SkillHistory;
