import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildRiskGaugesModel, buildRiskReasonsModel, bulletGeometry, sortGaugesForReview, type RiskReason } from './visualModels';

type Props = { snapshot: ReviewDisplay; onOpenTab?: (tab: NonNullable<RiskReason['tab']>) => void };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Why the rating is what it is (the triggered rules), beside the measures drawn against the policy on one shared frame. */
export function RiskGauges({ snapshot, onOpenTab }: Props) {
  const model = buildRiskGaugesModel(snapshot);
  if (!model || !model.gauges.length) return null;
  const reasons = buildRiskReasonsModel(snapshot);
  const gauges = sortGaugesForReview(model.gauges);

  const highCount = gauges.filter(g => g.status === 'high').length;
  const modCount = gauges.filter(g => g.status === 'medium').length;
  const lowCount = gauges.filter(g => g.status === 'low').length;
  const unavailCount = gauges.filter(g => g.status === 'unavailable').length;
  const summaryParts = [`${highCount} over high`, `${modCount} at moderate`, `${lowCount} below`];
  if (unavailCount > 0) summaryParts.push(`${unavailCount} unavailable`);

  const rating = (snapshot.risk?.rating || '').trim().toLowerCase();
  const ratingTone = rating === 'high' || rating === 'critical' ? 'is-danger' : rating === 'medium' ? 'is-amber' : rating === 'low' ? 'is-green' : '';
  const ratingLabel = rating ? `${rating[0].toUpperCase()}${rating.slice(1)}` : '';

  return (
    <section className="ov-card risk-policy-card" data-viz="risk-gauges" aria-label="Risk policy">
      <div className="ov-card-head">
        <div>
          <span className="ov-kicker">Risk policy<span className="risk-profile">{model.profileName} profile</span></span>
          <h2 className="ov-headline">
            {ratingLabel && <><span className={`risk-rating ${ratingTone}`}>{ratingLabel}</span> review risk. </>}
            {reasons.length > 0 && `${plural(reasons.length, 'rule', 'rules')} triggered, `}{summaryParts.join(', ')}.
          </h2>
        </div>
        <div className="risk-legend" aria-hidden="true">
          <span className="risk-legend-item"><span className="risk-zone is-below" />Below</span>
          <span className="risk-legend-item"><span className="risk-zone is-moderate" />Moderate</span>
          <span className="risk-legend-item"><span className="risk-zone is-high" />High</span>
        </div>
      </div>

      <div className="risk-body">
        <div className="risk-why">
          <h3 className="risk-col-kicker">{ratingLabel ? `Why ${ratingLabel.toLowerCase()}` : 'Triggered rules'}</h3>
          {reasons.length === 0 && <p className="risk-none">The backend reported no triggered risk rule.</p>}
          {reasons.map((reason, index) => (
            <article className="risk-reason" key={`${reason.id}-${index}`} data-rule={reason.id}>
              <span className={`risk-reason-num ${reason.level === 'high' || reason.level === 'critical' ? 'is-danger' : reason.level === 'medium' ? 'is-amber' : 'is-muted'}`} aria-hidden="true">{index + 1}</span>
              <div className="risk-reason-body">
                <strong className="risk-reason-title">{reason.title}</strong>
                <p className="risk-reason-text">{reason.reason}</p>
                {reason.specifics && <p className="risk-reason-specifics">{reason.specifics}</p>}
                {reason.tab && reason.action && onOpenTab && (
                  <button type="button" className="risk-reason-link" onClick={() => onOpenTab(reason.tab!)}>{reason.action}</button>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="risk-measures">
          <div className="risk-row risk-row-head">
            <h3 className="risk-col-kicker">Measured against the policy</h3>
            <div className="risk-lines" aria-hidden="true">
              <span style={{ left: '40%' }}>Moderate</span>
              <span style={{ left: '80%' }}>High</span>
            </div>
          </div>
          {gauges.map(g => {
            const geo = bulletGeometry(g);
            const isUnavail = g.value === undefined;
            const tone = g.status === 'high' ? 'is-danger' : g.status === 'medium' ? 'is-amber' : g.status === 'low' ? 'is-green' : 'is-muted';
            const statusLabel = g.status === 'high' ? 'High' : g.status === 'medium' ? 'Moderate' : g.status === 'low' ? 'Below' : 'Unavailable';
            return (
              <article className="risk-row" key={g.id} data-gauge={g.id}>
                <div className="risk-row-name">
                  <strong>{g.label}</strong>
                  <span>{g.note}</span>
                </div>
                <div className="bullet" role="img" aria-label={`${g.label}: ${isUnavail ? 'unavailable' : `${g.value} ${g.unit}, ${statusLabel.toLowerCase()}`}`}>
                  <span className="bullet-zone is-below" style={{ left: 0, width: `${geo.below}%` }} />
                  {geo.moderate > 0 && <span className="bullet-zone is-moderate" style={{ left: `${geo.below}%`, width: `${geo.moderate}%` }} />}
                  {geo.high > 0 && <span className="bullet-zone is-high" style={{ left: `${geo.below + geo.moderate}%`, width: `${geo.high}%` }} />}
                  {geo.position !== undefined && <>
                    <span className={`bullet-fill ${tone}`} style={{ width: `${geo.position}%` }} />
                    <span className={`bullet-marker ${tone}`} style={{ left: `${geo.position}%` }} />
                  </>}
                  {geo.labels.map(label => <span className="bullet-label" key={label.at} style={{ left: `${label.at}%` }}>{label.text}</span>)}
                </div>
                <div className="risk-row-value">
                  {isUnavail ? <span className="risk-unavail">Unavailable</span> : <><strong className={g.status === 'medium' ? 'is-amber' : g.status === 'high' ? 'is-danger' : ''}>{g.value}</strong><span>{g.value === 1 ? g.unit.replace(/s$/, '') : g.unit}</span></>}
                </div>
                <span className={`gauge-status-pill ${tone}`}>{statusLabel}</span>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
