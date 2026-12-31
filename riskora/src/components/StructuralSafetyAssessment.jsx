import { useState } from 'react';
import { ASSESSMENT_ITEMS, ITEM_STATUSES } from '../data/assessmentData';
import { getEffectiveStatus } from '../utils/scoring';
import { CategoryIcon } from './Icons';

const STRUCTURAL_PILLARS = [
  { id: 'all', label: 'All Structural', summary: 'Complete structural & fall-safety overview' },
  { id: 'stairs', label: 'Stairs', summary: 'Risers, tread traction & stairwell lighting' },
  { id: 'balconies', label: 'Balconies', summary: 'Deck framing, ledger bolts & drainage' },
  { id: 'windows', label: 'Windows', summary: 'Latches, upper-floor stops & egress' },
  { id: 'floors', label: 'Floors', summary: 'Level surfaces, rug pads & transitions' },
  { id: 'railings', label: 'Railings', summary: 'Handrail anchoring & baluster spacing' },
];

const STATUS_FACTOR = { safe: 1.0, attention: 0.45, risk: 0.0, na: null };

export function StructuralSafetyAssessment({ assessment, onUpdateItem }) {
  const [activePillar, setActivePillar] = useState('all');

  const structuralItems = ASSESSMENT_ITEMS.filter((item) => Boolean(item.structuralPillar));
  const visibleItems =
    activePillar === 'all'
      ? structuralItems
      : structuralItems.filter((item) => item.structuralPillar === activePillar);

  let earned = 0;
  let possible = 0;
  structuralItems.forEach((item) => {
    const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false };
    const effective = getEffectiveStatus(resp);
    if (effective === 'na') return;
    possible += item.maxPoints;
    earned += item.maxPoints * (STATUS_FACTOR[effective] ?? 1);
  });
  const structuralScore = possible > 0 ? Math.round((earned / possible) * 100) : 100;

  const household = assessment.household || { floors: 1, children: 0, elderly: 0 };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {/* Structural Safety Header */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="zone-icon" style={{ color: '#f59e0b', width: '42px', height: '42px' }}>
            <CategoryIcon id="structural" size={22} />
          </span>
          <div>
            <h2 className="dash-section-title">Structural Safety Assessment</h2>
            <p className="dash-section-sub">
              Evaluate stairs, balconies, windows, floors, and railings for stability and fall prevention.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span
            className="mono"
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color:
                structuralScore >= 85
                  ? 'var(--risk-low)'
                  : structuralScore >= 65
                  ? 'var(--risk-moderate)'
                  : 'var(--risk-critical)',
            }}
          >
            {structuralScore}%
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Structural Safety</span>
        </div>
      </section>

      {/* Household Structural Advisory */}
      {(household.floors >= 2 || household.children > 0 || household.elderly > 0) && (
        <div className="item-remediation" role="note">
          <strong style={{ color: 'var(--text-primary)' }}>Household Structural &amp; Fall-Prevention Focus</strong>
          <span>
            {household.floors >= 2
              ? `${household.floors}-story home: verify upper-floor window stops and balcony/stair guardrails. `
              : ''}
            {household.children > 0
              ? 'Children present: ensure baluster spacing is ≤4 inches and secure window opening limiters. '
              : ''}
            {household.elderly > 0
              ? 'Elderly residents: prioritize non-slip floor transitions, continuous handrails, and stair lighting.'
              : ''}
          </span>
        </div>
      )}

      {/* 5-Pillar Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter structural safety pillars">
        {STRUCTURAL_PILLARS.map((pillar) => {
          const count =
            pillar.id === 'all'
              ? structuralItems.length
              : structuralItems.filter((i) => i.structuralPillar === pillar.id).length;

          return (
            <button
              key={pillar.id}
              type="button"
              className="category-pill"
              aria-pressed={activePillar === pillar.id}
              onClick={() => setActivePillar(pillar.id)}
              title={pillar.summary}
            >
              <span>{pillar.label}</span>
              <span className="pill-score">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Structural Checklist Cards */}
      <div className="items-stack">
        {visibleItems.map((item) => {
          const resp = assessment.responses[item.id] || { status: 'safe', note: '', mitigated: false };
          const showGuidance = resp.status === 'risk' || resp.status === 'attention';

          return (
            <article
              key={item.id}
              className="item-card"
              data-status={resp.mitigated && showGuidance ? 'safe' : resp.status}
            >
              <div className="item-header">
                <div style={{ display: 'grid', gap: '0.3rem', flex: 1 }}>
                  <div className="item-title-row">
                    <h3 className="item-title">{item.title}</h3>
                    <span className={`badge badge-${item.severity}`}>{item.severity}</span>
                    {resp.mitigated && showGuidance && (
                      <span className="badge" style={{ background: 'var(--risk-low-bg)', color: 'var(--risk-low-text)' }}>
                        Mitigated
                      </span>
                    )}
                  </div>
                  <p className="item-desc">{item.description}</p>
                </div>
              </div>

              <div className="status-segmented no-print" role="group" aria-label={`Status for ${item.title}`}>
                {ITEM_STATUSES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className="status-btn"
                    data-variant={st.id}
                    data-active={resp.status === st.id}
                    aria-pressed={resp.status === st.id}
                    onClick={() =>
                      onUpdateItem(item.id, {
                        status: st.id,
                        mitigated: st.id === 'safe' || st.id === 'na' ? false : resp.mitigated,
                      })
                    }
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {showGuidance && (
                <div className="item-remediation">
                  <div className="item-meta-row">
                    <strong style={{ color: 'var(--text-primary)' }}>Recommended Fix</strong>
                    <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {item.effort} · Est. {item.estimatedCost}
                    </span>
                  </div>
                  <span>{item.remediation}</span>
                </div>
              )}

              <input
                type="text"
                className="note-input"
                placeholder="Add structural note (e.g., balcony inspection date, window guard location)..."
                aria-label={`Structural safety note for ${item.title}`}
                value={resp.note || ''}
                onChange={(e) => onUpdateItem(item.id, { note: e.target.value })}
              />
            </article>
          );
        })}
      </div>
    </div>
  );
}
