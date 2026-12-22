import { useState } from 'react';
import type { ReviewComparison, ReviewDisplay, ReviewMeasurement } from '../../../../src/shared/review';
import { metricHelp, metricLabel } from '../reviewInsights';
import { clip, isVaultPath, squarifyTreemap, subjectShortLabel } from './visualModels';

type MetricSpec = {
  title: string;
  shortHeadline: string;
  unit: string;
  notable: number;
  large: number;
};

const METRIC_SPECS: Record<string, MetricSpec> = {
  method_length: { title: 'Function length', shortHeadline: 'length', unit: 'lines', notable: 15, large: 30 },
  cyclomatic_complexity: { title: 'Decision paths', shortHeadline: 'decision paths', unit: 'paths', notable: 2, large: 3 },
  nesting_depth: { title: 'Nesting depth', shortHeadline: 'nesting depth', unit: 'levels', notable: 2, large: 3 },
  parameter_count: { title: 'Parameters', shortHeadline: 'parameters', unit: 'params', notable: 2, large: 3 },
  dependency_fan_out: { title: 'Declared dependencies', shortHeadline: 'dependencies', unit: 'units', notable: 2, large: 4 },
  public_surface: { title: 'Public exports', shortHeadline: 'public exports', unit: 'exports', notable: 5, large: 10 },
  duplicated_tokens: { title: 'Repeated code tokens', shortHeadline: 'duplication', unit: 'tokens', notable: 20, large: 50 },
  class_length: { title: 'Class length', shortHeadline: 'class length', unit: 'lines', notable: 50, large: 100 },
  method_count: { title: 'Method count', shortHeadline: 'method count', unit: 'methods', notable: 4, large: 8 },
  class_complexity: { title: 'Class complexity', shortHeadline: 'class complexity', unit: 'paths', notable: 8, large: 15 },
};

const specOf = (metric: string): MetricSpec =>
  METRIC_SPECS[metric] || {
    title: metricLabel(metric),
    shortHeadline: metricLabel(metric).toLowerCase(),
    unit: 'units',
    notable: 2,
    large: 5,
  };

const isAbsent = (m: ReviewMeasurement): boolean =>
  m.status === 'not_applicable' && /file is absent|subject is not present/i.test(m.reason || '');

const describeVal = (m: ReviewMeasurement): string =>
  m.status === 'measured' ? String(m.value) : isAbsent(m) ? '—' : m.status === 'not_applicable' ? 'N/A' : 'Unavailable';

export type MetricSeverity = 'large' | 'notable' | 'small' | 'new' | 'removed';

export type MetricTreemapBlock = {
  id: string;
  kind: 'delta' | 'new' | 'removed';
  severity: MetricSeverity;
  weight: number;
  kicker: string;
  metric: string;
  shortHeadline: string;
  unit: string;
  subjectKey: string;
  subjectLabel: string;
  isFileLevel: boolean;
  path: string;
  deltaText: string;
  pillText: string;
  comparison: ReviewComparison;
  line: number;
  endLine?: number;
};

const SEVERITY_RANK: Record<MetricSeverity, number> = {
  large: 0,
  notable: 1,
  small: 2,
  new: 3,
  removed: 4,
};

const TILE_STYLE: Record<MetricSeverity, { fill: string; stroke: string; dashed?: boolean; kicker: string; title: string; val: string }> = {
  large: { fill: 'var(--red-bg-1)', stroke: 'var(--red-line-5)', kicker: 'var(--on-fill-4)', title: 'var(--on-fill-1)', val: 'var(--on-fill-1)' },
  notable: { fill: 'var(--amber-bg-4)', stroke: 'var(--amber-line-9)', kicker: 'var(--on-fill-5)', title: 'var(--on-fill-2)', val: 'var(--on-fill-2)' },
  small: { fill: 'var(--amber-bg-3)', stroke: 'var(--amber-line-3)', kicker: 'var(--amber-text-3)', title: 'var(--amber-text-5)', val: 'var(--amber-text-5)' },
  new: { fill: 'var(--violet-bg-1)', stroke: 'var(--base-line-10)', kicker: 'var(--violet-text-2)', title: 'var(--base-text-9)', val: 'var(--base-text-8)' },
  removed: { fill: 'var(--base-bg-5)', stroke: 'var(--red-line-1)', dashed: true, kicker: 'var(--red-text-1)', title: 'var(--red-text-3)', val: 'var(--red-text-1)' },
};

