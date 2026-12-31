import { useState } from 'react';
import { AlertTriangleIcon, CategoryIcon, GasBurnerIcon, ZapIcon } from './Icons';

const EMERGENCY_PROTOCOLS = [
  {
    id: 'fire',
    title: 'Fire Emergency',
    short: 'Fire',
    accent: '#ef4444',
    badge: 'Life-Safety Priority',
    callAction: 'Call 911 / Local Fire Dispatch once safely outside',
    immediateSteps: [
      'Alert everyone in the home loudly and trigger the nearest fire alarm if not already sounding.',
      'Check closed doors with the back of your hand before opening—if hot, use your secondary exit window or door.',
      'Stay low and crawl beneath smoke where the air is cooler and cleaner.',
      'Only use an ABC fire extinguisher (PASS method) if the fire is small, contained, and your exit is clear behind you.',
      'Close doors behind you as you leave to slow fire spread, then gather at your outdoor meeting spot and never re-enter.',
    ],
    neverDo: [
      'Never pour water on a grease, oil, or electrical fire.',
      'Never stop to collect valuables, phones, or belongings during an active fire.',
      'Never go back inside a burning building for any reason—notify firefighters if someone is missing.',
    ],
    assessmentTab: 'fire-safety',
    assessmentLabel: 'Check Fire Safety Readiness',
  },
  {
    id: 'gas',
    title: 'Gas Leak Emergency',
    short: 'Gas Leak',
    accent: '#0ea5e9',
    badge: 'Explosion Hazard',
    callAction: 'Call Gas Utility Emergency Line & 911 from outside the building',
    immediateSteps: [
      'Extinguish any open flames immediately and stop cooking.',
      'Do NOT touch light switches, appliances, doorbells, or phones inside—any tiny spark can ignite gas.',
      'Open exterior doors and windows wide as you exit to ventilate the area.',
      'If safe and reachable without delay, turn off the LPG cylinder regulator or main gas shutoff valve (90° perpendicular to pipe).',
      'Evacuate everyone (including pets) at least 300 feet upwind before making any phone calls.',
    ],
    neverDo: [
      'Never flip electrical switches on or off—even turning off a light can create an arc.',
      'Never use matches, lighters, or mobile phones inside the home to locate a leak.',
      'Never re-enter until utility technicians or firefighters declare the building safe.',
    ],
    assessmentTab: 'gas-kitchen',
    assessmentLabel: 'Check Gas & Kitchen Readiness',
  },
  {
    id: 'electrical',
    title: 'Electrical Emergency',
    short: 'Electrical',
    accent: '#f59e0b',
    badge: 'Shock & Arc Hazard',
    callAction: 'Call 911 / Emergency Medical & Electric Utility immediately',
    immediateSteps: [
      'Do NOT touch a person who is still in contact with a live wire or energized appliance.',
      'If safe to reach dryly, switch off the main circuit breaker or unplug the appliance by its insulated plug.',
      'If an electrical fire starts, cut power at the breaker first and use a Class C / ABC dry-chemical extinguisher.',
      'If water is flooding near outlets or the breaker panel, stay out of the water and call the electric utility to disconnect power.',
      'Stay at least 35 feet away from any downed outdoor power lines and warn others to keep clear.',
    ],
    neverDo: [
      'Never use water on an energized electrical fire—water conducts electricity.',
      'Never touch a victim or downed wire with bare hands, metal poles, or damp wood.',
      'Never reset a tripping breaker repeatedly without having a licensed electrician inspect the circuit.',
    ],
    assessmentTab: 'electrical-safety',
    assessmentLabel: 'Check Electrical Readiness',
  },
];

function ProtocolIcon({ id, size = 20 }) {
  if (id === 'fire') return <CategoryIcon id="fire" size={size} />;
  if (id === 'gas') return <GasBurnerIcon size={size} />;
  return <ZapIcon size={size} />;
}

export function EmergencyResponseGuide({ onNavigateAssessment }) {
  const [selectedId, setSelectedId] = useState('all');

  const visibleProtocols =
    selectedId === 'all'
      ? EMERGENCY_PROTOCOLS
      : EMERGENCY_PROTOCOLS.filter((p) => p.id === selectedId);

  return (
    <div className="dashboard-grid">
      {/* Urgent Banner */}
      <section
        className="card card-pad"
        style={{
          borderLeft: '4px solid var(--risk-critical)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', maxWidth: '64ch' }}>
          <span
            className="kpi-icon"
            style={{ background: 'var(--risk-critical-bg)', color: 'var(--risk-critical-text)', width: '38px', height: '38px' }}
          >
            <AlertTriangleIcon size={20} />
          </span>
          <div>
            <h2 className="dash-section-title">Emergency Response Guide</h2>
            <p className="dash-section-sub">
              Immediate life-safety actions for fires, gas leaks, and electrical emergencies. In any active emergency, evacuate first and call emergency services from a safe outdoor location.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn no-print"
          onClick={() => window.print()}
        >
          Print Quick-Reference Sheet
        </button>
      </section>

      {/* Scenario Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter emergency scenario">
        <button
          type="button"
          className="category-pill"
          aria-pressed={selectedId === 'all'}
          onClick={() => setSelectedId('all')}
        >
          <span>All Emergencies</span>
          <span className="pill-score">{EMERGENCY_PROTOCOLS.length}</span>
        </button>
        {EMERGENCY_PROTOCOLS.map((proto) => (
          <button
            key={proto.id}
            type="button"
            className="category-pill"
            aria-pressed={selectedId === proto.id}
            onClick={() => setSelectedId(proto.id)}
          >
            <ProtocolIcon id={proto.id} size={15} />
            <span>{proto.short}</span>
          </button>
        ))}
      </div>

      {/* Protocol Cards */}
      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {visibleProtocols.map((proto) => (
          <article
            key={proto.id}
            className="card card-pad"
            style={{ display: 'grid', gap: '1rem', borderTop: `3px solid ${proto.accent}` }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="zone-icon" style={{ color: proto.accent, width: '40px', height: '40px' }}>
                  <ProtocolIcon id={proto.id} size={22} />
                </span>
                <div>
                  <div className="item-title-row">
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{proto.title}</h3>
                    <span className="badge badge-critical">{proto.badge}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {proto.callAction}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn no-print"
                style={{ fontSize: '0.8rem' }}
                onClick={() => onNavigateAssessment(proto.assessmentTab)}
              >
                {proto.assessmentLabel} →
              </button>
            </div>

            <div className="dos-donts-grid">
              <div className="dos-box" style={{ padding: '0.85rem 1rem', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--risk-low-text)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Immediate Safety Actions
                </strong>
                <ol className="guideline-list" style={{ fontSize: '0.85rem', paddingLeft: '1.25rem' }}>
                  {proto.immediateSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="donts-box" style={{ padding: '0.85rem 1rem', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--risk-critical-text)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Critical Warnings (Never Do)
                </strong>
                <ul className="guideline-list" style={{ fontSize: '0.85rem' }}>
                  {proto.neverDo.map((warn) => (
                    <li key={warn}>{warn}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
