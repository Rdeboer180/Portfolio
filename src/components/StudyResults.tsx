import React from 'react';
import type { ProjectMetric } from '../data/projects';
import '../styles/components/_study-results.scss';

const ARROW = ' → ';

/** Before and after, drawn to scale. A range is solid to its low end and hatched to its high one. */
const Scale: React.FC<{ span: NonNullable<ProjectMetric['span']> }> = ({ span }) => {
  const [before, low, high = low] = span;
  const max = Math.max(before, high);
  const share = (n: number) => `${Math.max((n / max) * 100, 1.5)}%`;
  return (
    <span className="study-results__scale">
      <i className="study-results__bar study-results__bar--before" style={{ width: share(before) }} />
      <i className="study-results__bar" style={{ width: share(high) }}>
        <b style={{ width: `${(low / high) * 100}%` }} />
      </i>
    </span>
  );
};

/**
 * The three results a study opens on (28 December 2026). The short overview and
 * the full study both use it, so a number on a homepage card is on the page the
 * card opens. Each keeps its time window or its "estimated" in the label.
 */
const StudyResults: React.FC<{ metrics: ProjectMetric[]; text?: (value: string) => string }> = ({ metrics, text = (value) => value }) => {
  if (!metrics.length) return null;
  return (
    <dl className="study-results" aria-label="Results">
      {metrics.slice(0, 3).map((metric) => {
        const [first, second] = text(metric.value).split(ARROW);
        return (
          <div key={metric.label}>
            <dt>{text(metric.label)}</dt>
            <dd>
              {second
                ? <><span className="study-results__from">{first}</span> <span className="study-results__to"><span className="sr-only">to </span><span aria-hidden="true">→ </span>{second}</span></>
                : first}
            </dd>
            {metric.span && <dd className="study-results__chart" aria-hidden="true"><Scale span={metric.span} /></dd>}
          </div>
        );
      })}
    </dl>
  );
};

export default StudyResults;
