import type { ReactNode } from 'react';
import type { ReviewComparison, ReviewData, ReviewDisplay, ReviewMeasurement } from '../../../src/shared/review';
import { ruleTone } from '../../../src/atomic/reviewPresentation';
import { Badge, Button, Icon, Note, Search } from '../ui/controls';
import type { ReviewTab, ReviewUi } from './state';
import { auditCounts, auditNames, metricHelp, metricLabel, observationKind, prioritizedFindings, quantity, rankedMeasurements, reviewInsights } from './reviewInsights';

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
export function AnalysisOverview({ snapshot: s, select, data, inspect, ...state }: Props & { select: (tab: ReviewTab) => void; data: ReviewData; inspect: () => void }) {
  const r = s.sourceReview!, a = r.analysis, plan = reviewInsights(s), impact = a?.impact, measured = rankedMeasurements(s);
  return <section id="source-overview"><section className={`inspection-brief ${plan.tone}`} aria-label="Review priorities"><div className="brief-heading"><span className="section-icon"><Icon name={plan.tone === 'danger' ? 'warning' : 'checklist'} /></span><div><h2>{plan.headline}</h2><p>{a?.riskStatus === 'available' ? `Native inspection priority: ${s.risk.rating}. ${s.risk.coverage} coverage; ${a.confidence} confidence.` : 'Risk is not established by the retained analysis.'} This is not an acceptance verdict.</p></div></div>
    <ol className="inspection-steps">{plan.steps.map(step => <li key={step.title}><div><strong>{step.title}</strong><p>{step.detail}</p></div><Button onClick={() => select(step.tab)}>Inspect {step.tab === 'impact' ? 'impact' : step.tab === 'conformance' ? 'criteria' : step.tab}</Button></li>)}</ol>
    {data.actions.inspectChange && <div className="brief-action"><Button icon="diff" onClick={inspect}>Open recorded change</Button><span>Inspect recorded source and diffs, not unrecorded working-copy edits.</span></div>}
    </section><div className="review-signal-grid">
      <section className="review-card signal-card"><header><Icon name="shield" /><h2>Audits</h2><Badge tone={plan.counts.errors || s.findings.length ? 'danger' : 'quiet'}>{a?.auditStatus === 'available' ? `${s.findings.length} reported findings` : 'Unavailable'}</Badge></header>
        {a?.auditStatus === 'available' ? <><p className="signal-statement"><strong className="success-text">{plan.counts.completed} completed</strong><span>{plan.counts.skipped} skipped{plan.counts.errors ? ` · ${plan.counts.errors} errors` : ''}</span></p><p>{s.findings.length ? s.findings[0].summary : 'No findings were reported in the returned checks. Skipped checks still need coverage.'}</p></> : <p>{a?.auditNotice || 'This retained review has no supported audit calculations.'}</p>}
        <footer><Button onClick={() => select('audits')}>Inspect audit coverage</Button></footer></section>
      <section className="review-card signal-card"><header><Icon name="graph" /><h2>Metric calculations</h2><Badge tone="cyan">{a?.metricStatus === 'available' ? `${measured.length} measured observations` : 'Unavailable'}</Badge></header>
        {measured.slice(0, 3).map((m, i) => <MetricRow key={i} metric={m} compact />)}{!measured.length && <p>{a?.metricStatus === 'available' ? 'No measured comparisons were returned. Unavailable values are not zero.' : a?.metricNotice || 'No supported measurements were retained.'}</p>}
        <footer><Button onClick={() => select('metrics')}>Inspect metrics and baselines</Button></footer></section>
      <section className="review-card signal-card"><header><Icon name="references" /><h2>Blast radius</h2><Badge tone={impact?.gaps.length || impact?.unresolved ? 'partial' : 'quiet'}>{impact ? s.risk.coverage : 'Unknown'}</Badge></header>
        {impact ? <><p className="signal-statement"><strong>{quantity(impact.functions.length, 'changed function')}</strong><span>{quantity(impact.modulePaths.length, 'module-level path')}</span></p><p>{impact.functions.slice(0, 2).map(f => `${f.id.split('#').at(-1)} (${f.change})`).join(', ') || 'No changed function definitions were returned.'}</p>
          <p className="coverage-warning">{impact.unresolved ? `${quantity(impact.unresolved, 'unresolved reference')}. ` : ''}{!impact.callersAfter.length ? 'No statically bound callers reported; this is not proof of isolation.' : `${quantity(impact.callersAfter.length, 'recorded caller relationship')} to inspect.`}</p></> : <p>{a?.riskNotice || 'The retained report does not establish caller or risk coverage.'}</p>}
        <footer><Button onClick={() => select('impact')}>Inspect affected code</Button></footer></section>
    </div><section className="criterion-next"><div><h2>What must this change satisfy?</h2><p>{r.criteria[0]?.text || 'No original criteria were returned.'}</p><Note>{quantity(r.criteria.length, 'original criterion', 'original criteria')} · {quantity(r.cards.filter(c => c.outcome === 'pending').length, 'pending judgment')}. Author declarations are not reviewer acceptance.</Note></div><Button onClick={() => select('conformance')}>Assess criteria</Button></section>
    <SignalDetails {...state} id="overview-analysis-limits" summary="Analysis scope and limitations"><Note>{s.risk.rationale}</Note><Note>{s.risk.relationshipCoverage}</Note>{s.risk.limitations.map((text, i) => <Note key={i}>{text}</Note>)}</SignalDetails>
  </section>;
}
export function AuditResults({ snapshot: s, ...state }: Props) {
  const a = s.sourceReview!.analysis, counts = auditCounts(s), rules = s.rules.filter(r => r.id !== 'recorded-baseline').sort((a, b) => Number(!!(b.findings || b.errors)) - Number(!!(a.findings || a.errors)) || b.completed - a.completed);
  const gaps = new Map<string, { paths: Set<string>; count: number }>();
  for (const check of s.checks.filter(c => c.status !== 'completed')) { const g = gaps.get(check.detail) || { paths: new Set<string>(), count: 0 }; g.paths.add(check.path); g.count++; gaps.set(check.detail, g); }
  return <section id="source-audits"><div className="analysis-heading"><div><h2>What the audits checked</h2><p>{a?.auditNotice || 'Audit calculations were not retained.'}</p></div><Badge tone={counts.errors || s.findings.length ? 'danger' : 'quiet'}>{a?.auditStatus === 'available' ? `${counts.completed} completed / ${counts.total} checks` : 'Unavailable'}</Badge></div>
    {prioritizedFindings(s).slice(0, 200).map(f => <article className="finding" key={f.id}><h3><Badge tone="danger">{f.severity}</Badge> {f.summary}</h3><p><strong>Inspect:</strong> {f.correction}</p>{f.locations.map((loc, i) => <p key={i}><code>{loc}</code></p>)}<SignalDetails {...state} id={`audit-finding:${f.number}`} summary="Recorded finding evidence">{f.evidence.map((e, i) => <Note key={i}>{e}</Note>)}</SignalDetails></article>)}
    {a?.auditStatus === 'available' && !s.findings.length && <div className="signal-notice"><strong>No findings reported in the returned checks.</strong><p>{counts.skipped || counts.errors ? `${counts.skipped} skipped and ${counts.errors} failed checks prevent a clean-audit conclusion.` : 'Completed local checks do not prove that the implementation satisfies its intent.'}</p></div>}
    <div className="source-audit-grid">{rules.slice(0, 200).map((rule, i) => <SignalDetails {...state} key={rule.id} id={`source-audit:${i}`} className={`source-audit-rule ${ruleTone(rule)}`} summary={<><strong>{auditNames[rule.id] || rule.id}</strong><Badge tone={ruleTone(rule)}>{rule.errors ? `${rule.errors} errors` : rule.findings ? `${rule.findings} findings` : rule.completed ? `${rule.completed} completed` : 'Not run'}</Badge><span>{rule.skipped} skipped</span></>}>
      {rule.checks.slice(0, 200).map((c, i) => <div className="audit-file-check" key={i}><strong>{c.path}</strong> <Badge tone={c.status === 'error' ? 'danger' : c.status === 'completed' ? 'success' : 'partial'}>{c.status}</Badge><p>{c.detail}</p></div>)}
    </SignalDetails>)}</div>
    {!!gaps.size && <section className="analysis-gaps"><h3>Coverage that still needs attention</h3>{[...gaps].map(([reason, g]) => <div key={reason}><strong>{reason}</strong><Badge tone="partial">{g.count} checks</Badge><p>{[...g.paths].slice(0, 10).join(', ')}</p></div>)}</section>}
    {!!counts.baseline && <Note>{counts.baseline} recorded-baseline inspection(s) are separate from the audit-check counts above.</Note>}
  </section>;
}
export function MetricResults({ snapshot: s, ui, update }: Props) {
  const a = s.sourceReview!.analysis, term = (ui.searches.metrics || '').trim().toLowerCase();
  const measured = rankedMeasurements(s).filter(m => `${m.path} ${m.subject} ${metricLabel(m.metric)}`.toLowerCase().includes(term));
  const gaps = new Map<string, { status: string; count: number; paths: Set<string> }>();
  for (const m of a?.comparisons || []) if (m.before.status !== 'measured' && m.after.status !== 'measured') {
    const reason = m.after.reason || m.before.reason || 'No observation returned.', key = `${m.after.status}:${reason}`, g = gaps.get(key) || { status: m.after.status, count: 0, paths: new Set<string>() };
    g.count++; g.paths.add(m.path); gaps.set(key, g);
  }
  return <section id="source-metrics"><div className="analysis-heading"><div><h2>How the code measurements changed</h2><p>{a?.metricNotice || 'Measurements were not retained.'}</p></div><Badge tone="cyan">{a?.metricStatus === 'available' ? `${rankedMeasurements(s).length} measured observations` : 'Unavailable'}</Badge></div>
    <Search label="Find a metric, function or file" value={ui.searches.metrics || ''} onChange={value => update(s => ({ ...s, searches: { ...s.searches, metrics: value } }))} />
    <div className="measurement-list">{measured.slice(0, 200).map(m => {
      const definition = a?.metricDefinitions?.find(d => d.metric === m.metric);
      return <section className="review-card metric-detail" key={`${m.path}:${m.subject}:${m.metric}`}><MetricRow metric={m} /><SignalDetails ui={ui} update={update} id={`source-measurement:${a!.comparisons.indexOf(m)}`} summary="Source region and counting convention">
        {definition && <><Note>{definition.definition}</Note><Note>{definition.interpretation}</Note><Note>{definition.exceptions}</Note><Note>Unit: {definition.unit}</Note></>}
        <Note>{m.detail}</Note><Note>Native metric: {m.metric} · convention: {m.convention}</Note><Note>{m.beforeLocation ? `Before: ${m.beforeLocation.path}:${m.beforeLocation.startLine}–${m.beforeLocation.endLine}` : m.before.reason || 'No before source region returned.'}</Note><Note>{m.afterLocation ? `After: ${m.afterLocation.path}:${m.afterLocation.startLine}–${m.afterLocation.endLine}` : m.after.reason || 'No after source region returned.'}</Note></SignalDetails></section>;
    })}</div>
    {!measured.length && <Note>No matching measured observations. Unavailable values are not zero.</Note>}{measured.length > 200 && <Note>Showing 200 matching observations. Exact JSON preserves the full native calculations.</Note>}
    {!!gaps.size && <SignalDetails ui={ui} update={update} id="source-metric-gaps" summary="Unavailable and not-applicable measurements"><div className="analysis-gaps">{[...gaps].map(([key, g]) => <div key={key}><Badge tone={g.status === 'unavailable' ? 'partial' : 'quiet'}>{g.count} {g.status === 'unavailable' ? 'unavailable' : 'not applicable'}</Badge><strong>{key.slice(key.indexOf(':') + 1)}</strong><p>{[...g.paths].join(', ')}</p></div>)}</div></SignalDetails>}
  </section>;
}
export function ImpactResults({ snapshot: s, ...state }: Props) {
  const a = s.sourceReview!.analysis, impact = a?.impact;
  const incomplete = !impact || impact.sourceSelectionComplete !== true || impact.unresolved !== 0 || !impact.searchedAfter || !!impact.gaps.length;
  return <section id="source-impact"><div className="analysis-heading"><div><h2>What else might this change affect?</h2><p>Recorded before/after relationships from the retained report, not the current working copy.</p></div><Badge tone={s.risk.rating === 'high' || s.risk.rating === 'critical' ? 'danger' : 'partial'}>{a?.riskStatus === 'available' ? `${s.risk.rating} inspection priority` : 'Risk unknown'}</Badge></div>
    {!impact ? <div className="signal-notice"><strong>Blast radius is not established.</strong><p>{a?.riskNotice || 'No caller analysis was retained. Inspect affected imports and callers manually.'}</p></div> : <>
      <div className={`signal-notice ${incomplete ? 'partial' : 'quiet'}`}><strong>{incomplete ? 'Caller coverage is incomplete' : 'Only statically bound calls are covered'}</strong><p>{impact.callersAfter.length} bound caller relationship(s) reported. {impact.unresolved === undefined ? 'Unresolved-reference count is unavailable.' : `${impact.unresolved} unresolved reference(s).`} {impact.searchedAfter === undefined ? 'Caller-search coverage is unavailable.' : `${impact.searchedAfter} file(s) searched for callers after the change.`} This is not proof that no other code is affected.</p></div>
      <div className="impact-review-grid"><section className="review-card impact-code"><h3>Changed functions</h3>{impact.functions.slice(0, 200).map(f => <div className="affected-function" key={f.id}><Badge tone={f.signatureChanged ? 'partial' : 'cyan'}>{f.change}</Badge><strong>{f.id.split('#').at(-1)}</strong><p>{(f.after || f.before)!.path}:{(f.after || f.before)!.startLine}–{(f.after || f.before)!.endLine}</p>{f.signatureChanged && <Note>Signature changed: check affected callers and compatibility.</Note>}</div>)}{!impact.functions.length && <Note>No changed function definitions were returned. Module changes may still affect behavior.</Note>}</section>
      <section className="review-card impact-code"><h3>Imports and module boundaries</h3>{impact.modulePaths.map(p => <p className="module-path" key={p}>{p}</p>)}{!impact.modulePaths.length && <Note>No module-level changes were returned.</Note>}<Note>Inspect imports, types and module-level behavior beyond function-call compatibility.</Note></section></div>
      {impact.issues.map((issue, i) => <article className="finding" key={i}><h3><Badge tone={issue.introduced ? 'danger' : 'quiet'}>{issue.introduced ? 'Introduced issue' : 'Pre-existing issue'}</Badge> {issue.summary}</h3><p>{issue.function}</p><p>{issue.location.path}:{issue.location.startLine}–{issue.location.endLine}</p><Note>{issue.evidence}</Note></article>)}
      <section className="review-card impact-code"><h3>Observed callers after the change</h3>{impact.callersAfter.slice(0, 200).map((call, i) => <div className="caller-relationship" key={i}><strong>{call.caller}</strong><span>calls</span><strong>{call.callee}</strong><p>{call.location.path}:{call.location.startLine}–{call.location.endLine}</p><small>Native binding: {call.binding}</small></div>)}{!impact.callersAfter.length && <Note>No statically bound callers were reported. {incomplete ? 'The unresolved/search gaps above prevent treating this as isolation.' : 'Other runtime or unsupported relationships are outside this analysis.'}</Note>}
        <Note>{impact.checkedContracts ? `${impact.compatibleContracts} of ${impact.checkedContracts} resolved call contracts were compatible.` : 'No call contracts were evaluated.'} These checks do not establish type compatibility or runtime correctness.</Note>
        <SignalDetails {...state} id="source-call-history" summary="Before-change callers and after-change callees"><Note>{impact.callersBefore.length} before-change caller relationship(s); {impact.calleesAfter.length} after-change callee relationship(s).</Note>{[...impact.callersBefore, ...impact.calleesAfter].slice(0, 200).map((call, i) => <Note key={i}>{call.caller} calls {call.callee} at {call.location.path}:{call.location.startLine}</Note>)}</SignalDetails>
      </section>
    </>}
    {!!a?.drivers.length && <section className="risk-drivers"><h3>Why native analysis assigned this priority</h3>{a.drivers.map(driver => <div key={driver.id}><Badge tone={driver.level === 'high' || driver.level === 'critical' ? 'danger' : 'partial'}>{driver.level}</Badge><strong>{driver.reason}</strong><SignalDetails {...state} id={`risk:${driver.id}`} summary="Source references">{driver.references.map((ref, i) => <Note key={i}>{ref}</Note>)}</SignalDetails></div>)}</section>}
    <SignalDetails {...state} id="source-risk-method" summary="Risk model and analysis limitations"><Note>{a?.model || 'Model not returned'}{a?.profile ? ` / ${a.profile} profile` : ''} · {a?.confidence || 'unknown'} confidence · {s.risk.coverage} coverage</Note><Note>{s.risk.rationale}</Note><Note>{s.risk.relationshipCoverage}</Note>{[...new Set([...(impact?.gaps || []), ...s.risk.limitations])].map((text, i) => <Note key={i}>{text}</Note>)}</SignalDetails>
  </section>;
}
