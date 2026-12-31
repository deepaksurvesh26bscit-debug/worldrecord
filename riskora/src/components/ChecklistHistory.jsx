import { useState } from 'react';
import { ASSESSMENT_ITEMS, PROPERTY_TYPES } from '../data/assessmentData';
import { calculateAssessmentScore, getRiskGrade } from '../utils/scoring';
import { HistoryIcon } from './Icons';

export function ChecklistHistory({
  assessments,
  activeId,
  snapshots,
  onSelectAssessment,
  onSaveSnapshot,
  onDuplicateAssessment,
  onDeleteAssessment,
}) {
  const [riskFilter, setRiskFilter] = useState('all');

  const activeAssessment = assessments.find((a) => a.id === activeId) || assessments[0];
  const propTypeMap = Object.fromEntries(PROPERTY_TYPES.map((p) => [p.id, p.label]));

  const filteredSnapshots = snapshots.filter((snap) => {
    if (riskFilter === 'all') return true;
    const grade = getRiskGrade(snap.score);
    if (riskFilter === 'low') return grade.label === 'Low Risk';
    if (riskFilter === 'moderate') return grade.label === 'Moderate Risk';
    if (riskFilter === 'elevated') {
      return grade.label === 'Elevated Risk' || grade.label === 'Critical Risk';
    }
    return true;
  });

  return (
    <div className="dashboard-grid">
      {/* Header */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="kpi-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-soft-text)' }}>
            <HistoryIcon size={18} />
          </span>
          <div>
            <h2 className="dash-section-title">Assessment History</h2>
            <p className="dash-section-sub">
              Review previous assessments, completion dates, safety scores, and risk levels over time.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary no-print"
          onClick={onSaveSnapshot}
        >
          Record Assessment Snapshot
        </button>
      </section>

      {/* Previous & Saved Property Assessments */}
      <section className="card card-pad" aria-label="Saved Property Assessments">
        <div className="dash-section-head">
          <div>
            <h3 className="dash-section-title">Property Assessments ({assessments.length})</h3>
            <p className="dash-section-sub">Current status, completion date, and risk level for each property.</p>
          </div>
        </div>

        <div className="dash-list">
          {assessments.map((prop) => {
            const result = calculateAssessmentScore(prop);
            const isActive = prop.id === activeId;
            const totalItems = ASSESSMENT_ITEMS.length;
            const checkedCount =
              result.counts.safe +
              result.counts.na +
              result.counts.risk +
              result.counts.attention;
            const completionPct = Math.round((checkedCount / totalItems) * 100);

            return (
              <div
                key={prop.id}
                className="dash-list-row"
                style={isActive ? { borderColor: 'var(--brand-primary)', background: 'var(--bg-surface)' } : undefined}
              >
                <div style={{ display: 'grid', gap: '0.28rem', flex: 1 }}>
                  <div className="item-title-row">
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{prop.name}</span>
                    {isActive && <span className="badge badge-hazard">Active</span>}
                    <span
                      className="badge"
                      style={{ background: result.grade.bgToken, color: result.grade.colorToken }}
                    >
                      {result.overallScore}/100 · {result.grade.label}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {propTypeMap[prop.propertyType] || 'Property'} · Completion: {completionPct}% · Last updated{' '}
                    {new Date(prop.updatedAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <div className="no-print" style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {!isActive && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '0.38rem 0.75rem', fontSize: '0.8rem' }}
                      onClick={() => onSelectAssessment(prop.id)}
                    >
                      Load
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '0.38rem 0.75rem', fontSize: '0.8rem' }}
                    onClick={() => onDuplicateAssessment(prop.id)}
                  >
                    Duplicate
                  </button>
                  {assessments.length > 1 && (
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '0.38rem 0.75rem', fontSize: '0.8rem', color: 'var(--risk-critical-text)' }}
                      onClick={() => onDeleteAssessment(prop.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Previous Assessment Runs / Timeline */}
      <section className="card card-pad" aria-label="Previous Assessment History Timeline">
        <div className="dash-section-head">
          <div>
            <h3 className="dash-section-title">Previous Assessment Log ({snapshots.length})</h3>
            <p className="dash-section-sub">
              Historical completion dates and risk levels recorded for {activeAssessment.name}.
            </p>
          </div>

          <div className="view-tabs no-print" role="group" aria-label="Filter history by risk level">
            <button
              type="button"
              className="view-tab"
              aria-selected={riskFilter === 'all'}
              onClick={() => setRiskFilter('all')}
            >
              All
            </button>
            <button
              type="button"
              className="view-tab"
              aria-selected={riskFilter === 'low'}
              onClick={() => setRiskFilter('low')}
            >
              Low Risk
            </button>
            <button
              type="button"
              className="view-tab"
              aria-selected={riskFilter === 'moderate'}
              onClick={() => setRiskFilter('moderate')}
            >
              Moderate
            </button>
            <button
              type="button"
              className="view-tab"
              aria-selected={riskFilter === 'elevated'}
              onClick={() => setRiskFilter('elevated')}
            >
              Elevated / Critical
            </button>
          </div>
        </div>

        {filteredSnapshots.length === 0 ? (
          <div className="dash-empty">
            No assessment records match this risk level. Click “Record Assessment Snapshot” above to log one now.
          </div>
        ) : (
          <div className="dash-list">
            {filteredSnapshots.map((snap) => {
              const grade = getRiskGrade(snap.score);
              return (
                <div key={snap.id} className="dash-list-row">
                  <div style={{ display: 'grid', gap: '0.25rem', flex: 1 }}>
                    <div className="item-title-row">
                      <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{snap.propertyName}</span>
                      <span
                        className="badge"
                        style={{ background: grade.bgToken, color: grade.colorToken }}
                      >
                        {snap.riskLabel || grade.label}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Completed{' '}
                      {new Date(snap.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      at{' '}
                      {new Date(snap.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · {snap.safeCount} safe · {snap.openCount} open
                      {snap.completionPct !== undefined ? ` · ${snap.completionPct}% complete` : ''}
                    </span>
                  </div>
                  <span
                    className="mono"
                    style={{ fontWeight: 700, fontSize: '1.05rem', color: grade.colorToken }}
                  >
                    {snap.score} / 100
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
