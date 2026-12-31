import { useState } from 'react';
import { ASSESSMENT_ITEMS, CATEGORIES } from '../data/assessmentData';
import { AlertTriangleIcon, CategoryIcon, CheckCircleIcon, ClipboardCheckIcon, ShieldCheckIcon } from './Icons';
import { RiskCharts } from './RiskCharts';
import { PersonalizedRecommendations } from './PersonalizedRecommendations';
import { FollowUpChecklist } from './FollowUpChecklist';

export function Dashboard({
  assessment,
  scoreResult,
  onNavigateTab,
  onSelectCategoryInInspector,
  onToggleMitigated,
  onUpdateItem,
  onExportPdf,
  onDownloadReport,
}) {
  const [riskFilter, setRiskFilter] = useState('all');
  const [showAllCompleted, setShowAllCompleted] = useState(false);

  const { overallScore, grade, categoryStats, actionItems, counts, priorityCounts } = scoreResult;
  const totalChecks = ASSESSMENT_ITEMS.length;
  const completedChecksCount = counts.safe + counts.na;
  const completionPct = Math.round((completedChecksCount / totalChecks) * 100);

  const pendingTasks = actionItems.filter((item) => !item.mitigated);
  const identifiedRisks = actionItems.filter((item) => {
    if (item.mitigated) return false;
    if (riskFilter === 'high' || riskFilter === 'medium' || riskFilter === 'low') {
      return item.priorityTier === riskFilter;
    }
    return true;
  });

  const completedItems = ASSESSMENT_ITEMS.filter((item) => {
    const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false };
    return resp.status === 'safe' || resp.status === 'na' || resp.mitigated;
  });

  const categoryNameMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

  return (
    <div className="dashboard-grid">
      {/* Top KPI Row */}
      <section className="dash-kpi-grid" aria-label="Home safety key metrics">
        <article className="card card-pad dash-kpi-card">
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">Home Safety Score</span>
            <span className="kpi-icon" style={{ color: grade.colorToken, background: grade.bgToken }}>
              <ShieldCheckIcon size={16} />
            </span>
          </div>
          <div className="dash-kpi-main">
            <span className="dash-kpi-number mono" style={{ color: grade.colorToken }}>
              {overallScore}
            </span>
            <span className="mono text-muted" style={{ fontSize: '0.9rem' }}>/ 100</span>
          </div>
          <span className="grade-pill" style={{ background: grade.bgToken, color: grade.colorToken, justifySelf: 'start' }}>
            {grade.label}
          </span>
        </article>

        <article className="card card-pad dash-kpi-card">
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">Identified Risks</span>
            <span className="kpi-icon" style={{ color: counts.risk > 0 ? 'var(--risk-critical-text)' : 'var(--risk-low-text)', background: counts.risk > 0 ? 'var(--risk-critical-bg)' : 'var(--risk-low-bg)' }}>
              <AlertTriangleIcon size={16} />
            </span>
          </div>
          <div className="dash-kpi-main">
            <span className="dash-kpi-number mono" style={{ color: counts.risk > 0 ? 'var(--risk-critical)' : 'var(--risk-low)' }}>
              {counts.risk + counts.attention}
            </span>
          </div>
          <div className="dash-kpi-sub">
            {counts.risk} High Risk · {counts.attention} Needs Attention
          </div>
        </article>

        <article className="card card-pad dash-kpi-card">
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">Completed Checks</span>
            <span className="kpi-icon" style={{ color: 'var(--risk-low-text)', background: 'var(--risk-low-bg)' }}>
              <CheckCircleIcon size={16} />
            </span>
          </div>
          <div className="dash-kpi-main">
            <span className="dash-kpi-number mono" style={{ color: 'var(--risk-low)' }}>
              {completedChecksCount}
            </span>
            <span className="mono text-muted" style={{ fontSize: '0.9rem' }}>/ {totalChecks}</span>
          </div>
          <div className="progress-track" style={{ marginTop: '0.25rem' }}>
            <div className="progress-fill" style={{ width: `${completionPct}%`, backgroundColor: 'var(--risk-low)' }} />
          </div>
        </article>

        <article className="card card-pad dash-kpi-card">
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">Pending Tasks</span>
            <span className="kpi-icon" style={{ color: pendingTasks.length > 0 ? 'var(--risk-moderate-text)' : 'var(--risk-low-text)', background: pendingTasks.length > 0 ? 'var(--risk-moderate-bg)' : 'var(--risk-low-bg)' }}>
              <ClipboardCheckIcon size={16} />
            </span>
          </div>
          <div className="dash-kpi-main">
            <span className="dash-kpi-number mono" style={{ color: pendingTasks.length > 0 ? 'var(--risk-moderate)' : 'var(--risk-low)' }}>
              {pendingTasks.length}
            </span>
          </div>
          <div className="dash-kpi-sub">
            {pendingTasks.length === 0
              ? 'All flagged items resolved'
              : `Up to +${Math.round(pendingTasks.reduce((s, t) => s + t.potentialGain, 0))} pts available`}
          </div>
        </article>
      </section>

      {/* Risk Analysis Charts */}
      <RiskCharts
        scoreResult={scoreResult}
        onSelectCategoryInInspector={onSelectCategoryInInspector}
      />

      {/* Personalized Safety Recommendations */}
      <PersonalizedRecommendations
        assessment={assessment}
        scoreResult={scoreResult}
        onToggleMitigated={onToggleMitigated}
        onSelectCategoryInInspector={onSelectCategoryInInspector}
      />

      {/* Prioritized Follow-Up Checklist */}
      <FollowUpChecklist
        followUpChecklist={scoreResult.followUpChecklist}
        onUpdateItem={onUpdateItem}
        onToggleMitigated={onToggleMitigated}
        onSelectCategoryInInspector={onSelectCategoryInInspector}
      />

      {/* Interactive Zone Safety Scores */}
      <section className="card card-pad" aria-label="Zone Safety Scores">
        <div className="dash-section-head">
          <div>
            <h2 className="dash-section-title">Safety Scores by Zone</h2>
            <p className="dash-section-sub">Click any zone to inspect its checklist items directly.</p>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn"
              onClick={onDownloadReport}
            >
              Download Report
            </button>
            <button
              type="button"
              className="btn"
              onClick={onExportPdf}
            >
              Export PDF
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigateTab('inspector')}
            >
              Open Full Inspector
            </button>
          </div>
        </div>

        <div className="dash-zones-grid">
          {categoryStats.map((cat) => {
            const barColor =
              cat.score >= 85
                ? 'var(--risk-low)'
                : cat.score >= 65
                ? 'var(--risk-moderate)'
                : 'var(--risk-critical)';

            return (
              <button
                key={cat.id}
                type="button"
                className="dash-zone-tile"
                onClick={() => onSelectCategoryInInspector(cat.id)}
              >
                <div className="dash-zone-top">
                  <span className="zone-icon" style={{ color: cat.accent, width: '34px', height: '34px' }}>
                    <CategoryIcon id={cat.id} size={18} />
                  </span>
                  <span className="mono" style={{ fontWeight: 700, fontSize: '1.05rem', color: barColor }}>
                    {cat.score}%
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem', textAlign: 'left' }}>{cat.name}</div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${cat.score}%`, backgroundColor: barColor }} />
                </div>
                <div className="dash-zone-meta">
                  <span>{cat.safeCount} safe</span>
                  <span>{cat.riskCount + cat.attentionCount} open</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-column lower dashboard: Identified Risks & Pending Tasks */}
      <div className="dash-split-grid">
        {/* Identified Risks */}
        <section className="card card-pad" aria-label="Identified Risks">
          <div className="dash-section-head">
            <div>
              <h2 className="dash-section-title">Identified Risks</h2>
              <p className="dash-section-sub">Active hazards requiring attention or remediation.</p>
            </div>

            <div className="view-tabs no-print" role="group" aria-label="Filter identified risks by priority">
              <button
                type="button"
                className="view-tab"
                aria-selected={riskFilter === 'all'}
                onClick={() => setRiskFilter('all')}
              >
                All ({pendingTasks.length})
              </button>
              <button
                type="button"
                className="view-tab"
                aria-selected={riskFilter === 'high'}
                onClick={() => setRiskFilter('high')}
              >
                High ({priorityCounts.high})
              </button>
              <button
                type="button"
                className="view-tab"
                aria-selected={riskFilter === 'medium'}
                onClick={() => setRiskFilter('medium')}
              >
                Medium ({priorityCounts.medium})
              </button>
              <button
                type="button"
                className="view-tab"
                aria-selected={riskFilter === 'low'}
                onClick={() => setRiskFilter('low')}
              >
                Low ({priorityCounts.low})
              </button>
            </div>
          </div>

          {identifiedRisks.length === 0 ? (
            <div className="dash-empty">
              No active risks in this priority tier.
            </div>
          ) : (
            <div className="dash-list">
              {identifiedRisks.map((item) => {
                const tierClass =
                  item.priorityTier === 'high'
                    ? 'critical'
                    : item.priorityTier === 'medium'
                    ? 'medium'
                    : 'low';
                return (
                  <div key={item.id} className="dash-list-row">
                    <div style={{ display: 'grid', gap: '0.25rem', flex: 1 }}>
                      <div className="item-title-row">
                        <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.title}</span>
                        <span className={`badge badge-${tierClass}`}>
                          {item.priorityLabel}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {categoryNameMap[item.categoryId]} · Risk Score {item.priorityScore} · {item.effort}
                      </span>
                    </div>
                  <div className="no-print" style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                      onClick={() => onUpdateItem(item.id, { status: 'safe', mitigated: false })}
                      title="Mark this item as Safe"
                    >
                      Mark Safe
                    </button>
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                      onClick={() => onSelectCategoryInInspector(item.categoryId)}
                    >
                      Inspect
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Pending Tasks */}
        <section className="card card-pad" aria-label="Pending Tasks">
          <div className="dash-section-head">
            <div>
              <h2 className="dash-section-title">Pending Tasks</h2>
              <p className="dash-section-sub">Check off tasks as you complete them to boost your score.</p>
            </div>
            <button
              type="button"
              className="btn no-print"
              onClick={() => onNavigateTab('actions')}
            >
              Full Roadmap
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="dash-empty">
              All pending tasks are completed!
            </div>
          ) : (
            <div className="dash-list">
              {pendingTasks.slice(0, 6).map((task) => (
                <label key={task.id} className="dash-task-row">
                  <input
                    type="checkbox"
                    className="action-checkbox"
                    checked={false}
                    onChange={() => onToggleMitigated(task.id, true)}
                  />
                  <div style={{ display: 'grid', gap: '0.2rem', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{task.title}</span>
                      <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--brand-soft-text)', fontWeight: 600 }}>
                        +{task.potentialGain} pts
                      </span>
                    </div>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {task.remediation}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Completed Checks */}
      <section className="card card-pad" aria-label="Completed Checks">
        <div className="dash-section-head">
          <div>
            <h2 className="dash-section-title">Completed Checks ({completedItems.length})</h2>
            <p className="dash-section-sub">
              Safeguards verified as Safe, Mitigated, or Not Applicable.
            </p>
          </div>
          {completedItems.length > 6 && (
            <button
              type="button"
              className="btn no-print"
              onClick={() => setShowAllCompleted((v) => !v)}
            >
              {showAllCompleted ? 'Show Less' : `Show All (${completedItems.length})`}
            </button>
          )}
        </div>

        <div className="dash-completed-grid">
          {(showAllCompleted ? completedItems : completedItems.slice(0, 6)).map((item) => {
            const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false, note: '' };
            const statusLabel = resp.mitigated
              ? 'Mitigated'
              : resp.status === 'na'
              ? 'N/A'
              : 'Safe';

            return (
              <div key={item.id} className="dash-completed-pill">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{item.title}</span>
                  <span
                    className="badge"
                    style={{
                      background: resp.status === 'na' ? 'var(--bg-hover)' : 'var(--risk-low-bg)',
                      color: resp.status === 'na' ? 'var(--text-muted)' : 'var(--risk-low-text)',
                    }}
                  >
                    {statusLabel}
                  </span>
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {categoryNameMap[item.categoryId]}
                  {resp.note ? ` · ${resp.note}` : ''}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
