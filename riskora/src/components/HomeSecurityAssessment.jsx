import { useState } from 'react';
import { ASSESSMENT_ITEMS, ITEM_STATUSES } from '../data/assessmentData';
import { getEffectiveStatus } from '../utils/scoring';
import { CategoryIcon } from './Icons';

const SECURITY_PILLARS = [
  { id: 'all', label: 'All Security', summary: 'Complete home security overview' },
  { id: 'doors', label: 'Door Locks', summary: 'Deadbolts, strike plates & exterior entries' },
  { id: 'windows', label: 'Window Locks', summary: 'Window latches & sliding door bars' },
  { id: 'lighting', label: 'Outdoor Lighting', summary: 'Motion LEDs & perimeter visibility' },
  { id: 'systems', label: 'Security Systems', summary: 'Sensors, cameras & alarm backup' },
];

const STATUS_FACTOR = { safe: 1.0, attention: 0.45, risk: 0.0, na: null };

export function HomeSecurityAssessment({ assessment, onUpdateItem }) {
  const [activePillar, setActivePillar] = useState('all');

  const securityItems = ASSESSMENT_ITEMS.filter((item) => Boolean(item.securityPillar));
  const visibleItems =
    activePillar === 'all'
      ? securityItems
      : securityItems.filter((item) => item.securityPillar === activePillar);

  let earned = 0;
  let possible = 0;
  securityItems.forEach((item) => {
    const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false };
    const effective = getEffectiveStatus(resp);
    if (effective === 'na') return;
    possible += item.maxPoints;
    earned += item.maxPoints * (STATUS_FACTOR[effective] ?? 1);
  });
  const securityScore = possible > 0 ? Math.round((earned / possible) * 100) : 100;

  const household = assessment.household || { children: 0, elderly: 0 };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {/* Home Security Header */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="zone-icon" style={{ color: '#8b5cf6', width: '42px', height: '42px' }}>
            <CategoryIcon id="security" size={22} />
          </span>
          <div>
            <h2 className="dash-section-title">Home Security Assessment</h2>
            <p className="dash-section-sub">
              Evaluate door locks, window locks, outdoor lighting, and security systems.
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
                securityScore >= 85
                  ? 'var(--risk-low)'
                  : securityScore >= 65
                  ? 'var(--risk-moderate)'
                  : 'var(--risk-critical)',
            }}
          >
            {securityScore}%
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Security Readiness</span>
        </div>
      </section>

      {/* Household Security Advisory */}
      {(household.children > 0 || household.elderly > 0) && (
        <div className="item-remediation" role="note">
          <strong style={{ color: 'var(--text-primary)' }}>Household Security Considerations</strong>
          <span>
            {household.children > 0
              ? 'Children present: ensure exterior locks can be opened quickly from inside during emergencies while preventing unsupervised exit. '
              : ''}
            {household.elderly > 0
              ? 'Elderly residents: pair bright motion lighting with easy-turn deadbolts or keyless entry and accessible medical/security alerts.'
              : ''}
          </span>
        </div>
      )}

      {/* 4-Pillar Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter home security pillars">
        {SECURITY_PILLARS.map((pillar) => {
          const count =
            pillar.id === 'all'
              ? securityItems.length
              : securityItems.filter((i) => i.securityPillar === pillar.id).length;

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

      {/* Security Checklist Cards */}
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
                placeholder="Add security note (e.g., lock model, camera coverage, sensor battery date)..."
                aria-label={`Security note for ${item.title}`}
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
