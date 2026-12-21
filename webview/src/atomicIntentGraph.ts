import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, type SimulationNodeDatum } from 'd3-force';
import { drag } from 'd3-drag';
import { pointer, select as d3Select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomTransform } from 'd3-zoom';
import type { IntentGraphData, IntentGraphEdge, IntentGraphNode } from '../../src/shared/atomicEvidence';

export const INTENT_GRAPH_COLORS: Record<string, string> = {
  'atomic:AcceptanceCriterion': '#a3e635',
  'atomic:Change': '#ff5a5f',
  'atomic:Constraint': '#f472b6',
  'atomic:FeatureIntent': '#22d3ee',
  'atomic:WorkIntent': '#22d3ee',
  'atomic:ManagedIntent': '#38bdf8',
  'atomic:ReviewIntent': '#ff0a8c',
  'atomic:File': '#34d399',
  'atomic:Finding': '#fb923c',
  'atomic:Identity': '#fbbf24',
  'atomic:ManagedTurn': '#2dd4bf',
  'atomic:SessionTurn': '#a78bfa',
  'atomic:Session': '#a78bfa',
  'atomic:ProvenanceGraph': '#60a5fa',
  'atomic:ScopeItem': '#c09972',
  'atomic:Task': '#d946ef',
  'atomic:View': '#8c2eff',
};

type SimNode = IntentGraphNode & SimulationNodeDatum & {
  r: number;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  svx: number;
  svy: number;
  scale: number;
  targetScale: number;
  labelAlpha: number;
  targetLabelAlpha: number;
  labelSide: 'left' | 'right' | 'top';
  relHint: string;
  pillRect?: { x: number; y: number; w: number; h: number };
};
type SimLink = { source: SimNode; target: SimNode; kind: string };

export type IntentGraphController = {
  destroy(): void;
  resize(): void;
  selectNode(id: string | null): void;
};

function nodeColor(type: string): string {
  return INTENT_GRAPH_COLORS[type] || '#94a3b8';
}

function nodeRadius(node: IntentGraphNode, isRoot: boolean): number {
  if (isRoot) return 8.5;
  if (node.type === 'atomic:Change' || node.type === 'atomic:ReviewIntent' || node.type === 'atomic:FeatureIntent') return 6.5;
  if (node.type === 'atomic:Task' || node.type === 'atomic:AcceptanceCriterion') return 5.5;
  return 4.8;
}

