import type { ReactNode } from 'react';
import type { ReviewComparison, ReviewData, ReviewDisplay, ReviewMeasurement } from '../../../src/shared/review';
import { ruleTone } from '../../../src/atomic/reviewPresentation';
import { Badge, Button, Icon, Note, Search } from '../ui/controls';
import type { ReviewTab, ReviewUi } from './state';
import { auditCounts, auditNames, metricHelp, metricLabel, observationKind, quantity, rankedMeasurements } from './reviewInsights';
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
  return <article className={`metric-comparison ${compact ? 'compact' : ''}`} data-metric-name={m.metric}>
    <div className="measurement-subject"><strong>{metricLabel(m.metric)}</strong><span>{functionName && <b>{functionName.replace(/:\d+$/, '')} · </b>}{m.path}</span></div>
    <div className="measurement-values"><span title={m.before.reason}>{m.before.status === 'measured' ? m.before.value : unmeasured(m.before)}</span><Icon name="arrow-right" /><strong title={m.after.reason}>{m.after.status === 'measured' ? m.after.value : unmeasured(m.after)}</strong>
      <Badge tone={kind === 'changed' ? 'cyan' : 'quiet'}>{kind === 'changed' ? `${m.delta! > 0 ? '+' : ''}${m.delta}` : kind === 'new' ? 'New file' : kind === 'removed' ? 'Removed' : kind === 'unchanged' ? 'Unchanged' : 'No comparable baseline'}</Badge></div>
    {!compact && <p>{metricHelp[m.metric] || 'A native source measurement.'}</p>}
  </article>;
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

      <SignalDetails {...state} id="overview-analysis-limits" summary="Analysis scope and limitations">
        <Note>{s.risk.rationale}</Note>
        <Note>{s.risk.relationshipCoverage}</Note>
        {s.risk.limitations.map((text, i) => <Note key={i}>{text}</Note>)}
      </SignalDetails>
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
          <p className="muted audit-coverage-note">{a?.auditNotice || 'Audit calculations were not retained.'}</p>
          {rules.length > 0 && (
            <div className="source-audit-grid">
              {rules.slice(0, 200).map((rule, i) => (
                <SignalDetails
                  {...state}
                  key={rule.id}
                  id={`source-audit:${i}`}
                  className={`source-audit-rule ${ruleTone(rule)}`}
                  summary={<>
                    <strong>{auditNames[rule.id] || rule.id}</strong>
                    <Badge tone={ruleTone(rule)}>{rule.errors ? `${rule.errors} errors` : rule.findings ? `${rule.findings} findings` : rule.completed ? `${rule.completed} completed` : 'Not run'}</Badge>
                    <span>{rule.skipped} skipped</span>
                  </>}
                >
                  {rule.checks.slice(0, 200).map((c, j) => (
                    <div className="audit-file-check" key={j}>
                      <strong>{c.path}</strong> <Badge tone={c.status === 'error' ? 'danger' : c.status === 'completed' ? 'success' : 'partial'}>{c.status}</Badge>
                      <p>{c.detail}</p>
                    </div>
                  ))}
                </SignalDetails>
              ))}
            </div>
          )}
          {!!gaps.size && (
            <section className="analysis-gaps">
              <h3>Coverage that still needs attention</h3>
              {[...gaps].map(([reason, g]) => (
                <div key={reason}>
                  <strong>{reason}</strong> <Badge tone="partial">{g.count} checks</Badge>
                  <p>{[...g.paths].slice(0, 10).join(', ')}</p>
                </div>
              ))}
            </section>
          )}
          {!!counts.baseline && <Note>{counts.baseline} recorded-baseline inspection(s) are separate from the audit-check counts above.</Note>}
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
          <p className="muted audit-coverage-note">{a?.metricNotice || 'Measurements were not retained.'}</p>
          <Search label="Find a metric, function or file" value={ui.searches.metrics || ''} onChange={value => update(s => ({ ...s, searches: { ...s.searches, metrics: value } }))} />
          <div className="measurement-list">
            {measured.slice(0, 200).map(m => {
              const definition = a?.metricDefinitions?.find(d => d.metric === m.metric);
              return (
                <section className="review-card metric-detail" key={`${m.path}:${m.subject}:${m.metric}`}>
                  <MetricRow metric={m} />
                  <SignalDetails ui={ui} update={update} id={`source-measurement:${a!.comparisons.indexOf(m)}`} summary="Source region and counting convention">
                    {definition && <><Note>{definition.definition}</Note><Note>{definition.interpretation}</Note><Note>{definition.exceptions}</Note><Note>Unit: {definition.unit}</Note></>}
                    <Note>{m.detail}</Note>
                    <Note>Native metric: {m.metric} · convention: {m.convention}</Note>
                    <Note>{m.beforeLocation ? `Before: ${m.beforeLocation.path}:${m.beforeLocation.startLine}–${m.beforeLocation.endLine}` : m.before.reason || 'No before source region returned.'}</Note>
                    <Note>{m.afterLocation ? `After: ${m.afterLocation.path}:${m.afterLocation.startLine}–${m.afterLocation.endLine}` : m.after.reason || 'No after source region returned.'}</Note>
                  </SignalDetails>
                </section>
              );
            })}
          </div>
          {!measured.length && <Note>No matching measured observations. Unavailable values are not zero.</Note>}
          {measured.length > 200 && <Note>Showing 200 matching observations. Exact JSON preserves the full native calculations.</Note>}
        </SignalDetails>

        {!!gaps.size && (
          <SignalDetails ui={ui} update={update} id="source-metric-gaps" className="audit-coverage-disclosure" summary="Unavailable and not-applicable measurements">
            <div className="analysis-gaps">
              {[...gaps].map(([key, g]) => (
                <div key={key}>
                  <Badge tone={g.status === 'unavailable' ? 'partial' : 'quiet'}>{g.count} {g.status === 'unavailable' ? 'unavailable' : 'not applicable'}</Badge>
                  <strong>{key.slice(key.indexOf(':') + 1)}</strong>
                  <p>{[...g.paths].join(', ')}</p>
                </div>
              ))}
            </div>
          </SignalDetails>
        )}
      </div>
    </section>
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

          <div className="metrics-footer-disclosures">
            <SignalDetails
              {...state}
              id="source-impact-details"
              className="audit-coverage-disclosure"
              summary={
                <span className="audit-coverage-summary">
                  <span>Impact details, callers &amp; risk model</span>
                  <span className="audit-coverage-meta">
                    {impact.functions.length} changed fns · {impact.callersAfter.length} callers{a?.drivers.length ? ` · ${a.drivers.length} risk drivers` : ''}
                  </span>
                </span>
              }
            >
            <div className={`signal-notice ${incomplete ? 'partial' : 'quiet'}`}>
              <strong>{incomplete ? 'Caller coverage is incomplete' : 'Only statically bound calls are covered'}</strong>
              <p>
                {impact.callersAfter.length} bound caller relationship(s) reported.{' '}
                {impact.unresolved === undefined ? 'Unresolved-reference count is unavailable.' : `${impact.unresolved} unresolved reference(s).`}{' '}
                {impact.searchedAfter === undefined ? 'Caller-search coverage is unavailable.' : `${impact.searchedAfter} file(s) searched for callers after the change.`}{' '}
                This is not proof that no other code is affected.
              </p>
            </div>

            <div className="impact-review-grid">
              <section className="review-card impact-code">
                <h3>Changed functions</h3>
                {impact.functions.slice(0, 200).map(f => {
                  const loc = (f.after || f.before)!;
                  return (
                    <div className="affected-function" key={f.id}>
                      <Badge tone={f.signatureChanged ? 'partial' : 'cyan'}>{f.change}</Badge>
                      <strong>{f.id.split('#').at(-1)}</strong>
                      <p>
                        {loc.path}:{loc.startLine}–{loc.endLine}{' '}
                        <button type="button" className="focus-chip" onClick={() => onOpenLocation(loc.path, loc.startLine, loc.endLine)}>Open L{loc.startLine}</button>
                      </p>
                      {f.signatureChanged && <Note>Signature changed: check affected callers and compatibility.</Note>}
                    </div>
                  );
                })}
                {!impact.functions.length && <Note>No changed function definitions were returned. Module changes may still affect behavior.</Note>}
              </section>

              <section className="review-card impact-code">
                <h3>Imports and module boundaries</h3>
                {impact.modulePaths.map(p => (
                  <p className="module-path" key={p}>
                    {p}{' '}
                    <button type="button" className="focus-chip" onClick={() => onOpenLocation(p, 1)}>Open</button>
                  </p>
                ))}
                {!impact.modulePaths.length && <Note>No module-level changes were returned.</Note>}
                <Note>Inspect imports, types and module-level behavior beyond function-call compatibility.</Note>
              </section>
            </div>

            <section className="review-card impact-code">
              <h3>Observed callers after the change</h3>
              {impact.callersAfter.slice(0, 200).map((call, i) => (
                <div className="caller-relationship" key={i}>
                  <strong>{call.caller}</strong><span>calls</span><strong>{call.callee}</strong>
                  <p>
                    {call.location.path}:{call.location.startLine}–{call.location.endLine}{' '}
                    <button type="button" className="focus-chip" onClick={() => onOpenLocation(call.location.path, call.location.startLine, call.location.endLine)}>Open L{call.location.startLine}</button>
                  </p>
                  <small>
                    Native binding: {call.binding}
                    {call.targetPresent === false ? ' · removed target' : call.visibilityCompatible === false ? ' · inaccessible' : ''}
                    {call.configurationDependent ? ' · configuration-dependent' : ''}
                  </small>
                </div>
              ))}
              {!impact.callersAfter.length && (
                <Note>No statically bound callers were reported. {incomplete ? 'The unresolved/search gaps above prevent treating this as isolation.' : 'Other runtime or unsupported relationships are outside this analysis.'}</Note>
              )}
              <Note>
                {impact.checkedContracts ? `${impact.compatibleContracts} of ${impact.checkedContracts} resolved call contracts were compatible.` : 'No call contracts were evaluated.'}{' '}
                These checks do not establish type compatibility or runtime correctness.
              </Note>
              <SignalDetails {...state} id="source-call-history" summary="Before-change callers and after-change callees">
                <Note>{impact.callersBefore.length} before-change caller relationship(s); {impact.calleesAfter.length} after-change callee relationship(s).</Note>
                {[...impact.callersBefore, ...impact.calleesAfter].slice(0, 200).map((call, i) => (
                  <Note key={i}>{call.caller} calls {call.callee} at {call.location.path}:{call.location.startLine}</Note>
                ))}
              </SignalDetails>
            </section>

            {!!a?.drivers.length && (
              <section className="risk-drivers">
                <h3>Why native analysis assigned this priority</h3>
                {a.drivers.map(driver => (
                  <div key={driver.id}>
                    <Badge tone={driver.level === 'high' || driver.level === 'critical' ? 'danger' : 'partial'}>{driver.level}</Badge>
                    <strong>{driver.reason}</strong>
                    <SignalDetails {...state} id={`risk:${driver.id}`} summary="Source references">
                      {driver.references.map((ref, i) => <Note key={i}>{ref}</Note>)}
                    </SignalDetails>
                  </div>
                ))}
              </section>
            )}

            <SignalDetails {...state} id="source-risk-method" summary="Risk model and analysis limitations">
              <Note>{a?.model || 'Model not returned'}{a?.profile ? ` / ${a.profile} profile` : ''} · {a?.confidence || 'unknown'} confidence · {s.risk.coverage} coverage</Note>
              <Note>{s.risk.rationale}</Note>
              <Note>{s.risk.relationshipCoverage}</Note>
              {[...new Set([...(impact.gaps || []), ...s.risk.limitations])].map((text, i) => <Note key={i}>{text}</Note>)}
            </SignalDetails>
          </SignalDetails>
          </div>
        </>
      )}
    </section>
  );
}
