import { useLayoutEffect, useRef, useState } from 'react';
import type { ReviewAction, ReviewData } from '../../../src/shared/review';
import { Badge, Button, Icon, Note } from '../ui/controls';
import { bridge } from '../ui/bridge';
import { restoreUi, type ReviewTab, type ReviewUi } from './state';
import { SourceReviewSurface } from './SourceReviewSurface';
import { AnalysisOverview, AuditResults, ImpactResults, MetricResults } from './SourceReviewAnalysis';
import { SummaryHero } from './visuals/SummaryHero';
import type { HopMode } from './visuals/CallFlowGraph';

const reviewTabs: ReviewTab[] = ['overview', 'audits', 'metrics', 'impact'];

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
      if (prev.scope === data.scope && prev.tab && reviewTabs.includes(prev.tab)) {
        return { ...restored, tab: prev.tab };
      }
    }
    return restored;
  });
  const current = useRef(ui), [status, setStatus] = useState('');
  const scopePanel = useRef<HTMLElement>(null);
  const [selectedFile, setSelectedFile] = useState<string | undefined>(undefined);
  const [selectedLine, setSelectedLine] = useState<number | undefined>(undefined);
  const [focusedCallNode, setFocusedCallNode] = useState<string | null>(null);
  const [callHopMode, setCallHopMode] = useState<HopMode>('1hop');
  const update = (f: (state: ReviewUi) => ReviewUi) => { const next = f(current.current); if (next !== current.current) { current.current = next; bridge.write(next); setUi(next); } };
  const select = (tab: ReviewTab) => update(prev => ({ ...prev, tab }));
  const closeScope = () => { update(prev => ({ ...prev, scopeOpen: false })); document.getElementById('scope-button')?.focus(); };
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
    if (action === 'exportJson') setStatus(`Choose where to save the exact ${s.sourceReview?.stage === 'replay' ? 'native change review report' : s.sourceReview ? 'native source review evidence' : s.exportKind === 'stored-review-evidence' ? 'stored review evidence' : 'native snapshot'} JSON.`);
  };
  const openLocation = (path: string, line: number, endLine?: number) => {
    const start = Math.max(1, Math.trunc(line || 1));
    const end = endLine !== undefined ? Math.max(start, Math.trunc(endLine)) : undefined;
    bridge.post({ type: 'review/openLocation', path, line: start, ...(end !== undefined ? { endLine: end } : {}), revision: data.revision });
  };
  if (s.sourceReview) return <><SourceReviewSurface data={data} ui={ui} update={update} act={act} openLocation={openLocation} /><p role="status" className="export-status">{status}</p></>;

  const state = { ui, update };
  const auditCount = s.checks.filter(c => c.rule !== 'recorded-baseline').length;
  const isComparison = Boolean(s.parent && s.analysis?.riskStatus === 'available');
  const selectedIndex = Math.max(0, reviewTabs.indexOf(ui.tab));
  const jumpToFile = (path: string, line = 1) => {
    setSelectedFile(path);
    setSelectedLine(line);
    select('audits');
    openLocation(path, line);
  };
  const pins = [['View', s.view], ...(s.parent ? [['Parent view', s.parent]] : []), ['State', s.state], ['Membership', s.membership], ['Source reference', s.sourceRef], ['Project', s.project], ['Pinned intent inventory', s.inventoryHash], ['Export payload SHA-256', s.reportHash], ['Evidence format', s.exportKind === 'stored-review-evidence' ? 'Exact stored atomic.review-workflow.v1 evidence' : isComparison ? 'Native GenerateReview view comparison JSON' : 'Native GenerateReview report JSON'],
    ...(s.reviewWork ? [['Existing review', s.reviewWork.id], ['Retained subject', s.reviewWork.subject], ['Native retained report pin', s.reviewWork.nativeReportHash], ['Currently observed state', s.reviewWork.currentState], ['Currently observed membership', s.reviewWork.currentMembership]] : []), ['Inspected at (host clock)', s.generatedAt]];

  return <div className="source-review">
    <header className="review-header">
      <div className="breadcrumb"><strong>{s.view}</strong><span>/</span><span>review</span><code title={s.state}>{s.state.slice(0, 12)}</code>{s.parent && <span className="header-context">vs {s.parent}</span>}</div>
      <div className="header-actions">
        <button type="button" className="header-ghost-btn" id="scope-button" aria-controls="scope-panel" aria-expanded={ui.scopeOpen} onClick={() => update(prev => ({ ...prev, scopeOpen: !prev.scopeOpen }))}>Scope &amp; provenance</button>
        <button type="button" className="header-ghost-btn" id="export-json" onClick={() => act('exportJson')}>JSON</button>
      </div>
    </header>
    <main className="review-layout">
      <div className="review-intro source-intro review-hero">
        <div className="review-hero-left">
          <div className="intro-label review-hero-badges">
            <Badge tone="purple">Draft review</Badge>
            <Badge tone="quiet">{s.parent ? `vs ${s.parent}` : 'Recorded snapshot'}</Badge>
            {s.intents.length > 0 && <Badge tone="quiet">{s.intents.length} {s.intents.length === 1 ? 'intent' : 'intents'}</Badge>}
            <span className="hero-review-id">{s.view}</span>
          </div>
          <h1>Review {s.view}</h1>
          {s.analysis?.intentCard?.description && (
            <p className="review-hero-desc" data-viz="intent-card">{s.analysis.intentCard.description}</p>
          )}
          <p className="review-stage-note">
            {isComparison
              ? `Read-only comparison of ${s.parent} → ${s.view} across ${s.paths.length} changed recorded paths. Does not create a review intent, sign approval, or scan working-copy bytes.`
              : `Read-only inspection of ${s.paths.length} recorded paths in ${s.view}. Human review required — this dashboard does not create a review intent, assign reviewers, sign approval or complete linked work.`}
          </p>
        </div>
      </div>

      {(s.reviewWork || s.reviewLookup) && <Reuse data={data} act={act} />}

      {ui.scopeOpen && (
        <section ref={scopePanel} tabIndex={-1} id="scope-panel" className="scope-panel" onKeyDown={e => { if (e.key === 'Escape') closeScope(); }}>
          <h2>Exact recorded draft scope</h2>
          <dl>{pins.map(([label, value]) => <div className="contents" key={label}><dt>{label}</dt><dd><code>{value}</code></dd></div>)}</dl>
          <Note>Native source pins and a payload checksum, not report attestation. Freshness is not continuously revalidated. JSON export preserves every native field.</Note>
          {s.warnings.slice(0, 200).map((warning, i) => <Note key={i}>{warning}</Note>)}
          <Button onClick={closeScope}>Close scope details</Button>
        </section>
      )}

      <SummaryHero snapshot={s} />

      <vscode-tabs className="source-tabs" selectedIndex={selectedIndex} onvsc-tabs-select={(event: CustomEvent<{ selectedIndex: number }>) => select(reviewTabs[event.detail.selectedIndex] || 'overview')}>
        <vscode-tab-header slot="header" id="tab-overview">Overview</vscode-tab-header>
        <vscode-tab-header slot="header" id="tab-audits">Audits{auditCount > 0 ? <span className="tab-badge-count">{auditCount}</span> : null}</vscode-tab-header>
        <vscode-tab-header slot="header" id="tab-metrics">Metrics</vscode-tab-header>
        <vscode-tab-header slot="header" id="tab-impact">Blast radius</vscode-tab-header>
        <vscode-tab-panel><AnalysisOverview snapshot={s} {...state} select={select} data={data} inspect={() => {}} onJumpToFile={jumpToFile} /></vscode-tab-panel>
        <vscode-tab-panel><AuditResults snapshot={s} {...state} selectedFile={selectedFile} selectedLine={selectedLine} onSelectFile={path => { setSelectedFile(path); setSelectedLine(undefined); }} onOpenLocation={openLocation} /></vscode-tab-panel>
        <vscode-tab-panel><MetricResults snapshot={s} {...state} onOpenInAudits={(path, line) => { setSelectedFile(path); setSelectedLine(line); select('audits'); }} onOpenLocation={openLocation} /></vscode-tab-panel>
        <vscode-tab-panel><ImpactResults snapshot={s} {...state} focusedNodeId={focusedCallNode} hopMode={callHopMode} onFocusNode={id => { setFocusedCallNode(id); if (id) setCallHopMode('1hop'); }} onHopModeChange={setCallHopMode} onOpenLocation={openLocation} onOpenInAudits={(path, line) => { setSelectedFile(path); setSelectedLine(line); select('audits'); }} /></vscode-tab-panel>
      </vscode-tabs>
    </main>
    <p className="export-status" id="export-status" role="status">{status}</p>
  </div>;
}
