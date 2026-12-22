import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildCallFlowModel, clip, subjectShortLabel, type CallFlowEdge, type CallFlowModel, type CallFlowNode } from './visualModels';

type Mode = 'diff' | 'before' | 'after' | 'broken';
export type HopMode = '1hop' | 'allhops' | 'all';

type Props = {
  snapshot: ReviewDisplay;
  focusedNodeId: string | null;
  hopMode: HopMode;
  onFocusNode: (nodeId: string | null) => void;
  onHopModeChange: (mode: HopMode) => void;
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
  onOpenInAudits?: (path: string, line?: number) => void;
  onRefreshAnalysis?: () => void;
};

function reachableNeighborhood(rootId: string, edges: CallFlowEdge[], maxHops: number): Set<string> {
  const kept = new Set<string>([rootId]);
  let frontier = new Set<string>([rootId]);
  for (let step = 0; step < maxHops && frontier.size; step++) {
    const next = new Set<string>();
    for (const e of edges) {
      if (frontier.has(e.from) && !kept.has(e.to)) { kept.add(e.to); next.add(e.to); }
      if (frontier.has(e.to) && !kept.has(e.from)) { kept.add(e.from); next.add(e.from); }
    }
    frontier = next;
  }
  return kept;
}

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const numWord = (n: number) => (n >= 0 && n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : String(n));

export function blastRadiusHeadline(snapshot: ReviewDisplay): string {
  const cf = buildCallFlowModel(snapshot);
  if (!cf) {
    const impact = snapshot.sourceReview?.analysis?.impact;
    if (!impact) return 'What else might this change affect?';
    const mods = impact.modulePaths || [];
    if (mods.length === 1) {
      return `Module-level change in ${mods[0]} — no function declarations or direct calls to trace.`;
    }
    if (mods.length > 1) {
      return `Module-level change across ${mods.length} files — no function declarations or direct calls to trace.`;
    }
    return 'No changed function declarations or direct call edges reported.';
  }

  const nodeById = new Map<string, CallFlowNode>();
  for (const list of [cf.callers, cf.changed, cf.callees]) {
    for (const n of list) if (!nodeById.has(n.id)) nodeById.set(n.id, n);
  }

  // Possible moves: same short name removed from one file and added in another.
  const removedByLabel = new Map<string, CallFlowNode[]>();
  const addedByLabel = new Map<string, CallFlowNode[]>();
  for (const n of cf.changed) {
    if (n.change === 'removed') {
      const arr = removedByLabel.get(n.label) || []; arr.push(n); removedByLabel.set(n.label, arr);
    } else if (n.change === 'added') {
      const arr = addedByLabel.get(n.label) || []; arr.push(n); addedByLabel.set(n.label, arr);
    }
  }
  const moves: { from: CallFlowNode; to: CallFlowNode }[] = [];
  for (const [label, rem] of removedByLabel.entries()) {
    const add = addedByLabel.get(label);
    if (rem.length === 1 && add?.length === 1 && rem[0].path !== add[0].path) {
      moves.push({ from: rem[0], to: add[0] });
    }
  }

  // Top caller calling newly added functions
  const newCallsByCaller = new Map<string, { caller: CallFlowNode; targets: CallFlowNode[] }>();
  for (const e of cf.edges) {
    if (e.status !== 'added_edge') continue;
    const from = nodeById.get(e.from);
    const to = nodeById.get(e.to);
    if (!from || !to || to.change !== 'added') continue;
    const entry = newCallsByCaller.get(from.id) || { caller: from, targets: [] };
    if (!entry.targets.some(t => t.id === to.id)) entry.targets.push(to);
    newCallsByCaller.set(from.id, entry);
  }
  const topCaller = [...newCallsByCaller.values()].sort((a, b) => b.targets.length - a.targets.length)[0];

  const parts: string[] = [];
  if (topCaller && topCaller.targets.length > 0) {
    const callerName = topCaller.caller.label === '<module>' ? 'top-level' : topCaller.caller.label;
    const targetPaths = [...new Set(topCaller.targets.map(t => t.path))];
    const where = targetPaths.length === 1 ? ` in ${targetPaths[0]}` : '';
    parts.push(`${callerName} now calls ${topCaller.targets.length} new ${topCaller.targets.length === 1 ? 'function' : 'functions'}${where}.`);
  }
  if (moves.length > 0) {
    const fromPaths = [...new Set(moves.map(m => m.from.path.split('/').pop() || m.from.path))];
    const toPaths = [...new Set(moves.map(m => m.to.path))];
    const sameRoute = fromPaths.length === 1 && toPaths.length === 1;
    parts.push(
      sameRoute
        ? `${numWord(moves.length)} ${moves.length === 1 ? 'function' : 'functions'} likely moved to ${toPaths[0]} from ${fromPaths[0]}.`
        : `${numWord(moves.length)} ${moves.length === 1 ? 'function' : 'functions'} likely moved across files.`
    );
  }
  if (parts.length) return parts.join(' ');
  if (cf.edges.length > 0) {
    return `Direct call relationships across ${cf.changed.length} changed ${cf.changed.length === 1 ? 'function' : 'functions'}.`;
  }
  return `${cf.changed.length} changed ${cf.changed.length === 1 ? 'function' : 'functions'} — no statically bound direct calls shown.`;
}

