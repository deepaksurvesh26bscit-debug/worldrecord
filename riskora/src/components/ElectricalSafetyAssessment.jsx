import { useState } from 'react';
import { ASSESSMENT_ITEMS, ITEM_STATUSES } from '../data/assessmentData';
import { getEffectiveStatus } from '../utils/scoring';
import { ZapIcon } from './Icons';

const ELECTRICAL_PILLARS = [
  { id: 'all', label: 'All Electrical', summary: 'Complete electrical safety overview' },
  { id: 'wires', label: 'Damaged Wires', summary: 'Frayed cords, pinched cables & wall plates' },
  { id: 'sockets', label: 'Overloaded Sockets', summary: 'Power strips & high-draw outlet usage' },
  { id: 'grounding', label: 'Grounding', summary: '3-prong grounded outlets & GFCI protection' },
  { id: 'breakers', label: 'Circuit Breakers', summary: 'Panel labeling, clearance & breaker health' },
];

const STATUS_FACTOR = { safe: 1.0, attention: 0.45, risk: 0.0, na: null };

export function ElectricalSafetyAssessment({ assessment, onUpdateItem }) {
  const [activePillar, setActivePillar] = useState('all');

  const electricalItems = ASSESSMENT_ITEMS.filter((item) => Boolean(item.electricalPillar));
  const visibleItems =
    activePillar === 'all'
      ? electricalItems
      : electricalItems.filter((item) => item.electricalPillar === activePillar);

  let earned = 0;
  let possible = 0;
  electricalItems.forEach((item) => {
    const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false };
    const effective = getEffectiveStatus(resp);
    if (effective === 'na') return;
    possible += item.maxPoints;
    earned += item.maxPoints * (STATUS_FACTOR[effective] ?? 1);
  });
  const electricalScore = possible > 0 ? Math.round((earned / possible) * 100) : 100;

  const household = assessment.household || { children: 0 };
  const isOlderHome = (assessment.yearBuilt || 2000) < 1980;

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {/* Electrical Safety Header */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="zone-icon" style={{ color: '#f59e0b', width: '42px', height: '42px' }}>
            <ZapIcon size={22} />
          </span>
          <div>
            <h2 className="dash-section-title">Electrical Safety Assessment</h2>
            <p className="dash-section-sub">
              Inspect damaged wires, overloaded sockets, grounding, and circuit breakers.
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
                electricalScore >= 85
                  ? 'var(--risk-low)'
                  : electricalScore >= 65
                  ? 'var(--risk-moderate)'
                  : 'var(--risk-critical)',
            }}
          >
            {electricalScore}%
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Electrical Safety</span>
        </div>
      </section>

      {/* Household / Age Advisory */}
      {(household.children > 0 || isOlderHome) && (
        <div className="item-remediation" role="note">
          <strong style={{ color: 'var(--text-primary)' }}>Property &amp; Occupant Electrical Advisory</strong>
          <span>
            {household.children > 0
              ? 'Children present: install tamper-resistant receptacles or safety outlet covers in reachable rooms. '
              : ''}
            {isOlderHome
              ? `Home built in ${assessment.yearBuilt}: verify 3-prong grounding and consider AFCI/GFCI upgrades.`
              : ''}
          </span>
        </div>
      )}

      {/* 4-Pillar Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter electrical safety pillars">
        {ELECTRICAL_PILLARS.map((pillar) => {
          const count =
            pillar.id === 'all'
              ? electricalItems.length
              : electricalItems.filter((i) => i.electricalPillar === pillar.id).length;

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

      {/* Electrical Safety Checklist Cards */}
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
                placeholder="Add electrical note (e.g., breaker circuit #, GFCI outlet location)..."
                aria-label={`Electrical safety note for ${item.title}`}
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
