import { useState } from 'react';
import { CategoryIcon, GasBurnerIcon, ShieldCheckIcon, ZapIcon } from './Icons';

const GUIDELINE_TOPICS = [
  {
    id: 'fire',
    title: 'Fire Safety & Prevention',
    short: 'Fire Safety',
    accent: '#ef4444',
    assessmentTab: 'fire-safety',
    summary: 'Early smoke detection, fire extinguisher readiness, and 2-minute escape planning.',
    instructions: [
      {
        id: 'fg-1',
        heading: 'Smoke & CO Detector Placement',
        detail: 'Install interconnected smoke alarms inside every bedroom, outside sleeping areas, and on every floor. Test monthly and replace units every 10 years.',
      },
      {
        id: 'fg-2',
        heading: 'PASS Fire Extinguisher Technique',
        detail: 'Keep a 5-lb UL-rated ABC extinguisher within 10 ft of the kitchen: Pull the pin, Aim at the base of the fire, Squeeze the lever, and Sweep side to side.',
      },
      {
        id: 'fg-3',
        heading: 'Closed-Door & Two-Exit Escape Plan',
        detail: 'Sleep with bedroom doors closed to slow smoke spread, keep two exit routes clear per room, and set an outdoor family meeting point.',
      },
    ],
    dos: ['Clean dryer lint traps after every load and clear metal exhaust ducts yearly.', 'Keep space heaters 3 ft away from curtains, bedding, and furniture.'],
    donts: ['Never leave candles, incense, or stovetop cooking unattended.', 'Never disable a chirping smoke alarm—replace the battery or unit immediately.'],
  },
  {
    id: 'electrical',
    title: 'Electrical Safety',
    short: 'Electrical',
    accent: '#f59e0b',
    assessmentTab: 'electrical-safety',
    summary: 'Preventing electrical fires and shocks from damaged cords, overloaded outlets, and faulty grounding.',
    instructions: [
      {
        id: 'eg-1',
        heading: 'Inspect Cords & Wall Plates',
        detail: 'Check appliance cords for fraying, cracks, or exposed copper. Replace damaged cords immediately and check for warm or discolored outlet faceplates.',
      },
      {
        id: 'eg-2',
        heading: 'Avoid Overloaded Sockets',
        detail: 'Never daisy-chain power strips or extension cords. Plug high-draw appliances (heaters, microwaves, AC units) directly into dedicated wall outlets.',
      },
      {
        id: 'eg-3',
        heading: 'Test GFCI & Label Breakers',
        detail: 'Press the Test/Reset buttons on kitchen, bathroom, laundry, and outdoor GFCI outlets monthly, and label every breaker in the main panel.',
      },
    ],
    dos: ['Maintain 36 inches of clear, unobstructed space in front of the electrical panel.', 'Use tamper-resistant receptacles or outlet covers if children are present.'],
    donts: ['Never run electrical cords underneath rugs, carpets, or heavy furniture.', 'Never touch electrical switches or panels with wet hands or while standing on damp floors.'],
  },
  {
    id: 'gas',
    title: 'Gas & Kitchen Safety',
    short: 'Gas & Kitchen',
    accent: '#0ea5e9',
    assessmentTab: 'gas-kitchen',
    summary: 'Safe LPG handling, leak detection, kitchen ventilation, and grease-fire response.',
    instructions: [
      {
        id: 'gg-1',
        heading: 'LPG Hose & Regulator Checks',
        detail: 'Use only certified reinforced LPG tubing within its expiry date, inspect clamps for tightness, and keep cylinders upright in a cool, ventilated space.',
      },
      {
        id: 'gg-2',
        heading: 'Soap-Water Leak Test & Detector',
        detail: 'Brush soapy water on cylinder valves and pipe joints—expanding bubbles indicate a leak. Install a combustible gas/LPG detector near floor level.',
      },
      {
        id: 'gg-3',
        heading: 'Ventilation & Grease Fire Control',
        detail: 'Run the exterior-vented range hood while cooking, turn pot handles inward, and keep a tight-fitting metal lid nearby to smother pan flare-ups.',
      },
    ],
    dos: ['Turn off the LPG regulator/cylinder valve when away overnight or on trips.', 'If you smell gas: open windows, avoid all switches/flames, evacuate, and call for help outside.'],
    donts: ['Never pour water on a grease or oil fire—smother it with a metal lid or use an ABC/K extinguisher.', 'Never test for a gas leak using a match or lighter.'],
  },
  {
    id: 'accidents',
    title: 'Household Accident Prevention',
    short: 'Household Accidents',
    accent: '#10b981',
    assessmentTab: 'structural-safety',
    summary: 'Preventing falls, poisoning, scalds, and injuries for children, elderly residents, and pets.',
    instructions: [
      {
        id: 'ag-1',
        heading: 'Stair, Floor & Fall Prevention',
        detail: 'Anchor handrails firmly into wall studs, add non-slip treads on smooth stairs, secure area rugs with non-slip pads, and keep walkways well lit.',
      },
      {
        id: 'ag-2',
        heading: 'Balcony, Window & Railing Safety',
        detail: 'Verify baluster gaps are 4 inches or less and install quick-release window opening limiters on upper floors to prevent falls.',
      },
      {
        id: 'ag-3',
        heading: 'Chemical, Medication & Scald Protection',
        detail: 'Store cleaning agents, solvents, and medications in locked high cabinets; set water heaters to 120°F (49°C) to prevent scalds.',
      },
    ],
    dos: ['Keep a stocked first-aid kit and emergency contact card in an easy-to-reach location.', 'Anchor heavy bookcases and TVs to wall studs in earthquake zones or homes with children.'],
    donts: ['Never store chemicals or fuels in unmarked food/drink bottles.', 'Never leave clutter, cords, or wet spills on stairs and hallways.'],
  },
];

