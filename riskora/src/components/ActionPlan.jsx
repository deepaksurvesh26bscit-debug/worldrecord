import { CATEGORIES } from '../data/assessmentData';

export function ActionPlan({ actionItems, onToggleMitigated }) {
  const categoryNameMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
  const remaining = actionItems.filter((i) => !i.mitigated);
  const completed = actionItems.filter((i) => i.mitigated);
  const highCount = remaining.filter((i) => i.priorityTier === 'high').length;
  const mediumCount = remaining.filter((i) => i.priorityTier === 'medium').length;
  const lowCount = remaining.filter((i) => i.priorityTier === 'low').length;

  if (actionItems.length === 0) {
    return (
      <section className="card card-pad" style={{ textAlign: 'center', display: 'grid', gap: '0.5rem' }}>
        <h2 style={{ fontSize: '1.15rem' }}>Zero Open Hazards</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Every inspected item is marked Safe or Not Applicable. Keep up routine seasonal checks!
        </p>
      </section>
    );
  }

  return (
    <section style={{ display: 'grid', gap: '1rem' }}>
      <div className="card card-pad" style={{ display: 'grid', gap: '0.9rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Priority Mitigation Roadmap</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Categorized into High, Medium, and Low priority by severity, regional hazards, and household profile.
            </p>
          </div>
          <div className="mono" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
            {completed.length} / {actionItems.length} Resolved
          </div>
        </div>

        <div className="kpi-strip">
          <div className="kpi-box">
            <div className="kpi-val" style={{ color: 'var(--risk-critical)' }}>{highCount}</div>
            <div className="kpi-lbl">High Priority</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-val" style={{ color: 'var(--risk-moderate)' }}>{mediumCount}</div>
            <div className="kpi-lbl">Medium Priority</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-val" style={{ color: 'var(--text-muted)' }}>{lowCount}</div>
            <div className="kpi-lbl">Low Priority</div>
          </div>
        </div>
      </div>

      <div className="items-stack">
        {actionItems.map((item) => {
          const tierClass =
            item.priorityTier === 'high'
              ? 'critical'
              : item.priorityTier === 'medium'
              ? 'medium'
              : 'low';
          return (
          <div
            key={item.id}
            className="action-card"
            data-mitigated={item.mitigated}
          >
            <label className="action-check-label">
              <input
                type="checkbox"
                className="action-checkbox"
                checked={item.mitigated}
                onChange={(e) => onToggleMitigated(item.id, e.target.checked)}
              />
              <div style={{ flex: 1, display: 'grid', gap: '0.35rem' }}>
                <div className="item-header">
                  <div className="item-title-row">
                    <span
                      style={{
                        fontWeight: 600,
                        textDecoration: item.mitigated ? 'line-through' : 'none',
                      }}
                    >
                      {item.title}
                    </span>
                    <span className={`badge badge-${tierClass}`}>
                      {item.priorityLabel}
                    </span>
                    <span className="badge badge-low">{categoryNameMap[item.categoryId]}</span>
                  </div>
                  <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--brand-soft-text)', fontWeight: 600 }}>
                    +{item.potentialGain} pts · Score {item.priorityScore}
                  </span>
                </div>

                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {item.remediation}
                </p>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <span>Effort: {item.effort}</span>
                  <span>Est. Cost: {item.estimatedCost}</span>
                  {item.priorityReasons?.length > 0 && (
                    <span>Drivers: {item.priorityReasons.join(', ')}</span>
                  )}
                  {item.note && <span>Note: “{item.note}”</span>}
                </div>
              </div>
            </label>
          </div>
          );
        })}
      </div>

      {remaining.length === 0 && (
        <div className="card card-pad" style={{ borderColor: 'var(--risk-low)', background: 'var(--risk-low-bg)', color: 'var(--risk-low-text)' }}>
          All flagged hazards have been marked as mitigated! Your live safety score reflects these improvements.
        </div>
      )}
    </section>
  );
}
