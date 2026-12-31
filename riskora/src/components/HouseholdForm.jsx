import { PROPERTY_TYPES } from '../data/assessmentData';

const DEFAULT_HOUSEHOLD = {
  floors: 2,
  residents: 3,
  children: 0,
  elderly: 0,
  pets: 1,
};

export function HouseholdForm({
  propertyType,
  household = DEFAULT_HOUSEHOLD,
  onChangePropertyType,
  onChangeHousehold,
}) {
  const data = { ...DEFAULT_HOUSEHOLD, ...household };

  function updateField(field, rawValue) {
    const parsed = parseInt(rawValue, 10);
    const min = field === 'floors' || field === 'residents' ? 1 : 0;
    const max = field === 'floors' ? 20 : 50;
    const num = Number.isNaN(parsed) ? min : Math.max(min, Math.min(max, parsed));
    onChangeHousehold({ ...data, [field]: num });
  }

  const advisories = [];
  if (data.floors >= 2) {
    advisories.push('Multi-story home: verify 2nd-floor bedroom escape ladders and stairway handrails.');
  }
  if (data.children > 0) {
    advisories.push('Children present: prioritize chemical cabinet locks, outlet covers, and window latches.');
  }
  if (data.elderly > 0) {
    advisories.push('Elderly residents: prioritize non-slip stair treads, grab bars, and motion entryway lighting.');
  }
  if (data.pets > 0) {
    advisories.push('Pets in home: include pet food/water in your 72-hour kit and secure toxic household chemicals.');
  }

  return (
    <section className="card card-pad" aria-label="Household Information Form" style={{ display: 'grid', gap: '1rem' }}>
      <div className="dash-section-head" style={{ marginBottom: 0 }}>
        <div>
          <h3 className="dash-section-title">Household Information</h3>
          <p className="dash-section-sub">
            Tailor your home risk assessment based on structure and occupant needs.
          </p>
        </div>
        <span className="badge badge-hazard">Auto-Saved</span>
      </div>

      <div className="household-form-grid">
        <label className="form-field">
          <span>Home Type</span>
          <select
            className="select-input"
            value={propertyType}
            onChange={(e) => onChangePropertyType(e.target.value)}
          >
            {PROPERTY_TYPES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Number of Floors</span>
          <input
            type="number"
            min="1"
            max="20"
            className="text-input"
            value={data.floors}
            onChange={(e) => updateField('floors', e.target.value)}
          />
        </label>

        <label className="form-field">
          <span>Total Residents</span>
          <input
            type="number"
            min="1"
            max="50"
            className="text-input"
            value={data.residents}
            onChange={(e) => updateField('residents', e.target.value)}
          />
        </label>

        <label className="form-field">
          <span>Children (Under 12)</span>
          <input
            type="number"
            min="0"
            max="30"
            className="text-input"
            value={data.children}
            onChange={(e) => updateField('children', e.target.value)}
          />
        </label>

        <label className="form-field">
          <span>Elderly People (65+)</span>
          <input
            type="number"
            min="0"
            max="30"
            className="text-input"
            value={data.elderly}
            onChange={(e) => updateField('elderly', e.target.value)}
          />
        </label>

        <label className="form-field">
          <span>Pets</span>
          <input
            type="number"
            min="0"
            max="30"
            className="text-input"
            value={data.pets}
            onChange={(e) => updateField('pets', e.target.value)}
          />
        </label>
      </div>

      {advisories.length > 0 && (
        <div className="item-remediation" role="status" aria-live="polite">
          <strong style={{ color: 'var(--text-primary)' }}>Household-Specific Safety Focus</strong>
          <ul className="guideline-list" style={{ marginTop: '0.2rem' }}>
            {advisories.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