const SEASONAL_TASKS = [
  {
    season: 'Spring',
    tasks: [
      'Clean gutters and extend downspouts 6+ ft from foundation.',
      'Test sump pump and inspect battery backup before heavy rains.',
      'Inspect roof shingles and chimney flashing for winter damage.',
    ],
  },
  {
    season: 'Summer',
    tasks: [
      'Trim dead tree limbs within 10 ft of roofline and clear dry brush.',
      'Check exterior siding, window caulking, and deck railings.',
      'Verify outdoor motion lighting and ground-floor window latches.',
    ],
  },
  {
    season: 'Autumn',
    tasks: [
      'Disconnect exterior hoses and insulate exposed pipes before first freeze.',
      'Clean dryer exhaust duct and test all smoke/CO detectors.',
      'Service heating system and replace HVAC air filters.',
    ],
  },
  {
    season: 'Winter',
    tasks: [
      'Keep space heaters 3 ft clear of fabrics; never daisy-chain power strips.',
      'Verify 72-hour emergency kit, flashlights, and backup power readiness.',
      'Monitor indoor humidity (30–50%) and check for ice dams or attic leaks.',
    ],
  },
];

function TopicIcon({ id, size = 18 }) {
  if (id === 'fire') return <CategoryIcon id="fire" size={size} />;
  if (id === 'electrical') return <ZapIcon size={size} />;
  if (id === 'gas') return <GasBurnerIcon size={size} />;
  return <ShieldCheckIcon size={size} />;
}

