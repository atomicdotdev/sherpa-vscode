import { useState } from 'react';
import type { ReviewAction, ReviewData } from '../../../src/shared/review';
import type { ReviewUi, ReviewTab } from './state';
import { Badge, Note } from '../ui/controls';
import { AnalysisOverview, AuditResults, ImpactResults, MetricResults } from './SourceReviewAnalysis';
import { SummaryHero } from './visuals/SummaryHero';
import type { HopMode } from './visuals/CallFlowGraph';

const sourceTabs: ReviewTab[] = ['overview', 'audits', 'metrics', 'impact'];
export function SourceReviewSurface({
  data, ui, update, act, openLocation,
}: {
  data: ReviewData;
  ui: ReviewUi;
  update: (fn: (ui: ReviewUi) => ReviewUi) => void;
  act: (action: ReviewAction) => void;
  openLocation: (path: string, line: number, endLine?: number) => void;
}) {
  const s = data.snapshot, r = s.sourceReview!, preview = r.stage === 'preview', replay = r.stage === 'replay', done = r.reviewStatus === 'done', state = { ui, update };
  const intentCard = r.analysis?.intentCard;
  const auditCount = s.checks.filter(c => c.rule !== 'recorded-baseline').length;
  const [selectedFile, setSelectedFile] = useState<string | undefined>(undefined);
  const [selectedLine, setSelectedLine] = useState<number | undefined>(undefined);
  const [focusedCallNode, setFocusedCallNode] = useState<string | null>(null);
  const [callHopMode, setCallHopMode] = useState<HopMode>('1hop');
  const select = (tab: ReviewTab) => update(s => ({ ...s, tab }));
  const jumpToFile = (path: string, line = 1) => {
    setSelectedFile(path);
    setSelectedLine(line);
    select('audits');
    openLocation(path, line);
  };
  const pins = [['Recorded change', r.change], ['Source intent', r.sourceId || 'None recorded'], ['Source UID', r.sourceUid || 'None'], ['Source status', r.sourceStatus || 'None'],
    ['Pinned source hash', r.sourceHash || 'Not pinned'], ['Review intent', r.reviewId || (replay ? 'Read-only replay (none)' : 'Preview only')], ['Review status', r.reviewStatus || (replay ? 'Read-only replay' : 'Not opened')],
    ['Review revision', r.reviewSourceHash || 'Not opened'], ['Retained subject', r.subjectRef || 'None (replayed from recorded change)'], ['Project', s.project], ['Evidence view context', s.view],
    ['Pinned context state', s.state], ['Pinned membership', s.membership], ['Export format', s.exportKind || 'unknown'], ['Export SHA-256', s.reportHash]];
  const intentStatusText = (intentCard?.status || r.sourceStatus || '').replace(/[_-]/g, ' ').trim();
  const priority = intentCard?.priority;
  const heroTitle = intentCard?.title || r.analysis?.title || (r.sourceId ? `Review ${r.sourceId}` : `Replay ${r.change.slice(0, 12)}`);
  const selectedIndex = Math.max(0, sourceTabs.indexOf(ui.tab));
  const stageBadge = done ? 'Completed review' : replay ? 'Read-only replay' : preview ? 'Read-only preview' : 'Existing review';
  const stageNote = replay
    ? 'Read-only historical replay of this recorded change—like inspecting a closed pull request. No review intent was created and no approval is implied.'
    : preview
      ? 'Start a review to create tasks from this exact evidence. No approval is implied.'
      : done
        ? 'Showing the completed review—not generating a new one. Judgments and retained evidence are preserved.'
        : 'Continuing the same review. Earlier judgments and retained evidence are kept.';

  return <div className="source-review"><header className="review-header"><div className="breadcrumb"><strong>{r.sourceId || r.change.slice(0, 12)}</strong><span>/</span><span>{replay ? 'replay' : 'review'}</span><code title={r.change}>{r.change.slice(0, 12)}</code></div>
    <div className="header-actions"><button type="button" className="header-ghost-btn" id="source-scope-button" aria-controls="source-scope" aria-expanded={ui.scopeOpen} onClick={() => update(s => ({ ...s, scopeOpen: !s.scopeOpen }))}>Scope &amp; provenance</button><button type="button" className="header-ghost-btn" id="export-json" onClick={() => act('exportJson')}>JSON</button></div></header>
    <main className="review-layout">
      <div className="review-intro source-intro review-hero">
        <div className="review-hero-left">
          <div className="intro-label review-hero-badges">
            <Badge tone={done ? 'success' : preview || replay ? 'quiet' : 'purple'}>{stageBadge}</Badge>
            {intentStatusText && <Badge tone={intentStatusText.toLowerCase() === 'done' ? 'success' : 'quiet'}>{intentStatusText}</Badge>}
            {r.attestation && <Badge tone={r.attestation === 'attested' ? 'success' : 'partial'}>{{ attested: 'Intent attested', stale: 'Attestation stale', invalid: 'Attestation invalid', missing: 'Not attested' }[r.attestation]}</Badge>}
            {priority && <Badge tone={priority === 'high' || priority === 'critical' ? 'danger' : 'partial'}>{`Priority ${priority}`}</Badge>}
            <span className="hero-review-id">{r.reviewId || r.sourceId || r.change.slice(0, 12)}</span>
          </div>
          <h1>{heroTitle}</h1>
          {intentCard?.description && (
            <p className="review-hero-desc" data-viz="intent-card">{intentCard.description}</p>
          )}
          <p className="review-stage-note">{stageNote}</p>
        </div>
        <div className="review-hero-actions">
          {data.actions.openReview && <button type="button" className="hero-primary-btn" id="open-review" onClick={() => act('openReview')}>Open review judgments</button>}
          {data.actions.beginReview && preview && <button type="button" className="hero-primary-btn" id="begin-review" onClick={() => act('beginReview')}>Start review</button>}
          {data.actions.refreshAnalysis && <button type="button" className="hero-outline-btn" id="refresh-analysis" onClick={() => act('refreshAnalysis')}>Refresh analysis</button>}
          {data.actions.inspectChange && <button type="button" className="hero-link-btn brief-action" onClick={() => act('inspectChange')}>Open recorded change</button>}
        </div>
      </div>

      <section hidden={!ui.scopeOpen} id="source-scope" className="scope-panel"><h2>Exact change / intent evidence</h2><dl>{pins.map(([label, value]) => <div className="contents" key={label}><dt>{label}</dt><dd><code>{value}</code></dd></div>)}</dl>
        <Note>{r.signature === 'verified' ? 'Native approval signature verified.' : 'No verified approval asserted.'} A stored done status or signature is not proof of independence, trust, current applicability or defect-free code.</Note>
        <Note>The view is retained evidence context, not review identity. Opening a review does not approve, sign, complete, record or push work.</Note>{s.warnings.slice(0, 200).map((warning, i) => <Note key={i}>{warning}</Note>)}</section>

      <SummaryHero snapshot={s} />

      <vscode-tabs className="source-tabs" selectedIndex={selectedIndex} onvsc-tabs-select={(event: CustomEvent<{ selectedIndex: number }>) => select(sourceTabs[event.detail.selectedIndex] || 'overview')}>
        <vscode-tab-header slot="header">Overview</vscode-tab-header>
        <vscode-tab-header slot="header">Audits{auditCount > 0 ? <span className="tab-badge-count">{auditCount}</span> : null}</vscode-tab-header>
        <vscode-tab-header slot="header">Metrics</vscode-tab-header>
        <vscode-tab-header slot="header">Blast radius</vscode-tab-header>
        <vscode-tab-panel><AnalysisOverview snapshot={s} {...state} select={select} data={data} inspect={() => act('inspectChange')} onOpenIntent={data.actions.openIntent ? () => act('openIntent') : undefined} onJumpToFile={jumpToFile} /></vscode-tab-panel>
        <vscode-tab-panel><AuditResults snapshot={s} {...state} selectedFile={selectedFile} selectedLine={selectedLine} onSelectFile={path => { setSelectedFile(path); setSelectedLine(undefined); }} onOpenLocation={openLocation} /></vscode-tab-panel>
        <vscode-tab-panel><MetricResults snapshot={s} {...state} onOpenInAudits={(path, line) => { setSelectedFile(path); setSelectedLine(line); select('audits'); }} onOpenLocation={openLocation} /></vscode-tab-panel>
        <vscode-tab-panel><ImpactResults snapshot={s} {...state} focusedNodeId={focusedCallNode} hopMode={callHopMode} onFocusNode={id => { setFocusedCallNode(id); if (id) setCallHopMode('1hop'); }} onHopModeChange={setCallHopMode} onOpenLocation={openLocation} onOpenInAudits={(path, line) => { setSelectedFile(path); setSelectedLine(line); select('audits'); }} onRefreshAnalysis={data.actions.refreshAnalysis ? () => act('refreshAnalysis') : undefined} /></vscode-tab-panel>
      </vscode-tabs>
    </main><p className="export-status" id="export-status" role="status" /></div>;
}
