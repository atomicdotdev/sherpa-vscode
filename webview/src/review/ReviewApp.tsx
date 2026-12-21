import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { ReviewAction, ReviewData, ReviewDisplay } from '../../../src/shared/review';
import { measuredMetricGroups, metricGapGroups, metricNames, reviewPaths, ruleTone } from '../../../src/atomic/reviewPresentation';
import { Badge, Button, Icon, Note, Search } from '../ui/controls';
import { bridge } from '../ui/bridge';
import { restoreUi, tabs, type ReviewTab, type ReviewUi } from './state';
import { SourceReviewSurface } from './SourceReviewSurface';

const UiContext = createContext<{ ui: ReviewUi; update: (f: (ui: ReviewUi) => ReviewUi) => void }>(null!);
const useUi = () => useContext(UiContext);
const limit = <T,>(values: T[]) => values.slice(0, 200);
function LimitNote({ count }: { count: number }) { return count > 200 ? <Note>Showing 200 of {count}. JSON export preserves all native evidence.</Note> : null; }
function Disclosure({ id, children, summary, ...props }: { id: string; children: ReactNode; summary: ReactNode; className?: string; hidden?: boolean; title?: string }) {
  const { ui, update } = useUi();
  return <details {...props} data-disclosure={id} open={ui.expanded.includes(id)} onToggle={event => {
    const open = event.currentTarget.open;
    update(s => s.expanded.includes(id) === open ? s : { ...s, expanded: open ? [...s.expanded, id].slice(-512) : s.expanded.filter(x => x !== id) });
  }}><summary>{summary}</summary>{children}</details>;
}
function ScrollArea({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  const { ui, update } = useUi(), ref = useRef<HTMLDivElement>(null), restored = useRef(false);
  useLayoutEffect(() => {
    restored.current = false;
    const element = ref.current!, desired = ui.scroll[id] || 0;
    // VSCode Elements assigns/activates slots after React's layout effects.
    // Wait for a measurable panel instead of applying scroll to a hidden tree.
    const restore = () => {
      if (!restored.current && element.getClientRects().length && element.clientHeight) {
        element.scrollTop = desired;
        restored.current = true;
      }
    };
    const observer = new ResizeObserver(restore); observer.observe(element);
    const frame = requestAnimationFrame(restore);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [id, ui.tab]);
  return <div className={className} ref={ref} data-scroll={id} onScroll={event => {
    const top = event.currentTarget.scrollTop;
    // Hidden tab panels must not erase a previously visible scroll position.
    if (restored.current && event.currentTarget.getClientRects().length) update(s => ({ ...s, scroll: { ...s.scroll, [id]: top } }));
  }}>{children}</div>;
}
function Filters({ id, label, options, initial = 'all' }: { id: string; label: string; options: string[][]; initial?: string }) {
  const { ui, update } = useUi(), selected = ui.filters[id] || initial;
  return <div className="segmented" role="group" aria-label={label}>{options.map(([value, text]) => <Button key={value} data-filter={value}
    aria-pressed={selected === value} onClick={() => update(s => ({ ...s, filters: { ...s.filters, [id]: value } }))}>{text}</Button>)}</div>;
}
const ruleNames: Record<string, string> = {
  'structural.syntax': 'Invalid or missing syntax', 'anti-slop.rust-placeholder': 'Unfinished behavior',
  'anti-slop.empty-catch': 'Empty catch blocks', 'anti-slop.failure-masking': 'Failures reported as success',
  'anti-slop.duplicated-behavior': 'Repeated logic', 'anti-slop.manageability': 'Growing complexity',
  'anti-slop.async-resource-safety': 'Async & resource safety', 'anti-slop.unnecessary-machinery': 'Unnecessary machinery',
  'anti-slop.weak-verification': 'Weak verification', 'anti-slop.unsafe-shortcuts': 'Safety bypasses',
};
function Audits({ snapshot: s, overview = false }: { snapshot: ReviewDisplay; overview?: boolean }) {
  const { ui } = useUi(), id = overview ? 'overview-audit' : 'audit';
  const executed = s.rules.filter(r => r.completed > 0).length, issues = s.rules.filter(r => r.errors || r.findings).length;
  const initial = overview && issues ? 'issues' : overview && executed ? 'executed' : 'all', filter = ui.filters[id] || initial;
  const visible = (r: ReviewDisplay['rules'][number]) => filter === 'all' || filter === 'executed' && r.completed > 0 || filter === 'not-run' && !r.completed || filter === 'issues' && !!(r.errors || r.findings);
  return <div className="audit-panel" data-audit-panel={id}>
    <Filters id={id} initial={initial} label={overview ? 'Overview audit filters' : 'Audit filters'} options={[
      ['all', `All ${s.rules.length}`], ['executed', `With checks ${executed}`], ['not-run', `Not run ${s.rules.length - executed}`], ...(issues ? [['issues', `Issues ${issues}`]] : []),
    ]} />
    <div className="audit-grid">{limit(s.rules).map((r, i) => {
      const tone = ruleTone(r), status = r.errors ? 'Check error' : r.findings ? 'Findings' : !r.completed ? 'Not run' : r.skipped ? 'Partial coverage' : 'Checks completed';
      return <Disclosure key={r.id} id={`${id}:${i}`} className={`rule-row audit-rule ${tone}`} hidden={!visible(r)} summary={<>
        <span className="audit-rule-heading"><span className="rule-icon"><Icon name={tone === 'success' ? 'check' : 'shield'} /></span><strong>{ruleNames[r.id] || r.id}</strong></span>
        <span className="rule-state"><Badge tone={tone}>{status}</Badge></span>
        <span className="rule-result">{r.errors ? `${r.errors} check errors` : r.findings ? `${r.findings} findings` : r.completed ? `No findings in ${r.completed} completed checks` : 'No completed checks'}</span>
        <span className="coverage-line"><progress value={r.completed} max={r.checks.length || 1} aria-label={`${r.id} completed check coverage`} /><span>{r.completed}/{r.checks.length} checks</span></span>
      </>}><div className="rule-evidence"><code>{r.id}</code><Note>{r.completed} completed · {r.skipped} skipped · {r.errors} errors. Coverage is for returned checks, not the whole project.</Note>
        {limit(r.checks).map((c, j) => <div className="check-evidence" key={j}><div><strong>{c.path.split('/').at(-1) || c.path}</strong><Badge tone={c.status === 'completed' ? 'success' : c.status === 'error' ? 'danger' : 'quiet'}>{c.status}</Badge></div><p>{c.detail}</p></div>)}<LimitNote count={r.checks.length} />
      </div></Disclosure>;
    })}</div><LimitNote count={s.rules.length} />{!s.rules.some(visible) && <p className="filter-empty">No rules in this group.</p>}
    {!s.rules.length && <Note>No check coverage returned. Zero findings is not a clean audit.</Note>}
    <p className="card-footnote">Green means a local check completed, not that the draft is approved. Open a card for its evidence.</p>
  </div>;
}
function Metrics({ snapshot: s }: { snapshot: ReviewDisplay }) {
  const measured = measuredMetricGroups(s.metrics), gaps = metricGapGroups(s.metrics), missing = s.metrics.length - s.measured;
  return <div className="metrics-panel"><div className="metric-coverage"><span className="metric-covered"><strong>{s.measured}</strong> measured</span><span>{missing} not measured</span></div>
    <div className="metric-grid">{limit(measured).map((g, i) => <Disclosure key={g.label} id={`metric:${i}`} className="metric-card" summary={<>
      <strong className="metric-name">{g.label}</strong><span className="metric-value">{g.min === g.max ? g.min : `${g.min}–${g.max}`}</span><span className="metric-caption">{g.observations.length} observation{g.observations.length === 1 ? '' : 's'} <Icon name="chevron-down" /></span>
    </>}><div className="metric-observations">{limit(g.observations).map((m, j) => <div className="measured-region" key={j}><strong>{m.value}</strong><span>{m.subject}</span><small>{m.path}</small></div>)}<LimitNote count={g.observations.length} />
      <Disclosure id={`convention:${i}`} className="measurement-convention" summary="Counting convention">{[...new Set(g.observations.map(m => m.detail))].map((text, j) => <Note key={j}>{text}</Note>)}</Disclosure>
    </div></Disclosure>)}</div>
    {!measured.length && <div className="empty-state"><Icon name="graph" /><strong>No measured metrics returned</strong><p>Unavailable values are not zero.</p></div>}
    {!!missing && <Disclosure id="metric-gaps" className="metric-gaps" summary={<><Badge tone="partial">{missing}</Badge> observations not measured <Icon name="chevron-down" /></>}>
      <div className="gap-reasons">{limit(gaps).map((g, i) => <section key={i}><div className="gap-heading"><strong>{g.reason}</strong><Badge>{g.observations.length}</Badge></div><p>{g.paths.size} recorded paths · {g.status.replace(/_/g, ' ')}</p>
        <Disclosure id={`gap:${i}`} summary="View original observations">{limit(g.observations).map((m, j) => <p className="raw-observation" key={j}><strong>{metricNames[m.metric] || m.metric}</strong><span>{m.path}</span></p>)}<LimitNote count={g.observations.length} /></Disclosure>
      </section>)}</div>
    </Disclosure>}
    <p className="card-footnote">Recorded measurements only. No policy thresholds or baseline deltas are inferred.</p>
  </div>;
}
function Heading({ icon, title, description, extra }: { icon: string; title: string; description: string; extra?: ReactNode }) {
  return <header className="card-heading"><span className="section-icon"><Icon name={icon} /></span><div><h2>{title}</h2><p>{description}</p></div>{extra}</header>;
}
function Paths({ snapshot: s, id }: { snapshot: ReviewDisplay; id: string }) {
  const { ui, update } = useUi(), paths = reviewPaths(s.paths), vault = paths.filter(p => p.group === 'vault').length, code = paths.length - vault;
  const initial = code ? 'code' : 'all', filter = ui.filters[id] || initial, search = ui.searches[id] || '';
  const shown = limit(paths).map((p, i) => ({ p, i })).filter(({ p }) => (filter === 'all' || p.group === filter) && p.path.toLowerCase().includes(search.trim().toLowerCase()));
  return <section className="review-card recorded-paths" data-path-browser={id}><Heading icon="files" title="Recorded paths" description={`${paths.length} in this snapshot`} extra={<Badge tone="pink">{paths.length}</Badge>} />
    <div className="path-controls"><Filters id={id} initial={initial} label="Filter recorded paths" options={[
      ['all', `All ${paths.length}`], ['code', `Code & other ${code}`], ['vault', `Vault ${vault}`],
    ]} /><Search label="Find a recorded path" placeholder="Find a path…" value={search} onChange={value => update(s => ({ ...s, searches: { ...s.searches, [id]: value } }))} /></div>
    <ScrollArea className="recorded-path-list" id={`${id}:scroll`}>{shown.map(({ p, i }) => <Disclosure key={p.path} id={`${id}:${i}`} className={`recorded-path ${p.kind}`} summary={<>
      <span className="path-icon"><Icon name="file" /></span><span className="path-label"><strong>{p.name}</strong><small title={p.folder}>{p.folder}</small></span><span className="path-type">{p.kind === 'vault' ? 'vault' : p.extension || 'file'}</span>
    </>}><p className="full-path">{p.path}</p></Disclosure>)}</ScrollArea>
    {!shown.length && <p className="filter-empty">No matching recorded paths.</p>}<footer className="path-footer"><span role="status">{shown.length} shown / {paths.length} recorded paths</span><span>Expand a filename to see its full recorded path</span></footer>
    <LimitNote count={paths.length} />{!!s.excludedPaths.length && <Disclosure id={`${id}:excluded`} className="path-analysis-note" summary={`${s.excludedPaths.length} metadata paths excluded from code analysis`}><Note>They remain in the recorded snapshot. Switch to Vault or All to inspect them.</Note></Disclosure>}
  </section>;
}
function Conformance({ snapshot: s }: { snapshot: ReviewDisplay }) {
  const { ui, update } = useUi(), filter = ui.filters.criteria || 'all', search = ui.searches.criteria || '', assessed = s.criteria.filter(c => c.assessment === 'unmet').length;
  const shown = limit(s.criteria).map((c, i) => ({ c, i })).filter(({ c }) => (filter === 'all' || c.assessment === filter) && `${c.text} ${c.id} ${c.intent}`.toLowerCase().includes(search.trim().toLowerCase()));
  return <><div className="tab-heading"><div><h1>Conformance</h1><p>{assessed} of {s.criteria.length} criteria assessed · {s.criteria.filter(c => c.declared === 'met').length} declared met by author</p></div><Badge tone="purple">Not signed acceptance</Badge></div>
    <Note>Intents are supporting evidence for this draft. Author declarations are not reviewer acceptance.</Note>
    <section className="review-card criteria-browser"><div className="criteria-controls"><Filters id="criteria" label="Filter criteria" options={[
      ['all', `All ${s.criteria.length}`], ['unknown', `Not assessed ${s.criteria.length - assessed}`], ['unmet', `Flagged ${assessed}`],
    ]} /><Search label="Search criterion text" placeholder="Find a criterion…" value={search} onChange={value => update(s => ({ ...s, searches: { ...s.searches, criteria: value } }))} /></div>
      <ScrollArea className="criteria-list" id="criteria:scroll">{shown.map(({ c, i }) => <Disclosure key={c.id} id={`criterion:${i}`} className={`criterion ${c.assessment === 'unmet' ? 'danger' : 'pending'}`} summary={<>
        <span className="criterion-mark"><Icon name="target" /></span><span>{c.text}</span><Badge tone={c.assessment === 'unknown' ? 'purple' : 'danger'}>{c.assessment === 'unknown' ? 'Not assessed' : 'Flagged unmet'}</Badge>
      </>}><div className="criterion-evidence"><p><strong>Author declaration:</strong> {c.declared}</p><p><strong>Context:</strong> {c.intent}</p><p><strong>Criterion:</strong> {c.id}</p><p><strong>Source pin:</strong> {c.sourceHash}</p></div></Disclosure>)}</ScrollArea>
      {!shown.length && <p className="filter-empty">No matching criteria.</p>}<p className="card-footnote" role="status">{shown.length} matching criteria in the displayed evidence</p><LimitNote count={s.criteria.length} />
      {!s.criteria.length && <Note>No acceptance criteria returned. None were inferred from shared paths or associated documents.</Note>}
    </section></>;
}
function Context({ snapshot: s, select }: { snapshot: ReviewDisplay; select: (tab: ReviewTab) => void }) {
  return <section className="review-card review-context"><Heading icon="target" title="Review next" description="Evidence to inspect before a decision" />
    <div className="next-action"><span className="section-icon purple"><Icon name="target" /></span><div><strong>{s.criteria.filter(c => c.assessment === 'unknown').length} criteria awaiting assessment</strong><p>Author declarations are kept separate.</p></div><Button onClick={() => select('conformance')}>Inspect</Button></div>
    <div className="next-action"><span className="section-icon quiet"><Icon name="info" /></span><div><strong>Risk coverage: {s.risk.coverage}</strong><p>Whole-view snapshots have no change baseline.</p></div><Button onClick={() => select('impact')}>Details</Button></div>
    <div className="context-disclosures"><Disclosure id="context" className="context-note" summary={<>Linked conformance context <Badge tone="purple">{s.intents.length}</Badge></>}>
      {limit(s.intents).map((intent, i) => <div className="context-entry" key={i}><strong>{intent.title}</strong><span>{intent.id}</span><small>{intent.sourceKind} · {intent.status}</small></div>)}<LimitNote count={s.intents.length} />{!s.intents.length && <Note>No view-scoped intent definitions returned. None inferred from file paths.</Note>}
    </Disclosure><Disclosure id="passes" className="context-note" summary={<>Pass coverage <Badge>{s.passes.length}</Badge></>}>{s.passes.map(p => <p className="pass-detail" key={p.id}><strong>{p.id.replace(/_/g, ' ')}</strong> <Badge>{p.status}</Badge><br />{p.detail}</p>)}</Disclosure>
      {!!s.warnings.length && <Disclosure id="warnings" className="context-note" summary={<>Diagnostics & limitations <Badge>{s.warnings.length}</Badge></>}>{limit(s.warnings).map((w, i) => <Note key={i}>{w}</Note>)}<LimitNote count={s.warnings.length} /></Disclosure>}
    </div><div className="approval-row"><strong>Human review required</strong><p>No signed approval is captured. This dashboard does not create a review intent, assign reviewers, sign approval or complete linked work.</p></div>
  </section>;
}
function Reuse({ data, act }: { data: ReviewData; act: (action: ReviewAction) => void }) {
  const r = data.snapshot.reviewWork;
  if (!r) return data.snapshot.reviewLookup === 'none' ? <section className="review-reuse quiet"><div className="reuse-description"><h2>Inspection only · no existing open review matched</h2><p>No review intent was created. Unreadable or unsupported review records are reported in diagnostics, not replaced.</p></div></section> : null;
  return <section className={`review-reuse ${r.stale ? 'partial' : 'purple'}`} aria-label="Existing review work"><span className="section-icon"><Icon name="shield" /></span>
    <div className="reuse-description"><h2>Reusing {r.id} <Badge tone={r.stale ? 'partial' : 'purple'}>{r.stale ? 'Evidence stale' : 'Returned pins match'}</Badge></h2><p>Showing this review's retained report · {r.checklistItems} checklist criteria · {r.status.replace(/_/g, ' ')}. Checklist edits and evidence are preserved.</p>
      {r.stale && <p className="reuse-stale">{r.staleReasons.join(' ')} Reopening does not refresh or reset this review.</p>}{!!r.alternatives && <small>{r.alternatives} other open review records found. None were created, merged or deleted.</small>}</div>
    <div className="reuse-actions">{data.actions.openReview && <Button id="open-review" onClick={() => act('openReview')}>Open existing checklist</Button>}{data.actions.chooseReview && <Button id="choose-review" onClick={() => act('chooseReview')}>Choose another existing review</Button>}</div>
  </section>;
}
export function ReviewApp({ data, preserveTab = false }: { data: ReviewData; preserveTab?: boolean }) {
  const s = data.snapshot, [ui, setUi] = useState(() => {
    const saved = bridge.read();
    const restored = restoreUi(saved, data.scope, data.revision);
    if (preserveTab && saved && typeof saved === 'object' && !Array.isArray(saved)) {
      const prev = saved as Partial<ReviewUi>;
      if (prev.scope === data.scope && prev.tab && [...tabs, 'metrics'].includes(prev.tab)) {
        return { ...restored, tab: prev.tab };
      }
    }
    return restored;
  });
  const current = useRef(ui), [status, setStatus] = useState('');
  const scopePanel = useRef<HTMLElement>(null);
  const update = (f: (state: ReviewUi) => ReviewUi) => { const next = f(current.current); if (next !== current.current) { current.current = next; bridge.write(next); setUi(next); } };
  const select = (tab: ReviewTab) => update(s => ({ ...s, tab }));
  const closeScope = () => { update(s => ({ ...s, scopeOpen: false })); document.getElementById('scope-button')?.focus(); };
  useLayoutEffect(() => { if (ui.scopeOpen) scopePanel.current?.focus({ preventScroll: true }); }, [ui.scopeOpen]);
  useLayoutEffect(() => {
    bridge.write(current.current);
    const frame = requestAnimationFrame(() => window.scrollTo(0, current.current.scroll.document || 0));
    const scroll = () => { const next = { ...current.current, scroll: { ...current.current.scroll, document: window.scrollY } }; current.current = next; bridge.write(next); };
    window.addEventListener('scroll', scroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', scroll); };
  }, []);
  const act = (action: ReviewAction) => {
    bridge.post({ type: 'review/action', revision: data.revision, action });
    if (action === 'exportJson') setStatus(`Choose where to save the exact ${s.sourceReview ? 'native source review evidence' : s.exportKind === 'stored-review-evidence' ? 'stored review evidence' : 'native snapshot'} JSON.`);
  };
  const openLocation = (path: string, line: number, endLine?: number) => {
    const start = Math.max(1, Math.trunc(line || 1));
    const end = endLine !== undefined ? Math.max(start, Math.trunc(endLine)) : undefined;
    bridge.post({ type: 'review/openLocation', path, line: start, ...(end !== undefined ? { endLine: end } : {}), revision: data.revision });
  };
  if (s.sourceReview) return <><SourceReviewSurface data={data} ui={ui} update={update} act={act} openLocation={openLocation} /><p role="status" className="export-status">{status}</p></>;
  const completed = s.checks.filter(c => c.status === 'completed').length, skipped = s.checks.filter(c => c.status === 'skipped').length, errors = s.checks.filter(c => c.status === 'error').length;
  const scores: [string, string, string | number, string, string, ReviewTab][] = [
    [s.findings.length ? 'danger' : 'success', 'shield', s.findings.length, 'Reported findings', 'From returned local evidence', 'audits'],
    ['success', 'check', completed, 'Completed checks', `of ${s.checks.length} returned checks`, 'audits'],
    [skipped || errors ? 'partial' : 'quiet', 'warning', skipped, 'Skipped checks', errors ? `${errors} additional check errors` : 'Not treated as passed', 'audits'],
    ['purple', 'target', `${s.criteria.filter(c => c.assessment !== 'unknown').length} / ${s.criteria.length}`, 'Criteria assessed', 'Author declarations are separate', 'conformance'],
  ];
  const pins = [['View', s.view], ['State', s.state], ['Membership', s.membership], ['Source reference', s.sourceRef], ['Project', s.project], ['Pinned intent inventory', s.inventoryHash], ['Export payload SHA-256', s.reportHash], ['Evidence format', s.exportKind === 'stored-review-evidence' ? 'Exact stored atomic.review-workflow.v1 evidence' : 'Native GenerateReview report JSON'],
    ...(s.reviewWork ? [['Existing review', s.reviewWork.id], ['Retained subject', s.reviewWork.subject], ['Native retained report pin', s.reviewWork.nativeReportHash], ['Currently observed state', s.reviewWork.currentState], ['Currently observed membership', s.reviewWork.currentMembership]] : []), ['Inspected at (host clock)', s.generatedAt]];
  return <UiContext value={{ ui, update }}><header className="review-header"><div className="breadcrumb"><strong>{s.view}</strong><span>›</span><span>review</span><code title={s.state}>{s.state.slice(0, 12)}</code><span className="header-context">Recorded draft snapshot</span></div>
    <div className="header-actions"><Button id="scope-button" aria-controls="scope-panel" aria-expanded={ui.scopeOpen} onClick={() => update(s => ({ ...s, scopeOpen: !s.scopeOpen }))}>Scope & provenance</Button><Button id="export-json" icon="cloud-download" onClick={() => act('exportJson')}>JSON</Button></div></header>
    {ui.scopeOpen && <section ref={scopePanel} tabIndex={-1} id="scope-panel" className="scope-panel" onKeyDown={e => { if (e.key === 'Escape') closeScope(); }}><h2>Exact recorded draft scope</h2><dl>{pins.map(([label, value]) => <div className="contents" key={label}><dt>{label}</dt><dd><code>{value}</code></dd></div>)}</dl><Note>Native source pins and a payload checksum, not report attestation. Freshness is not continuously revalidated. JSON export preserves every native field.</Note><Button onClick={closeScope}>Close scope details</Button></section>}
    {(s.reviewWork || s.reviewLookup) && <div className="review-layout"><Reuse data={data} act={act} /></div>}
    <div className="review-tabs"><vscode-tabs selectedIndex={tabs.indexOf(ui.tab)} onvsc-tabs-select={(e: CustomEvent<{ selectedIndex: number }>) => { if (tabs[e.detail.selectedIndex]) select(tabs[e.detail.selectedIndex]); }}>
      {['Overview', 'Audits', 'Conformance', 'Blast radius'].map((label, i) => <vscode-tab-header slot="header" id={`tab-${tabs[i]}`} key={label}>{label}</vscode-tab-header>)}
      <vscode-tab-panel><main id="panel-overview" className="review-layout"><div className="review-intro"><div><p className="intro-label"><Badge tone="pink">Draft review</Badge><span>Read-only inspection{s.parent ? ` · parent ${s.parent}` : ''}</span></p><h1>Review {s.view}</h1></div><div className={`coverage-prompt ${errors || s.findings.length ? 'danger' : skipped ? 'partial' : 'quiet'}`}><Icon name="warning" /><span>{errors ? `${errors} check errors need inspection` : skipped ? `${skipped} checks were skipped` : completed ? 'Completed checks are ready to inspect' : 'No audit checks completed'}<small>{s.paths.length} live recorded paths · includes inherited files, not working-copy bytes</small></span></div></div>
        <div className="review-scoreboard" aria-label="Review at a glance">{scores.map(([tone, icon, value, title, detail, tab]) => <button className={`review-score ${tone}`} key={title} onClick={() => select(tab)}><span className="score-icon"><Icon name={icon} /></span><span className="score-value">{value}</span><strong>{title}</strong><span className="score-detail">{detail}</span></button>)}</div>
        <div className="review-overview-grid"><section className="review-card audit-overview audit-surface"><Heading icon="shield" title="Local audits" description="Inspect coverage, then open the evidence" extra={<Badge tone="success">{s.rules.filter(r => r.completed > 0).length} rules with checks</Badge>} /><Audits snapshot={s} overview /></section>
          <section className="review-card metrics-overview"><Heading icon="graph" title="Code metrics" description="Measured values first" extra={<Badge tone="cyan">{s.measured}</Badge>} /><Metrics snapshot={s} /></section><Paths snapshot={s} id="overview-paths" /><Context snapshot={s} select={select} /></div>
      </main></vscode-tab-panel>
      <vscode-tab-panel><main id="panel-audits" className="review-layout"><div className="tab-heading"><div><h1>Local audits</h1><p>Only native check records. Skipped and failed checks stay distinct.</p></div><Badge tone={s.findings.length ? 'danger' : 'success'}>{s.findings.length} report findings</Badge></div><section className="review-card audit-surface audit-full"><Audits snapshot={s} /></section><h2 className="findings-heading">Report findings</h2>
        {limit(s.findings).map((f, i) => <article className="finding" key={f.id}><h3><Badge tone="danger">F{f.number}</Badge> {f.summary}</h3><p><Badge tone="danger">{f.severity}</Badge> <Badge>{f.confidence} confidence</Badge> <code>{f.rule}</code></p>{f.locations.map((l, j) => <p key={j}><code>{l}</code></p>)}<Disclosure id={`finding:${i}`} summary="Evidence & proposed correction">{f.evidence.map((e, j) => <p key={j}>{e}</p>)}<p>{f.correction}</p></Disclosure></article>)}<LimitNote count={s.findings.length} />{!s.findings.length && <div className="empty-state success"><strong>No findings reported</strong><p>Check the amber coverage gaps before drawing conclusions.</p></div>}
      </main></vscode-tab-panel>
      <vscode-tab-panel><main id="panel-conformance" className="review-layout"><Conformance snapshot={s} /></main></vscode-tab-panel>
      <vscode-tab-panel><main id="panel-impact" className="review-layout"><div className="tab-heading"><div><h1>Blast radius & risk</h1><p>Recorded snapshot scope, not a before/after comparison.</p></div><Badge>{s.risk.coverage}</Badge></div><section className="review-card impact-summary"><Heading icon="info" title={`Risk: ${s.risk.rating}`} description="Native assessment" /><div className="card-content"><p>{s.risk.rationale}</p><Note>{s.risk.relationshipCoverage}</Note>{s.risk.limitations.map((l, i) => <Note key={i}>{l}</Note>)}<p className="scope-callout">No before/after baseline, absence of external callers, or contained impact is inferred.</p></div></section><Paths snapshot={s} id="impact-paths" /></main></vscode-tab-panel>
    </vscode-tabs></div><p className="export-status text-editor-muted" role="status" id="export-status">{status}</p>
  </UiContext>;
}
