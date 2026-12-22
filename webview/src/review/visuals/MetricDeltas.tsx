import { useState } from 'react';
import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildMetricDeltaSeries, clip } from './visualModels';

const shown = (v: number | undefined) => (v === undefined ? 'unavailable' : String(v));

export function MetricDeltas({ snapshot, onSelectFile }: { snapshot: ReviewDisplay; onSelectFile: (path: string, line?: number) => void }) {
  const seriesList = buildMetricDeltaSeries(snapshot);
  const [selectedId, setSelectedId] = useState<string>(() => seriesList[0]?.metricId || '');
  if (!seriesList.length) return null;

  const series = seriesList.find(s => s.metricId === selectedId) || seriesList[0];
  const rows = series.rows;
  const W = 860, ROW_H = 30, TOP = 26, BOT = 14, LABEL_W = 240, RIGHT_W = 165;
  const PLOT_X = LABEL_W + 10, PLOT_W = W - PLOT_X - RIGHT_W;
  const H = TOP + rows.length * ROW_H + BOT;

  const hasNeg = rows.some(r => r.status === 'delta' && (r.delta ?? 0) < 0);
  const maxAbs = Math.max(1, ...rows.map(r => {
    if (r.status === 'delta') return Math.abs(r.delta ?? 0);
    if (r.status === 'new') return Math.abs(r.after ?? 0);
    if (r.status === 'removed') return Math.abs(r.before ?? 0);
    return 0;
  }));
  const zeroX = hasNeg ? PLOT_X + PLOT_W * 0.45 : PLOT_X;
  const posSpan = PLOT_X + PLOT_W - zeroX;
  const negSpan = zeroX - PLOT_X;

  const notes = [`${series.totalRows} recorded observation(s)`, `${series.changedRows} changed`];
  if (series.unavailableRows) notes.push(`${series.unavailableRows} unavailable (never plotted as zero)`);
  if (series.omittedRows) notes.push(`${series.omittedRows} further row(s) omitted; full data in JSON`);

  return (
    <section className="viz-card" data-viz="metric-deltas" aria-label="Before to after metric deltas">
      <div className="viz-header">
        <h3 className="viz-title">Before → after metric deltas</h3>
        <div className="viz-controls">
          <select
            aria-label="Choose metric chart"
            value={series.metricId}
            onChange={e => setSelectedId(e.target.value)}
          >
            {seriesList.map(s => (
              <option key={s.metricId} value={s.metricId}>
                {s.title} ({s.changedRows} changed · {s.totalRows} obs)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="viz-frame">
        <svg className="viz-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${series.title} bar chart`}>
          <text x={8} y={16} fill="var(--base-text-5)" fontSize={10.5} fontWeight={600}>SUBJECT</text>
          <text x={zeroX} y={16} fill="var(--base-text-5)" fontSize={10.5} textAnchor={hasNeg ? 'middle' : 'start'}>
            {hasNeg ? '− IMPROVED   |   + GREW' : `DELTA / VALUE (${series.unit.toUpperCase()})`}
          </text>
          <text x={W - 8} y={16} fill="var(--base-text-5)" fontSize={10.5} fontWeight={600} textAnchor="end">BEFORE → AFTER</text>
          <line x1={zeroX} y1={TOP - 4} x2={zeroX} y2={H - BOT + 2} stroke="var(--base-line-19)" strokeDasharray="3 3" />

          {rows.map((row, index) => {
            const y = TOP + index * ROW_H;
            const barY = y + 8, barH = 12;
            const readout = row.status === 'unavailable' ? 'Unavailable'
              : row.status === 'new' ? `New · ${row.after}`
              : row.status === 'removed' ? `Removed · ${row.before}`
              : `${row.before} → ${row.after} (${(row.delta ?? 0) > 0 ? '+' : ''}${row.delta ?? 0})`;
            const rColor = row.status === 'delta' && (row.delta ?? 0) > 0 ? 'var(--pink-text-3)'
              : (row.status === 'delta' && (row.delta ?? 0) < 0) || row.status === 'removed' ? 'var(--green-text-2)'
              : row.status === 'new' ? 'var(--violet-text-1)' : 'var(--base-text-5)';

            return (
              <g
                key={`${row.path}:${row.subject}:${index}`}
                className="svg-bar-row"
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${row.subject} in ${row.path}`}
                onClick={() => onSelectFile(row.path, row.line)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectFile(row.path, row.line); } }}
              >
                <title>{`${row.subject} (${row.path}) · before=${shown(row.before)} · after=${shown(row.after)} · status=${row.status}`}</title>
                <rect className="row-hit" x={0} y={y} width={W} height={ROW_H - 2} rx={4} fill={index % 2 ? 'var(--base-bg-41)' : 'transparent'} />
                <text x={8} y={y + 19} fill="var(--base-text-9)" fontSize={11.5} fontFamily="var(--code)">
                  {clip(row.subject, 29)}
                </text>

                {row.status === 'unavailable' ? (
                  <>
                    <rect x={zeroX + 4} y={barY - 1} width={122} height={barH + 2} rx={4} fill="var(--base-bg-29)" stroke="var(--base-line-13)" strokeDasharray="3 2" />
                    <text x={zeroX + 10} y={y + 18} fill="var(--violet-text-1)" fontSize={10}>Unavailable (not 0)</text>
                  </>
                ) : row.status === 'delta' ? (
                  (row.delta ?? 0) > 0 ? (
                    <rect x={zeroX} y={barY} width={Math.max(4, ((row.delta ?? 0) / maxAbs) * posSpan)} height={barH} rx={3} fill="var(--pink-bg-10)" />
                  ) : (row.delta ?? 0) < 0 ? (
                    <rect
                      x={zeroX - Math.max(4, (Math.abs(row.delta ?? 0) / maxAbs) * negSpan)}
                      y={barY}
                      width={Math.max(4, (Math.abs(row.delta ?? 0) / maxAbs) * negSpan)}
                      height={barH}
                      rx={3}
                      fill="var(--green-bg-7)"
                    />
                  ) : (
                    <circle cx={zeroX} cy={barY + barH / 2} r={3.5} fill="var(--base-bg-40)" />
                  )
                ) : row.status === 'new' ? (
                  <rect x={zeroX} y={barY} width={Math.max(4, ((row.after ?? 0) / maxAbs) * posSpan)} height={barH} rx={3} fill="var(--violet-bg-2)" />
                ) : (
                  (() => {
                    const bw = Math.max(4, ((row.before ?? 0) / maxAbs) * (hasNeg ? negSpan : posSpan));
                    return <rect x={hasNeg ? zeroX - bw : zeroX} y={barY} width={bw} height={barH} rx={3} fill="var(--green-bg-7)" />;
                  })()
                )}

                <text x={W - 8} y={y + 19} fill={rColor} fontSize={11} fontFamily="var(--code)" textAnchor="end">
                  {readout}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="viz-caption">{notes.join(' · ')}. Click any row to inspect its source file.</p>
      <details className="signal-details">
        <summary>Metric chart as text ({rows.length} rows)</summary>
        <pre>
          {rows.map(r => `${r.subject} (${r.path}): before=${shown(r.before)} after=${shown(r.after)} delta=${shown(r.delta)} [${r.status}]`).join('\n')}
        </pre>
      </details>
    </section>
  );
}