const PREFERRED_ADD_METRIC_ORDER = ['method_length', 'class_length', 'public_surface', 'dependency_fan_out', 'cyclomatic_complexity'];

function buildMetricBlocks(snapshot: ReviewDisplay): {
  blocks: MetricTreemapBlock[];
  baselineObservations: ReviewComparison[];
  allChangedBySubject: Map<string, MetricTreemapBlock[]>;
  measuredTotal: number;
} {
  const comps = ((snapshot.sourceReview?.analysis ?? snapshot.analysis)?.comparisons || []).filter(c => !isVaultPath(c.path));
  const baselineObservations = comps
    .filter(c => c.before.status === 'measured' || c.after.status === 'measured')
    .sort((a, b) => {
      const aRank = PREFERRED_ADD_METRIC_ORDER.indexOf(a.metric);
      const bRank = PREFERRED_ADD_METRIC_ORDER.indexOf(b.metric);
      return a.path.localeCompare(b.path)
        || (aRank === -1 ? 99 : aRank) - (bRank === -1 ? 99 : bRank)
        || a.metric.localeCompare(b.metric);
    });
  const measuredTotal = baselineObservations.length;

  const deltaBlocks: MetricTreemapBlock[] = [];
  const removedBySubject = new Map<string, ReviewComparison>();
  const addedBySubject = new Map<string, ReviewComparison>();

  for (const c of comps) {
    const isFileLevel = !c.subject.includes('#');
    const subjectLabel = isFileLevel ? c.path : subjectShortLabel(c.subject);
    if (!isFileLevel && /#<(Function|Class|File)>$/.test(c.subject)) continue;

    if (typeof c.delta === 'number' && c.delta !== 0) {
      const spec = specOf(c.metric);
      const absDelta = Math.abs(c.delta);
      const ratio = absDelta / spec.large;
      const severity: MetricSeverity = c.delta > 0 && absDelta >= spec.large
        ? 'large'
        : c.delta > 0 && absDelta >= spec.notable
          ? 'notable'
          : 'small';
      const sign = c.delta > 0 ? '+' : '';
      const loc = c.afterLocation || c.beforeLocation;
      deltaBlocks.push({
        id: `delta:${c.subject}:${c.metric}`,
        kind: 'delta',
        severity,
        weight: Math.max(18, Math.round(ratio * 100)),
        kicker: spec.title.toUpperCase(),
        metric: c.metric,
        shortHeadline: spec.shortHeadline,
        unit: spec.unit,
        subjectKey: c.subject,
        subjectLabel,
        isFileLevel,
        path: c.path,
        deltaText: `${sign}${c.delta} ${spec.unit}`,
        pillText: `${sign}${c.delta} ${spec.unit.toUpperCase()}`,
        comparison: c,
        line: loc?.startLine ?? 1,
        endLine: loc?.endLine,
      });
    } else if (isAbsent(c.after) && c.before.status === 'measured') {
      const prev = removedBySubject.get(c.subject);
      if (!prev || PREFERRED_ADD_METRIC_ORDER.indexOf(c.metric) < PREFERRED_ADD_METRIC_ORDER.indexOf(prev.metric)) {
        removedBySubject.set(c.subject, c);
      }
    } else if (isAbsent(c.before) && c.after.status === 'measured' && (c.after.value ?? 0) > 0) {
      const prev = addedBySubject.get(c.subject);
      const curRank = PREFERRED_ADD_METRIC_ORDER.indexOf(c.metric);
      const prevRank = prev ? PREFERRED_ADD_METRIC_ORDER.indexOf(prev.metric) : 99;
      if (!prev || (curRank >= 0 && curRank < prevRank)) {
        addedBySubject.set(c.subject, c);
      }
    }
  }

  const removedBlocks: MetricTreemapBlock[] = [...removedBySubject.values()].map(c => {
    const isFileLevel = !c.subject.includes('#');
    const subjectLabel = isFileLevel ? c.path : subjectShortLabel(c.subject);
    const local = isFileLevel ? '' : c.subject.slice(c.subject.indexOf('#') + 1);
    const kicker = isFileLevel ? 'FILE REMOVED' : local.startsWith('class:') ? 'CLASS REMOVED' : 'FUNCTION REMOVED';
    const loc = c.beforeLocation || c.afterLocation;
    return {
      id: `removed:${c.subject}`,
      kind: 'removed',
      severity: 'removed',
      weight: 14,
      kicker,
      metric: c.metric,
      shortHeadline: 'removal',
      unit: specOf(c.metric).unit,
      subjectKey: c.subject,
      subjectLabel,
      isFileLevel,
      path: c.path,
      deltaText: 'removed',
      pillText: 'REMOVED',
      comparison: c,
      line: loc?.startLine ?? 1,
      endLine: loc?.endLine,
    };
  });

  // Prioritize named new functions/exports over noisy anonymous callbacks; cap cleanly so treemap stays crisp.
  const allAddedBlocks: MetricTreemapBlock[] = [...addedBySubject.values()].map((c): MetricTreemapBlock => {
    const spec = specOf(c.metric);
    const isFileLevel = !c.subject.includes('#');
    const subjectLabel = isFileLevel ? c.path : subjectShortLabel(c.subject);
    const afterVal = c.after.value ?? 0;
    const loc = c.afterLocation || c.beforeLocation;
    const weight = Math.max(10, Math.min(20, Math.round((afterVal / spec.large) * 20)));
    return {
      id: `new:${c.subject}:${c.metric}`,
      kind: 'new',
      severity: 'new',
      weight,
      kicker: spec.title.toUpperCase(),
      metric: c.metric,
      shortHeadline: spec.shortHeadline,
      unit: spec.unit,
      subjectKey: c.subject,
      subjectLabel,
      isFileLevel,
      path: c.path,
      deltaText: `new · ${afterVal}`,
      pillText: `NEW · ${afterVal} ${spec.unit.toUpperCase()}`,
      comparison: c,
      line: loc?.startLine ?? 1,
      endLine: loc?.endLine,
    };
  }).sort((x, y) => {
    const xAnon = x.subjectLabel.includes('<anonymous@') ? 1 : 0;
    const yAnon = y.subjectLabel.includes('<anonymous@') ? 1 : 0;
    return xAnon - yAnon || y.weight - x.weight || x.subjectLabel.localeCompare(y.subjectLabel);
  });

  const maxAddedSlots = Math.max(3, Math.min(6, 16 - deltaBlocks.length - Math.min(5, removedBlocks.length)));
  const addedBlocks = allAddedBlocks.slice(0, maxAddedSlots);
  const cappedRemoved = removedBlocks.slice(0, 6);

  const blocks = [...deltaBlocks, ...addedBlocks, ...cappedRemoved].sort((x, y) =>
    SEVERITY_RANK[x.severity] - SEVERITY_RANK[y.severity]
    || y.weight - x.weight
    || x.subjectLabel.localeCompare(y.subjectLabel));

  const allChangedBySubject = new Map<string, MetricTreemapBlock[]>();
  for (const b of blocks.filter(item => item.kind === 'delta')) {
    const arr = allChangedBySubject.get(b.subjectKey) || [];
    arr.push(b);
    allChangedBySubject.set(b.subjectKey, arr);
  }

  return { blocks, baselineObservations, allChangedBySubject, measuredTotal };
}

type Props = {
  snapshot: ReviewDisplay;
  onOpenInAudits: (path: string, line?: number) => void;
  onOpenLocation: (path: string, line: number, endLine?: number) => void;
};

export function MetricsTreemap({ snapshot, onOpenInAudits, onOpenLocation }: Props) {
  const { blocks, baselineObservations, allChangedBySubject, measuredTotal } = buildMetricBlocks(snapshot);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const defs = (snapshot.sourceReview?.analysis ?? snapshot.analysis)?.metricDefinitions || [];

  const activeBlock = blocks.find(b => b.id === selectedId) || blocks[0];
  const baselineFiles = [...new Set(baselineObservations.map(c => c.path))];

  const top = blocks[0];
  const second = blocks[1];
  const headline = top && second && top.kind === 'delta' && second.kind === 'delta' && top.subjectKey === second.subjectKey
    ? `${top.subjectLabel} in ${top.path} has the two biggest changes: ${top.shortHeadline} and ${second.shortHeadline}.`
    : top && top.kind === 'delta'
      ? `${top.subjectLabel}${top.isFileLevel ? '' : ` in ${top.path}`} has the biggest change: ${top.shortHeadline} (${top.deltaText}).`
      : blocks.length > 0
        ? `${blocks.length} measured ${blocks.length === 1 ? 'addition or removal' : 'additions and removals'} across this change.`
        : baselineObservations.length > 0
          ? baselineFiles.length === 1
            ? `${baselineFiles[0]} stays at baseline across ${baselineObservations.length} measured ${baselineObservations.length === 1 ? 'observation' : 'observations'}.`
            : `${baselineObservations.length} measured observations stay at baseline across ${baselineFiles.length} files.`
          : 'No measurable code metrics returned for this change.';

  const subtitle = blocks.length > 0
    ? 'One block per measured change. Size is the change relative to its large threshold, so different measures compare fairly. Colour is severity.'
    : baselineObservations.length > 0
      ? 'Every measured code metric is zero or unchanged against the baseline. Unavailable and not-applicable checks are listed separately below and are never treated as zero.'
      : 'No supported code subjects returned a measurement for this change. Unavailable and not-applicable checks are listed separately below and are never treated as zero.';

  const W = 1120, H = 430, PAD = 6;
  const rects = blocks.length ? squarifyTreemap(blocks, PAD, PAD, W - PAD * 2, H - PAD * 2) : [];

  const activeComp = activeBlock?.comparison;
  const activeDef = activeComp ? defs.find(d => d.metric === activeComp.metric) : undefined;
  const relatedChanges = activeBlock
    ? (allChangedBySubject.get(activeBlock.subjectKey) || []).filter(b => b.id !== activeBlock.id)
    : [];

  return (
    <section className="metrics-treemap-section" data-viz="metrics-treemap" aria-label="Metrics treemap">
      <div className="metrics-hero-head">
        <span className="ov-kicker">Metrics · {measuredTotal} measured {measuredTotal === 1 ? 'observation' : 'observations'}</span>
        <h2 className="metrics-headline">{headline}</h2>
        <p className="metrics-subtitle">{subtitle}</p>
      </div>

      {blocks.length === 0 && (
        <div className="ov-card metrics-baseline-card" data-viz="metrics-baseline" aria-label="Baseline metrics summary">
          <div className="metrics-card-bar">
            <span className="ov-kicker" style={{ marginBottom: 0 }}>
              {baselineObservations.length > 0
                ? `Baseline observations · ${baselineObservations.length} measured`
                : '0 measured code observations'}
            </span>
            <span className={`cf-stat-box ${baselineObservations.length > 0 ? 'is-green' : 'is-muted'}`}>
              {baselineObservations.length > 0 ? '0 threshold exceedances' : 'No supported code metrics'}
            </span>
          </div>

          {baselineObservations.length > 0 ? (
            <>
              <div className="mb-grid">
                {baselineObservations.slice(0, 24).map(c => {
                  const spec = specOf(c.metric);
                  const isFileLevel = !c.subject.includes('#');
                  const subjectLabel = isFileLevel ? c.path : subjectShortLabel(c.subject);
                  const def = defs.find(d => d.metric === c.metric);
                  const loc = c.afterLocation || c.beforeLocation;
                  const line = loc?.startLine ?? 1;
                  const beforeLabel = isAbsent(c.before) ? 'new' : describeVal(c.before);
                  const afterLabel = describeVal(c.after);
                  const pillLabel = c.delta === 0 ? 'UNCHANGED' : `BASELINE · ${afterLabel}`;
                  return (
                    <article className="mb-card" key={`${c.path}:${c.subject}:${c.metric}`}>
                      <div className="mb-card-top">
                        <span className="ov-kicker" style={{ marginBottom: 0 }}>{spec.title}</span>
                        <span className="mb-pill">{pillLabel}</span>
                      </div>
                      <div className="mb-subject-row">
                        <strong className="mb-subject">{subjectLabel}</strong>
                        {!isFileLevel && <span className="mb-path">{c.path}</span>}
                      </div>
                      <div className="mb-val-row">
                        <span className="mb-before">{beforeLabel}</span>
                        <span className="mi-arrow" aria-hidden="true">→</span>
                        <strong className="mb-after">{afterLabel}</strong>
                        <span className="mb-unit">{spec.unit}</span>
                      </div>
                      <p className="mb-help">
                        {def?.definition || metricHelp[c.metric] || 'Measured against the native source-syntax convention.'}
                      </p>
                      <div className="mb-actions">
                        <button
                          type="button"
                          className="mi-primary-btn"
                          onClick={() => onOpenInAudits(c.path, line)}
                        >
                          Open in What changed
                        </button>
                        <button
                          type="button"
                          className="mi-ghost-btn"
                          onClick={() => onOpenLocation(c.path, line, loc?.endLine)}
                        >
                          Open in editor
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              {baselineObservations.length > 24 && (
                <p className="cf-omitted-note">
                  Showing 24 of {baselineObservations.length} baseline observations. Expand “All measured observations” below to search the full list.
                </p>
              )}
            </>
          ) : (
            <div className="cf-empty-frame">
              <p className="cf-empty-desc">
                None of the changed files produced a supported structural metric observation. Expand “Unavailable and not-applicable measurements” below to see which files were skipped and why.
              </p>
            </div>
          )}
        </div>
      )}

      {blocks.length > 0 && (
        <div className="ov-card metrics-treemap-card">
          <div className="metrics-card-bar">
            <span className="ov-kicker" style={{ marginBottom: 0 }}>
              {blocks.length} {blocks.length === 1 ? 'change' : 'changes'}
            </span>
            <div className="metrics-legend">
              <span className="metrics-legend-item"><span className="mt-swatch is-small" />Small</span>
              <span className="metrics-legend-item"><span className="mt-swatch is-notable" />Notable</span>
              <span className="metrics-legend-item"><span className="mt-swatch is-large" />Large</span>
              <span className="metrics-legend-item"><span className="mt-swatch is-new" />New code</span>
              <span className="metrics-legend-item"><span className="mt-swatch is-removed" />Removed</span>
            </div>
          </div>

          <div className="metrics-svg-wrap">
            <svg
              className="viz-svg metrics-svg"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={`Normalized severity treemap of ${blocks.length} measured metric changes`}
            >
              {rects.map(r => {
                const block = r.item;
                const style = TILE_STYLE[block.severity];
                const isSelected = activeBlock?.id === block.id;
                const x = r.x + 3, y = r.y + 3, w = Math.max(4, r.w - 6), h = Math.max(4, r.h - 6);
                const maxTitleChars = Math.max(6, Math.floor((w - 22) / 7));
                const maxKickerChars = Math.max(6, Math.floor((w - 22) / 6.3));
                const showKicker = w >= 100 && h >= 58;
                const showTitle = w >= 92 && h >= 44;
                const showValue = w >= 82 && h >= 68;
                const valFont = w >= 240 && h >= 130 ? 22 : w >= 160 && h >= 90 ? 15 : 12.5;

                return (
                  <g
                    key={block.id}
                    className="svg-node mt-tile"
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`${block.kicker} ${block.subjectLabel} (${block.path}): ${block.deltaText}`}
                    onClick={() => setSelectedId(block.id)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedId(block.id); } }}
                  >
                    <title>{`${block.kicker} · ${block.subjectLabel} (${block.path})\n${describeVal(block.comparison.before)} → ${describeVal(block.comparison.after)} (${block.deltaText})`}</title>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={2}
                      fill={style.fill}
                      stroke={isSelected ? 'var(--base-line-16)' : style.stroke}
                      strokeWidth={isSelected ? 2.2 : 1.15}
                      strokeDasharray={style.dashed && !isSelected ? '4 3' : undefined}
                    />
                    {showKicker && (
                      <text
                        x={x + 12}
                        y={y + 20}
                        fill={style.kicker}
                        fontSize={9.5}
                        fontWeight={700}
                        fontFamily="var(--code)"
                        letterSpacing="0.06em"
                      >
                        {clip(block.kicker, maxKickerChars)}
                      </text>
                    )}
                    {showTitle && (
                      <text
                        x={x + 12}
                        y={showKicker ? y + 36 : y + 22}
                        fill={style.title}
                        fontSize={11.5}
                        fontWeight={600}
                        fontFamily="var(--code)"
                      >
                        {clip(block.subjectLabel, maxTitleChars)}
                      </text>
                    )}
                    {showValue && (
                      <text
                        x={x + 12}
                        y={y + h - 14}
                        fill={style.val}
                        fontSize={valFont}
                        fontWeight={500}
                        fontFamily="var(--code)"
                      >
                        {clip(block.deltaText, Math.max(8, Math.floor((w - 22) / (valFont * 0.62))))}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {activeBlock && activeComp && (
        <div className="ov-card metrics-inspector" data-viz="metrics-inspector">
          <div className="mi-left">
            <span className="ov-kicker">{activeBlock.kicker}</span>
            <h3 className="mi-subject">{activeBlock.subjectLabel}</h3>
            <span className="mi-path">{activeBlock.path}</span>

            <div className="mi-val-row">
              <span className="mi-before">{describeVal(activeComp.before)}</span>
              <span className="mi-arrow">→</span>
              <strong className="mi-after">{describeVal(activeComp.after)}</strong>
              <span className={`mi-pill is-${activeBlock.severity}`}>{activeBlock.pillText}</span>
            </div>

            <p className="mi-help">
              {activeDef?.definition || metricHelp[activeComp.metric] || 'Lines or syntactic structure counted by the native source-syntax convention.'}
            </p>
          </div>

          <div className="mi-right">
            {relatedChanges.length > 0 && (
              <div className="mi-related">
                <span className="ov-kicker">Other changes to {activeBlock.subjectLabel}</span>
                <div className="mi-related-list">
                  {relatedChanges.map(rel => (
                    <button
                      key={rel.id}
                      type="button"
                      className="mi-related-row"
                      onClick={() => setSelectedId(rel.id)}
                    >
                      <span className="mi-rel-name">{specOf(rel.metric).title}</span>
                      <span className="mi-rel-vals">
                        {describeVal(rel.comparison.before)} → {describeVal(rel.comparison.after)}
                      </span>
                      <span className={`mi-mini-pill is-${rel.severity}`}>
                        {typeof rel.comparison.delta === 'number'
                          ? `${rel.comparison.delta > 0 ? '+' : ''}${rel.comparison.delta}`
                          : rel.deltaText}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <details className="signal-details mi-convention">
              <summary>Source region and counting convention</summary>
              <div className="mi-convention-body">
                {activeDef?.interpretation && <p>{activeDef.interpretation}</p>}
                <p>Native metric: <code>{activeComp.metric}</code> · convention: <code>{activeComp.convention}</code></p>
                <p>
                  {activeComp.beforeLocation
                    ? `Before: ${activeComp.beforeLocation.path}:${activeComp.beforeLocation.startLine}–${activeComp.beforeLocation.endLine}`
                    : activeComp.before.reason || 'No before source region returned.'}
                </p>
                <p>
                  {activeComp.afterLocation
                    ? `After: ${activeComp.afterLocation.path}:${activeComp.afterLocation.startLine}–${activeComp.afterLocation.endLine}`
                    : activeComp.after.reason || 'No after source region returned.'}
                </p>
              </div>
            </details>

            <div className="mi-actions">
              <button
                type="button"
                className="mi-primary-btn"
                onClick={() => onOpenInAudits(activeBlock.path, activeBlock.line)}
              >
                Open in What changed
              </button>
              <button
                type="button"
                className="mi-ghost-btn"
                onClick={() => onOpenLocation(activeBlock.path, activeBlock.line, activeBlock.endLine)}
              >
                Open in editor
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