export function mountIntentGraph(
  container: HTMLElement,
  graph: IntentGraphData,
  options?: { standalone?: boolean },
): IntentGraphController {
  const doc = container.ownerDocument;
  const win = doc.defaultView!;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
    const item = doc.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  };

  container.replaceChildren();
  const rootEl = el('section', undefined, options?.standalone ? 'ig-shell is-standalone' : 'ig-shell');
  rootEl.dataset.viz = 'intent-lineage-graph';
  rootEl.setAttribute('aria-label', `Atomic intent graph for ${graph.intentId}`);

  // 1. Header Bar
  const head = el('div', undefined, 'ig-header');
  const headLeft = el('div', undefined, 'ig-header-left');
  headLeft.append(
    el('span', 'ATOMIC GRAPH', 'ig-brand'),
    el('span', `"${graph.summaryTitle}"`, 'ig-title'),
  );
  const headRight = el('div', undefined, 'ig-header-right');
  headRight.append(el('span', `${graph.nodes.length} nodes · ${graph.edges.length} edges`, 'ig-stats'));
  const fitBtn = el('button', 'Reset view', 'ig-mini-btn');
  fitBtn.type = 'button';
  headRight.append(fitBtn);
  head.append(headLeft, headRight);

  // 2. Main Split: Canvas Pane + Right Node Details Inspector
  const split = el('div', undefined, 'ig-split');
  const stage = el('div', undefined, 'ig-stage');

  // Top-left Scope & Evidence Notes overlay
  const notesBox = el('details', undefined, 'ig-notes');
  notesBox.append(el('summary', 'Scope and evidence notes'));
  const notesBody = el('div', undefined, 'ig-notes-body');
  for (const n of graph.notes) notesBody.append(el('p', n));
  notesBox.append(notesBody);

  const canvas = el('canvas', undefined, 'ig-canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `Interactive force-directed semantic lineage graph with ${graph.nodes.length} nodes and ${graph.edges.length} edges`);

  const hint = el('div', 'Hover a node to expand titles · Click for details · Scroll to zoom', 'ig-hint');

  // Bottom-right collapsible NODE TYPES legend (matches Scope and evidence notes)
  const legend = el('details', undefined, 'ig-legend');
  legend.append(el('summary', `Node types (${new Set(graph.nodes.map(n => n.type)).size})`, 'ig-legend-title'));
  const legendList = el('div', undefined, 'ig-legend-list');
  const uniqueTypes = [...new Set(graph.nodes.map(n => n.type))].sort((a, b) => a.localeCompare(b));
  for (const t of uniqueTypes) {
    const row = el('div', undefined, 'ig-legend-row');
    const dot = el('span', undefined, 'ig-legend-dot');
    dot.style.backgroundColor = nodeColor(t);
    row.append(dot, el('span', t));
    legendList.append(row);
  }
  legend.append(legendList);

  stage.append(canvas, notesBox, hint, legend);

  // Right Inspector Pane
  const inspector = el('aside', undefined, 'ig-inspector');
  inspector.setAttribute('aria-label', 'Node details');
  const inspHead = el('div', undefined, 'ig-insp-head');
  inspHead.append(el('h3', 'Node details', 'ig-insp-title'));
  const clearBtn = el('button', 'Clear', 'ig-mini-btn');
  clearBtn.type = 'button';
  inspHead.append(clearBtn);

  const selectWrap = el('div', undefined, 'ig-select-wrap');
  const selectLbl = el('label', 'Select a node', 'ig-select-label');
  selectLbl.htmlFor = 'ig-node-select';
  const select = el('select', undefined, 'ig-node-select');
  select.id = 'ig-node-select';
  const placeholderOpt = el('option', 'Click a graph node or choose here');
  placeholderOpt.value = '';
  select.append(placeholderOpt);

  const sortedForSelect = [...graph.nodes].sort((a, b) =>
    Number(b.id === graph.root) - Number(a.id === graph.root)
    || a.type.localeCompare(b.type)
    || a.label.localeCompare(b.label));
  for (const n of sortedForSelect) {
    const opt = el('option', `[${n.type.replace(/^atomic:/, '')}] ${n.label}`);
    opt.value = n.id;
    select.append(opt);
  }
  selectWrap.append(selectLbl, select);

  const detailBody = el('div', undefined, 'ig-detail-body');
  inspector.append(inspHead, selectWrap, detailBody);

  split.append(stage, inspector);
  rootEl.append(head, split);
  container.append(rootEl);

  // Graph data & resting force layout
  const simNodes: SimNode[] = graph.nodes.map(n => ({
    ...n,
    r: nodeRadius(n, n.id === graph.root),
    homeX: 0,
    homeY: 0,
    targetX: 0,
    targetY: 0,
    svx: 0,
    svy: 0,
    scale: 1,
    targetScale: 1,
    labelAlpha: n.id === graph.root ? 1 : 0,
    targetLabelAlpha: n.id === graph.root ? 1 : 0,
    labelSide: 'top',
    relHint: '',
  }));
  const byId = new Map(simNodes.map(n => [n.id, n]));
  const simLinks: SimLink[] = graph.edges
    .filter(e => byId.has(e.from) && byId.has(e.to))
    .map(e => ({ source: byId.get(e.from)!, target: byId.get(e.to)!, kind: e.kind }));

  const outgoingById = new Map<string, { edge: IntentGraphEdge; peer: SimNode }[]>();
  const incomingById = new Map<string, { edge: IntentGraphEdge; peer: SimNode }[]>();
  for (const e of graph.edges) {
    const src = byId.get(e.from), dst = byId.get(e.to);
    if (!src || !dst) continue;
    const out = outgoingById.get(e.from) || [];
    out.push({ edge: e, peer: dst });
    outgoingById.set(e.from, out);
    const inc = incomingById.get(e.to) || [];
    inc.push({ edge: e, peer: src });
    incomingById.set(e.to, inc);
  }

  let selectedId: string | null = null;
  let expandedHubId: string | null = null;
  let hoveredNode: SimNode | null = null;
  let collapseTimer: ReturnType<typeof setTimeout> | null = null;
  let rafId: number | null = null;
  let destroyed = false;
  let width = Math.max(480, stage.clientWidth || 860);
  let height = Math.max(460, stage.clientHeight || 600);
  let transform: ZoomTransform = zoomIdentity;
  const reducedMotion = typeof win.matchMedia === 'function'
    && win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const simulation = forceSimulation(simNodes)
    .force('link', forceLink<SimNode, SimLink>(simLinks).id(n => n.id).distance(82).strength(0.45))
    .force('charge', forceManyBody().strength(-190).distanceMax(420))
    .force('center', forceCenter(width / 2, height / 2))
    .force('collide', forceCollide<SimNode>().radius(n => n.r + 12))
    .stop();
  simulation.tick(300);

  for (const n of simNodes) {
    n.homeX = n.x ?? width / 2;
    n.homeY = n.y ?? height / 2;
    n.x = n.homeX;
    n.y = n.homeY;
    n.targetX = n.homeX;
    n.targetY = n.homeY;
  }

  const context = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;

  function neighborEntries(id: string): { peer: SimNode; rel: string }[] {
    const seen = new Map<string, { peer: SimNode; rel: string }>();
    for (const r of outgoingById.get(id) || []) {
      if (r.peer.id === id) continue;
      if (!seen.has(r.peer.id)) seen.set(r.peer.id, { peer: r.peer, rel: r.edge.kind });
    }
    for (const r of incomingById.get(id) || []) {
      if (r.peer.id === id) continue;
      if (!seen.has(r.peer.id)) seen.set(r.peer.id, { peer: r.peer, rel: r.edge.kind });
    }
    return [...seen.values()];
  }

  function neighborSet(id: string | null): Set<string> | null {
    if (!id) return null;
    const set = new Set<string>([id]);
    for (const r of outgoingById.get(id) || []) set.add(r.peer.id);
    for (const r of incomingById.get(id) || []) set.add(r.peer.id);
    return set;
  }

  function activeHubId(): string | null {
    return expandedHubId ?? selectedId;
  }

  function recomputeTargets(snap = false) {
    const hubId = activeHubId();
    const hub = hubId ? byId.get(hubId) ?? null : null;

    if (!hub) {
      for (const n of simNodes) {
        n.targetX = n.homeX;
        n.targetY = n.homeY;
        n.targetScale = 1;
        n.targetLabelAlpha = n.id === graph.root ? 1 : 0;
        n.labelSide = 'top';
        n.relHint = '';
      }
    } else {
      const k = Math.max(0.35, transform.k);
      const neighbors = neighborEntries(hub.id);
      const neighborMap = new Map(neighbors.map(entry => [entry.peer.id, entry]));

      // Keep the focused hub anchored under the pointer so it never runs away.
      hub.targetX = hub.homeX;
      hub.targetY = hub.homeY;
      hub.targetScale = 1.48;
      hub.targetLabelAlpha = 1;
      hub.labelSide = 'top';
      hub.relHint = '';

      const hubScreenX = hub.homeX * transform.k + transform.x;
      const roomLeft = Math.max(0, hubScreenX - 16);
      const roomRight = Math.max(0, width - hubScreenX - 16);

      // Partition neighbors into left and right fans preserving spatial intuition,
      // while favoring the roomier side when the hub sits near a viewport edge.
      const left: { peer: SimNode; rel: string; dx: number; dy: number }[] = [];
      const right: { peer: SimNode; rel: string; dx: number; dy: number }[] = [];
      for (const entry of neighbors) {
        const dx = entry.peer.homeX - hub.homeX;
        const dy = entry.peer.homeY - hub.homeY;
        if (dx < -1) left.push({ ...entry, dx, dy });
        else if (dx > 1) right.push({ ...entry, dx, dy });
        else if (left.length <= right.length) left.push({ ...entry, dx, dy });
        else right.push({ ...entry, dx, dy });
      }

      const maxLeftShare = roomLeft < 240 ? Math.min(2, Math.floor(neighbors.length / 4)) : Math.ceil(neighbors.length / 2) + 1;
      const maxRightShare = roomRight < 240 ? Math.min(2, Math.floor(neighbors.length / 4)) : Math.ceil(neighbors.length / 2) + 1;
      while (left.length > maxLeftShare || left.length - right.length > 2) {
        left.sort((a, b) => Math.abs(a.dx) - Math.abs(b.dx));
        right.push(left.shift()!);
      }
      while (right.length > maxRightShare || right.length - left.length > 2) {
        right.sort((a, b) => Math.abs(a.dx) - Math.abs(b.dx));
        left.push(right.shift()!);
      }

      const rowStep = 28 / k;
      const maxSideCount = Math.max(left.length, right.length, 1);
      const baseRx = Math.max(105 / k, Math.min(185 / k, (88 + maxSideCount * 6) / k));
      const leftRx = Math.min(baseRx, Math.max(58 / k, (roomLeft - 170) / k));
      const rightRx = Math.min(baseRx, Math.max(58 / k, (roomRight - 170) / k));
      const ry = Math.max(baseRx * 0.85, ((maxSideCount - 1) * rowStep) / 2 + 16 / k);

      const layoutSide = (list: typeof left, sign: -1 | 1, sideRx: number) => {
        list.sort((a, b) => a.dy - b.dy || a.peer.label.localeCompare(b.peer.label));
        const span = Math.max(0, (list.length - 1) * rowStep);
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          const yOff = list.length === 1 ? Math.max(-ry * 0.45, Math.min(ry * 0.45, item.dy)) : -span / 2 + i * rowStep;
          const normY = ry > 0 ? Math.min(0.94, Math.abs(yOff) / ry) : 0;
          const xOff = sign * sideRx * Math.max(0.62, Math.sqrt(1 - normY * normY * 0.48));
          item.peer.targetX = hub.homeX + xOff;
          item.peer.targetY = hub.homeY + yOff;
          item.peer.targetScale = 1.24;
          item.peer.targetLabelAlpha = 1;
          item.peer.labelSide = sign < 0 ? 'left' : 'right';
          item.peer.relHint = item.rel;
        }
      };

      layoutSide(left, -1, leftRx);
      layoutSide(right, 1, rightRx);

      // Part non-neighbor nodes smoothly outside the expanded halo so titles sit on clean canvas.
      const clearRx = Math.max(leftRx, rightRx) + 110 / k;
      const clearRy = ry + 48 / k;
      for (const n of simNodes) {
        if (n.id === hub.id || neighborMap.has(n.id)) continue;
        const dx = n.homeX - hub.homeX;
        const dy = n.homeY - hub.homeY;
        const ellipDist = Math.hypot(dx / clearRx, dy / clearRy);
        if (ellipDist < 1) {
          const angle = Math.atan2(dy || 0.01, dx || 0.01);
          const push = 1.06 + (1 - ellipDist) * 0.14;
          n.targetX = hub.homeX + Math.cos(angle) * clearRx * push;
          n.targetY = hub.homeY + Math.sin(angle) * clearRy * push;
        } else {
          n.targetX = n.homeX;
          n.targetY = n.homeY;
        }
        n.targetScale = 0.86;
        n.targetLabelAlpha = 0;
        n.labelSide = 'top';
        n.relHint = '';
      }
    }

    if (snap || reducedMotion || typeof win.requestAnimationFrame !== 'function') {
      for (const n of simNodes) {
        n.x = n.targetX;
        n.y = n.targetY;
        n.svx = 0;
        n.svy = 0;
        n.scale = n.targetScale;
        n.labelAlpha = n.targetLabelAlpha;
      }
      draw();
      return;
    }
    ensureAnimating();
  }

  function ensureAnimating() {
    if (destroyed || rafId !== null || typeof win.requestAnimationFrame !== 'function') return;
    rafId = win.requestAnimationFrame(stepSprings);
  }

  function stepSprings() {
    rafId = null;
    if (destroyed) return;
    const STIFFNESS = 0.18;
    const DAMPING = 0.72;
    let settled = true;

    for (const n of simNodes) {
      const dx = n.targetX - (n.x ?? n.homeX);
      const dy = n.targetY - (n.y ?? n.homeY);
      n.svx = (n.svx + dx * STIFFNESS) * DAMPING;
      n.svy = (n.svy + dy * STIFFNESS) * DAMPING;
      n.x = (n.x ?? n.homeX) + n.svx;
      n.y = (n.y ?? n.homeY) + n.svy;

      const ds = n.targetScale - n.scale;
      n.scale += ds * 0.24;
      const da = n.targetLabelAlpha - n.labelAlpha;
      n.labelAlpha += da * 0.26;

      if (
        Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15
        || Math.abs(n.svx) > 0.08 || Math.abs(n.svy) > 0.08
        || Math.abs(ds) > 0.01 || Math.abs(da) > 0.015
      ) {
        settled = false;
      } else {
        n.x = n.targetX;
        n.y = n.targetY;
        n.svx = 0;
        n.svy = 0;
        n.scale = n.targetScale;
        n.labelAlpha = n.targetLabelAlpha;
      }
    }

    draw();
    if (!settled) ensureAnimating();
  }

  function renderDetails() {
    detailBody.replaceChildren();
    select.value = selectedId || '';
    const node = selectedId ? byId.get(selectedId) : undefined;
    if (!node) {
      detailBody.append(
        el('p', 'No node selected.', 'ig-empty-title'),
        el('p', 'Hover any node to spring-expand its connected titles. Click a node to pin it and inspect its details here. Escape or Clear resets selection.', 'ig-empty-copy'),
      );
      return;
    }

    const typeRow = el('div', undefined, 'ig-det-types');
    for (const t of node.types) {
      const badge = el('span', t, 'ig-type-badge');
      badge.style.borderColor = nodeColor(t);
      badge.style.color = nodeColor(t);
      typeRow.append(badge);
    }
    detailBody.append(typeRow);
    detailBody.append(el('h4', node.label, 'ig-det-label'));
    detailBody.append(el('code', node.id, 'ig-det-urn'));
    if (node.summary) detailBody.append(el('p', node.summary, 'ig-det-summary'));

    if (node.aiUsage) {
      const box = el('div', undefined, 'ig-usage-card');
      box.append(el('div', 'RECORDED AI USAGE', 'ig-det-kicker'));
      const u = node.aiUsage;
      const lines: [string, string][] = [];
      if (u.costUsd) lines.push(['Cost', `$${u.costUsd} USD`]);
      if (u.model) lines.push(['Model', u.model]);
      if (u.vendor || u.tool) lines.push(['Source', [u.vendor, u.tool].filter(Boolean).join(' · ')]);
      if (u.inputTokens !== undefined || u.outputTokens !== undefined) {
        lines.push(['Tokens in/out', `${(u.inputTokens ?? 0).toLocaleString()} / ${(u.outputTokens ?? 0).toLocaleString()}`]);
      }
      if (u.cacheReadTokens) lines.push(['Cache read', u.cacheReadTokens.toLocaleString()]);
      const dl = el('dl', undefined, 'ig-fact-grid');
      for (const [k, v] of lines) {
        dl.append(el('dt', k), el('dd', v));
      }
      box.append(dl);
      detailBody.append(box);
    }

    if (node.facts?.length) {
      const dl = el('dl', undefined, 'ig-fact-grid');
      for (const f of node.facts) {
        dl.append(el('dt', f.key), el('dd', f.value));
      }
      detailBody.append(dl);
    }

    const renderRelGroup = (heading: string, list: { edge: IntentGraphEdge; peer: SimNode }[]) => {
      if (!list.length) return;
      const group = el('div', undefined, 'ig-rel-group');
      group.append(el('div', `${heading} (${list.length})`, 'ig-det-kicker'));
      for (const { edge, peer } of list.slice(0, 40)) {
        const rowBtn = el('button', undefined, 'ig-rel-btn');
        rowBtn.type = 'button';
        const dot = el('span', undefined, 'ig-legend-dot');
        dot.style.backgroundColor = nodeColor(peer.type);
        rowBtn.append(
          dot,
          el('span', edge.kind, 'ig-rel-kind'),
          el('span', peer.label, 'ig-rel-peer'),
        );
        rowBtn.addEventListener('click', () => selectNode(peer.id));
        group.append(rowBtn);
      }
      detailBody.append(group);
    };

    renderRelGroup('Outgoing relationships', outgoingById.get(node.id) || []);
    renderRelGroup('Incoming relationships', incomingById.get(node.id) || []);
  }

  function fitToStage() {
    if (!simNodes.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of simNodes) {
      const x = n.homeX, y = n.homeY;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const spanX = Math.max(100, maxX - minX + 120);
    const spanY = Math.max(100, maxY - minY + 120);
    const scale = Math.min(1.45, Math.max(0.35, Math.min((width - 96) / spanX, (height - 96) / spanY)));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    transform = zoomIdentity.translate(width / 2 - cx * scale, height / 2 - cy * scale).scale(scale);
    if (zoomBehavior && context) {
      d3Select(canvas).call(zoomBehavior.transform, transform);
    }
    recomputeTargets(true);
  }

  function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function draw() {
    if (destroyed || !context) return;
    const dpr = win.devicePixelRatio || 1;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    const hubId = activeHubId();
    const activeNeighbors = neighborSet(hubId);

    context.save();
    context.translate(transform.x, transform.y);
    context.scale(transform.k, transform.k);

    // 1. Draw background edges first, then active spokes on top
    for (const pass of ['bg', 'fg'] as const) {
      for (const link of simLinks) {
        const s = link.source, t = link.target;
        if (s.x === undefined || s.y === undefined || t.x === undefined || t.y === undefined) continue;
        const isSpoke = !!hubId && (s.id === hubId || t.id === hubId);
        const inFocus = !activeNeighbors || (activeNeighbors.has(s.id) && activeNeighbors.has(t.id));
        if ((pass === 'fg') !== isSpoke) continue;
        const isHighlightedSpoke = isSpoke && hoveredNode && (s.id === hoveredNode.id || t.id === hoveredNode.id) && hoveredNode.id !== hubId;
        context.beginPath();
        context.moveTo(s.x, s.y);
        context.lineTo(t.x, t.y);
        context.strokeStyle = isHighlightedSpoke
          ? '#f4eefe'
          : inFocus ? nodeColor(s.id === hubId ? t.type : s.type) : '#6d648c';
        context.globalAlpha = !activeNeighbors ? 0.32
          : isHighlightedSpoke ? 0.95
          : isSpoke ? 0.65
          : inFocus ? 0.25
          : 0.08;
        context.lineWidth = (isHighlightedSpoke ? 2.0 : isSpoke ? 1.3 : 0.85) / Math.max(0.55, transform.k);
        context.stroke();
      }
    }

    // 2. Draw nodes (dimmed background first, then focused neighbors, then hub)
    const drawDot = (n: SimNode) => {
      const x = n.x ?? n.homeX, y = n.y ?? n.homeY;
      const inFocus = !activeNeighbors || activeNeighbors.has(n.id);
      const isSelected = n.id === selectedId;
      const isHub = n.id === hubId;
      const isHovered = n === hoveredNode;
      const isRoot = n.id === graph.root;
      const r = n.r * n.scale;

      context.globalAlpha = inFocus ? 1 : 0.16;
      if (isHub || isHovered) {
        context.beginPath();
        context.arc(x, y, r + 5 / Math.max(0.6, transform.k), 0, Math.PI * 2);
        context.fillStyle = nodeColor(n.type);
        context.globalAlpha = 0.2;
        context.fill();
        context.globalAlpha = 1;
      }

      context.beginPath();
      context.arc(x, y, r, 0, Math.PI * 2);
      context.fillStyle = nodeColor(n.type);
      context.fill();

      if (isSelected || isHub || isRoot || isHovered) {
        context.beginPath();
        context.arc(x, y, r + (isSelected || isHub ? 3.2 : 2.2) / Math.max(0.65, transform.k), 0, Math.PI * 2);
        context.strokeStyle = isSelected ? '#ffffff' : isHovered ? '#f4eefe' : '#ff0a8c';
        context.lineWidth = (isSelected || isHub ? 1.9 : 1.3) / Math.max(0.65, transform.k);
        context.stroke();
      }
    };

    for (const n of simNodes) if (activeNeighbors && !activeNeighbors.has(n.id)) drawDot(n);
    for (const n of simNodes) if ((!activeNeighbors || activeNeighbors.has(n.id)) && n.id !== hubId) drawDot(n);
    if (hubId && byId.has(hubId)) drawDot(byId.get(hubId)!);

    context.restore();

    // 3. Draw crisp screen-space pill labels (never scaled to blurry sizes, never colliding)
    context.save();
    for (const n of simNodes) n.pillRect = undefined;

    const labeled = simNodes
      .filter(n => n.labelAlpha > 0.04)
      .sort((a, b) => Number(a.id === hubId || a === hoveredNode) - Number(b.id === hubId || b === hoveredNode));

    // Compute the top of the expanded fan in screen space so the hub title pill floats cleanly above all spokes
    let fanTopScreenY = Infinity;
    if (hubId) {
      for (const n of labeled) {
        if (n.id === hubId) continue;
        const nsy = (n.y ?? n.homeY) * transform.k + transform.y;
        if (nsy < fanTopScreenY) fanTopScreenY = nsy;
      }
    }

    const fitText = (text: string, maxPx: number): string => {
      if (maxPx <= 24) return '…';
      if (context.measureText(text).width <= maxPx) return text;
      let lo = 1, hi = text.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (context.measureText(`${text.slice(0, mid)}…`).width <= maxPx) lo = mid;
        else hi = mid - 1;
      }
      return `${text.slice(0, Math.max(1, lo))}…`;
    };

    for (const n of labeled) {
      const gx = n.x ?? n.homeX;
      const gy = n.y ?? n.homeY;
      const sx = gx * transform.k + transform.x;
      const sy = gy * transform.k + transform.y;
      const screenR = n.r * n.scale * transform.k;
      const isHub = n.id === hubId;
      const isHovered = n === hoveredNode;
      const fontSize = isHub ? 12 : 11;
      const padX = 8;
      const pillH = isHub ? 24 : 21;
      const gap = Math.max(8, screenR + 6);

      const availW = n.labelSide === 'left'
        ? Math.max(70, sx - gap - 10)
        : n.labelSide === 'right'
          ? Math.max(70, width - (sx + gap) - 10)
          : Math.max(140, width - 32);

      let relTag = !isHub && n.relHint ? n.relHint.replace(/^atomic:/, '') : '';
      let tagW = 0;
      if (relTag) {
        context.font = `500 9.5px "GT America Mono", Menlo, monospace`;
        const measuredTag = context.measureText(relTag).width + 10;
        if (availW - measuredTag - padX * 2 >= 90) {
          tagW = measuredTag;
        } else {
          relTag = '';
        }
      }

      context.font = `${isHub || isHovered ? 600 : 500} ${fontSize}px "GT America Mono", Menlo, monospace`;
      const maxChars = isHub || isHovered ? 52 : 38;
      const clipped = n.label.length > maxChars ? `${n.label.slice(0, maxChars - 1)}…` : n.label;
      const rawTitle = fitText(clipped, Math.max(48, availW - tagW - padX * 2));
      const titleW = context.measureText(rawTitle).width;
      const pillW = Math.min(availW, titleW + tagW + padX * 2);

      let px: number;
      let py: number;
      if (n.labelSide === 'left') {
        px = Math.max(8, sx - gap - pillW);
        py = Math.max(8, Math.min(height - pillH - 8, sy - pillH / 2));
      } else if (n.labelSide === 'right') {
        px = Math.min(width - pillW - 8, sx + gap);
        py = Math.max(8, Math.min(height - pillH - 8, sy - pillH / 2));
      } else {
        px = Math.max(12, Math.min(width - pillW - 12, sx - pillW / 2));
        const defaultTop = sy - screenR - pillH - 10;
        // When expanded with neighbors, float the hub pill cleanly above the top spoke so it never covers neighbors
        const clearTop = isHub && Number.isFinite(fanTopScreenY)
          ? Math.min(defaultTop, fanTopScreenY - pillH - 18)
          : defaultTop;
        py = Math.max(12, Math.min(height - pillH - 12, clearTop));
      }

      n.pillRect = { x: px, y: py, w: pillW, h: pillH };

      context.globalAlpha = Math.min(1, n.labelAlpha);
      if (isHub && Number.isFinite(fanTopScreenY) && py + pillH < sy - screenR - 14) {
        context.beginPath();
        context.moveTo(sx, sy - screenR - 4);
        context.lineTo(sx, py + pillH);
        context.strokeStyle = `${nodeColor(n.type)}66`;
        context.lineWidth = 1;
        context.setLineDash([3, 3]);
        context.stroke();
        context.setLineDash([]);
      }

      roundRectPath(context, px, py, pillW, pillH, 4);
      context.fillStyle = isHub ? 'rgba(18, 10, 48, 0.96)' : isHovered ? 'rgba(24, 14, 62, 0.96)' : 'rgba(11, 6, 34, 0.92)';
      context.fill();
      context.strokeStyle = isHub || isHovered ? nodeColor(n.type) : `${nodeColor(n.type)}77`;
      context.lineWidth = isHub || isHovered ? 1.5 : 1;
      context.stroke();

      context.textBaseline = 'middle';
      context.textAlign = 'left';
      const textY = py + pillH / 2 + 0.5;
      if (n.labelSide === 'left' && relTag) {
        context.font = `500 9.5px "GT America Mono", Menlo, monospace`;
        context.fillStyle = '#a69cc2';
        context.fillText(relTag, px + padX, textY);
        context.font = `${isHub || isHovered ? 600 : 500} ${fontSize}px "GT America Mono", Menlo, monospace`;
        context.fillStyle = '#f4eefe';
        context.fillText(rawTitle, px + padX + tagW, textY);
      } else {
        context.font = `${isHub || isHovered ? 600 : 500} ${fontSize}px "GT America Mono", Menlo, monospace`;
        context.fillStyle = '#f4eefe';
        context.fillText(rawTitle, px + padX, textY);
        if (relTag) {
          context.font = `500 9.5px "GT America Mono", Menlo, monospace`;
          context.fillStyle = '#a69cc2';
          context.fillText(relTag, px + padX + titleW + 10, textY);
        }
      }
    }
    context.restore();
  }

  function hitTest(px: number, py: number): { node: SimNode; viaPill: boolean } | null {
    // 1. Check node circles first so moving onto any dot directly expands that node
    const [gx, gy] = transform.invert([px, py]);
    let best: SimNode | null = null;
    let bestDist = Infinity;
    const hitPad = 9 / Math.max(0.5, transform.k);
    for (const n of simNodes) {
      const dx = (n.x ?? n.homeX) - gx, dy = (n.y ?? n.homeY) - gy;
      const d = Math.hypot(dx, dy);
      if (d <= n.r * n.scale + hitPad && d < bestDist) {
        best = n;
        bestDist = d;
      }
    }
    if (best) return { node: best, viaPill: false };
    // 2. Check visible screen-space pill labels (reading/clicking a neighbor title keeps the bloom steady)
    for (let i = simNodes.length - 1; i >= 0; i--) {
      const n = simNodes[i];
      const rect = n.pillRect;
      if (rect && n.labelAlpha > 0.35 && px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
        return { node: n, viaPill: true };
      }
    }
    return null;
  }

  function updateHint() {
    hint.hidden = !!activeHubId();
  }

  function cancelCollapse() {
    if (collapseTimer !== null) {
      clearTimeout(collapseTimer);
      collapseTimer = null;
    }
  }

  function scheduleCollapse() {
    cancelCollapse();
    collapseTimer = setTimeout(() => {
      collapseTimer = null;
      if (!hoveredNode && expandedHubId !== selectedId) {
        expandedHubId = selectedId;
        updateHint();
        recomputeTargets();
      }
    }, 150);
  }

  function selectNode(id: string | null) {
    cancelCollapse();
    selectedId = id && byId.has(id) ? id : null;
    expandedHubId = selectedId;
    renderDetails();
    updateHint();
    recomputeTargets();
  }

  function resize() {
    if (destroyed) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    width = Math.max(300, Math.round(rect.width));
    height = Math.max(360, Math.round(rect.height));
    const dpr = win.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    fitToStage();
  }

  let zoomBehavior: ReturnType<typeof zoom<HTMLCanvasElement, unknown>> | null = null;
  if (context) {
    zoomBehavior = zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.2, 5])
      .on('zoom', (event) => {
        transform = event.transform;
        recomputeTargets(true);
      });

    const dragBehavior = drag<HTMLCanvasElement, unknown>()
      .subject((event) => {
        const [px, py] = pointer(event, canvas);
        return hitTest(px, py)?.node || undefined;
      })
      .on('drag', (event) => {
        const subj = event.subject as SimNode | undefined;
        if (!subj) return;
        const [gx, gy] = transform.invert([event.x, event.y]);
        subj.homeX = gx;
        subj.homeY = gy;
        subj.x = gx;
        subj.y = gy;
        subj.targetX = gx;
        subj.targetY = gy;
        recomputeTargets(true);
      });

    const sel = d3Select(canvas);
    sel.call(dragBehavior).call(zoomBehavior);

    canvas.addEventListener('mousemove', (event) => {
      const [px, py] = pointer(event, canvas);
      const hit = hitTest(px, py);
      hoveredNode = hit?.node ?? null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';

      if (hit) {
        cancelCollapse();
        const currentHub = activeHubId();
        const currentSet = neighborSet(currentHub);
        // Hovering a neighbor's title pill keeps the bloom steady for effortless reading & clicking.
        // Hovering any node dot directly always expands that node's neighborhood (when nothing is pinned).
        const keepSteady = hit.viaPill && !!currentHub && currentSet?.has(hit.node.id);
        if (!selectedId && !keepSteady && hit.node.id !== expandedHubId) {
          expandedHubId = hit.node.id;
          recomputeTargets();
        }
        updateHint();
        draw();
      } else {
        if (!selectedId && expandedHubId) {
          scheduleCollapse();
        } else {
          updateHint();
          draw();
        }
      }
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredNode = null;
      if (!selectedId && expandedHubId) {
        scheduleCollapse();
      } else {
        updateHint();
        draw();
      }
    });

    canvas.addEventListener('click', (event) => {
      const [px, py] = pointer(event, canvas);
      const hit = hitTest(px, py);
      selectNode(hit ? hit.node.id : null);
    });
  }

  select.addEventListener('change', () => selectNode(select.value || null));
  clearBtn.addEventListener('click', () => selectNode(null));
  fitBtn.addEventListener('click', () => fitToStage());

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && (selectedId || expandedHubId)) selectNode(null);
  };
  rootEl.addEventListener('keydown', onKeyDown);

  let ro: ResizeObserver | null = null;
  if (typeof win.ResizeObserver === 'function') {
    ro = new win.ResizeObserver(() => resize());
    ro.observe(stage);
  }

  renderDetails();
  resize();

  return {
    destroy() {
      destroyed = true;
      cancelCollapse();
      if (rafId !== null && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(rafId);
      }
      ro?.disconnect();
      rootEl.removeEventListener('keydown', onKeyDown);
      simulation.stop();
    },
    resize,
    selectNode,
  };
}
