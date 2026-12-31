import { useState } from 'react';
import { ASSESSMENT_ITEMS, ITEM_STATUSES } from '../data/assessmentData';
import { getEffectiveStatus } from '../utils/scoring';
import { ShieldCheckIcon } from './Icons';

const PREP_PILLARS = [
  { id: 'all', label: 'All Preparedness', summary: 'Complete emergency readiness overview' },
  { id: 'first-aid', label: 'First-Aid Kits', summary: 'Medical supplies, medications & water' },
  { id: 'contacts', label: 'Emergency Contacts', summary: 'Dispatch, utility & family ICE sheets' },
  { id: 'flashlights', label: 'Flashlights', summary: 'LED lights, batteries & power banks' },
  { id: 'evacuation', label: 'Evacuation Plans', summary: 'Exit routes, meeting spots & go-bags' },
];

const STATUS_FACTOR = { safe: 1.0, attention: 0.45, risk: 0.0, na: null };

export function EmergencyPreparednessAssessment({ assessment, onUpdateItem }) {
  const [activePillar, setActivePillar] = useState('all');

  const prepItems = ASSESSMENT_ITEMS.filter((item) => Boolean(item.prepPillar));
  const visibleItems =
    activePillar === 'all'
      ? prepItems
      : prepItems.filter((item) => item.prepPillar === activePillar);

  let earned = 0;
  let possible = 0;
  prepItems.forEach((item) => {
    const resp = assessment.responses[item.id] || { status: 'safe', mitigated: false };
    const effective = getEffectiveStatus(resp);
    if (effective === 'na') return;
    possible += item.maxPoints;
    earned += item.maxPoints * (STATUS_FACTOR[effective] ?? 1);
  });
  const prepScore = possible > 0 ? Math.round((earned / possible) * 100) : 100;

  const household = assessment.household || { residents: 1, children: 0, elderly: 0, pets: 0 };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {/* Emergency Preparedness Header */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="zone-icon" style={{ color: '#10b981', width: '42px', height: '42px' }}>
            <ShieldCheckIcon size={22} />
          </span>
          <div>
            <h2 className="dash-section-title">Emergency Preparedness Assessment</h2>
            <p className="dash-section-sub">
              Verify first-aid kits, emergency contacts, flashlights, and evacuation plans.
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
                prepScore >= 85
                  ? 'var(--risk-low)'
                  : prepScore >= 65
                  ? 'var(--risk-moderate)'
                  : 'var(--risk-critical)',
            }}
          >
            {prepScore}%
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Readiness</span>
        </div>
      </section>

      {/* Household Emergency Advisory */}
      <div className="item-remediation" role="note">
        <strong style={{ color: 'var(--text-primary)' }}>
          Household Kit Sizing ({household.residents || 1} Resident{(household.residents || 1) === 1 ? '' : 's'})
        </strong>
        <span>
          Plan for at least {(household.residents || 1) * 3} gallons of drinking water (3-day supply).{' '}
          {household.children > 0 ? 'Include pediatric medications and comfort items. ' : ''}
          {household.elderly > 0 ? 'Pack a 7-day supply of critical prescriptions and medical device backup power. ' : ''}
          {household.pets > 0 ? 'Include pet food, leashes, carriers, and vaccination records in your evacuation kit.' : ''}
        </span>
      </div>

      {/* 4-Pillar Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter emergency preparedness pillars">
        {PREP_PILLARS.map((pillar) => {
          const count =
            pillar.id === 'all'
              ? prepItems.length
              : prepItems.filter((i) => i.prepPillar === pillar.id).length;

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

      {/* Emergency Preparedness Checklist Cards */}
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
                placeholder="Add preparedness note (e.g., go-bag location, meeting point, kit expiry)..."
                aria-label={`Preparedness note for ${item.title}`}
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
