import { useState, type ReactNode } from 'react';
import type { ReviewCall, ReviewComparison, ReviewData, ReviewDisplay, ReviewMeasurement } from '../../../src/shared/review';
import { ruleTone } from '../../../src/atomic/reviewPresentation';
import { Badge, Note, Search } from '../ui/controls';
import type { ReviewTab, ReviewUi } from './state';
import { auditCounts, auditNames, metricHelp, metricLabel, observationKind, rankedMeasurements } from './reviewInsights';
import { ConformanceTrace } from './visuals/ConformanceTrace';
import { RiskGauges } from './visuals/RiskGauges';
import { ComponentTreemap } from './visuals/ComponentTreemap';
import { SlopTriage } from './visuals/SlopTriage';
import { MetricsTreemap } from './visuals/MetricsTreemap';
import { CallFlowGraph, blastRadiusHeadline, type HopMode } from './visuals/CallFlowGraph';

type State = { ui: ReviewUi; update: (f: (ui: ReviewUi) => ReviewUi) => void };
type Props = State & { snapshot: ReviewDisplay };

export function SignalDetails({ id, summary, children, ui, update, className = '' }: State & { id: string; summary: ReactNode; children: ReactNode; className?: string }) {
  return <details className={`signal-details ${className}`} data-signal-detail={id} open={ui.expanded.includes(id)} onToggle={e => {
    const open = e.currentTarget.open;
    update(s => s.expanded.includes(id) === open ? s : { ...s, expanded: open ? [...s.expanded, id].slice(-512) : s.expanded.filter(x => x !== id) });
  }}><summary>{summary}</summary>{children}</details>;
}

const unmeasured = (m: ReviewMeasurement) => m.status === 'not_applicable' && /file is absent/i.test(m.reason || '') ? 'Not present' : m.status === 'not_applicable' ? 'Not applicable' : 'Unavailable';

function MetricRow({ metric: m, compact = false }: { metric: ReviewComparison; compact?: boolean }) {
  const kind = observationKind(m), functionName = m.subject.includes('#') ? m.subject.slice(m.subject.indexOf('#') + 1).replace(/^(function|method|class):/, '') : '';
  const pillTone = kind === 'changed'
    ? ((m.delta ?? 0) > 0 ? 'is-amber' : 'is-green')
    : kind === 'removed'
      ? 'is-danger'
      : kind === 'new'
        ? 'is-purple'
        : 'is-muted';
  const pillLabel = kind === 'changed'
    ? `${m.delta! > 0 ? '+' : ''}${m.delta}`
    : kind === 'new'
      ? 'New file'
      : kind === 'removed'
        ? 'Removed'
        : kind === 'unchanged'
          ? 'Unchanged'
          : 'No comparable baseline';
  return (
    <article className={`v2-obs-head${compact ? ' compact' : ''}`} data-metric-name={m.metric}>
      <div className="v2-obs-subject">
        <strong className="v2-obs-title">{metricLabel(m.metric)}</strong>
        <span className="v2-obs-loc">
          {functionName && <b className="v2-obs-fn">{functionName.replace(/:\d+$/, '')}</b>}
          {functionName && <span className="v2-obs-sep">·</span>}
          <span className="v2-obs-path">{m.path}</span>
        </span>
        {!compact && <p className="v2-obs-help">{metricHelp[m.metric] || 'A native source measurement.'}</p>}
      </div>
      <div className="v2-obs-vals">
        <span className="v2-obs-before" title={m.before.reason}>
          {m.before.status === 'measured' ? m.before.value : unmeasured(m.before)}
        </span>
        <span className="mi-arrow" aria-hidden="true">→</span>
        <strong className="v2-obs-after" title={m.after.reason}>
          {m.after.status === 'measured' ? m.after.value : unmeasured(m.after)}
        </strong>
        <span className={`cf-stat-box ${pillTone}`}>{pillLabel}</span>
      </div>
    </article>
  );
}

/**
 * Overview tab — exact 3-card Atomic Review Overview layout:
 * 1. Traceability (4-column Intent -> Criteria -> Tasks -> Files DAG + Table toggle + 3-column callouts)
 * 2. Risk Policy Threshold Gauges (3x2 grid)
 * 3. Component & File Footprint (stacked proportional bar + file table)
 * (Hero Banner + 5-column KPI strip live above the tab bar; Blast Radius lives on its own tab.)
 */
