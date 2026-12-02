import type { ReviewAction, ReviewData } from '../../../src/shared/review';
import type { ReviewUi, ReviewTab } from './state';
import { Badge, Button, Icon, Note, Search } from '../ui/controls';
import { AnalysisOverview, AuditResults, ImpactResults, MetricResults, SignalDetails } from './SourceReviewAnalysis';

const sourceTabs: ReviewTab[] = ['overview', 'audits', 'metrics', 'impact', 'conformance'];
export function SourceReviewSurface({ data, ui, update, act }: { data: ReviewData; ui: ReviewUi;
  update: (fn: (ui: ReviewUi) => ReviewUi) => void; act: (action: ReviewAction) => void }) {
  const s = data.snapshot, r = s.sourceReview!, preview = r.stage === 'preview', done = r.reviewStatus === 'done', state = { ui, update };
  const select = (tab: ReviewTab) => update(s => ({ ...s, tab }));
  const search = ui.searches.source || '', filter = ui.filters.source || 'all';
  const byCriterion = new Map<string, typeof r.cards>();
  const displayCards = new Set(r.cards.slice(0, 200).map(card => card.reference));
  for (const card of r.cards) { const entries = byCriterion.get(card.criterion) || []; entries.push(card); byCriterion.set(card.criterion, entries); }
  const criteria = r.criteria.map((criterion, index) => ({ ...criterion, index, cards: byCriterion.get(criterion.id) || [] }))
    .filter(c => `${c.id} ${c.text}`.toLowerCase().includes(search.trim().toLowerCase()) && (filter === 'all' || c.cards.some(card => card.outcome === filter)));
  const groups = new Map<string, string[]>();
  for (const omission of r.omissions) { const refs = groups.get(omission.reason) || []; refs.push(omission.reference); groups.set(omission.reason, refs); }
  const pins = [['Recorded change', r.change], ['Source intent', r.sourceId], ['Source UID', r.sourceUid], ['Source status', r.sourceStatus],
    ['Pinned source hash', r.sourceHash], ['Review intent', r.reviewId || 'Preview only'], ['Review status', r.reviewStatus || 'Not opened'],
    ['Review revision', r.reviewSourceHash || 'Not opened'], ['Retained subject', r.subjectRef], ['Project', s.project], ['Evidence view context', s.view],
    ['Pinned context state', s.state], ['Pinned membership', s.membership], ['Export format', s.exportKind || 'unknown'], ['Export SHA-256', s.reportHash]];
  return <div className="source-review"><header className="review-header"><div className="breadcrumb"><strong>{r.sourceId}</strong><span>›</span><span>review</span><code title={r.change}>{r.change.slice(0, 12)}</code></div>
    <div className="header-actions"><Button id="source-scope-button" aria-controls="source-scope" aria-expanded={ui.scopeOpen} onClick={() => update(s => ({ ...s, scopeOpen: !s.scopeOpen }))}>Scope & provenance</Button><Button id="export-json" icon="cloud-download" onClick={() => act('exportJson')}>JSON</Button></div></header>
    <main className="review-layout"><div className="review-intro source-intro"><div><p className="intro-label"><Badge tone={done ? 'success' : preview ? 'quiet' : 'purple'}>{done ? 'Completed review' : preview ? 'Read-only preview' : 'Existing review'}</Badge><span>{r.reviewId || r.sourceId}</span></p>
      <h1>{r.analysis?.title || `Review ${r.sourceId}`}</h1><p className="review-stage-note">{preview ? 'Start a review to create tasks from this exact evidence. No approval is implied.' : done ? 'Showing the completed review—not generating a new one. Judgments and retained evidence are preserved.' : 'Continue the same review. Its judgments and retained evidence are preserved.'}</p></div>
      <div className="header-actions">{data.actions.openReview && <Button id="open-review" onClick={() => act('openReview')}>Open review judgments</Button>}{data.actions.beginReview && preview && <Button id="begin-review" onClick={() => act('beginReview')}>Start review</Button>}</div></div>
      <section hidden={!ui.scopeOpen} id="source-scope" className="scope-panel"><h2>Exact change / intent evidence</h2><dl>{pins.map(([label, value]) => <div className="contents" key={label}><dt>{label}</dt><dd><code>{value}</code></dd></div>)}</dl>
        <Note>{r.signature === 'verified' ? 'Native approval signature verified.' : 'No verified approval asserted.'} A stored done status or signature is not proof of independence, trust, current applicability or defect-free code.</Note>
        <Note>The view is retained evidence context, not review identity. Opening a review does not approve, sign, complete, record or push work.</Note>{s.warnings.slice(0, 200).map((warning, i) => <Note key={i}>{warning}</Note>)}</section>
      <vscode-tabs className="source-tabs" selectedIndex={sourceTabs.indexOf(ui.tab)} onvsc-tabs-select={(event: CustomEvent<{ selectedIndex: number }>) => select(sourceTabs[event.detail.selectedIndex] || 'overview')}>
        {['Overview', 'Audits', 'Metrics', 'Blast radius', 'Criteria'].map(label => <vscode-tab-header slot="header" key={label}>{label}</vscode-tab-header>)}
        <vscode-tab-panel><AnalysisOverview snapshot={s} {...state} select={select} data={data} inspect={() => act('inspectChange')} /></vscode-tab-panel>
        <vscode-tab-panel><AuditResults snapshot={s} {...state} /></vscode-tab-panel>
        <vscode-tab-panel><MetricResults snapshot={s} {...state} /></vscode-tab-panel>
        <vscode-tab-panel><ImpactResults snapshot={s} {...state} /></vscode-tab-panel>
        <vscode-tab-panel><section id="source-criteria"><div className="analysis-heading"><div><h2>Assess the original acceptance criteria</h2><p>Compare the requirement with the implementation and test evidence, then record a judgment in the review document.</p></div><Badge tone="purple">{r.criteria.length} criteria</Badge></div>
          <div className="criteria-controls"><div className="segmented" role="group" aria-label="Filter stored judgments">{['all', 'pending', 'met', 'unmet'].map(value => <Button key={value} aria-pressed={filter === value} onClick={() => update(s => ({ ...s, filters: { ...s.filters, source: value } }))}>{value === 'all' ? 'All criteria' : value}</Button>)}</div><Search label="Find an original criterion" value={search} onChange={value => update(s => ({ ...s, searches: { ...s.searches, source: value } }))} /></div>
          {criteria.slice(0, 200).map(c => <SignalDetails {...state} id={`source:${c.index}`} className="source-criterion review-card" key={c.id} summary={<><Badge tone="purple">AC {c.index + 1}</Badge><strong>{c.text}</strong><span>{c.cards.length} {c.cards.length === 1 ? 'card' : 'cards'} <Icon name="chevron-down" /></span></>}><div className="card-content">
            <SignalDetails {...state} id={`source-anchors:${c.index}`} summary="Author-declared evidence anchors">{c.anchors.slice(0, 200).map((anchor, i) => <Note key={i}>{anchor}</Note>)}{!c.anchors.length && <Note>No explicit evidence anchors were returned.</Note>}</SignalDetails>
            <div id={c.index === 0 ? 'source-judgments' : undefined}>{c.cards.filter(card => displayCards.has(card.reference)).map(card => <article className="source-judgment" key={card.reference}><Badge tone={card.outcome === 'met' ? 'success' : card.outcome === 'unmet' ? 'danger' : 'quiet'}>{card.outcome === 'pending' ? 'Not yet assessed' : card.outcome}</Badge><p>{card.relevance}</p>{card.rationale && <p><strong>Stored rationale:</strong> {card.rationale}</p>}{card.evidence && <p><strong>Stored judgment evidence:</strong> {card.evidence}</p>}
              <SignalDetails {...state} id={`source-result:${r.cards.indexOf(card)}`} summary="Advanced pinned evidence"><Note>{card.reference}</Note><Note>{card.resultHash}</Note><Note>Display-only JSON. Large integers/oversized content are omitted here; export preserves original bytes.</Note><pre>{card.result}</pre></SignalDetails>
            </article>)}</div>{c.cards.some(card => !displayCards.has(card.reference)) && <Note>This screen covers the first 200 pinned cards. Export exact JSON for all judgments and evidence.</Note>}
          </div></SignalDetails>)}
          {!criteria.length && <Note>No matching original criteria.</Note>}{criteria.length > 200 && <Note>Showing 200 criteria. Export exact JSON for the complete record.</Note>}
          <SignalDetails {...state} id="source-omissions" summary={`Advanced evidence coverage diagnostics (${r.omissions.length})`}><div className="card-content">{[...groups].slice(0, 200).map(([reason, references]) => <div className="source-judgment" key={reason}><strong>{reason}</strong> <Badge>{references.length}</Badge><Note>{references.slice(0, 10).join(' · ')}{references.length > 10 ? ' · More in exact JSON export.' : ''}</Note></div>)}</div></SignalDetails>
        </section></vscode-tab-panel>
      </vscode-tabs>
    </main><p className="export-status" id="export-status" role="status" /></div>;
}
