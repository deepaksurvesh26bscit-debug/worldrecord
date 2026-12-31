import { useState } from 'react';
import { CATEGORIES } from '../data/assessmentData';
import { CheckCircleIcon, ClipboardCheckIcon } from './Icons';

const TASK_STATUSES = [
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'complete', label: 'Complete' },
];

export function ChecklistManagement({
  checklistTasks = [],
  onUpdateItem,
  onSelectCategoryInInspector,
}) {
  const [statusFilter, setStatusFilter] = useState('all');

  const categoryNameMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

  const pendingCount = checklistTasks.filter((t) => t.taskStatus === 'pending').length;
  const inProgressCount = checklistTasks.filter((t) => t.taskStatus === 'in_progress').length;
  const completeCount = checklistTasks.filter((t) => t.taskStatus === 'complete').length;

  const visibleTasks = checklistTasks.filter((task) => {
    if (statusFilter === 'all') return true;
    return task.taskStatus === statusFilter;
  });

  function handleSetTaskStatus(task, nextStatus) {
    if (task.followUpType === 'incomplete' && nextStatus === 'complete') {
      onUpdateItem(task.id, { status: 'safe', taskStatus: 'complete', mitigated: false });
      return;
    }

    onUpdateItem(task.id, {
      taskStatus: nextStatus,
      mitigated: nextStatus === 'complete',
    });
  }

  return (
    <div className="dashboard-grid">
      {/* Header + Counters */}
      <section className="card card-pad" style={{ display: 'grid', gap: '1rem' }}>
        <div className="dash-section-head" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="kpi-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand-soft-text)' }}>
              <ClipboardCheckIcon size={17} />
            </span>
            <div>
              <h2 className="dash-section-title">Checklist Management</h2>
              <p className="dash-section-sub">
                Track and update follow-up tasks across Pending, In Progress, and Complete statuses.
              </p>
            </div>
          </div>

          <div className="view-tabs no-print" role="group" aria-label="Filter checklist tasks by status">
            <button
              type="button"
              className="view-tab"
              aria-selected={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            >
              All ({checklistTasks.length})
            </button>
            <button
              type="button"
              className="view-tab"
              aria-selected={statusFilter === 'pending'}
              onClick={() => setStatusFilter('pending')}
            >
              Pending ({pendingCount})
            </button>
            <button
              type="button"
              className="view-tab"
              aria-selected={statusFilter === 'in_progress'}
              onClick={() => setStatusFilter('in_progress')}
            >
              In Progress ({inProgressCount})
            </button>
            <button
              type="button"
              className="view-tab"
              aria-selected={statusFilter === 'complete'}
              onClick={() => setStatusFilter('complete')}
            >
              Complete ({completeCount})
            </button>
          </div>
        </div>

        <div className="kpi-strip">
          <div className="kpi-box">
            <div className="kpi-val" style={{ color: 'var(--risk-critical)' }}>{pendingCount}</div>
            <div className="kpi-lbl">Pending</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-val" style={{ color: 'var(--risk-moderate)' }}>{inProgressCount}</div>
            <div className="kpi-lbl">In Progress</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-val" style={{ color: 'var(--risk-low)' }}>{completeCount}</div>
            <div className="kpi-lbl">Complete</div>
          </div>
        </div>
      </section>

      {/* Task List */}
      {visibleTasks.length === 0 ? (
        <div className="card card-pad dash-empty" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <CheckCircleIcon size={18} />
          <span>No tasks in this status.</span>
        </div>
      ) : (
        <div className="items-stack">
          {visibleTasks.map((task) => {
            const tierClass =
              task.priorityTier === 'high'
                ? 'critical'
                : task.priorityTier === 'medium'
                ? 'medium'
                : 'low';

            const borderColor =
              task.taskStatus === 'complete'
                ? 'var(--risk-low)'
                : task.taskStatus === 'in_progress'
                ? 'var(--risk-moderate)'
                : 'var(--risk-critical)';

            return (
              <article
                key={task.id}
                className="item-card"
                style={{
                  borderLeft: `4px solid ${borderColor}`,
                  opacity: task.taskStatus === 'complete' ? 0.72 : 1,
                }}
              >
                <div className="item-header">
                  <div style={{ display: 'grid', gap: '0.3rem', flex: 1 }}>
                    <div className="item-title-row">
                      <h3
                        className="item-title"
                        style={{
                          textDecoration: task.taskStatus === 'complete' ? 'line-through' : 'none',
                        }}
                      >
                        {task.title}
                      </h3>
                      <span className={`badge badge-${tierClass}`}>{task.priorityLabel}</span>
                      <span className="badge badge-low">{categoryNameMap[task.categoryId]}</span>
                    </div>
                    <p className="item-desc">
                      {task.followUpType === 'incomplete' ? task.description : task.remediation}
                    </p>
                  </div>

                  {task.potentialGain > 0 && (
                    <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-soft-text)' }}>
                      +{task.potentialGain} pts
                    </span>
                  )}
                </div>

                {/* 3-State Task Status Control */}
                <div
                  className="status-segmented no-print"
                  style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
                  role="group"
                  aria-label={`Task status for ${task.title}`}
                >
                  {TASK_STATUSES.map((st) => {
                    const variant =
                      st.id === 'complete'
                        ? 'safe'
                        : st.id === 'in_progress'
                        ? 'attention'
                        : 'risk';
                    return (
                      <button
                        key={st.id}
                        type="button"
                        className="status-btn"
                        data-variant={variant}
                        data-active={task.taskStatus === st.id}
                        aria-pressed={task.taskStatus === st.id}
                        onClick={() => handleSetTaskStatus(task, st.id)}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>

                <div className="item-meta-row">
                  <input
                    type="text"
                    className="note-input"
                    style={{ flex: '1 1 240px' }}
                    placeholder="Add task progress note (e.g., ordered parts, scheduled plumber)..."
                    aria-label={`Task note for ${task.title}`}
                    value={task.note || ''}
                    onChange={(e) => onUpdateItem(task.id, { note: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn no-print"
                    style={{ fontSize: '0.78rem' }}
                    onClick={() => onSelectCategoryInInspector(task.categoryId)}
                  >
                    Inspect Zone
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
