import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildHeroModel, titleCase } from './visualModels';

export function SummaryHero({ snapshot }: { snapshot: ReviewDisplay }) {
  const hero = buildHeroModel(snapshot);
  const completedChecks = hero.checkBuckets.find(b => b.key === 'completed')?.count ?? 0;
  const skippedChecks = hero.checkBuckets.find(b => b.key === 'skipped')?.count ?? 0;
  const errorChecks = hero.checkBuckets.find(b => b.key === 'error')?.count ?? 0;
  const totalChecks = completedChecks + skippedChecks + errorChecks;

  const critMet = hero.criterionBuckets.find(b => b.key === 'met')?.count ?? 0;
  const critUnmet = hero.criterionBuckets.find(b => b.key === 'unmet')?.count ?? 0;
  const critPending = hero.criterionBuckets.find(b => b.key === 'unknown')?.count ?? 0;
  const totalCriteria = critMet + critUnmet + critPending;

  const riskTone = hero.riskRating === 'high' || hero.riskRating === 'critical' ? 'danger'
    : hero.riskRating === 'medium' ? 'amber'
    : hero.riskRating === 'low' ? 'green' : 'muted';

  const critTone = critUnmet > 0 ? 'danger'
    : totalCriteria > 0 && critMet === totalCriteria ? 'green'
    : totalCriteria > 0 ? 'amber' : 'muted';

  const critText = totalCriteria === 0
    ? 'None declared'
    : critUnmet > 0
      ? `${critUnmet} of ${totalCriteria} unmet`
      : critMet === totalCriteria
        ? `${critMet} of ${totalCriteria} met`
        : `${critMet} of ${totalCriteria} met`;

  const findTone = hero.findingsTotal > 0 ? 'danger' : 'ink';
  const unresolvedTone = hero.unresolvedReferences && hero.unresolvedReferences > 0 ? 'amber' : 'ink';

  const runPct = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;
  const skipPct = totalChecks > 0 ? Math.round((skippedChecks / totalChecks) * 100) : 0;
  const errPct = totalChecks > 0 ? Math.max(0, 100 - runPct - skipPct) : 0;

  const u = hero.unsupportedLanguages;
  const uListed = u ? u.samplePaths.join(', ') : '';
  const uExtra = u && u.omittedPaths > 0 ? ` (+${u.omittedPaths} more)` : '';

  return (
    <section className="summary-hero" data-viz="summary-hero" aria-label="Review summary KPIs">
      <div className="review-kpi-strip">
        <div className="review-kpi-cell">
          <span className="review-kpi-label">Risk</span>
          <div className="review-kpi-row">
            <strong className={`review-kpi-val is-${riskTone}`}>
              {hero.riskRating ? titleCase(hero.riskRating) : 'Unavailable'}
            </strong>
            {hero.riskCoverage && (
              <span className="review-kpi-sub">· {hero.riskCoverage}</span>
            )}
          </div>
        </div>

        <div className="review-kpi-cell">
          <span className="review-kpi-label">Acceptance criteria</span>
          <div className="review-kpi-row">
            <strong className={`review-kpi-val is-${critTone}`}>{critText}</strong>
            {critPending > 0 && critUnmet === 0 && (
              <span className="review-kpi-sub">· {critPending} pending</span>
            )}
          </div>
        </div>

        <div className="review-kpi-cell">
          <span className="review-kpi-label">Audit coverage</span>
          <div className="review-kpi-row">
            <strong className="review-kpi-val is-ink">
              {totalChecks > 0 ? `${completedChecks} of ${totalChecks}` : '0 checks'}
            </strong>
            {totalChecks > 0 && (
              <span className="review-kpi-sub">
                run{skippedChecks > 0 ? ` · ${skippedChecks} skipped` : ''}{errorChecks > 0 ? ` · ${errorChecks} err` : ''}
              </span>
            )}
          </div>
          {totalChecks > 0 && (
            <div
              className="kpi-coverage-bar"
              role="img"
              aria-label={`Audit coverage: ${completedChecks} completed, ${skippedChecks} skipped, ${errorChecks} errors`}
            >
              {completedChecks > 0 && <span className="kpi-cov-run" style={{ width: `${runPct}%` }} />}
              {skippedChecks > 0 && <span className="kpi-cov-skip" style={{ width: `${skipPct}%` }} />}
              {errorChecks > 0 && <span className="kpi-cov-err" style={{ width: `${errPct}%` }} />}
            </div>
          )}
        </div>

        <div className="review-kpi-cell">
          <span className="review-kpi-label">Findings</span>
          <div className="review-kpi-row">
            <strong className={`review-kpi-val is-${findTone}`}>{hero.findingsTotal}</strong>
            <span className="review-kpi-sub">
              across {hero.filesCount} {hero.filesCount === 1 ? 'file' : 'files'}
            </span>
          </div>
        </div>

        <div className="review-kpi-cell">
          <span className="review-kpi-label">Unresolved expressions</span>
          <div className="review-kpi-row">
            <strong className={`review-kpi-val is-${unresolvedTone}`}>
              {hero.unresolvedReferences !== undefined ? hero.unresolvedReferences : '—'}
            </strong>
          </div>
        </div>
      </div>

      {u && u.filesCount > 0 && (
        <article className="verify-card amber" data-viz="unsupported-language-notice">
          <div className="verify-body">
            <div className="verify-head">
              <span className="verify-tag">UNSUPPORTED LANGUAGE</span>
              <span className="badge medium" data-badge="unsupported-language">
                {u.filesCount} {u.filesCount === 1 ? 'code file' : 'code files'}{u.extensions.length ? ` · ${u.extensions.join(', ')}` : ''}
              </span>
            </div>
            <div className="verify-title">
              No registered grammar covers these touched code files — AST metrics, anti-slop rules and call-flow blast radius are skipped for them.
            </div>
            <p className="verify-detail">
              Skipped code paths: {uListed}{uExtra}. Skipped checks are explicit coverage gaps, not a clean-code verdict.
            </p>
          </div>
        </article>
      )}
    </section>
  );
}