export function SafetyGuidelines({ onStartZoneAssessment, onOpenEmergencyGuide }) {
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [query, setQuery] = useState('');
  const [reviewedIds, setReviewedIds] = useState({});

  const q = query.trim().toLowerCase();

  const totalInstructions = GUIDELINE_TOPICS.reduce((s, t) => s + t.instructions.length, 0);
  const reviewedCount = Object.values(reviewedIds).filter(Boolean).length;

  function toggleReviewed(id) {
    setReviewedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const visibleTopics = GUIDELINE_TOPICS.filter((topic) => {
    if (selectedTopic !== 'all' && topic.id !== selectedTopic) return false;
    if (!q) return true;
    const text = [
      topic.title,
      topic.summary,
      ...topic.instructions.map((i) => `${i.heading} ${i.detail}`),
      ...topic.dos,
      ...topic.donts,
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });

  return (
    <div className="dashboard-grid">
      {/* Header + Search */}
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2 className="dash-section-title">Interactive Safety Guidelines</h2>
          <p className="dash-section-sub">
            Step-by-step instructions for fire, electrical, gas, and household accident prevention.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span className="badge badge-hazard mono">
            {reviewedCount} / {totalInstructions} Reviewed
          </span>
          {onOpenEmergencyGuide && (
            <button
              type="button"
              className="btn no-print"
              style={{ borderColor: 'var(--risk-critical)', color: 'var(--risk-critical-text)' }}
              onClick={onOpenEmergencyGuide}
            >
              Emergency Response Guide →
            </button>
          )}
          <input
            type="search"
            className="text-input"
            placeholder="Search safety instructions..."
            aria-label="Search safety instructions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ minWidth: '220px' }}
          />
        </div>
      </section>

      {/* Topic Filter Pills */}
      <div className="category-pills no-print" role="group" aria-label="Filter guideline topics">
        <button
          type="button"
          className="category-pill"
          aria-pressed={selectedTopic === 'all'}
          onClick={() => setSelectedTopic('all')}
        >
          <span>All Topics</span>
          <span className="pill-score">{GUIDELINE_TOPICS.length}</span>
        </button>
        {GUIDELINE_TOPICS.map((topic) => (
          <button
            key={topic.id}
            type="button"
            className="category-pill"
            aria-pressed={selectedTopic === topic.id}
            onClick={() => setSelectedTopic(topic.id)}
          >
            <TopicIcon id={topic.id} size={15} />
            <span>{topic.short}</span>
          </button>
        ))}
      </div>

      {/* Interactive Guideline Topic Cards */}
      {visibleTopics.length === 0 ? (
        <div className="card card-pad dash-empty">
          No safety instructions match your search query.
        </div>
      ) : (
        <div className="dash-split-grid">
          {visibleTopics.map((topic) => (
            <article key={topic.id} className="card card-pad" style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span className="zone-icon" style={{ color: topic.accent, width: '38px', height: '38px' }}>
                    <TopicIcon id={topic.id} size={20} />
                  </span>
                  <div>
                    <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{topic.title}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{topic.summary}</p>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn no-print"
                  style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                  onClick={() => onStartZoneAssessment(topic.assessmentTab)}
                >
                  Run Assessment →
                </button>
              </div>

              <div className="dash-list">
                {topic.instructions.map((inst) => (
                  <label key={inst.id} className="dash-task-row">
                    <input
                      type="checkbox"
                      className="action-checkbox"
                      checked={Boolean(reviewedIds[inst.id])}
                      onChange={() => toggleReviewed(inst.id)}
                    />
                    <div style={{ display: 'grid', gap: '0.2rem' }}>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.88rem',
                          textDecoration: reviewedIds[inst.id] ? 'line-through' : 'none',
                          opacity: reviewedIds[inst.id] ? 0.65 : 1,
                        }}
                      >
                        {inst.heading}
                      </span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {inst.detail}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="dos-donts-grid">
                <div className="dos-box">
                  <strong style={{ fontSize: '0.78rem', color: 'var(--risk-low-text)', textTransform: 'uppercase' }}>
                    Do
                  </strong>
                  <ul className="guideline-list" style={{ fontSize: '0.8rem' }}>
                    {topic.dos.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div className="donts-box">
                  <strong style={{ fontSize: '0.78rem', color: 'var(--risk-critical-text)', textTransform: 'uppercase' }}>
                    Don&apos;t
                  </strong>
                  <ul className="guideline-list" style={{ fontSize: '0.8rem' }}>
                    {topic.donts.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Seasonal Maintenance Cadence */}
      <section className="card card-pad" aria-label="Seasonal Maintenance Calendar">
        <div className="dash-section-head">
          <div>
            <h2 className="dash-section-title">Seasonal Maintenance Cadence</h2>
            <p className="dash-section-sub">Recommended quarterly checks to keep your Safety Index above 85.</p>
          </div>
        </div>

        <div className="dash-kpi-grid">
          {SEASONAL_TASKS.map((block) => (
            <div key={block.season} className="dash-completed-pill" style={{ padding: '0.9rem', gap: '0.5rem' }}>
              <div style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>{block.season}</div>
              <ul className="guideline-list" style={{ fontSize: '0.82rem' }}>
                {block.tasks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