function CallFlowEmptyCard({
  snapshot,
  onOpenLocation,
  onOpenInAudits,
  onRefreshAnalysis,
}: Pick<Props, 'snapshot' | 'onOpenLocation' | 'onOpenInAudits' | 'onRefreshAnalysis'>) {
  const impact = snapshot.sourceReview?.analysis?.impact;
  if (!impact) return null;
  const modulePaths = impact.modulePaths || [];
  const brokenCount = impact.issues.filter(issue => issue.introduced).length;

  return (
    <div className="call-flow-stack">
      <section
        className="ov-card call-flow-card"
        data-viz="call-flow-empty"
        aria-label="Module-level blast radius summary"
      >
        <div className="cf-topbar">
          <div className="cf-stat-pills">
            <span className="cf-stat-box">
              {impact.checkedContracts} contract {impact.checkedContracts === 1 ? 'check' : 'checks'}
            </span>
            <span className={`cf-stat-box ${brokenCount > 0 ? 'is-danger' : 'is-green'}`}>
              {brokenCount} broken
            </span>
            <span className="cf-stat-box is-muted">0 changed functions</span>
            <span className="cf-stat-box">
              {modulePaths.length} module {modulePaths.length === 1 ? 'file' : 'files'}
            </span>
            {(impact.unresolved ?? 0) > 0 && (
              <span className="cf-stat-box is-muted">
                {impact.unresolved} unresolved expressions
              </span>
            )}
          </div>

          {onRefreshAnalysis && (
            <div className="cf-controls">
              <button
                type="button"
                className="cf-refresh-btn"
                data-call-refresh="true"
                onClick={onRefreshAnalysis}
                title="Recompute call graph with the installed Atomic runtime (preserves stored judgments)"
              >
                Refresh
              </button>
            </div>
          )}
        </div>

        <div className="cf-empty-frame">
          <div className="cf-empty-header">
            <span className="cf-empty-badge">
              {modulePaths.length > 0 ? 'MODULE-LEVEL SCOPE' : 'NO FUNCTION CALL EDGES'}
            </span>
            <p className="cf-empty-desc">
              {modulePaths.length > 0
                ? 'Top-level module code changed without introducing, modifying, or removing function declarations. Direct call-graph tracing applies to function-level edges; inspect module side effects, exports, and runtime entrypoints directly.'
                : 'No changed function definitions or module-level code boundaries were returned by the retained impact report.'}
            </p>
            <p className="cf-empty-meta">
              {typeof impact.searchedAfter === 'number'
                ? `${impact.searchedAfter} ${impact.searchedAfter === 1 ? 'file' : 'files'} scanned for callers`
                : 'Caller-search coverage unavailable'}
              {' · '}
              {impact.callersAfter.length} bound caller {impact.callersAfter.length === 1 ? 'relationship' : 'relationships'} reported
              {' · '}
              Static call analysis does not cover dynamic imports or side-effect execution.
            </p>
          </div>

          {modulePaths.length > 0 && (
            <div className="cf-module-grid">
              {modulePaths.map(modPath => (
                <article className="cf-module-card" key={modPath}>
                  <div className="cf-module-head">
                    <span className="ov-kicker" style={{ marginBottom: 0 }}>Module boundary</span>
                    <span className="cf-module-pill">TOP-LEVEL</span>
                  </div>
                  <strong className="cf-module-path">{modPath}</strong>
                  <div className="cf-module-actions">
                    {onOpenInAudits && (
                      <button
                        type="button"
                        className="mi-primary-btn"
                        onClick={() => onOpenInAudits(modPath, 1)}
                      >
                        Open in What changed
                      </button>
                    )}
                    <button
                      type="button"
                      className="mi-ghost-btn"
                      onClick={() => onOpenLocation(modPath, 1)}
                    >
                      Open in editor
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function CallFlowGraph(props: Props) {
  const cf = useMemo(() => buildCallFlowModel(props.snapshot), [props.snapshot]);
  if (!cf) {
    return (
      <CallFlowEmptyCard
        snapshot={props.snapshot}
        onOpenLocation={props.onOpenLocation}
        onOpenInAudits={props.onOpenInAudits}
        onRefreshAnalysis={props.onRefreshAnalysis}
      />
    );
  }
  return <CallFlowInteractiveGraph {...props} cf={cf} />;
}

function CallFlowInteractiveGraph({
  snapshot, cf, focusedNodeId, hopMode, onFocusNode, onHopModeChange, onOpenLocation, onOpenInAudits, onRefreshAnalysis,
}: Props & { cf: CallFlowModel }) {
  const [mode, setMode] = useState<Mode>('diff');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const layout = useMemo(() => {
    const allNodes = new Map<string, CallFlowNode>();
    for (const list of [cf.callers, cf.changed, cf.callees]) {
      for (const n of list) if (!allNodes.has(n.id)) allNodes.set(n.id, n);
    }
    const allEdges = cf.edges.filter(e => allNodes.has(e.from) && allNodes.has(e.to));

    // Possible moves: same short name removed from one file and added in another.
    const removedByLabel = new Map<string, CallFlowNode[]>();
    const addedByLabel = new Map<string, CallFlowNode[]>();
    for (const n of cf.changed) {
      if (n.change === 'removed') {
        const arr = removedByLabel.get(n.label) || []; arr.push(n); removedByLabel.set(n.label, arr);
      } else if (n.change === 'added') {
        const arr = addedByLabel.get(n.label) || []; arr.push(n); addedByLabel.set(n.label, arr);
      }
    }
    const possibleMove = new Map<string, { peer: CallFlowNode; dir: 'from' | 'to' }>();
    const movePairs: { from: string; to: string; label: string }[] = [];
    for (const [label, remList] of removedByLabel.entries()) {
      const addList = addedByLabel.get(label);
      if (remList.length === 1 && addList?.length === 1 && remList[0].path !== addList[0].path) {
        possibleMove.set(remList[0].id, { peer: addList[0], dir: 'to' });
        possibleMove.set(addList[0].id, { peer: remList[0], dir: 'from' });
        movePairs.push({ from: remList[0].id, to: addList[0].id, label });
      }
    }

    const connectedIds = new Set<string>();
    for (const e of allEdges) { connectedIds.add(e.from); connectedIds.add(e.to); }
    for (const p of movePairs) { connectedIds.add(p.from); connectedIds.add(p.to); }

    const callersList = cf.callers.filter(n => connectedIds.has(n.id));
    const changedConnected = cf.changed.filter(n => connectedIds.has(n.id));
    const calleesList = cf.callees.filter(n => connectedIds.has(n.id));
    const noResolvedList = cf.changed.filter(n => !connectedIds.has(n.id));

    // Cycle-safe topological sub-layering of changed functions left-to-right.
    const chIds = new Set(changedConnected.map(n => n.id));
    const chAdj = new Map<string, string[]>([...chIds].map(id => [id, []]));
    for (const e of allEdges) {
      if (e.from !== e.to && chIds.has(e.from) && chIds.has(e.to) && !chAdj.get(e.from)!.includes(e.to)) {
        chAdj.get(e.from)!.push(e.to);
      }
    }
    const dfsColor = new Map<string, number>();
    const backEdges = new Set<string>();
    const markCycles = (u: string) => {
      dfsColor.set(u, 1);
      for (const v of chAdj.get(u) || []) {
        const st = dfsColor.get(v) || 0;
        if (st === 1) backEdges.add(`${u}\0${v}`);
        else if (st === 0) markCycles(v);
      }
      dfsColor.set(u, 2);
    };
    for (const id of chIds) if (!dfsColor.get(id)) markCycles(id);

    const chDepth = new Map<string, number>([...chIds].map(id => [id, 0]));
    const MAX_CH_SUB = 8;
    for (let pass = 0; pass < chIds.size; pass++) {
      let moved = false;
      for (const u of chIds) {
        for (const v of chAdj.get(u) || []) {
          if (backEdges.has(`${u}\0${v}`)) continue;
          const next = Math.min(MAX_CH_SUB, (chDepth.get(u) ?? 0) + 1);
          if (next > (chDepth.get(v) ?? 0)) { chDepth.set(v, next); moved = true; }
        }
      }
      if (!moved) break;
    }
    const maxChDepth = chIds.size ? Math.max(...chDepth.values()) : 0;

    const columns: { title: string; subtitle: string; items: CallFlowNode[] }[] = [];
    if (callersList.length) {
      columns.push({ title: 'CALLERS', subtitle: 'What could be affected?', items: callersList });
    }
    if (changedConnected.length) {
      for (let d = 0; d <= maxChDepth; d++) {
        const bucket = changedConnected.filter(n => chDepth.get(n.id) === d);
        if (!bucket.length) continue;
        columns.push({
          title: maxChDepth === 0 ? 'CHANGED FUNCTIONS' : d === 0 ? 'CHANGED · ENTRY' : `CHANGED · CALLED (${d})`,
          subtitle: d === 0 ? 'What changed?' : d === 1 ? 'Called by changed functions' : 'Called by those',
          items: bucket,
        });
      }
    }
    if (calleesList.length) {
      columns.push({ title: 'CALLEES', subtitle: 'What does this depend on?', items: calleesList });
    }

    const NODE_W = columns.length >= 4 ? 182 : 204;
    const NODE_H = 44, GAP_Y = 8, CLUSTER_PAD_X = 9, CLUSTER_HEAD = 22, CLUSTER_PAD_B = 9, CLUSTER_GAP = 12;
    const COL_GAP = columns.length >= 4 ? 54 : 78;
    const PAD = 16, TOP = 46, BOT = 18;
    const clusterW = NODE_W + CLUSTER_PAD_X * 2;
    const layeredW = columns.length ? PAD * 2 + columns.length * clusterW + (columns.length - 1) * COL_GAP : 640;

    const pos = new Map<string, { x: number; y: number; w: number; h: number; col: number; node: CallFlowNode }>();
    const clusters: { x: number; y: number; w: number; h: number; label: string }[] = [];
    const colMeta: { x: number; title: string; subtitle: string; count: number }[] = [];
    let maxColBottom = TOP;

    columns.forEach((col, ci) => {
      const colX = PAD + ci * (clusterW + COL_GAP);
      colMeta.push({ x: colX, title: col.title, subtitle: col.subtitle, count: col.items.length });
      const byFile = new Map<string, CallFlowNode[]>();
      for (const n of col.items) {
        const arr = byFile.get(n.path) || []; arr.push(n); byFile.set(n.path, arr);
      }
      const groups = [...byFile.entries()].sort((a, b) => a[0].localeCompare(b[0]));
      let y = TOP;
      for (const [p, items] of groups) {
        items.sort((a, b) => (a.startLine ?? 0) - (b.startLine ?? 0) || a.label.localeCompare(b.label));
        const groupTop = y;
        y += CLUSTER_HEAD;
        for (const node of items) {
          pos.set(node.id, { x: colX + CLUSTER_PAD_X, y, w: NODE_W, h: NODE_H, col: ci, node });
          y += NODE_H + GAP_Y;
        }
        y = y - GAP_Y + CLUSTER_PAD_B;
        clusters.push({ x: colX, y: groupTop, w: clusterW, h: y - groupTop, label: p.split('/').slice(-2).join('/') });
        y += CLUSTER_GAP;
      }
      maxColBottom = Math.max(maxColBottom, y);
    });

    // Reserve right-edge clearance for any self-loops or same-column arcs curving off the rightmost column.
    let maxRight = layeredW;
    for (const e of allEdges) {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) continue;
      if (e.from === e.to) {
        maxRight = Math.max(maxRight, a.x + a.w + 44);
      } else if (a.col === b.col) {
        const bend = a.x + a.w + 22 + Math.min(24, Math.abs(b.y - a.y) * 0.14);
        maxRight = Math.max(maxRight, bend + 20);
      }
    }
    for (const mp of movePairs) {
      const a = pos.get(mp.from), b = pos.get(mp.to);
      if (a && b && a.col === b.col) {
        maxRight = Math.max(maxRight, a.x + a.w + 40);
      }
    }
    const W = Math.max(600, Math.ceil(maxRight));

    let cursorY = columns.length ? maxColBottom + 10 : PAD;
    let noResolvedHeader: { x: number; y: number; text: string; note: string } | null = null;
    if (noResolvedList.length) {
      const sW = 194, sH = 42, sGapX = 10, sGapY = 8;
      const perRow = Math.max(1, Math.floor((W - PAD * 2 + sGapX) / (sW + sGapX)));
      noResolvedHeader = {
        x: PAD,
        y: cursorY + 11,
        text: `NO RESOLVED DIRECT CALLS SHOWN (${noResolvedList.length})`,
        note: (cf.unresolvedReferences ?? 0) > 0
          ? `${cf.unresolvedReferences} unresolved expression(s) excluded — absence of arrows does not prove a function has no callers or dependencies.`
          : 'No statically bound direct calls in this scope — does not prove dynamic or external callers are absent.',
      };
      cursorY += 36;
      const sorted = [...noResolvedList].sort((a, b) => a.path.localeCompare(b.path) || (a.startLine ?? 0) - (b.startLine ?? 0));
      sorted.forEach((node, idx) => {
        const c = idx % perRow, r = Math.floor(idx / perRow);
        pos.set(node.id, { x: PAD + c * (sW + sGapX), y: cursorY + r * (sH + sGapY), w: sW, h: sH, col: -1, node });
      });
      cursorY += Math.ceil(sorted.length / perRow) * (sH + sGapY);
    }
    const H = Math.max(110, cursorY + BOT);

    const callerIds = new Set(cf.callers.map(n => n.id));
    const calleeIds = new Set(cf.callees.map(n => n.id));
    const changedIds = new Set(cf.changed.map(n => n.id));

    return { W, H, TOP, allNodes, allEdges, pos, clusters, colMeta, noResolvedHeader, possibleMove, movePairs, callerIds, calleeIds, changedIds };
  }, [cf]);

  const { W, H, TOP, allNodes, allEdges, pos, clusters, colMeta, noResolvedHeader, possibleMove, movePairs, callerIds, calleeIds, changedIds } = layout;
  const brokenCount = allEdges.filter(e => e.status === 'removed_target' || e.status === 'inaccessible' || e.status === 'contract_issue').length;

  const activeEdges = allEdges.filter(e => {
    if (mode === 'before') return e.side === 'before' || e.side === 'both';
    if (mode === 'after') return e.side === 'after' || e.side === 'both';
    if (mode === 'broken') return e.status === 'removed_target' || e.status === 'inaccessible' || e.status === 'contract_issue';
    return true;
  });
  const activeNodeIds = new Set(activeEdges.flatMap(e => [e.from, e.to]));
  const isNodeActiveInMode = (n: CallFlowNode) => {
    if (mode === 'broken') return activeNodeIds.has(n.id) || n.hasIssue;
    if (mode === 'before') return n.sides.includes('before') || activeNodeIds.has(n.id);
    if (mode === 'after') return n.sides.includes('after') || activeNodeIds.has(n.id);
    return true;
  };

  const validFocusId = focusedNodeId && pos.has(focusedNodeId) ? focusedNodeId : null;
  let focusSet: Set<string> | null = null;
  if (validFocusId && hopMode !== 'all') {
    focusSet = reachableNeighborhood(validFocusId, activeEdges, hopMode === '1hop' ? 1 : 32);
    const mv = possibleMove.get(validFocusId);
    if (mv) focusSet.add(mv.peer.id);
  }

  const hoverNeighbors = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    for (const e of activeEdges) {
      if (e.from === hoveredId || e.to === hoveredId) { set.add(e.from); set.add(e.to); }
    }
    for (const mp of movePairs) {
      if (mp.from === hoveredId || mp.to === hoveredId) { set.add(mp.from); set.add(mp.to); }
    }
    return set;
  }, [hoveredId, activeEdges, movePairs]);

  // Default inspected node for the 3-column inspector below (never dims the graph until clicked).
  const defaultInspectedNode = useMemo(() => {
    const nodes = [...pos.values()].map(p => p.node);
    return nodes.find(n => n.signatureChanged)
      || nodes.find(n => n.change === 'modified')
      || nodes.find(n => changedIds.has(n.id))
      || nodes[0];
  }, [pos, changedIds]);
  const inspectedNode = validFocusId ? pos.get(validFocusId)?.node : defaultInspectedNode;

  const incomingEdges = useMemo(() => {
    if (!inspectedNode) return [];
    const seen = new Set<string>();
    return activeEdges.filter(e => {
      if (e.to !== inspectedNode.id) return false;
      const key = `${e.from}:${e.status}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [inspectedNode, activeEdges]);

  const outgoingEdges = useMemo(() => {
    if (!inspectedNode) return [];
    const seen = new Set<string>();
    return activeEdges.filter(e => {
      if (e.from !== inspectedNode.id) return false;
      const key = `${e.to}:${e.status}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [inspectedNode, activeEdges]);

  const paramChange = useMemo(() => {
    if (!inspectedNode?.signatureChanged) return null;
    const comps = (snapshot.sourceReview?.analysis ?? snapshot.analysis)?.comparisons || [];
    const match = comps.find(c =>
      c.metric === 'parameter_count'
      && c.path === inspectedNode.path
      && subjectShortLabel(c.subject) === inspectedNode.label
      && c.before.status === 'measured'
      && c.after.status === 'measured'
    );
    return match ? { before: match.before.value!, after: match.after.value! } : null;
  }, [inspectedNode, snapshot]);

  const omittedTotal = cf.omittedCallers + cf.omittedChanged + cf.omittedCallees;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const [scrollState, setScrollState] = useState({ overflows: false, canLeft: false, canRight: false });
  const syncScroll = useCallback(() => {
    const el = frameRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const next = {
      overflows: maxScroll > 4,
      canLeft: el.scrollLeft > 4,
      canRight: el.scrollLeft < maxScroll - 4,
    };
    setScrollState(prev => (
      prev.overflows === next.overflows && prev.canLeft === next.canLeft && prev.canRight === next.canRight
        ? prev
        : next
    ));
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    syncScroll();
    const raf = requestAnimationFrame(syncScroll);
    if (typeof ResizeObserver === 'undefined') return () => cancelAnimationFrame(raf);
    const ro = new ResizeObserver(syncScroll);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [syncScroll, W, H]);

  const panGraph = (delta: number) => {
    const el = frameRef.current;
    if (!el) return;
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ left: delta, behavior: 'smooth' });
    } else {
      el.scrollLeft += delta;
    }
  };

  const handleNodeClick = (node: CallFlowNode) => {
    onFocusNode(node.id);
    if (node.path) onOpenLocation(node.path, node.startLine ?? 1, node.endLine);
  };

  const edgeStatusLabel = (edge: CallFlowEdge): { text: string; tone: 'green' | 'danger' | 'muted' } => {
    if (edge.status === 'removed_target' || edge.status === 'inaccessible' || edge.status === 'contract_issue') return { text: 'broken', tone: 'danger' };
    if (edge.status === 'added_edge') return { text: 'new call', tone: 'green' };
    if (edge.status === 'removed_edge') return { text: 'removed', tone: 'danger' };
    return { text: 'unchanged', tone: 'muted' };
  };

  return (
    <div className="call-flow-stack">
      <section
        className="ov-card call-flow-card"
        data-viz="call-flow"
        aria-label="Direct-call blast radius graph"
        onKeyDown={e => { if (e.key === 'Escape' && validFocusId) onFocusNode(null); }}
      >
        <div className="cf-topbar">
          <div className="cf-stat-pills">
            <span className="cf-stat-box">{cf.checkedContracts} contract {cf.checkedContracts === 1 ? 'check' : 'checks'}</span>
            <span className={`cf-stat-box ${brokenCount > 0 ? 'is-danger' : 'is-green'}`}>
              {brokenCount} broken
            </span>
            {movePairs.length > 0 && (
              <span className="cf-stat-box is-amber">
                {movePairs.length} possible {movePairs.length === 1 ? 'move' : 'moves'}
              </span>
            )}
            {(cf.unresolvedReferences ?? 0) > 0 && (
              <span className="cf-stat-box is-muted">
                {cf.unresolvedReferences} unresolved expressions excluded
              </span>
            )}
          </div>

          <div className="cf-controls">
            <div className="cf-mode-toggle" role="group" aria-label="Call graph mode">
              {([
                ['diff', 'After & diff'],
                ['before', 'Before'],
                ['after', 'After'],
                ['broken', `Broken · ${brokenCount}`],
              ] as [Mode, string][]).map(([key, label]) => (
                <button key={key} type="button" data-call-mode={key} aria-pressed={mode === key} onClick={() => setMode(key)}>
                  {label}
                </button>
              ))}
            </div>

            {validFocusId && (
              <div className="cf-hop-toggle" role="group" aria-label="Focus hop depth">
                {([['1hop', '1 hop'], ['allhops', 'All hops'], ['all', 'Show all']] as [HopMode, string][]).map(([key, label]) => (
                  <button key={key} type="button" data-hop-mode={key} aria-pressed={hopMode === key} onClick={() => onHopModeChange(key)}>
                    {label}
                  </button>
                ))}
                <button type="button" data-clear-focus="true" onClick={() => onFocusNode(null)}>Clear</button>
              </div>
            )}

            {onRefreshAnalysis && (
              <button type="button" className="cf-refresh-btn" data-call-refresh="true" onClick={onRefreshAnalysis} title="Recompute call graph with the installed Atomic runtime (preserves stored judgments)">
                Refresh
              </button>
            )}
          </div>
        </div>

        {scrollState.overflows && (
          <div className="cf-scroll-bar" data-cf-scroll-bar="true">
            <span className="cf-scroll-hint">
              Scroll horizontally to view all {colMeta.length} columns
            </span>
            <div className="cf-scroll-btns" role="group" aria-label="Scroll blast radius graph horizontally">
              <button
                type="button"
                className="cf-scroll-btn"
                data-cf-scroll="left"
                disabled={!scrollState.canLeft}
                onClick={() => panGraph(-320)}
                aria-label="Scroll graph left"
              >
                ← Left
              </button>
              <button
                type="button"
                className="cf-scroll-btn"
                data-cf-scroll="right"
                disabled={!scrollState.canRight}
                onClick={() => panGraph(320)}
                aria-label="Scroll graph right"
              >
                Right →
              </button>
            </div>
          </div>
        )}

        <div
          className={`cf-svg-frame${scrollState.overflows ? ' is-scrollable' : ''}${scrollState.canLeft ? ' can-left' : ''}${scrollState.canRight ? ' can-right' : ''}`}
          ref={frameRef}
          tabIndex={0}
          aria-label="Scrollable direct-call blast radius graph"
          onScroll={syncScroll}
        >
          <svg
            className={`viz-svg cf-svg${hoveredId ? ' dim-edges dim-nodes' : ''}`}
            style={{ minWidth: `${W}px` }}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Focused layered direct-call blast radius graph"
          >
            {colMeta.map((cm, i) => (
              <g key={i}>
                <text x={cm.x} y={18} fill="var(--base-text-7)" fontSize={10} fontWeight={700} letterSpacing="0.06em" fontFamily="var(--code)">
                  {cm.title} ({cm.count})
                </text>
                <text x={cm.x} y={32} fill="var(--base-text-3)" fontSize={9.2} fontFamily="var(--sans)">
                  {cm.subtitle}
                </text>
              </g>
            ))}

            {noResolvedHeader && (
              <g>
                <text x={noResolvedHeader.x} y={noResolvedHeader.y} fill="var(--base-text-5)" fontSize={9.5} fontWeight={700} letterSpacing="0.06em" fontFamily="var(--code)">
                  {noResolvedHeader.text}
                </text>
                <text x={noResolvedHeader.x} y={noResolvedHeader.y + 14} fill="var(--base-text-3)" fontSize={9} fontFamily="var(--sans)">
                  {noResolvedHeader.note}
                </text>
              </g>
            )}

            {/* File/module cluster containers */}
            <g>
              {clusters.map((c, i) => (
                <g key={i}>
                  <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={2} fill="var(--base-bg-6)" stroke="var(--base-line-3)" strokeWidth={1} />
                  <text x={c.x + 9} y={c.y + 15} fill="var(--base-text-1)" fontSize={9} fontFamily="var(--code)">{clip(c.label, 28)}</text>
                </g>
              ))}
            </g>

            {/* Edges + possible-move connectors */}
            <g>
              {movePairs.map((mp, idx) => {
                const a = pos.get(mp.from), b = pos.get(mp.to);
                if (!a || !b) return null;
                const faded = !!focusSet && !(focusSet.has(mp.from) && focusSet.has(mp.to));
                const active = hoveredId !== null && (mp.from === hoveredId || mp.to === hoveredId);
                const sx = a.x + a.w / 2, sy = a.y + a.h;
                const tx = b.x + b.w / 2, ty = b.y;
                const midY = (sy + ty) / 2;
                const d = a.col === b.col
                  ? `M ${a.x + a.w} ${a.y + a.h / 2} C ${a.x + a.w + 22} ${a.y + a.h / 2}, ${b.x + b.w + 22} ${b.y + b.h / 2}, ${b.x + b.w} ${b.y + b.h / 2}`
                  : `M ${sx} ${sy} C ${sx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`;
                return (
                  <g key={`mv-${idx}`} className={`svg-edge${faded ? ' faded' : ''}${active ? ' active' : ''}`}>
                    <title>{`Possible move: ${mp.label} removed from ${a.node.path} and added in ${b.node.path}`}</title>
                    <path d={d} fill="none" stroke="var(--amber-line-10)" strokeWidth={1.15} strokeDasharray="3 3" opacity={0.75} />
                  </g>
                );
              })}

              {activeEdges.map((edge, idx) => {
                const a = pos.get(edge.from), b = pos.get(edge.to);
                if (!a || !b) return null;
                const broken = edge.status === 'removed_target' || edge.status === 'inaccessible' || edge.status === 'contract_issue';
                const added = edge.status === 'added_edge';
                const removed = edge.status === 'removed_edge';
                const color = broken ? 'var(--pink-line-11)' : added ? 'var(--green-line-4)' : removed ? 'var(--red-line-4)' : 'var(--base-line-15)';
                const inFocus = !focusSet || (focusSet.has(edge.from) && focusSet.has(edge.to));
                const hoverActive = hoveredId !== null && (edge.from === hoveredId || edge.to === hoveredId);
                const touchesFocus = validFocusId !== null && (edge.from === validFocusId || edge.to === validFocusId);

                let d: string, lx: number, ly: number;
                if (edge.from === edge.to) {
                  const sx = a.x + a.w, sy = a.y + 10, tx = a.x + a.w, ty = a.y + a.h - 10;
                  d = `M ${sx} ${sy} C ${sx + 26} ${sy - 12}, ${sx + 26} ${ty + 12}, ${tx} ${ty}`;
                  lx = sx + 22; ly = a.y + a.h / 2;
                } else if (a.col === b.col) {
                  const sx = a.x + a.w, sy = a.y + a.h / 2;
                  const tx = b.x + b.w, ty = b.y + b.h / 2;
                  const bend = sx + 22 + Math.min(24, Math.abs(ty - sy) * 0.14);
                  d = `M ${sx} ${sy} C ${bend} ${sy}, ${bend} ${ty}, ${tx} ${ty}`;
                  lx = bend - 4; ly = (sy + ty) / 2;
                } else if (Math.abs(a.col - b.col) > 1) {
                  // Arch cleanly over intermediate columns so long skip edges never cross cards awkwardly
                  const ltr = a.x < b.x;
                  const sx = ltr ? a.x + a.w : a.x, sy = a.y + a.h / 2;
                  const tx = ltr ? b.x : b.x + b.w, ty = b.y + b.h / 2;
                  const archY = Math.max(TOP - 8, Math.min(sy, ty) - 42);
                  d = `M ${sx} ${sy} C ${sx + (ltr ? 24 : -24)} ${archY}, ${tx - (ltr ? 24 : -24)} ${archY}, ${tx} ${ty}`;
                  lx = (sx + tx) / 2; ly = archY;
                } else {
                  const ltr = a.x < b.x;
                  const sx = ltr ? a.x + a.w : a.x, sy = a.y + a.h / 2;
                  const tx = ltr ? b.x : b.x + b.w, ty = b.y + b.h / 2;
                  const dx = Math.max(22, Math.abs(tx - sx) * 0.48);
                  d = `M ${sx} ${sy} C ${ltr ? sx + dx : sx - dx} ${sy}, ${ltr ? tx - dx : tx + dx} ${ty}, ${tx} ${ty}`;
                  lx = (sx + tx) / 2; ly = (sy + ty) / 2;
                }

                const lw = edge.label ? edge.label.length * 5.6 + 10 : 0;
                return (
                  <g key={`e-${idx}`} className={`svg-edge${inFocus ? '' : ' faded'}${hoverActive ? ' active' : ''}`}>
                    <title>{`${edge.from} → ${edge.to}${edge.label ? ` · ${edge.label}` : ''} (${edge.side})`}</title>
                    <path
                      d={d}
                      fill="none"
                      stroke={color}
                      strokeWidth={broken ? 2.1 : touchesFocus ? 2 : 1.3}
                      strokeDasharray={removed ? '4 3' : undefined}
                      opacity={touchesFocus ? 0.98 : 0.72}
                    />
                    {edge.label && (broken || removed) && (
                      <>
                        <rect x={lx - lw / 2} y={ly - 7.5} width={lw} height={15} rx={2} fill={broken ? 'var(--pink-bg-3)' : 'var(--base-bg-20)'} stroke={color} strokeWidth={0.85} />
                        <text x={lx} y={ly + 3} fill={broken ? 'var(--pink-text-3)' : 'var(--base-text-9)'} fontSize={8.5} fontWeight={600} textAnchor="middle" fontFamily="var(--code)">
                          {edge.label}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Nodes (stable coordinates across After & diff / Before / After / Broken) */}
            <g>
              {[...pos.values()].map(({ x, y, w, h, node }) => {
                const focused = validFocusId === node.id;
                const modeActive = isNodeActiveInMode(node);
                const focusActive = !focusSet || focusSet.has(node.id);
                const faded = !modeActive || !focusActive;
                const hoverActive = !!hoverNeighbors?.has(node.id);
                const mv = possibleMove.get(node.id);
                const isRemoved = node.change === 'removed';
                const stroke = node.hasIssue ? 'var(--pink-line-11)'
                  : isRemoved ? 'var(--red-line-3)'
                  : node.change === 'added' ? 'var(--green-line-4)'
                  : node.change === 'modified' ? 'var(--pink-line-8)'
                  : 'var(--base-line-12)';
                const fill = focused ? 'var(--base-bg-26)'
                  : node.hasIssue ? 'var(--pink-bg-1)'
                  : node.change === 'modified' ? 'var(--base-bg-17)'
                  : node.change === 'added' ? 'var(--green-bg-1)'
                  : 'var(--base-bg-11)';
                const displayLabel = node.label === '<module>' ? 'top-level' : node.label;
                const peerBase = mv ? (mv.peer.path.split('/').pop() || mv.peer.path) : '';
                const subText = mv
                  ? (isRemoved ? `moved? → ${clip(peerBase, 14)}` : `added · moved? ← ${clip(peerBase, 11)}`)
                  : node.label === '<module>'
                    ? (node.change === 'added' ? 'module init · new' : 'module init')
                    : callerIds.has(node.id) && !changedIds.has(node.id)
                      ? 'caller'
                      : calleeIds.has(node.id) && !changedIds.has(node.id)
                        ? 'callee'
                        : node.change;
                const tag = node.hasIssue ? '!' : node.signatureChanged ? 'SIG Δ' : node.testSupport ? 'TEST' : '';
                const tw = tag ? tag.length * 6.2 + 12 : 0;

                return (
                  <g
                    key={node.id}
                    data-node-id={node.id}
                    className={`svg-node${faded ? ' faded' : ''}${hoverActive ? ' active' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`Inspect ${displayLabel} in ${node.path}`}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => handleNodeClick(node)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleNodeClick(node); } }}
                  >
                    <title>{`${node.id}\n${node.path}${node.startLine ? `:${node.startLine}` : ''} [${node.component}] · fn ${node.change}${node.signatureChanged ? ' · signature changed' : ''}${node.testSupport ? ' · test/support' : ''}${mv ? `\nPossible move (${mv.dir === 'from' ? 'from' : 'to'} ${mv.peer.path})` : ''}`}</title>
                    <rect
                      className="node-card"
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={2}
                      fill={fill}
                      stroke={focused ? 'var(--base-line-16)' : stroke}
                      strokeWidth={focused ? 1.9 : 1.15}
                      strokeDasharray={isRemoved && !focused ? '4 3' : undefined}
                    />
                    <text
                      x={x + 10}
                      y={y + 18}
                      fill={isRemoved ? 'var(--base-text-4)' : 'var(--base-text-9)'}
                      fontSize={11}
                      fontWeight={600}
                      fontFamily="var(--code)"
                    >
                      {clip(displayLabel, tag ? 15 : 22)}
                    </text>
                    <text
                      x={x + 10}
                      y={y + 34}
                      fill={mv ? 'var(--amber-text-4)' : node.change === 'added' ? 'var(--green-text-2)' : node.change === 'modified' ? 'var(--pink-text-3)' : 'var(--base-text-3)'}
                      fontSize={8.8}
                      fontFamily="var(--code)"
                    >
                      {clip(subText, 27)}
                    </text>
                    {tag && (
                      <g transform={`translate(${x + w - tw - 7}, ${y + 7})`}>
                        <rect x={0} y={0} width={tw} height={15} rx={2} fill={node.hasIssue || node.signatureChanged ? 'var(--pink-bg-6)' : 'var(--base-bg-34)'} />
                        <text x={tw / 2} y={10.8} fill={node.hasIssue || node.signatureChanged ? 'var(--on-fill-6)' : 'var(--base-text-10)'} fontSize={8.5} fontWeight={700} textAnchor="middle" fontFamily="var(--code)">
                          {tag}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {!activeEdges.length && mode === 'broken' && (
              <text x={W / 2} y={H - 6} fill="var(--green-text-2)" fontSize={10} textAnchor="middle" fontFamily="var(--code)">
                No statically bound direct-call contract breaks in this scope.
              </text>
            )}
          </svg>
        </div>

        <div className="cf-legend">
          <span className="cf-legend-item"><span className="cf-swatch is-added" />Added</span>
          <span className="cf-legend-item"><span className="cf-swatch is-modified" />Modified</span>
          <span className="cf-legend-item"><span className="cf-swatch is-removed" />Removed</span>
          <span className="cf-legend-item"><span className="cf-swatch is-ctx" />Caller or callee</span>
          <span className="cf-legend-item"><span className="cf-sig-chip">SIG Δ</span>Signature changed</span>
          <span className="cf-legend-item"><span className="cf-line-swatch is-new" />New call</span>
          <span className="cf-legend-item"><span className="cf-line-swatch is-unchanged" />Unchanged call</span>
          <span className="cf-legend-item"><span className="cf-line-swatch is-removed" />Call removed</span>
          <span className="cf-legend-item"><span className="cf-line-swatch is-move" />Possible move</span>
        </div>

        {omittedTotal > 0 && (
          <p className="cf-omitted-note">{omittedTotal} more changed {omittedTotal === 1 ? 'function is' : 'functions are'} left out of the graph. Full data in JSON.</p>
        )}

        <details className="signal-details cf-text-fallback">
          <summary>Diagram as text ({activeEdges.length} connections)</summary>
          <pre>{activeEdges.map(e => `${e.from} --[${e.status}${e.label ? `: ${e.label}` : ''}]--> ${e.to}`).join('\n') || 'No direct-call edges in this filter.'}</pre>
        </details>
      </section>

      {inspectedNode && (
        <section className="ov-card cf-inspector" data-viz="call-flow-inspector" aria-label="Selected function blast radius details">
          <div className="cfi-col cfi-main">
            <span className={`ov-kicker cfi-kind-${inspectedNode.change}`}>
              {callerIds.has(inspectedNode.id) && !changedIds.has(inspectedNode.id)
                ? 'Caller'
                : calleeIds.has(inspectedNode.id) && !changedIds.has(inspectedNode.id)
                  ? 'Callee'
                  : inspectedNode.change}
            </span>
            <h3 className="cfi-name">{inspectedNode.label === '<module>' ? 'top-level' : inspectedNode.label}</h3>
            <span className="cfi-path">{inspectedNode.path}</span>

            {inspectedNode.signatureChanged && (
              <div className="cfi-sig-box">
                <span className="cf-sig-chip">SIG Δ</span>
                <p>
                  {paramChange
                    ? `The signature changed. Parameters went from ${paramChange.before} to ${paramChange.after}, so every caller of ${inspectedNode.label} needs to pass the updated arguments.`
                    : `The signature of ${inspectedNode.label} changed. Inspect every caller for argument and type compatibility.`}
                </p>
              </div>
            )}

            {possibleMove.has(inspectedNode.id) && (
              <div className="cfi-move-box">
                <span className="cfi-move-chip">MOVED?</span>
                <p>
                  Same name {possibleMove.get(inspectedNode.id)!.dir === 'to' ? 'added in' : 'removed from'}{' '}
                  <code>{possibleMove.get(inspectedNode.id)!.peer.path}</code>. Verify callers were updated to the new location.
                </p>
              </div>
            )}

            <div className="cfi-actions">
              <button
                type="button"
                className="mi-primary-btn"
                onClick={() => onOpenLocation(inspectedNode.path, inspectedNode.startLine ?? 1, inspectedNode.endLine)}
              >
                Jump to definition
              </button>
              {onOpenInAudits && (
                <button
                  type="button"
                  className="mi-ghost-btn"
                  onClick={() => onOpenInAudits(inspectedNode.path, inspectedNode.startLine ?? 1)}
                >
                  Open in What changed
                </button>
              )}
            </div>
          </div>

          <div className="cfi-col">
            <span className="ov-kicker">Called by · {incomingEdges.length}</span>
            {incomingEdges.length === 0 ? (
              <p className="cfi-empty">No statically bound callers in this scope.</p>
            ) : (
              <div className="cfi-rel-list">
                {incomingEdges.map((edge, idx) => {
                  const peer = allNodes.get(edge.from);
                  const peerName = peer ? (peer.label === '<module>' ? 'top-level' : peer.label) : edge.from;
                  const peerFile = peer && peer.path !== inspectedNode.path ? (peer.path.split('/').pop() || peer.path) : '';
                  const st = edgeStatusLabel(edge);
                  return (
                    <button key={idx} type="button" className="cfi-rel-row" onClick={() => peer && onFocusNode(peer.id)}>
                      <span className="cfi-rel-label">
                        {peerName}
                        {peerFile && <span className="cfi-rel-file"> · {peerFile}</span>}
                      </span>
                      <span className={`cfi-rel-status is-${st.tone}`}>{st.text}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="cfi-col">
            <span className="ov-kicker">Calls · {outgoingEdges.length}</span>
            {outgoingEdges.length === 0 ? (
              <p className="cfi-empty">No statically bound callees in this scope.</p>
            ) : (
              <div className="cfi-rel-list">
                {outgoingEdges.map((edge, idx) => {
                  const peer = allNodes.get(edge.to);
                  const peerName = peer ? (peer.label === '<module>' ? 'top-level' : peer.label) : edge.to;
                  const peerFile = peer && peer.path !== inspectedNode.path ? (peer.path.split('/').pop() || peer.path) : '';
                  const st = edgeStatusLabel(edge);
                  return (
                    <button key={idx} type="button" className="cfi-rel-row" onClick={() => peer && onFocusNode(peer.id)}>
                      <span className="cfi-rel-label">
                        {peerName}
                        {peerFile && <span className="cfi-rel-file"> · {peerFile}</span>}
                      </span>
                      <span className={`cfi-rel-status is-${st.tone}`}>{st.text}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