export function AnalysisOverview({
  snapshot: s, select, onOpenIntent, onJumpToFile, ...state
}: Props & {
  select: (tab: ReviewTab) => void;
  data: ReviewData;
  inspect: () => void;
  onOpenIntent?: () => void;
  onJumpToFile: (path: string, line?: number) => void;
}) {
  return (
    <section id="source-overview">
      <ConformanceTrace
        snapshot={s}
        onSelectFile={onJumpToFile}
        onOpenIntent={onOpenIntent}
        onOpenAudits={() => select('audits')}
      />

      <RiskGauges snapshot={s} onOpenTab={select} />

      <ComponentTreemap snapshot={s} onSelectFile={path => onJumpToFile(path, 1)} />

      <div className="metrics-footer-disclosures">
        <SignalDetails
          {...state}
          id="overview-analysis-limits"
          className="audit-coverage-disclosure"
          summary={
            <span className="audit-coverage-summary">
              <span>Analysis scope &amp; limitations</span>
              <span className="audit-coverage-meta">{s.risk.coverage} coverage</span>
            </span>
          }
        >
          <div className="v2-disclosure-body">
            <div className="blast-caveat-list">
              <p className="blast-caveat-line">{s.risk.rationale}</p>
              <p className="blast-caveat-line">{s.risk.relationshipCoverage}</p>
              {s.risk.limitations.map((text, i) => <p className="blast-caveat-line" key={i}>{text}</p>)}
            </div>
          </div>
        </SignalDetails>
      </div>
    </section>
  );
}

