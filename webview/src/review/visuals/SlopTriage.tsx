import { useEffect, useRef, useState } from 'react';
import type { ReviewComparison, ReviewDisplay, ReviewMeasurement } from '../../../../src/shared/review';
import { metricLabel } from '../reviewInsights';
import { buildFileTriageEntries, parseFindingLocation, titleCase, type FileTriageEntry } from './visualModels';

type FocusState = { startLine: number; endLine: number; side: 'before' | 'after'; label: string; subjectKey?: string };

const describeMeasurement = (m: ReviewMeasurement): string =>
  m.status === 'measured' ? String(m.value) : m.status === 'not_applicable' ? 'N/A' : 'Unavailable';

const isAbsent = (m: ReviewMeasurement): boolean =>
  m.status === 'not_applicable' && /file is absent|subject is not present/i.test(m.reason || '');

function chipTone(deltaSummary: string, growthScore: number): 'amber' | 'danger' | 'green' | 'muted' {
  if (!deltaSummary) return 'muted';
  if (deltaSummary === 'removed') return 'danger';
  if (deltaSummary === 'new') return 'green';
  return growthScore > 0 ? 'amber' : 'green';
}

function MetricCardsGrid({ comparisons }: { comparisons: ReviewComparison[] }) {
  return (
    <div className="metric-cards-grid">
      {comparisons.map(m => {
        const added = isAbsent(m.before) && m.after.status === 'measured';
        const removed = isAbsent(m.after) && m.before.status === 'measured';
        const changed = (typeof m.delta === 'number' && m.delta !== 0) || added || removed;
        const reason = m.after.reason || (m.before.status === 'unavailable' ? m.before.reason : undefined);
        return (
          <article key={`${m.subject}:${m.metric}`} className={`metric-stat-card${changed ? ' is-changed' : ''}`}>
            <span className="metric-stat-title">{metricLabel(m.metric)}</span>
            <div className="metric-stat-row">
              <span className="metric-stat-val">
                {describeMeasurement(m.before)}
                <span className="wc-arrow"> → </span>
                {describeMeasurement(m.after)}
              </span>
              {typeof m.delta === 'number' && m.delta !== 0 ? (
                <span className={m.delta > 0 ? 'wc-delta-bad' : 'wc-delta-good'}>
                  {m.delta > 0 ? `+${m.delta}` : m.delta}
                </span>
              ) : added ? (
                <span className="wc-delta-good">new</span>
              ) : removed ? (
                <span className="wc-delta-bad">removed</span>
              ) : (m.after.status === 'unavailable' || m.before.status === 'unavailable') ? (
                <span className="wc-delta-warn">unavailable</span>
              ) : null}
            </div>
            {reason && (m.after.status !== 'measured' || m.before.status === 'unavailable') && (
              <span className="metric-stat-note">{reason}</span>
            )}
          </article>
        );
      })}
    </div>
  );
}

type Props = {
  snapshot: ReviewDisplay;
  selectedPath?: string;
  initialLine?: number;
  onSelectPath: (path: string) => void;
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
};

