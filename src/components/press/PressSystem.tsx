import { reviewHref } from "../../utils/reviewRoutes";
// "One system, from sketch to production": the SystemSizes figure (the site's
// own sizes__ styles), made something to try. Each layer of the source opens
// to say what it does, and the drift loop runs one real question: my cards
// got a second link, so does it need its own style?
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const LAYERS = [
  { name: 'llms.txt', short: 'Where an agent starts', info: 'This file points agents to the rules and the component catalog before they start a sketch.' },
  { name: 'Rules and skills', short: 'DESIGN.md, AGENTS.md, skills', info: 'DESIGN.md sets the visual rules. AGENTS.md tells an agent when to check its work.' },
  { name: 'MCP server', chip: 'foundation', short: '9 read-only tools', info: 'An agent can look up the existing link and check its styles through MCP. Only a person can approve a change.' },
  { name: 'Generated from the code', short: 'Catalog, rules, drift', info: 'Each build reads the code again so the next sketch starts with the components we actually use.' },
];
const SIZES = [
  { key: 'sketch', tag: 'Sketch · anyone', body: 'Real tokens. Rough layout.' },
  { key: 'playground', tag: 'Playground · the team', body: 'Real components. No production.' },
  { key: 'production', tag: 'Production · reviewed', body: 'The full review.' },
];
const RECORD = ['Keep one link style. Only the destinations change.', 'Define when the new style applies and add it to the catalog.'];

const PressSystem: React.FC = () => {
  const [openLayer, setOpenLayer] = useState<number | null>(2);
  const [choice, setChoice] = useState(0);
  return (
    <section className="wrap how" aria-labelledby="how-title">
      <div className="sysIntro">
        <span className="meta">How I work / Design systems</span>
        <h2 id="how-title">One system, from sketch to production</h2>
        <p>Cheryl and I used the <a href={reviewHref('/work/wheelrack/')}>WheelRack library</a> across ten retail partners. For Tire Rack’s retail redesign, I matched the <a href={reviewHref('/work/aem-component-system/')}>AEM component library</a> to the names in our Sass.</p>
        <p>On this site, my agents flag changes. I decide what belongs in the system. Take the links on my cards. Do they need their own style?</p>
        <div className="systemLinks">
          <a className="buttonline" href={reviewHref('/notes/a-design-system-in-more-than-one-size/')}>Read my approach ↗</a>
          <Link className="link" to="/design-system">Explore the live system ↗</Link>
        </div>
      </div>
      <figure className="sizes sizes--source">
        <div className="sizes__source">
          <div className="sizes__side-col">
            <p className="sizes__tag sizes__tag--caps">Reads the rules</p>
            <ol className="sizes__stack" aria-label="Three sizes, reading the source">
              {SIZES.map((s) => (
                <li key={s.key} className={`sizes__card sizes__card--${s.key}`}>
                  <span className="sizes__tag sizes__size-tag"><span className={`sizes__marker sizes__marker--${s.key}`} aria-hidden="true" />{s.tag}</span>
                  <span className="sizes__body sizes__body--ink">{s.body}</span>
                </li>
              ))}
            </ol>
          </div>
          <span className="sizes__arrow sizes__arrow--in" aria-hidden="true" />
          <div className="sizes__core">
            <strong className="sizes__core-title">One source</strong>
            <ol className="sizes__layers" aria-label="The source, as an agent reads it, top to bottom">
              {LAYERS.map((l, i) => (
                <li key={l.name} className="sizes__layer">
                  <button type="button" aria-controls={`layerInfo${i}`} aria-expanded={openLayer === i} onClick={() => setOpenLayer(openLayer === i ? null : i)}>
                    <span className="sizes__layer-name">{l.name}{l.chip && <><span className="sr-only">, </span><span className="sizes__layer-chip">{l.chip}</span></>}</span>
                    <span className="sizes__layer-short">{l.short}</span>
                  </button>
                  <span id={`layerInfo${i}`} className="layerInfo" hidden={openLayer !== i}>{l.info}</span>
                </li>
              ))}
            </ol>
          </div>
          <span className="sizes__arrow sizes__arrow--out" aria-hidden="true" />
          <div className="sizes__side-col">
            <p className="sizes__tag sizes__tag--caps">Example / Card links</p>
            <ol className="sizes__loop" aria-label="The drift loop, in five steps">
              <li className="sizes__loop-step"><span className="sizes__tag sizes__loop-who" /><span className="sizes__loop-text"><strong className="sizes__loop-title">Ship</strong><span className="sizes__body">Add two case studies.</span></span></li>
              <li className="sizes__loop-step"><span className="sizes__tag sizes__loop-who">agent</span><span className="sizes__loop-text"><strong className="sizes__loop-title">Notice</strong><span className="sizes__body">Spot a new link style.</span></span></li>
              <li className="sizes__loop-step"><span className="sizes__tag sizes__loop-who">agent</span><span className="sizes__loop-text"><strong className="sizes__loop-title">Propose</strong><span className="sizes__body">Use the existing text link.</span></span></li>
              <li className="sizes__loop-step sizes__loop-step--decide"><span className="sizes__tag sizes__loop-who">person</span><span className="sizes__loop-text"><strong className="sizes__loop-title">Decide</strong>
                <span className="sizes__body">
                  {['Reuse', 'Add style'].map((label, i) => (
                    <button key={label} type="button" aria-pressed={choice === i} onClick={() => setChoice(i)}>{label}</button>
                  ))}
                </span>
              </span></li>
              <li className="sizes__loop-step"><span className="sizes__tag sizes__loop-who" /><span className="sizes__loop-text"><strong className="sizes__loop-title">Record</strong><span className="sizes__body" aria-live="polite">{RECORD[choice]}</span></span></li>
            </ol>
            <p className="sizes__curtain">I’d reuse it. Both links take you to a case study.</p>
          </div>
        </div>
      </figure>
    </section>
  );
};

export default PressSystem;
