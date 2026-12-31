import { useState } from 'react';
import { CATEGORIES } from '../data/assessmentData';
import { CheckCircleIcon, ClipboardCheckIcon } from './Icons';

export function FollowUpChecklist({
  followUpChecklist = [],
  onUpdateItem,
  onToggleMitigated,
  onSelectCategoryInInspector,
}) {
  const [filter, setFilter] = useState('all');

  const categoryNameMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

  const unsafeCount = followUpChecklist.filter((i) => i.followUpType === 'unsafe').length;
  const incompleteCount = followUpChecklist.filter((i) => i.followUpType === 'incomplete').length;

  const visibleItems = followUpChecklist.filter((item) => {
    if (filter === 'unsafe') return item.followUpType === 'unsafe';
    if (filter === 'incomplete') return item.followUpType === 'incomplete';
    return true;
  });

  return (
    <section className="card card-pad" aria-label="Prioritized Follow-Up Checklist" style={{ display: 'grid', gap: '1rem' }}>
      <div className="dash-section-head" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="kpi-icon" style={{ background: 'var(--risk-moderate-bg)', color: 'var(--risk-moderate-text)' }}>
            <ClipboardCheckIcon size={17} />
          </span>
          <div>
            <h2 className="dash-section-title">Prioritized Follow-Up Checklist</h2>
            <p className="dash-section-sub">
              Automatically generated from {unsafeCount} unsafe and {incompleteCount} incomplete assessment response{incompleteCount === 1 ? '' : 's'}.
            </p>
          </div>
        </div>

        <div className="view-tabs no-print" role="group" aria-label="Filter follow-up checklist">
          <button
            type="button"
            className="view-tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All ({followUpChecklist.length})
          </button>
          <button
            type="button"
            className="view-tab"
            aria-selected={filter === 'unsafe'}
            onClick={() => setFilter('unsafe')}
          >
            Unsafe ({unsafeCount})
          </button>
          <button
            type="button"
            className="view-tab"
            aria-selected={filter === 'incomplete'}
            onClick={() => setFilter('incomplete')}
          >
            Incomplete ({incompleteCount})
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="dash-empty" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <CheckCircleIcon size={18} />
          <span>All assessment items are verified and safe—no follow-up actions pending!</span>
        </div>
      ) : (
        <div className="dash-list">
          {visibleItems.map((item, idx) => {
            const isIncomplete = item.followUpType === 'incomplete';
            const tierClass =
              item.priorityTier === 'high'
                ? 'critical'
                : item.priorityTier === 'medium'
                ? 'medium'
                : 'low';

            return (
              <div
                key={item.id}
                className="dash-list-row"
                style={{
                  borderLeft: `4px solid ${
                    isIncomplete
                      ? 'var(--border-strong)'
                      : item.rawStatus === 'risk'
                      ? 'var(--risk-critical)'
                      : 'var(--risk-moderate)'
                  }`,
                }}
              >
                <div style={{ display: 'grid', gap: '0.3rem', flex: 1 }}>
                  <div className="item-title-row">
                    <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                      #{idx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.title}</span>
                    <span className={`badge badge-${tierClass}`}>{item.priorityLabel}</span>
                    {isIncomplete ? (
                      <span className="badge badge-low">Incomplete · Unchecked</span>
                    ) : (
                      <span className={`badge badge-${item.rawStatus === 'risk' ? 'critical' : 'medium'}`}>
                        {item.rawStatus === 'risk' ? 'Unsafe: High Risk' : 'Unsafe: Attention'}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {isIncomplete ? item.description : item.remediation}
                  </p>

                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {categoryNameMap[item.categoryId]} · Priority Score {item.priorityScore} · {item.effort}
                  </span>
                </div>

                <div className="no-print" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {isIncomplete ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '0.34rem 0.65rem', fontSize: '0.76rem' }}
                        onClick={() => onUpdateItem(item.id, { status: 'safe', mitigated: false })}
                      >
                        Mark Safe
                      </button>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '0.34rem 0.65rem', fontSize: '0.76rem' }}
                        onClick={() => onUpdateItem(item.id, { status: 'risk', mitigated: false })}
                      >
                        Flag Risk
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '0.34rem 0.65rem', fontSize: '0.76rem' }}
                      onClick={() => onToggleMitigated(item.id, true)}
                    >
                      Mark Mitigated
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '0.34rem 0.65rem', fontSize: '0.76rem' }}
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
  );
}
