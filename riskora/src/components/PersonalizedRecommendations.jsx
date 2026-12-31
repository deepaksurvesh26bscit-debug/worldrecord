import { useState } from 'react';
import { CATEGORIES } from '../data/assessmentData';
import { generatePersonalizedRecommendations } from '../utils/scoring';
import { CheckCircleIcon, ShieldCheckIcon } from './Icons';

export function PersonalizedRecommendations({
  assessment,
  scoreResult,
  onToggleMitigated,
  onSelectCategoryInInspector,
}) {
  const [timeframeFilter, setTimeframeFilter] = useState('all');

  const recommendations = generatePersonalizedRecommendations(assessment, scoreResult);
  const categoryNameMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

  const filtered = recommendations.filter((rec) => {
    if (timeframeFilter === 'immediate') return rec.timeframe.startsWith('Immediate');
    if (timeframeFilter === 'week') return rec.timeframe === 'This Week';
    if (timeframeFilter === 'month') return rec.timeframe === 'This Month';
    return true;
  });

  return (
    <section className="card card-pad" aria-label="Personalized Safety Recommendations">
      <div className="dash-section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="kpi-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-soft-text)' }}>
            <ShieldCheckIcon size={17} />
          </span>
          <div>
            <h2 className="dash-section-title">Personalized Safety Recommendations</h2>
            <p className="dash-section-sub">
              Tailored guidance generated from your assessment answers, identified risks, and household profile.
            </p>
          </div>
        </div>

        <div className="view-tabs no-print" role="group" aria-label="Filter recommendations by timeframe">
          <button
            type="button"
            className="view-tab"
            aria-selected={timeframeFilter === 'all'}
            onClick={() => setTimeframeFilter('all')}
          >
            All ({recommendations.length})
          </button>
          <button
            type="button"
            className="view-tab"
            aria-selected={timeframeFilter === 'immediate'}
            onClick={() => setTimeframeFilter('immediate')}
          >
            Immediate
          </button>
          <button
            type="button"
            className="view-tab"
            aria-selected={timeframeFilter === 'week'}
            onClick={() => setTimeframeFilter('week')}
          >
            This Week
          </button>
          <button
            type="button"
            className="view-tab"
            aria-selected={timeframeFilter === 'month'}
            onClick={() => setTimeframeFilter('month')}
          >
            This Month
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="dash-empty" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <CheckCircleIcon size={18} />
          <span>No recommendations in this timeframe. Your home safety posture looks strong!</span>
        </div>
      ) : (
        <div className="rec-grid">
          {filtered.map((rec) => {
            const tierClass =
              rec.priorityTier === 'high'
                ? 'critical'
                : rec.priorityTier === 'medium'
                ? 'medium'
                : 'low';
            const isItemBacked = rec.potentialGain > 0;

            return (
              <article key={rec.id} className="rec-card">
                <div className="item-header">
                  <div className="item-title-row">
                    <span className={`badge badge-${tierClass}`}>{rec.priorityLabel}</span>
                    <span className="badge badge-low">{rec.timeframe}</span>
                    <span className="badge badge-low">{categoryNameMap[rec.categoryId]}</span>
                  </div>
                  {isItemBacked && (
                    <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-soft-text)' }}>
                      +{rec.potentialGain} pts
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: '0.96rem', fontWeight: 700 }}>{rec.title}</h3>

                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-secondary)' }}>Why:</strong> {rec.why}
                </p>

                <div className="item-remediation" style={{ padding: '0.55rem 0.75rem' }}>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '0.8rem' }}>Recommended Action</strong>
                  <span>{rec.action}</span>
                </div>

                <div className="item-meta-row">
                  <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {rec.effort} · Est. {rec.estimatedCost}
                  </span>

                  <div className="no-print" style={{ display: 'flex', gap: '0.4rem' }}>
                    {isItemBacked && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                        onClick={() => onToggleMitigated(rec.itemId, true)}
                      >
                        Mark Resolved
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                      onClick={() => onSelectCategoryInInspector(rec.categoryId)}
                    >
                      Inspect Zone
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