export function SlopTriage({ snapshot, selectedPath, initialLine, onSelectPath, onOpenLocation }: Props) {
  const entries = buildFileTriageEntries(snapshot);
  const [focus, setFocus] = useState<FocusState | null>(() =>
    initialLine ? { startLine: initialLine, endLine: initialLine, side: 'after', label: `Line ${initialLine}` } : null
  );
  const [metricScope, setMetricScope] = useState<string>('__file__');
  const [openWhyIds, setOpenWhyIds] = useState<Record<string, boolean>>({});
  const diffRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!focus || !diffRef.current) return;
    const container = diffRef.current;
    const frame = requestAnimationFrame(() => {
      const target = container.querySelector<HTMLElement>('.highlight');
      if (!target) return;
      container.scrollTop = Math.max(0, target.offsetTop - container.offsetTop - Math.floor(container.clientHeight / 3));
    });
    return () => cancelAnimationFrame(frame);
  }, [focus, selectedPath]);

  if (!entries.length) {
    return (
      <div className="signal-notice">
        <strong>No code files in this recorded change.</strong>
        <p>Automated anti-slop triage operates on non-vault recorded paths.</p>
      </div>
    );
  }

  const entry: FileTriageEntry = entries.find(e => e.path === selectedPath) || entries[0];
  const activeScope = metricScope !== '__file__' && entry.subjects.some(s => s.key === metricScope) ? metricScope : '__file__';
  const selectedSubject = activeScope !== '__file__' ? entry.subjects.find(s => s.key === activeScope) : undefined;
  const changedMethods = entry.subjects.filter(s => s.changedCount > 0);
  const fileChangedCount = entry.fileComparisons.filter(m =>
    (typeof m.delta === 'number' && m.delta !== 0) || (isAbsent(m.before) && m.after.status === 'measured') || (isAbsent(m.after) && m.before.status === 'measured')
  ).length;

  const selectFile = (path: string) => {
    onSelectPath(path);
    setMetricScope('__file__');
    setFocus(null);
  };

  const applyMetricScope = (key: string) => {
    setMetricScope(key);
    if (key === '__file__') {
      setFocus(null);
      return;
    }
    const sub = entry.subjects.find(s => s.key === key);
    if (sub && sub.startLine) {
      setFocus({ startLine: sub.startLine, endLine: sub.endLine ?? sub.startLine, side: sub.side, label: sub.label, subjectKey: sub.key });
    }
  };

  const toggleWhy = (id: string) => setOpenWhyIds(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="audits-workspace" data-viz="audits-workspace">
      <aside className="file-sidebar" aria-label="Files in this change">
        <div className="file-sidebar-head">
          <h3>Files</h3>
          <span className="wc-count-box">{entries.length}</span>
        </div>
        <div className="file-sidebar-list">
          {entries.map(item => {
            const active = item.path === entry.path;
            return (
              <button
                key={item.path}
                type="button"
                className="file-nav-btn"
                data-file-path={item.path}
                aria-current={active ? 'true' : 'false'}
                onClick={() => selectFile(item.path)}
              >
                <strong>{item.path}</strong>
                <small>
                  {item.findings.length > 0 ? (
                    <span className="wc-sub-danger">{item.findings.map(f => `F${f.number}`).join(', ')}</span>
                  ) : item.anomalies.length > 0 ? (
                    <span className="wc-sub-amber">{item.anomalies.length} {item.anomalies.length === 1 ? 'anomaly' : 'anomalies'}</span>
                  ) : (
                    <span className="wc-sub-muted">no slop signals</span>
                  )}
                  {item.diff && (
                    <>
                      <span className="wc-sub-muted"> · </span>
                      <span className="file-stat-add">+{item.diff.added}</span>
                      {' '}
                      <span className="file-stat-del">-{item.diff.removed}</span>
                    </>
                  )}
                </small>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="audits-main">
        <div className="file-detail-head">
          <div className="wc-file-head-left">
            <span className="ov-kicker">Recorded diff</span>
            <div className="wc-file-title-row">
              <h3>{entry.path}</h3>
              {entry.diff && (
                <>
                  <span className="wc-head-add">+{entry.diff.added}</span>
                  <span className="wc-head-del">-{entry.diff.removed}</span>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            className="wc-editor-btn"
            data-open-location={entry.path}
            onClick={() => onOpenLocation(entry.path, focus?.startLine ?? 1, focus?.endLine)}
          >
            Open in editor{focus?.startLine ? ` (L${focus.startLine})` : ''}
          </button>
        </div>

        <section className="slop-triage wc-card" data-viz="slop-triage" aria-label="What stands out in this file">
          <div className="slop-triage-head wc-card-head">
            <h3 className="slop-triage-title">What stands out in this file</h3>
            <div className="wc-pill-row">
              <span className={`wc-box-pill ${entry.findings.length ? 'is-danger' : 'is-green'}`}>
                {entry.findings.length} anti-slop {entry.findings.length === 1 ? 'finding' : 'findings'}
              </span>
              <span className={`wc-box-pill ${entry.anomalies.length ? 'is-amber' : 'is-green'}`}>
                {entry.anomalies.length} {entry.anomalies.length === 1 ? 'anomaly' : 'anomalies'}
              </span>
            </div>
          </div>

          {!entry.findings.length && !entry.anomalies.length ? (
            <div className="slop-clean">
              <strong>No automated anti-slop findings or metric anomalies</strong>
              <span>
                Checked {entry.subjects.length} named {entry.subjects.length === 1 ? 'callable' : 'callables'} — no swallowed errors, copy-paste clones, complexity erosion (CC &gt; 10), or deep nesting (≥ 4) detected. Still verify domain logic and edge cases.
              </span>
            </div>
          ) : (
            <div className="anomaly-list">
              {entry.findings.map(f => {
                const parsedLoc = f.locations.map(parseFindingLocation).find(l => l && l.path === entry.path);
                return (
                  <article key={f.id} className="anomaly-card high">
                    <div className="anomaly-body">
                      <div className="anomaly-head">
                        <span className="wc-solid-badge is-high">F{f.number} · {titleCase(f.severity)}</span>
                        <span className="anomaly-summary">{f.summary}</span>
                      </div>
                      <p className="anomaly-why">{f.correction}</p>
                      {f.evidence.length > 0 && (
                        <details className="signal-details">
                          <summary>Recorded finding evidence ({f.rule})</summary>
                          {f.evidence.map((e, i) => <p key={i} className="muted">{e}</p>)}
                        </details>
                      )}
                    </div>
                    <div className="anomaly-actions">
                      {parsedLoc && (
                        <button
                          type="button"
                          className="wc-jump-btn"
                          onClick={() => {
                            setFocus({ startLine: parsedLoc.startLine, endLine: parsedLoc.endLine, side: parsedLoc.side, label: `F${f.number}: ${f.summary}` });
                            onOpenLocation(entry.path, parsedLoc.startLine, parsedLoc.endLine);
                          }}
                        >
                          Jump L{parsedLoc.startLine}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}

              {entry.anomalies.slice(0, 8).map(a => (
                <article key={a.id} className={`anomaly-card${a.tone === 'high' ? ' high' : ''}`} data-anomaly={a.badge}>
                  <div className="anomaly-body">
                    <div className="anomaly-head">
                      <span className={`wc-solid-badge ${a.tone === 'high' ? 'is-high' : 'is-medium'}`}>{a.badge}</span>
                      <span className="anomaly-summary">{a.summary}</span>
                    </div>
                    <p className="anomaly-why">{a.why}</p>
                    {openWhyIds[a.id] && (
                      <div className="anomaly-def">
                        <strong>Review signal ({metricLabel(a.metric)}) — distinct from F# findings:</strong> {a.definition}
                      </div>
                    )}
                  </div>
                  <div className="anomaly-actions">
                    {a.subject?.startLine && (
                      <button
                        type="button"
                        className="wc-jump-btn"
                        onClick={() => {
                          setMetricScope(a.subject!.key);
                          setFocus({
                            startLine: a.subject!.startLine!,
                            endLine: a.subject!.endLine ?? a.subject!.startLine!,
                            side: a.subject!.side,
                            label: a.subject!.label,
                            subjectKey: a.subject!.key,
                          });
                          onOpenLocation(entry.path, a.subject!.startLine!, a.subject!.endLine);
                        }}
                      >
                        Jump L{a.subject.startLine}
                      </button>
                    )}
                    <button
                      type="button"
                      className="wc-why-btn"
                      aria-expanded={Boolean(openWhyIds[a.id])}
                      onClick={() => toggleWhy(a.id)}
                    >
                      Why?
                    </button>
                  </div>
                </article>
              ))}
              {entry.anomalies.length > 8 && (
                <p className="viz-caption" style={{ padding: '10px 18px' }}>
                  +{entry.anomalies.length - 8} additional anomaly signal(s) — use the Measurements dropdown below to inspect every named method.
                </p>
              )}
            </div>
          )}
        </section>

        {(entry.fileComparisons.length > 0 || entry.subjects.length > 0) && (
          <section className="metric-panel wc-card" data-viz="file-measurements" aria-label="File measurements">
            <div className="metric-panel-head wc-meas-head">
              <label htmlFor="file-metric-scope">Measurements</label>
              <select
                id="file-metric-scope"
                className="metric-scope-select"
                value={activeScope}
                onChange={e => applyMetricScope(e.target.value)}
              >
                <option value="__file__">
                  File overview — {entry.path.split('/').pop()}{fileChangedCount ? ` (${fileChangedCount} changed)` : ''}
                </option>
                {entry.subjects.map(sub => {
                  const prefix = sub.scope === 'class' ? 'class' : 'fn';
                  const lines = sub.startLine ? ` (L${sub.startLine}${sub.endLine && sub.endLine !== sub.startLine ? `–${sub.endLine}` : ''})` : '';
                  const delta = sub.deltaSummary ? ` · ${sub.deltaSummary}` : '';
                  return (
                    <option key={sub.key} value={sub.key}>
                      {prefix} {sub.label}{lines}{delta}
                    </option>
                  );
                })}
              </select>
              <span className="wc-meas-summary">
                {entry.subjects.length
                  ? `${entry.subjects.length} ${entry.subjects.length === 1 ? 'method' : 'methods'}${changedMethods.length ? ` · ${changedMethods.length} changed` : ''}`
                  : `${entry.fileComparisons.length} file metrics`}
              </span>
            </div>

            <div className="wc-meas-body">
              {activeScope === '__file__' ? (
                entry.fileComparisons.length > 0 ? (
                  <MetricCardsGrid comparisons={entry.fileComparisons} />
                ) : (
                  <p className="metric-stat-note">No file-level metrics recorded. Choose a method above to inspect its measurements.</p>
                )
              ) : selectedSubject ? (
                <MetricCardsGrid comparisons={selectedSubject.comparisons} />
              ) : null}

              {changedMethods.length > 0 && (
                <div className="wc-changed-methods">
                  <span className="wc-kicker-inline">Changed methods</span>
                  {changedMethods.slice(0, 8).map(sub => (
                    <button
                      key={sub.key}
                      type="button"
                      className={`wc-method-chip${activeScope === sub.key ? ' is-active' : ''}`}
                      onClick={() => applyMetricScope(sub.key)}
                    >
                      <span>{sub.label}</span>
                      {sub.deltaSummary && (
                        <>
                          <span className="muted"> · </span>
                          <span className={`wc-chip-${chipTone(sub.deltaSummary, sub.growthScore)}`}>{sub.deltaSummary}</span>
                        </>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {focus && (
          <div className="focus-bar">
            <span className="focus-label">Focused: {focus.label}</span>
            <span className="muted">Lines {focus.startLine}–{focus.endLine} ({focus.side})</span>
            <button type="button" className="wc-jump-btn" onClick={() => onOpenLocation(entry.path, focus.startLine, focus.endLine)}>
              Open at L{focus.startLine}
            </button>
            <button type="button" className="wc-why-btn" onClick={() => { setFocus(null); setMetricScope('__file__'); }}>
              Clear focus
            </button>
          </div>
        )}

        {entry.diff && entry.diff.hunks.length > 0 && (
          <section className="wc-card" data-viz="file-diff" aria-label={`Unified file diff for ${entry.path}`}>
            <div className="wc-card-head">
              <h3 className="slop-triage-title">Unified file diff</h3>
              <div className="wc-diff-stats">
                <span className="file-stat-add">+{entry.diff.added}</span>
                {' '}
                <span className="file-stat-del">-{entry.diff.removed}</span>
              </div>
            </div>
            <div ref={diffRef} className="source-code wc-diff-code" data-view="file-diff">
              {entry.diff.hunks.map((hunk, hi) => (
                <div key={hi}>
                  <div className="source-line diff-line diff-hunk">
                    <span className="diff-num" aria-hidden="true" />
                    <span className="diff-num" aria-hidden="true" />
                    <span className="diff-marker" aria-hidden="true" />
                    <span className="line-text">{hunk.header}</span>
                  </div>
                  {hunk.lines.map((line, li) => {
                    const cls = line.type === 'add' ? 'diff-add' : line.type === 'del' ? 'diff-del' : 'diff-ctx';
                    const ln = focus?.side === 'before' ? line.oldLine : line.newLine;
                    const highlighted = !!focus && ln !== undefined && ln >= focus.startLine && ln <= focus.endLine;
                    return (
                      <div key={li} className={`source-line diff-line ${cls}${highlighted ? ' highlight' : ''}`}>
                        <span className="diff-num" aria-hidden="true">{line.oldLine ?? ''}</span>
                        <span className="diff-num" aria-hidden="true">{line.newLine ?? ''}</span>
                        <span className="diff-marker" aria-hidden="true">{line.type === 'add' ? '+' : line.type === 'del' ? '-' : ' '}</span>
                        <span className="line-text">{line.text || ' '}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
