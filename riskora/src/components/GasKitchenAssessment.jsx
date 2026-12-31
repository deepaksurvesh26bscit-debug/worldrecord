import { useState } from 'react';
import { ASSESSMENT_ITEMS, ITEM_STATUSES } from '../data/assessmentData';
import { getEffectiveStatus } from '../utils/scoring';
import { GasBurnerIcon } from './Icons';

const GAS_PILLARS = [
  { id: 'all', label: 'All Gas & Kitchen', summary: 'Complete LPG and kitchen safety overview' },
  { id: 'lpg', label: 'LPG Connections', summary: 'Cylinder, regulator & hose integrity' },
  { id: 'leaks', label: 'Gas Leaks', summary: 'Leak testing, detectors & shutoff access' },
  { id: 'ventilation', label: 'Ventilation', summary: 'Exhaust hood, grease filters & airflow' },
  { id: 'cooking', label: 'Cooking Hazards', summary: 'Stovetop clearance & grease-fire readiness' },
];

const STATUS_FACTOR = { safe: 1.0, attention: 0.45, risk: 0.0, na: null };

export function GasKitchenAssessment({ assessment, onUpdateItem }) {
  const [activePillar, setActivePillar] = useState('all');

  const gasItems = ASSESSMENT_ITEMS.filter((item) => Boolean(item.gasPillar));
  const visibleItems =
    activePillar === 'all'
      ? gasItems
      : gasItems.filter((item) => item.gasPillar === activePillar);

  let earned = 0;
  let possible = 0;
  gasItems.forEach((item) => {
    const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false };
    const effective = getEffectiveStatus(resp);
    if (effective === 'na') return;
    possible += item.maxPoints;
    earned += item.maxPoints * (STATUS_FACTOR[effective] ?? 1);
  });
  const gasScore = possible > 0 ? Math.round((earned / possible) * 100) : 100;

  const household = assessment.household || { children: 0, elderly: 0 };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {/* Gas & Kitchen Header */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="zone-icon" style={{ color: '#0ea5e9', width: '42px', height: '42px' }}>
            <GasBurnerIcon size={22} />
          </span>
          <div>
            <h2 className="dash-section-title">Gas &amp; Kitchen Safety Assessment</h2>
            <p className="dash-section-sub">
              Inspect LPG connections, gas leak safeguards, kitchen ventilation, and cooking hazards.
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
                gasScore >= 85
                  ? 'var(--risk-low)'
                  : gasScore >= 65
                  ? 'var(--risk-moderate)'
                  : 'var(--risk-critical)',
            }}
          >
            {gasScore}%
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Gas &amp; Kitchen</span>
        </div>
      </section>

      {/* Emergency Gas Leak Protocol */}
      <div className="item-remediation" role="note" style={{ borderLeft: '3px solid var(--risk-critical)' }}>
        <strong style={{ color: 'var(--text-primary)' }}>If You Smell Gas (Emergency Protocol)</strong>
        <span>
          Do not flip electrical switches or light flames. Shut off the LPG regulator/main gas valve, open doors and windows for ventilation, evacuate immediately, and call emergency services from outside.
        </span>
      </div>

      {/* Household Kitchen Advisory */}
      {(household.children > 0 || household.elderly > 0) && (
        <div className="item-remediation" role="note">
          <strong style={{ color: 'var(--text-primary)' }}>Household Kitchen Safety Focus</strong>
          <span>
            {household.children > 0
              ? 'Children present: turn pot handles inward and use stove knob safety covers. '
              : ''}
            {household.elderly > 0
              ? 'Elderly residents: use audible stove timers and ensure bright, glare-free task lighting.'
              : ''}
          </span>
        </div>
      )}

      {/* 4-Pillar Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter gas and kitchen safety pillars">
        {GAS_PILLARS.map((pillar) => {
          const count =
            pillar.id === 'all'
              ? gasItems.length
              : gasItems.filter((i) => i.gasPillar === pillar.id).length;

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

      {/* Gas & Kitchen Checklist Cards */}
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
                placeholder="Add gas/kitchen note (e.g., hose expiry date, detector location)..."
                aria-label={`Gas and kitchen note for ${item.title}`}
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