export function AuditResults({
  snapshot: s, selectedFile, selectedLine, onSelectFile, onOpenLocation, ...state
}: Props & {
  selectedFile?: string;
  selectedLine?: number;
  onSelectFile: (path: string) => void;
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
}) {
  const a = s.sourceReview?.analysis ?? s.analysis, counts = auditCounts(s);
  const rules = s.rules.filter(r => r.id !== 'recorded-baseline')
    .sort((x, y) => Number(!!(y.findings || y.errors)) - Number(!!(x.findings || x.errors)) || y.completed - x.completed);
  const gaps = new Map<string, { paths: Set<string>; count: number }>();
  for (const check of s.checks.filter(c => c.status !== 'completed')) {
    const g = gaps.get(check.detail) || { paths: new Set<string>(), count: 0 };
    g.paths.add(check.path); g.count++; gaps.set(check.detail, g);
  }

  return (
    <section id="source-audits">
      <SlopTriage
        snapshot={s}
        selectedPath={selectedFile}
        initialLine={selectedLine}
        onSelectPath={onSelectFile}
        onOpenLocation={onOpenLocation}
      />

      <div className="audits-footer-panel">
        <SignalDetails
          {...state}
          id="source-audit-rules"
          className="audit-coverage-disclosure"
          summary={
            <span className="audit-coverage-summary">
              <span>Audit rule coverage</span>
              <span className="audit-coverage-meta">
                {a?.auditStatus === 'available'
                  ? `${counts.completed} completed / ${counts.total} checks · ${counts.skipped} skipped${counts.errors ? ` · ${counts.errors} errors` : ''}`
                  : 'Unavailable'}
              </span>
            </span>
          }
        >
          <div className="v2-disclosure-body">
            <p className="v2-disclosure-note">{a?.auditNotice || 'Audit calculations were not retained.'}</p>
            {rules.length > 0 && (
              <div className="v2-rule-grid">
                {rules.slice(0, 200).map((rule, i) => {
                  const tone = ruleTone(rule);
                  const chipTone = tone === 'danger' ? 'is-danger' : tone === 'success' ? 'is-green' : tone === 'partial' ? 'is-amber' : 'is-muted';
                  return (
                    <SignalDetails
                      {...state}
                      key={rule.id}
                      id={`source-audit:${i}`}
                      className={`v2-rule-card is-${tone}`}
                      summary={
                        <span className="v2-rule-summary">
                          <strong className="v2-rule-name">{auditNames[rule.id] || rule.id}</strong>
                          <span className="v2-rule-badges">
                            <span className={`cf-stat-box ${chipTone}`}>
                              {rule.errors ? `${rule.errors} errors` : rule.findings ? `${rule.findings} findings` : rule.completed ? `${rule.completed} completed` : 'Not run'}
                            </span>
                            <span className="v2-rule-skipped">{rule.skipped} skipped</span>
                          </span>
                        </span>
                      }
                    >
                      <div className="v2-check-list">
                        {rule.checks.slice(0, 200).map((c, j) => (
                          <div className="v2-check-row" key={j}>
                            <div className="v2-check-head">
                              <strong className="v2-obs-path">{c.path}</strong>
                              <span className={`cf-stat-box ${c.status === 'error' ? 'is-danger' : c.status === 'completed' ? 'is-green' : 'is-amber'}`}>
                                {c.status}
                              </span>
                            </div>
                            <p className="v2-check-detail">{c.detail}</p>
                          </div>
                        ))}
                      </div>
                    </SignalDetails>
                  );
                })}
              </div>
            )}
            {!!gaps.size && (
              <div className="v2-gap-section">
                <span className="ov-kicker">Coverage gaps needing attention</span>
                <div className="v2-gap-list">
                  {[...gaps].map(([reason, g]) => (
                    <div className="v2-gap-row is-amber" key={reason}>
                      <div className="v2-gap-head">
                        <span className="cf-stat-box is-amber">{g.count} {g.count === 1 ? 'check' : 'checks'}</span>
                        <strong className="v2-gap-reason">{reason}</strong>
                      </div>
                      <p className="v2-gap-paths">{[...g.paths].slice(0, 10).join(', ')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!!counts.baseline && <p className="v2-disclosure-note">{counts.baseline} recorded-baseline inspection(s) are separate from the audit-check counts above.</p>}
          </div>
        </SignalDetails>
      </div>
    </section>
  );
}

export function MetricResults({
  snapshot: s, ui, update, onOpenInAudits, onOpenLocation,
}: Props & {
  onOpenInAudits: (path: string, line?: number) => void;
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
}) {
  const a = s.sourceReview?.analysis ?? s.analysis, term = (ui.searches.metrics || '').trim().toLowerCase();
  const allMeasured = rankedMeasurements(s);
  const measured = allMeasured.filter(m => `${m.path} ${m.subject} ${metricLabel(m.metric)}`.toLowerCase().includes(term));
  const gaps = new Map<string, { status: string; count: number; paths: Set<string> }>();
  for (const m of a?.comparisons || []) if (m.before.status !== 'measured' && m.after.status !== 'measured') {
    const reason = m.after.reason || m.before.reason || 'No observation returned.', key = `${m.after.status}:${reason}`, g = gaps.get(key) || { status: m.after.status, count: 0, paths: new Set<string>() };
    g.count++; g.paths.add(m.path); gaps.set(key, g);
  }
  return (
    <section id="source-metrics">
      <MetricsTreemap snapshot={s} onOpenInAudits={onOpenInAudits} onOpenLocation={onOpenLocation} />

      <div className="metrics-footer-disclosures">
        <SignalDetails
          ui={ui}
          update={update}
          id="source-all-observations"
          className="audit-coverage-disclosure"
          summary={
            <span className="audit-coverage-summary">
              <span>All measured observations</span>
              <span className="audit-coverage-meta">
                {a?.metricStatus === 'available' ? `${allMeasured.length} measured observations` : 'Unavailable'}
              </span>
            </span>
          }
        >
          <div className="v2-disclosure-body">
            <p className="v2-disclosure-note">{a?.metricNotice || 'Measurements were not retained.'}</p>
            <Search label="Find a metric, function or file" value={ui.searches.metrics || ''} onChange={value => update(s => ({ ...s, searches: { ...s.searches, metrics: value } }))} />
            <div className="v2-obs-list">
              {measured.slice(0, 200).map(m => {
                const definition = a?.metricDefinitions?.find(d => d.metric === m.metric);
                return (
                  <section className="v2-obs-row" key={`${m.path}:${m.subject}:${m.metric}`}>
                    <MetricRow metric={m} />
                    <SignalDetails ui={ui} update={update} id={`source-measurement:${a!.comparisons.indexOf(m)}`} className="v2-obs-convention" summary="Source region and counting convention">
                      <div className="blast-caveat-list">
                        {definition && <>
                          <p className="blast-caveat-line">{definition.definition}</p>
                          <p className="blast-caveat-line">{definition.interpretation}</p>
                          <p className="blast-caveat-line">{definition.exceptions}</p>
                          <p className="blast-caveat-meta">Unit: {definition.unit}</p>
                        </>}
                        <p className="blast-caveat-line">{m.detail}</p>
                        <p className="blast-caveat-meta">Native metric: {m.metric} · convention: {m.convention}</p>
                        <p className="blast-caveat-line">{m.beforeLocation ? `Before: ${m.beforeLocation.path}:${m.beforeLocation.startLine}–${m.beforeLocation.endLine}` : m.before.reason || 'No before source region returned.'}</p>
                        <p className="blast-caveat-line">{m.afterLocation ? `After: ${m.afterLocation.path}:${m.afterLocation.startLine}–${m.afterLocation.endLine}` : m.after.reason || 'No after source region returned.'}</p>
                      </div>
                    </SignalDetails>
                  </section>
                );
              })}
            </div>
            {!measured.length && <p className="v2-disclosure-note">No matching measured observations. Unavailable values are not zero.</p>}
            {measured.length > 200 && <p className="v2-disclosure-note">Showing 200 matching observations. Exact JSON preserves the full native calculations.</p>}
          </div>
        </SignalDetails>

        {!!gaps.size && (
          <SignalDetails
            ui={ui}
            update={update}
            id="source-metric-gaps"
            className="audit-coverage-disclosure"
            summary={
              <span className="audit-coverage-summary">
                <span>Unavailable and not-applicable measurements</span>
                <span className="audit-coverage-meta">{gaps.size} {gaps.size === 1 ? 'category' : 'categories'}</span>
              </span>
            }
          >
            <div className="v2-disclosure-body">
              <div className="v2-gap-list">
                {[...gaps].map(([key, g]) => (
                  <div className={`v2-gap-row${g.status === 'unavailable' ? ' is-amber' : ''}`} key={key}>
                    <div className="v2-gap-head">
                      <span className={`cf-stat-box ${g.status === 'unavailable' ? 'is-amber' : 'is-muted'}`}>
                        {g.count} {g.status === 'unavailable' ? 'unavailable' : 'not applicable'}
                      </span>
                      <strong className="v2-gap-reason">{key.slice(key.indexOf(':') + 1)}</strong>
                    </div>
                    <p className="v2-gap-paths">{[...g.paths].join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
          </SignalDetails>
        )}
      </div>
    </section>
  );
}

const CALL_SITE_PAGE_SIZE = 100;

function CallSiteEvidence({ calls, onOpenLocation }: {
  calls: ReviewCall[];
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
}) {
  const [page, setPage] = useState(0);
  const lastPage = Math.ceil(calls.length / CALL_SITE_PAGE_SIZE) - 1;
  const currentPage = Math.min(page, lastPage);
  const start = currentPage * CALL_SITE_PAGE_SIZE;
  const end = Math.min(start + CALL_SITE_PAGE_SIZE, calls.length);
  return (
    <div className="v2-disclosure-body">
      <p className="v2-disclosure-note">The graph groups calls between the same symbols. Each row below is a retained after-change call site.</p>
      {lastPage > 0 && (
        <div className="blast-call-page" role="group" aria-label="Call-site pages">
          <button type="button" className="focus-chip" aria-disabled={currentPage === 0} onClick={() => { if (currentPage > 0) setPage(currentPage - 1); }}>Previous</button>
          <span className="v2-disclosure-note" role="status">Sites {start + 1}–{end} of {calls.length}</span>
          <button type="button" className="focus-chip" aria-disabled={currentPage === lastPage} onClick={() => { if (currentPage < lastPage) setPage(currentPage + 1); }}>Next</button>
        </div>
      )}
      <ol className="blast-driver-list blast-call-sites" role="list" start={start + 1}>
        {calls.slice(start, end).map((call, i) => {
          const { path, startLine, endLine } = call.location;
          const range = startLine === endLine ? `${startLine}` : `${startLine}–${endLine}`;
          return (
            <li className="blast-driver-row" key={start + i}>
              <strong className="blast-driver-reason"><code>{call.caller}</code> calls <code>{call.callee}</code></strong>
              <div className="blast-driver-head">
                <button type="button" className="focus-chip blast-call-open" onClick={() => onOpenLocation(path, startLine, endLine)}>
                  Open {path}:{range}
                </button>
                <span className="v2-disclosure-note">
                  Native binding: {call.binding}
                  {call.targetPresent === false ? ' · removed target' : call.visibilityCompatible === false ? ' · inaccessible' : ''}
                  {call.configurationDependent ? ' · configuration-dependent' : ''}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function ImpactResults({
  snapshot: s, focusedNodeId, hopMode, onFocusNode, onHopModeChange, onOpenLocation, onOpenInAudits, onRefreshAnalysis, ...state
}: Props & {
  focusedNodeId: string | null;
  hopMode: HopMode;
  onFocusNode: (nodeId: string | null) => void;
  onHopModeChange: (mode: HopMode) => void;
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
  onOpenInAudits?: (path: string, line?: number) => void;
  onRefreshAnalysis?: () => void;
}) {
  const a = s.sourceReview?.analysis ?? s.analysis, impact = a?.impact;
  const incomplete = !impact || impact.sourceSelectionComplete !== true || impact.unresolved !== 0 || !impact.searchedAfter || !!impact.gaps.length;
  const priorityTone = s.risk.rating === 'high' || s.risk.rating === 'critical' ? 'is-danger' : s.risk.rating === 'low' ? 'is-green' : 'is-amber';
  return (
    <section id="source-impact">
      <div className="blast-hero-head">
        <div className="blast-hero-titles">
          <span className="ov-kicker">Blast radius · direct calls</span>
          <h2 className="metrics-headline">{blastRadiusHeadline(s)}</h2>
          <p className="metrics-subtitle">Recorded before and after call relationships from the retained report, not the current working copy.</p>
        </div>
        <span className={`blast-priority-pill ${priorityTone}`}>
          {a?.riskStatus === 'available' ? `${s.risk.rating} inspection priority` : 'Risk unknown'}
        </span>
      </div>

      {!impact ? (
        <div className="signal-notice">
          <strong>Blast radius is not established.</strong>
          <p>{a?.riskNotice || 'No caller analysis was retained. Inspect affected imports and callers manually.'}</p>
        </div>
      ) : (
        <>
          {impact.issues.map((issue, i) => (
            <article className="finding" key={i}>
              <h3><Badge tone={issue.introduced ? 'danger' : 'quiet'}>{issue.introduced ? 'Introduced issue' : 'Pre-existing issue'}</Badge> {issue.summary}</h3>
              <p>{issue.function}</p>
              <p>
                {issue.location.path}:{issue.location.startLine}–{issue.location.endLine}{' '}
                <button type="button" className="focus-chip" onClick={() => onOpenLocation(issue.location.path, issue.location.startLine, issue.location.endLine)}>Open L{issue.location.startLine}</button>
              </p>
              <Note>{issue.evidence}</Note>
            </article>
          ))}

          <CallFlowGraph
            snapshot={s}
            focusedNodeId={focusedNodeId}
            hopMode={hopMode}
            onFocusNode={onFocusNode}
            onHopModeChange={onHopModeChange}
            onOpenLocation={onOpenLocation}
            onOpenInAudits={onOpenInAudits}
            onRefreshAnalysis={onRefreshAnalysis}
          />

          <div className="blast-footer-stack">
            <div className={`ov-card blast-coverage-card${incomplete ? ' is-incomplete' : ''}`} data-viz="blast-coverage">
              <div className="blast-coverage-head">
                <span className={`blast-coverage-badge${incomplete ? ' is-amber' : ''}`}>
                  {incomplete ? 'CALLER COVERAGE INCOMPLETE' : 'STATIC CALL COVERAGE'}
                </span>
                <strong className="blast-coverage-title">
                  {incomplete ? 'Caller coverage is incomplete' : 'Only statically bound calls are covered'}
                </strong>
              </div>
              <p className="blast-coverage-body">
                {impact.callersAfter.length} bound caller {impact.callersAfter.length === 1 ? 'relationship' : 'relationships'} reported
                {' · '}
                {impact.unresolved === undefined ? 'Unresolved-reference count is unavailable' : `${impact.unresolved} unresolved ${impact.unresolved === 1 ? 'reference' : 'references'}`}
                {' · '}
                {impact.searchedAfter === undefined ? 'Caller-search coverage is unavailable' : `${impact.searchedAfter} ${impact.searchedAfter === 1 ? 'file' : 'files'} searched for callers after the change`}.
                {' '}This is not proof that no other code is affected.
              </p>
            </div>

            {impact.callersAfter.length > 0 && (
              <SignalDetails
                {...state}
                id="source-call-sites"
                className="audit-coverage-disclosure"
                summary={
                  <span className="audit-coverage-summary">
                    <span>After-change call sites</span>
                    <span className="audit-coverage-meta">{impact.callersAfter.length} retained</span>
                  </span>
                }
              >
                {state.ui.expanded.includes('source-call-sites') && <CallSiteEvidence calls={impact.callersAfter} onOpenLocation={onOpenLocation} />}
              </SignalDetails>
            )}

            <SignalDetails
              {...state}
              id="source-risk-details"
              className="audit-coverage-disclosure"
              summary={
                <span className="audit-coverage-summary">
                  <span>Risk drivers &amp; analysis limitations</span>
                  <span className="audit-coverage-meta">
                    {a?.drivers.length || 0} risk {a?.drivers.length === 1 ? 'driver' : 'drivers'} · {a?.confidence || 'unknown'} confidence · {s.risk.coverage} coverage
                  </span>
                </span>
              }
            >
              <div className="blast-risk-body">
                {!!a?.drivers.length && (
                  <div className="blast-risk-group">
                    <span className="ov-kicker">Why native analysis assigned this priority</span>
                    <div className="blast-driver-list">
                      {a.drivers.map(driver => (
                        <div className="blast-driver-row" key={driver.id}>
                          <div className="blast-driver-head">
                            <span className={`cf-stat-box ${driver.level === 'high' || driver.level === 'critical' ? 'is-danger' : 'is-amber'}`}>
                              {driver.level}
                            </span>
                            <strong className="blast-driver-reason">{driver.reason}</strong>
                          </div>
                          {!!driver.references.length && (
                            <SignalDetails {...state} id={`risk:${driver.id}`} summary={`Source references (${driver.references.length})`}>
                              {driver.references.map((ref, i) => <Note key={i}>{ref}</Note>)}
                            </SignalDetails>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {impact.functions.length > 0 && impact.modulePaths.length > 0 && (
                  <div className="blast-risk-group">
                    <span className="ov-kicker">Additional module-level changes</span>
                    <div className="blast-mod-chips">
                      {impact.modulePaths.map(p => (
                        <button type="button" className="blast-mod-chip" key={p} onClick={() => onOpenLocation(p, 1)}>
                          <span>{p}</span>
                          <span className="blast-mod-open">Open</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="blast-risk-group">
                  <span className="ov-kicker">Risk model &amp; caveats</span>
                  <div className="blast-caveat-list">
                    <p className="blast-caveat-meta">
                      {a?.model || 'Model not returned'}{a?.profile ? ` / ${a.profile} profile` : ''} · {a?.confidence || 'unknown'} confidence · {s.risk.coverage} coverage
                    </p>
                    <p className="blast-caveat-line">{s.risk.rationale}</p>
                    <p className="blast-caveat-line">{s.risk.relationshipCoverage}</p>
                    <p className="blast-caveat-line">
                      {impact.checkedContracts ? `Compatible resolved call contracts: ${impact.compatibleContracts} of ${impact.checkedContracts}.` : 'No call contracts were evaluated.'}
                      {' '}These checks do not establish type compatibility or runtime correctness.
                    </p>
                    {[...new Set([...(impact.gaps || []), ...s.risk.limitations])].map((text, i) => (
                      <p className="blast-caveat-line" key={i}>{text}</p>
                    ))}
                  </div>
                </div>
              </div>
            </SignalDetails>
          </div>
        </>
      )}
    </section>
  );
}
