import { useState } from 'react';
import { PROPERTY_TYPES } from '../data/assessmentData';

const USER_ROLES = ['Homeowner', 'Renter / Tenant', 'Landlord / Property Manager', 'Safety Inspector'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SettingsView({
  userProfile,
  assessment,
  assessmentsCount,
  snapshotsCount,
  followUpCount,
  theme,
  onUpdateUserProfile,
  onToggleTheme,
  onUpdateProperty,
  onExportJson,
  onResetSample,
}) {
  const [emailError, setEmailError] = useState('');
  const [nameError, setNameError] = useState('');

  function handleEmailChange(val) {
    onUpdateUserProfile({ email: val });
    if (val.trim() && !EMAIL_RE.test(val.trim())) {
      setEmailError('Enter a valid email address.');
    } else {
      setEmailError('');
    }
  }

  function handlePropertyNameChange(val) {
    if (!val.trim()) {
      setNameError('Property name cannot be empty.');
    } else {
      setNameError('');
    }
    onUpdateProperty({ name: val });
  }
  return (
    <div className="dashboard-grid">
      <section className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2 className="dash-section-title">User Profile, Storage &amp; Settings</h2>
          <p className="dash-section-sub">
            All user profiles, assessment results, and follow-up checklists are saved locally in your browser.
          </p>
        </div>
        <span className="badge badge-hazard">LocalStorage Active</span>
      </section>

      {/* User Profile Card */}
      <section className="card card-pad" aria-label="User Profile" style={{ display: 'grid', gap: '1rem' }}>
        <div className="dash-section-head" style={{ marginBottom: 0 }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>User Profile</h3>
            <p className="dash-section-sub">Saved automatically for reports and emergency contact readiness.</p>
          </div>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Updated {new Date(userProfile.updatedAt).toLocaleTimeString()}
          </span>
        </div>

        <div className="household-form-grid">
          <label className="form-field">
            <span>Full Name</span>
            <input
              type="text"
              className="text-input"
              placeholder="Your name"
              value={userProfile.fullName}
              onChange={(e) => onUpdateUserProfile({ fullName: e.target.value })}
            />
          </label>

          <label className="form-field">
            <span>Role</span>
            <select
              className="select-input"
              value={userProfile.role}
              onChange={(e) => onUpdateUserProfile({ role: e.target.value })}
            >
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              className="text-input"
              placeholder="name@example.com"
              value={userProfile.email}
              onChange={(e) => handleEmailChange(e.target.value)}
              aria-invalid={Boolean(emailError)}
            />
            {emailError && <span className="field-error">{emailError}</span>}
          </label>

          <label className="form-field">
            <span>Phone</span>
            <input
              type="tel"
              className="text-input"
              placeholder="(555) 123-4567"
              value={userProfile.phone}
              onChange={(e) => onUpdateUserProfile({ phone: e.target.value })}
            />
          </label>

          <label className="form-field">
            <span>Emergency Contact Name</span>
            <input
              type="text"
              className="text-input"
              placeholder="Out-of-area contact"
              value={userProfile.emergencyContactName}
              onChange={(e) => onUpdateUserProfile({ emergencyContactName: e.target.value })}
            />
          </label>

          <label className="form-field">
            <span>Emergency Contact Phone</span>
            <input
              type="tel"
              className="text-input"
              placeholder="(555) 987-6543"
              value={userProfile.emergencyContactPhone}
              onChange={(e) => onUpdateUserProfile({ emergencyContactPhone: e.target.value })}
            />
          </label>
        </div>
      </section>

      <div className="dash-split-grid">
        <section className="card card-pad" style={{ display: 'grid', gap: '1rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Active Property Details</h3>

          <label className="form-field">
            <span>Property Name</span>
            <input
              type="text"
              className="text-input"
              value={assessment.name}
              onChange={(e) => handlePropertyNameChange(e.target.value)}
              aria-invalid={Boolean(nameError)}
            />
            {nameError && <span className="field-error">{nameError}</span>}
          </label>

          <div className="form-two-col">
            <label className="form-field">
              <span>Property Type</span>
              <select
                className="select-input"
                value={assessment.propertyType}
                onChange={(e) => onUpdateProperty({ propertyType: e.target.value })}
              >
                {PROPERTY_TYPES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Year Built</span>
              <input
                type="number"
                className="text-input"
                value={assessment.yearBuilt}
                onChange={(e) => onUpdateProperty({ yearBuilt: Number(e.target.value) || 2000 })}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Square Footage</span>
            <input
              type="number"
              className="text-input"
              value={assessment.sqft}
              onChange={(e) => onUpdateProperty({ sqft: Number(e.target.value) || 1500 })}
            />
          </label>
        </section>

        <section className="card card-pad" style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Local Storage Database</h3>

          <div className="kpi-strip">
            <div className="kpi-box">
              <div className="kpi-val">{assessmentsCount}</div>
              <div className="kpi-lbl">Properties</div>
            </div>
            <div className="kpi-box">
              <div className="kpi-val">{snapshotsCount}</div>
              <div className="kpi-lbl">Snapshots</div>
            </div>
            <div className="kpi-box">
              <div className="kpi-val">{followUpCount}</div>
              <div className="kpi-lbl">Checklist Tasks</div>
            </div>
          </div>

          <div className="dash-list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Color Theme</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Currently using {theme === 'dark' ? 'Dark' : 'Light'} mode
              </div>
            </div>
            <button type="button" className="btn" onClick={onToggleTheme}>
              Switch to {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div className="dash-list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Export Full Database</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Download user profile, assessment results, and follow-up checklist as JSON.
              </div>
            </div>
            <button type="button" className="btn" onClick={onExportJson}>
              Export JSON
            </button>
          </div>

          <div className="dash-list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Reset Local Storage</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Restore default sample property, profile, and checklist.
              </div>
            </div>
            <button
              type="button"
              className="btn"
              style={{ color: 'var(--risk-critical-text)' }}
              onClick={onResetSample}
            >
              Reset Data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
