import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildRiskGaugesModel } from './visualModels';

export function RiskGauges({ snapshot }: { snapshot: ReviewDisplay }) {
  const model = buildRiskGaugesModel(snapshot);
  if (!model || !model.gauges.length) return null;

  const highCount = model.gauges.filter(g => g.status === 'high').length;
  const modCount = model.gauges.filter(g => g.status === 'medium').length;
  const lowCount = model.gauges.filter(g => g.status === 'low').length;
  const unavailCount = model.gauges.filter(g => g.status === 'unavailable').length;

  const summaryParts = [
    `${highCount} over high`,
    `${modCount} at moderate`,
    `${lowCount} below`,
  ];
  if (unavailCount > 0) summaryParts.push(`${unavailCount} unavailable`);

  return (
    <section className="ov-card risk-policy-card" data-viz="risk-gauges" aria-label="Risk policy threshold gauges">
      <div className="ov-card-head">
        <div>
          <span className="ov-kicker">Risk policy · profile {model.profileName}</span>
          <h2 className="ov-headline">{summaryParts.join(', ')}.</h2>
        </div>
        <div className="risk-legend">
          <span className="risk-legend-item"><span className="risk-tick is-amber" />Moderate threshold</span>
          <span className="risk-legend-item"><span className="risk-tick is-danger" />High threshold</span>
        </div>
      </div>

      <div className="gauge-grid">
        {model.gauges.map(g => {
          const isUnavail = g.value === undefined;
          const W = 280, H = 20, Y = 8, BH = 4;
          const scaleMax = Math.max(1, g.value ?? 0, g.moderate ?? 0, g.high ?? 0) * 1.15;
          const xOf = (v: number) => Math.min(W - 2, Math.max(2, (v / scaleMax) * (W - 4) + 2));
          const mx = g.moderate !== undefined ? xOf(g.moderate) : undefined;
          const hx = g.high !== undefined ? xOf(g.high) : undefined;
          const fill = g.status === 'high' ? '#ff3b30' : g.status === 'medium' ? '#f59e0b' : '#4ade80';
          const bw = isUnavail ? 0 : g.value === 0 ? 4 : Math.max(6, xOf(g.value!) - 2);
          const thresholds: string[] = [];
          if (g.moderate !== undefined) thresholds.push(`moderate ≥${g.moderate}`);
          if (g.high !== undefined) thresholds.push(`high ≥${g.high}`);

          const statusLabel = g.status === 'high' ? 'HIGH'
            : g.status === 'medium' ? 'MODERATE'
            : g.status === 'low' ? 'BELOW'
            : 'UNAVAILABLE';
          const pillTone = g.status === 'high' ? 'is-danger'
            : g.status === 'medium' ? 'is-amber'
            : g.status === 'low' ? 'is-green'
            : 'is-muted';

          return (
            <article className="gauge-card" key={g.id}>
              <div className="gauge-top">
                <span className="gauge-label">{g.label}</span>
                <span className={`gauge-status-pill ${pillTone}`}>{statusLabel}</span>
              </div>

              <div className="gauge-val-row">
                {isUnavail ? (
                  <strong className="gauge-big-val is-unavail">Unavailable</strong>
                ) : (
                  <>
                    <strong className="gauge-big-val">{g.value}</strong>
                    <span className="gauge-unit">{g.unit}</span>
                  </>
                )}
              </div>

              <svg className="viz-svg gauge-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${g.label}: ${isUnavail ? 'Unavailable' : `${g.value} ${g.unit}`}`}>
                <rect x={2} y={Y} width={W - 4} height={BH} rx={2} fill="#1d163c" />
                {!isUnavail && (
                  <rect x={2} y={Y} width={bw} height={BH} rx={2} fill={fill} />
                )}
                {mx !== undefined && (
                  <line x1={mx} y1={3} x2={mx} y2={H - 3} stroke="#f59e0b" strokeWidth={1.6} />
                )}
                {hx !== undefined && (
                  <line x1={hx} y1={3} x2={hx} y2={H - 3} stroke="#ff4ea8" strokeWidth={1.6} />
                )}
              </svg>

              {thresholds.length > 0 && (
                <p className="gauge-thresholds">{thresholds.join(' · ')}</p>
              )}
              <p className="gauge-note">{g.note}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
