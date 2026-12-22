import { useState } from 'react';
import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildConformanceTraceModel, buildHeroModel, clip, unlinkedChangedFiles, type TraceEdge } from './visualModels';

type Props = {
  snapshot: ReviewDisplay;
  onSelectFile: (path: string, line?: number) => void;
  onOpenIntent?: () => void;
  onOpenAudits: () => void;
};

type TraceNodeItem = {
  id: string;
  col: 'intent' | 'criterion' | 'task' | 'file';
  title: string;
  sub: string;
  badge?: string;
  shared?: boolean;
  unmet?: boolean;
  filePath?: string;
  unlinked?: boolean;
};

function connectedSet(startId: string, edges: TraceEdge[]): { nodes: Set<string>; edgeKeys: Set<string> } {
  const forward = new Map<string, TraceEdge[]>();
  const backward = new Map<string, TraceEdge[]>();
  for (const e of edges) {
    if (e.kind === 'in_file') continue;
    const f = forward.get(e.from) || [];
    f.push(e);
    forward.set(e.from, f);
    const b = backward.get(e.to) || [];
    b.push(e);
    backward.set(e.to, b);
  }
  const nodes = new Set<string>([startId]);
  const edgeKeys = new Set<string>();

  const walk = (dir: Map<string, TraceEdge[]>, pick: (e: TraceEdge) => string) => {
    const queue = [startId];
    const seen = new Set<string>([startId]);
    while (queue.length) {
      const cur = queue.shift()!;
      for (const e of dir.get(cur) || []) {
        edgeKeys.add(`${e.from}\0${e.to}`);
        const nxt = pick(e);
        nodes.add(nxt);
        if (!seen.has(nxt)) {
          seen.add(nxt);
          queue.push(nxt);
        }
      }
    }
  };
  walk(forward, e => e.to);
  walk(backward, e => e.from);
  return { nodes, edgeKeys };
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function ConformanceTrace({ snapshot, onSelectFile, onOpenIntent, onOpenAudits }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const tr = buildConformanceTraceModel(snapshot);
  if (!tr) return null;

  const hero = buildHeroModel(snapshot);
  const completedChecks = hero.checkBuckets.find(b => b.key === 'completed')?.count ?? 0;
  const skippedChecks = hero.checkBuckets.find(b => b.key === 'skipped')?.count ?? 0;
  const errorChecks = hero.checkBuckets.find(b => b.key === 'error')?.count ?? 0;
  const totalChecks = completedChecks + skippedChecks + errorChecks;

  const sharedFileIds = new Set(tr.files.filter(f => f.shared).map(f => f.id));
  // Changed code files that no task declares. They are drawn without a link, so a missing link does not read as no files.
  const unlinked = unlinkedChangedFiles(snapshot, tr.files.map(f => f.path));
  const MAX_UNLINKED = 6;
  const unlinkedItems: TraceNodeItem[] = unlinked.slice(0, MAX_UNLINKED).map(f => ({
    id: `unlinked:${f.path}`, col: 'file', title: f.path, sub: `+${f.added} −${f.removed}, no task link`, filePath: f.path, unlinked: true,
  }));
  if (unlinked.length > MAX_UNLINKED) unlinkedItems.push({ id: 'unlinked:more', col: 'file', title: `${unlinked.length - MAX_UNLINKED} more changed files`, sub: 'no task link', unlinked: true });
  const fileTotal = tr.files.length + unlinked.length;

  const cols: { title: string; x: number; w: number; items: TraceNodeItem[] }[] = [
    {
      title: `INTENT (${tr.intents.length})`, x: 14, w: 214,
      items: tr.intents.map(i => ({
        id: i.id,
        col: 'intent',
        title: i.humanKey,
        sub: i.title,
      })),
    },
    {
      title: `CRITERIA (${tr.criteria.length})`, x: 292, w: 252,
      items: tr.criteria.map(c => ({
        id: c.id,
        col: 'criterion',
        title: `${c.shortLabel} ${c.text}`,
        sub: `Review: ${c.outcome}`,
        unmet: c.outcome === 'unmet',
      })),
    },
    {
      title: `TASKS (${tr.tasks.length})`, x: 604, w: 234,
      items: tr.tasks.map(t => ({
        id: t.id,
        col: 'task',
        title: `${t.shortLabel} ${t.text}`,
        sub: t.status ? `${t.status[0].toUpperCase()}${t.status.slice(1)}` : t.uidShort,
      })),
    },
    {
      title: `FILES (${fileTotal})`, x: 896, w: 210,
      items: [...tr.files.map((f): TraceNodeItem => ({
        id: f.id,
        col: 'file',
        title: f.path,
        sub: f.writtenBy.length ? `written by ${f.writtenBy.join(', ')}` : 'referenced file',
        badge: f.shared ? `${f.writtenBy.length} TASKS` : undefined,
        shared: f.shared,
        filePath: f.path,
      })), ...unlinkedItems],
    },
  ];

  const maxRows = Math.max(1, ...cols.map(c => c.items.length));
  const W = 1120, NODE_H = 54, GAP_Y = 12, TOP = 38, BOT = 18;
  const H = TOP + maxRows * (NODE_H + GAP_Y) - GAP_Y + BOT;

  const pos = new Map<string, { x: number; y: number; w: number; h: number; item: TraceNodeItem }>();
  for (const col of cols) {
    const colH = col.items.length * (NODE_H + GAP_Y) - GAP_Y;
    const totalInner = maxRows * (NODE_H + GAP_Y) - GAP_Y;
    const startY = TOP + Math.max(0, (totalInner - colH) / 2);
    col.items.forEach((item, idx) => {
      pos.set(item.id, { x: col.x, y: startY + idx * (NODE_H + GAP_Y), w: col.w, h: NODE_H, item });
    });
  }

  const graphEdges = tr.edges.filter(e => e.kind !== 'in_file' && pos.has(e.from) && pos.has(e.to));
  const activeFocusId = selectedId ?? hoveredId;
  const chain = activeFocusId ? connectedSet(activeFocusId, graphEdges) : null;

  const headline = tr.criteria.length > 0 && tr.tracedCriteriaCount === tr.criteria.length && tr.tasks.length > 0 && tr.files.length > 0
    ? 'Every criterion traces to a task and a file.'
    : tr.criteria.length > 0 && tr.tasks.length > 0
      ? `${tr.tracedCriteriaCount} of ${tr.criteria.length} criteria trace to a task and a file.`
      : tr.criteria.length > 0
        ? `${tr.criteria.length} acceptance ${tr.criteria.length === 1 ? 'criterion' : 'criteria'} declared across ${tr.files.length} ${tr.files.length === 1 ? 'file' : 'files'}.`
        : 'Recorded traceability links.';

  const topOverlap = tr.overlappingFiles[0];
  const secondOverlap = tr.overlappingFiles[1];
  const overlapHeadline = topOverlap
    ? `${topOverlap.path} written by ${topOverlap.writtenBy.length} tasks`
    : 'No multi-task file overlap';
  const overlapDetail = topOverlap
    ? `${formatList(topOverlap.writtenBy)} ${topOverlap.writtenBy.length >= 3 ? 'all ' : ''}wrote it.${secondOverlap ? ` ${secondOverlap.path} was written by ${formatList(secondOverlap.writtenBy)}.` : ''}`
    : tr.tasks.length > 0
      ? 'Each changed file in this intent maps to at most one task.'
      : 'No task file-ref declarations were returned for overlap analysis.';

  // The reason the backend recorded most often for skipped checks, quoted as recorded.
  const skipCounts = new Map<string, number>();
  for (const check of snapshot.checks) if (check.status === 'skipped' && check.detail) skipCounts.set(check.detail, (skipCounts.get(check.detail) || 0) + 1);
  const skipReason = [...skipCounts.entries()].sort((x, y) => y[1] - x[1]).map(([detail, count]) => ({ detail: detail.replace(/[.\s]+$/, ''), count }))[0];
  const critById = new Map(tr.criteria.map(c => [c.id, c]));
  const fileById = new Map(tr.files.map(f => [f.id, f]));
  const pathById = new Map<string, string>([...tr.files.map(f => [f.id, f.path] as [string, string]), ...unlinkedItems.filter(i => i.filePath).map(i => [i.id, i.filePath!] as [string, string])]);

  return (
    <section className="ov-card trace-card" data-viz="intent-conformance" aria-label="Traceability">
      <div className="ov-card-head trace-head">
        <div>
          <span className="ov-kicker">Traceability</span>
          <h2 className="ov-headline">{headline}</h2>
        </div>
        <div className="trace-head-right">
          <div className="trace-chain-pills" aria-label="Traceability counts">
            <span className="trace-pill">{tr.intents.length} {tr.intents.length === 1 ? 'intent' : 'intents'}</span>
            <span className="trace-arrow" aria-hidden="true">→</span>
            <span className="trace-pill">{tr.criteria.length} {tr.criteria.length === 1 ? 'criterion' : 'criteria'}</span>
            <span className="trace-arrow" aria-hidden="true">→</span>
            <span className="trace-pill">{tr.tasks.length} {tr.tasks.length === 1 ? 'task' : 'tasks'}</span>
            <span className="trace-arrow" aria-hidden="true">→</span>
            <span className={`trace-pill${unlinked.length ? ' is-unlinked' : ''}`}>{fileTotal} {fileTotal === 1 ? 'file' : 'files'}{unlinked.length ? `, ${tr.files.length} linked` : ''}</span>
          </div>
          {onOpenIntent && (
            <button type="button" id="open-intent-webview" className="trace-open-intent-btn" onClick={onOpenIntent}>
              Open intent
            </button>
          )}
        </div>
      </div>

      <div className="trace-legend">
        <span className="trace-legend-item"><span className="trace-line-swatch is-violet" />Declares or covers</span>
        <span className="trace-legend-item"><span className="trace-line-swatch is-pink" />Task wrote file</span>
        <span className="trace-legend-item"><span className="trace-line-swatch is-amber" />Write to a shared file</span>
        <span className="trace-legend-item"><span className="trace-box-swatch is-amber" />Shared: written by 2+ tasks</span>
        {unlinked.length > 0 && <span className="trace-legend-item is-unlinked"><span className="trace-box-swatch is-unlinked" />Changed, not linked to a task</span>}
      </div>

      <div className="trace-svg-wrap" data-viz="conformance-trace">
        <svg
          className="viz-svg trace-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Intent to criteria to tasks to files traceability diagram"
        >
          {cols.map(col => (
            <text
              key={col.title}
              x={col.x}
              y={18}
              fill="var(--base-text-4)"
              fontSize={10.5}
              fontWeight={600}
              letterSpacing="0.08em"
              fontFamily="var(--code)"
            >
              {col.title}
            </text>
          ))}

          <g>
            {graphEdges.map((e, idx) => {
              const a = pos.get(e.from)!, b = pos.get(e.to)!;
              const sx = a.x + a.w, sy = a.y + a.h / 2;
              const tx = b.x, ty = b.y + b.h / 2;
              const dx = Math.max(24, (tx - sx) * 0.48);
              const d = `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx} ${ty}`;
              const isSharedWrite = e.kind === 'task_file' && sharedFileIds.has(e.to);
              const stroke = isSharedWrite
                ? 'var(--amber-line-7)'
                : e.kind === 'task_file'
                  ? 'var(--pink-line-7)'
                  : 'var(--base-line-11)';
              const isHighlighted = !chain || chain.edgeKeys.has(`${e.from}\0${e.to}`);
              return (
                <path
                  key={`${e.from}-${e.to}-${idx}`}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isHighlighted ? (isSharedWrite ? 1.6 : 1.35) : 1}
                  opacity={isHighlighted ? (isSharedWrite ? 0.95 : 0.85) : 0.14}
                />
              );
            })}
          </g>

          <g>
            {[...pos.values()].map(({ x, y, w, h, item }) => {
              const isActive = !chain || chain.nodes.has(item.id);
              const isSelected = selectedId === item.id;
              const stroke = item.unmet
                ? 'var(--pink-line-11)'
                : item.unlinked
                  ? 'var(--base-line-14)'
                  : item.col === 'file'
                  ? (item.shared ? 'var(--amber-line-8)' : 'var(--pink-line-6)')
                  : 'var(--base-line-8)';
              const fill = item.col === 'file' && item.shared
                ? 'var(--base-bg-15)'
                : 'var(--base-bg-9)';
              const badgeW = item.badge ? item.badge.length * 6.4 + 14 : 0;
              const titleMaxPx = w - 22 - (badgeW ? badgeW + 8 : 0);
              const titleMaxChars = Math.max(10, Math.floor(titleMaxPx / 6.8));
              const subMaxChars = Math.max(14, Math.floor((w - 22) / 6.1));

              return (
                <g
                  key={item.id}
                  className={`svg-node${isActive ? '' : ' faded'}`}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  aria-label={`${item.title}: ${item.sub}`}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId(prev => prev === item.id ? null : item.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(prev => prev === item.id ? null : item.id);
                    }
                  }}
                >
                  <title>{`${item.title}\n${item.sub}`}</title>
                  <rect
                    className="node-card"
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={3}
                    fill={fill}
                    stroke={isSelected ? 'var(--pink-line-8)' : stroke}
                    strokeWidth={isSelected ? 2 : 1.15}
                    strokeDasharray={item.unlinked && !isSelected ? '4 3' : undefined}
                  />
                  <text
                    x={x + 11}
                    y={y + 22}
                    fill="var(--base-text-9)"
                    fontSize={11.5}
                    fontWeight={600}
                    fontFamily={item.col === 'intent' || item.col === 'file' ? 'var(--code)' : 'var(--sans)'}
                  >
                    {clip(item.title, titleMaxChars)}
                  </text>
                  {item.badge && (
                    <g transform={`translate(${x + w - badgeW - 9}, ${y + 10})`}>
                      <rect x={0} y={0} width={badgeW} height={16} rx={2} fill="var(--amber-bg-4)" />
                      <text
                        x={badgeW / 2}
                        y={11.5}
                        fill="var(--on-fill-3)"
                        fontSize={9.2}
                        fontWeight={700}
                        fontFamily="var(--code)"
                        textAnchor="middle"
                        letterSpacing="0.04em"
                      >
                        {item.badge}
                      </text>
                    </g>
                  )}
                  <text
                    x={x + 11}
                    y={y + 40}
                    fill={item.col === 'file' && item.shared ? 'var(--amber-text-1)' : 'var(--base-text-4)'}
                    fontSize={10}
                    fontFamily="var(--code)"
                  >
                    {clip(item.sub, subMaxChars)}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="trace-hint-row">
        <p className="trace-hint">Amber marks files written by more than one task. Click any node to trace its chain.</p>
        {selectedId && (
          <div className="trace-hint-actions">
            {pathById.has(selectedId) && (
              <button type="button" className="trace-link-btn" onClick={() => onSelectFile(pathById.get(selectedId)!, 1)}>
                Open {pathById.get(selectedId)!} →
              </button>
            )}
            {(critById.has(selectedId) || selectedId === tr.intentCard.id) && onOpenIntent && (
              <button type="button" className="trace-link-btn" onClick={onOpenIntent}>
                Open intent →
              </button>
            )}
            <button type="button" className="trace-clear-btn" onClick={() => setSelectedId(null)}>Clear selection</button>
          </div>
        )}
      </div>

      <div className="trace-callouts">
        <article className={`trace-callout ${hero.findingsTotal > 0 ? 'is-danger' : 'is-green'}`}>
          <span className={`callout-kicker ${hero.findingsTotal > 0 ? 'is-danger' : 'is-green'}`}><span className="callout-dot" aria-hidden="true" />Findings</span>
          <strong className="callout-title">
            {hero.findingsTotal} {hero.findingsTotal === 1 ? 'finding' : 'findings'} across {hero.filesCount} {hero.filesCount === 1 ? 'file' : 'files'}
          </strong>
          <p className="callout-body">
            {hero.findingsTotal === 0
              ? 'No audit raised a finding.'
              : 'Inspect findings and suggested corrections in the Audits tab.'}
          </p>
          <button type="button" className="callout-link" onClick={onOpenAudits}>Open Audits</button>
        </article>
        <article className={`trace-callout ${skippedChecks > 0 || errorChecks > 0 ? 'is-amber' : 'is-green'}`}>
          <span className={`callout-kicker ${skippedChecks > 0 || errorChecks > 0 ? 'is-amber' : 'is-green'}`}><span className="callout-dot" aria-hidden="true" />Coverage gap</span>
          <strong className="callout-title">
            {skippedChecks > 0
              ? `${skippedChecks} of ${totalChecks} audit checks skipped`
              : totalChecks > 0
                ? `All ${totalChecks} audit checks completed`
                : 'No audit checks recorded'}
          </strong>
          <p className="callout-body">
            {skippedChecks > 0
              ? `Only ${completedChecks} checks ran. ${skipReason ? `Recorded reason for ${skipReason.count} of them: ${skipReason.detail}.` : 'Skipped checks can hide findings.'}`
              : errorChecks > 0
                ? `${errorChecks} checks reported errors. Inspect details in Audits.`
                : 'Every applicable check completed for this scope.'}
          </p>
          {(skippedChecks > 0 || errorChecks > 0) && <button type="button" className="callout-link" onClick={onOpenAudits}>See them in Audits</button>}
        </article>
        <article className={`trace-callout ${topOverlap ? 'is-amber' : 'is-green'}`}>
          <span className={`callout-kicker ${topOverlap ? 'is-amber' : 'is-green'}`}><span className="callout-dot" aria-hidden="true" />Overlap</span>
          <strong className="callout-title">{overlapHeadline}</strong>
          <p className="callout-body">{overlapDetail}</p>
          {topOverlap && <button type="button" className="callout-link" onClick={() => onSelectFile(topOverlap.path, 1)}>Open {topOverlap.path}</button>}
        </article>
      </div>
    </section>
  );
}
