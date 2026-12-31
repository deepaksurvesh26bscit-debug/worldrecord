import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ASSESSMENTS,
  PROPERTY_TYPES,
  REGIONAL_HAZARDS,
  createDefaultResponses,
} from './data/assessmentData';
import { calculateAssessmentScore } from './utils/scoring';
import {
  downloadAssessmentHtmlReport,
  generateAssessmentPdfReport,
} from './utils/pdfReport';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_SNAPSHOTS,
  exportFullDatabase,
  loadAssessments,
  loadSnapshots,
  loadThemePreference,
  loadUserProfile,
  resetAllStorage,
  saveAssessments,
  saveFollowUpChecklistForProperty,
  saveSnapshots,
  saveThemePreference,
  saveUserProfile,
} from './utils/storage';
import { RiskGauge } from './components/RiskGauge';
import { AssessmentInspector } from './components/AssessmentInspector';
import { ActionPlan } from './components/ActionPlan';
import { ChecklistManagement } from './components/ChecklistManagement';
import { AssessmentPrep } from './components/AssessmentPrep';
import { FireSafetyAssessment } from './components/FireSafetyAssessment';
import { ElectricalSafetyAssessment } from './components/ElectricalSafetyAssessment';
import { GasKitchenAssessment } from './components/GasKitchenAssessment';
import { StructuralSafetyAssessment } from './components/StructuralSafetyAssessment';
import { HomeSecurityAssessment } from './components/HomeSecurityAssessment';
import { EmergencyPreparednessAssessment } from './components/EmergencyPreparednessAssessment';
import { Dashboard } from './components/Dashboard';
import { SafetyGuidelines } from './components/SafetyGuidelines';
import { EmergencyResponseGuide } from './components/EmergencyResponseGuide';
import { ChecklistHistory } from './components/ChecklistHistory';
import { SettingsView } from './components/SettingsView';
import { NewPropertyModal } from './components/NewPropertyModal';
import { LandingPage } from './components/LandingPage';
import {
  AlertTriangleIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  CloseIcon,
  DashboardIcon,
  HistoryIcon,
  MenuIcon,
  MoonIcon,
  PlusIcon,
  PrinterIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SunIcon,
} from './components/Icons';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { id: 'assessment', label: 'Assessment', Icon: ClipboardCheckIcon },
  { id: 'guidelines', label: 'Safety Guidelines', Icon: BookOpenIcon },
  { id: 'emergency-guide', label: 'Emergency Guide', Icon: AlertTriangleIcon },
  { id: 'history', label: 'Assessment History', Icon: HistoryIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
];

export default function App() {
  const [userProfile, setUserProfile] = useState(loadUserProfile);
  const [assessments, setAssessments] = useState(loadAssessments);
  const [snapshots, setSnapshots] = useState(loadSnapshots);
  const [activeId, setActiveId] = useState(() => assessments[0]?.id || 'home-primary');
  const [view, setView] = useState('landing');
  const [activeNav, setActiveNav] = useState('dashboard');
  const [assessmentSubTab, setAssessmentSubTab] = useState('inspector');
  const [inspectorCategory, setInspectorCategory] = useState('all');
  const [theme, setTheme] = useState(loadThemePreference);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    saveUserProfile(userProfile);
  }, [userProfile]);

  useEffect(() => {
    saveAssessments(assessments);
  }, [assessments]);

  useEffect(() => {
    saveSnapshots(snapshots);
  }, [snapshots]);

  const activeAssessment =
    assessments.find((a) => a.id === activeId) || assessments[0];

  const scoreResult = useMemo(
    () => calculateAssessmentScore(activeAssessment),
    [activeAssessment]
  );

  useEffect(() => {
    if (activeAssessment?.id) {
      saveFollowUpChecklistForProperty(activeAssessment.id, scoreResult.checklistTasks);
    }
  }, [activeAssessment?.id, scoreResult.checklistTasks]);

  function updateActiveAssessment(updater) {
    setAssessments((prev) =>
      prev.map((item) =>
        item.id === activeAssessment.id
          ? { ...updater(item), updatedAt: new Date().toISOString() }
          : item
      )
    );
  }

  function handleUpdateItem(itemId, patch) {
    updateActiveAssessment((curr) => {
      const existing = curr.responses[itemId] || { status: 'unanswered', note: '', mitigated: false };
      const next = { ...existing, ...patch };
      if (patch.status === 'safe') {
        next.mitigated = false;
        next.taskStatus = 'complete';
      } else if (patch.status === 'na') {
        next.mitigated = false;
        next.taskStatus = undefined;
      } else if (patch.status === 'risk' || patch.status === 'attention') {
        if (!patch.taskStatus) {
          next.taskStatus = next.mitigated ? 'complete' : 'pending';
        }
      }
      return {
        ...curr,
        responses: {
          ...curr.responses,
          [itemId]: next,
        },
      };
    });
  }

  function handleToggleHazard(hazardId) {
    updateActiveAssessment((curr) => {
      const exists = curr.hazards.includes(hazardId);
      return {
        ...curr,
        hazards: exists
          ? curr.hazards.filter((h) => h !== hazardId)
          : [...curr.hazards, hazardId],
      };
    });
  }

  function handleCreateProperty({ name, propertyType, yearBuilt, sqft, preset }) {
    const newId = `prop-${Date.now()}`;
    const created = {
      id: newId,
      name,
      propertyType,
      yearBuilt,
      sqft,
      household: {
        floors: 1,
        residents: 1,
        children: 0,
        elderly: 0,
        pets: 0,
      },
      hazards: [],
      updatedAt: new Date().toISOString(),
      responses: createDefaultResponses(preset),
    };
    setAssessments((prev) => [created, ...prev]);
    setActiveId(newId);
    setIsModalOpen(false);
  }

  function handleSaveSnapshot() {
    const completed = scoreResult.counts.safe + scoreResult.counts.na;
    const total =
      completed +
      scoreResult.counts.risk +
      scoreResult.counts.attention +
      (scoreResult.counts.incomplete || 0);
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 100;

    const snap = {
      id: `snap-${Date.now()}`,
      propertyId: activeAssessment.id,
      propertyName: activeAssessment.name,
      score: scoreResult.overallScore,
      riskLabel: scoreResult.grade.label,
      completionPct,
      safeCount: scoreResult.counts.safe,
      openCount: scoreResult.counts.risk + scoreResult.counts.attention,
      createdAt: new Date().toISOString(),
    };
    setSnapshots((prev) => [snap, ...prev]);
  }

  function handleDuplicateAssessment(propId) {
    const source = assessments.find((a) => a.id === propId);
    if (!source) return;
    const copyId = `prop-${Date.now()}`;
    const copy = {
      ...source,
      id: copyId,
      name: `${source.name} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    setAssessments((prev) => [copy, ...prev]);
    setActiveId(copyId);
  }

  function handleDeleteAssessment(propId) {
    if (assessments.length <= 1) return;
    const remaining = assessments.filter((a) => a.id !== propId);
    setAssessments(remaining);
    if (activeId === propId) {
      setActiveId(remaining[0].id);
    }
  }

  function handleExportJson() {
    const db = exportFullDatabase();
    const blob = new Blob([JSON.stringify(db, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `riskora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleResetSample() {
    resetAllStorage();
    setUserProfile(DEFAULT_USER_PROFILE);
    setAssessments(INITIAL_ASSESSMENTS);
    setActiveId(INITIAL_ASSESSMENTS[0].id);
    setSnapshots(INITIAL_SNAPSHOTS);
  }

  function selectNav(navId) {
    setActiveNav(navId);
    setMobileMenuOpen(false);
  }

  const openActionCount = scoreResult.actionItems.filter((i) => !i.mitigated).length;

  if (view === 'landing') {
    return (
      <LandingPage
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onStartAssessment={() => {
          setView('assessment');
          setActiveNav('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="topbar no-print">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => setView('landing')}
            style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left' }}
            title="Back to Riskora Overview"
          >
            <div className="brand-mark">
              <ShieldCheckIcon size={21} />
            </div>
            <div>
              <div className="brand-title">Riskora</div>
              <div className="brand-subtitle">Home Risk Assessment</div>
            </div>
          </button>

          <nav className="workspace-nav" aria-label="Workspace navigation">
            {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className="workspace-nav-btn"
                aria-current={activeNav === id ? 'page' : undefined}
                onClick={() => selectNav(id)}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn"
              onClick={() => setIsModalOpen(true)}
            >
              <PlusIcon size={15} />
              <span>New Property</span>
            </button>

            <button
              type="button"
              className="btn"
              onClick={() =>
                generateAssessmentPdfReport({
                  assessment: activeAssessment,
                  scoreResult,
                  userProfile,
                })
              }
              title="Generate and save PDF assessment report"
            >
              <PrinterIcon size={15} />
              <span>Export PDF</span>
            </button>

            <button
              type="button"
              className="btn btn-icon"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            </button>

            <button
              type="button"
              className="btn btn-icon mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className="mobile-drawer-btn"
                aria-current={activeNav === id ? 'page' : undefined}
                onClick={() => selectNav(id)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
            <button
              type="button"
              className="mobile-drawer-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                setView('landing');
              }}
            >
              ← Landing Overview
            </button>
          </nav>
        )}
      </header>

      <main id="main-content" className="main-container">
        {/* Property Context & Regional Hazards */}
        <section className="card card-pad property-bar" aria-label="Property Profile">
          <div style={{ display: 'grid', gap: '0.45rem' }}>
            <div className="property-select-group">
              <select
                className="select-input"
                aria-label="Select property assessment"
                value={activeAssessment.id}
                onChange={(e) => setActiveId(e.target.value)}
                style={{ fontWeight: 600 }}
              >
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>

              <select
                className="select-input"
                aria-label="Property type"
                value={activeAssessment.propertyType}
                onChange={(e) =>
                  updateActiveAssessment((curr) => ({
                    ...curr,
                    propertyType: e.target.value,
                  }))
                }
              >
                {PROPERTY_TYPES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Built {activeAssessment.yearBuilt} · {activeAssessment.sqft.toLocaleString()} sq ft · Last updated{' '}
              {new Date(activeAssessment.updatedAt).toLocaleDateString()}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
              Regional Exposure Factors
            </span>
            <div className="hazard-chips" role="group" aria-label="Regional exposure factors">
              {REGIONAL_HAZARDS.map((hz) => {
                const pressed = activeAssessment.hazards.includes(hz.id);
                return (
                  <button
                    key={hz.id}
                    type="button"
                    className="chip-toggle"
                    aria-pressed={pressed}
                    onClick={() => handleToggleHazard(hz.id)}
                  >
                    <span>{pressed ? '✓' : '+'}</span>
                    <span>{hz.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeNav === 'assessment' && (
            <div className="view-tabs no-print" role="tablist" aria-label="Assessment mode">
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'prep'}
                onClick={() => setAssessmentSubTab('prep')}
              >
                Instructions &amp; Prep
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'fire-safety'}
                onClick={() => setAssessmentSubTab('fire-safety')}
              >
                Fire Safety
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'electrical-safety'}
                onClick={() => setAssessmentSubTab('electrical-safety')}
              >
                Electrical Safety
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'gas-kitchen'}
                onClick={() => setAssessmentSubTab('gas-kitchen')}
              >
                Gas &amp; Kitchen
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'structural-safety'}
                onClick={() => setAssessmentSubTab('structural-safety')}
              >
                Structural Safety
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'home-security'}
                onClick={() => setAssessmentSubTab('home-security')}
              >
                Home Security
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'emergency-prep'}
                onClick={() => setAssessmentSubTab('emergency-prep')}
              >
                Emergency Prep
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'inspector'}
                onClick={() => setAssessmentSubTab('inspector')}
              >
                Inspector
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'actions'}
                onClick={() => setAssessmentSubTab('actions')}
              >
                Action Plan ({openActionCount})
              </button>
              <button
                type="button"
                role="tab"
                className="view-tab"
                aria-selected={assessmentSubTab === 'tasks'}
                onClick={() => setAssessmentSubTab('tasks')}
              >
                Checklist Tasks ({scoreResult.checklistTasks.length})
              </button>
            </div>
          )}
        </section>

        {/* Active View */}
        {activeNav === 'dashboard' && (
          <Dashboard
            assessment={activeAssessment}
            scoreResult={scoreResult}
            onNavigateTab={(tab) => {
              if (tab === 'inspector' || tab === 'actions') {
                setAssessmentSubTab(tab);
                setActiveNav('assessment');
              } else {
                setActiveNav(tab);
              }
            }}
            onSelectCategoryInInspector={(catId) => {
              setInspectorCategory(catId);
              setAssessmentSubTab('inspector');
              setActiveNav('assessment');
            }}
            onToggleMitigated={(itemId, mitigated) =>
              handleUpdateItem(itemId, {
                mitigated,
                taskStatus: mitigated ? 'complete' : 'pending',
              })
            }
            onUpdateItem={handleUpdateItem}
            onExportPdf={() =>
              generateAssessmentPdfReport({
                assessment: activeAssessment,
                scoreResult,
                userProfile,
              })
            }
            onDownloadReport={() =>
              downloadAssessmentHtmlReport({
                assessment: activeAssessment,
                scoreResult,
                userProfile,
              })
            }
          />
        )}

        {activeNav === 'assessment' && (
          assessmentSubTab === 'prep' ? (
            <AssessmentPrep
              assessment={activeAssessment}
              onUpdatePropertyType={(propertyType) =>
                updateActiveAssessment((curr) => ({ ...curr, propertyType }))
              }
              onUpdateHousehold={(household) =>
                updateActiveAssessment((curr) => ({ ...curr, household }))
              }
              onStartInspection={() => setAssessmentSubTab('inspector')}
            />
          ) : (
            <div className="workspace-grid">
              <div>
                {assessmentSubTab === 'fire-safety' ? (
                  <FireSafetyAssessment
                    assessment={activeAssessment}
                    fireScore={
                      scoreResult.categoryStats.find((c) => c.id === 'fire')?.score ?? 100
                    }
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'electrical-safety' ? (
                  <ElectricalSafetyAssessment
                    assessment={activeAssessment}
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'gas-kitchen' ? (
                  <GasKitchenAssessment
                    assessment={activeAssessment}
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'structural-safety' ? (
                  <StructuralSafetyAssessment
                    assessment={activeAssessment}
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'home-security' ? (
                  <HomeSecurityAssessment
                    assessment={activeAssessment}
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'emergency-prep' ? (
                  <EmergencyPreparednessAssessment
                    assessment={activeAssessment}
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'inspector' ? (
                  <AssessmentInspector
                    assessment={activeAssessment}
                    categoryStats={scoreResult.categoryStats}
                    activeCategory={inspectorCategory}
                    onSelectCategory={setInspectorCategory}
                    onUpdateItem={handleUpdateItem}
                  />
                ) : assessmentSubTab === 'tasks' ? (
                  <ChecklistManagement
                    checklistTasks={scoreResult.checklistTasks}
                    onUpdateItem={handleUpdateItem}
                    onSelectCategoryInInspector={(catId) => {
                      setInspectorCategory(catId);
                      setAssessmentSubTab('inspector');
                    }}
                  />
                ) : (
                  <ActionPlan
                    actionItems={scoreResult.actionItems}
                    onToggleMitigated={(itemId, mitigated) =>
                      handleUpdateItem(itemId, {
                        mitigated,
                        taskStatus: mitigated ? 'complete' : 'pending',
                      })
                    }
                  />
                )}
              </div>

              <aside className="sticky-aside">
                <RiskGauge scoreResult={scoreResult} />
              </aside>
            </div>
          )
        )}

        {activeNav === 'guidelines' && (
          <SafetyGuidelines
            onStartZoneAssessment={(subTab) => {
              setAssessmentSubTab(subTab);
              setActiveNav('assessment');
            }}
            onOpenEmergencyGuide={() => setActiveNav('emergency-guide')}
          />
        )}

        {activeNav === 'emergency-guide' && (
          <EmergencyResponseGuide
            onNavigateAssessment={(subTab) => {
              setAssessmentSubTab(subTab);
              setActiveNav('assessment');
            }}
          />
        )}

        {activeNav === 'history' && (
          <ChecklistHistory
            assessments={assessments}
            activeId={activeAssessment.id}
            snapshots={snapshots}
            onSelectAssessment={(id) => {
              setActiveId(id);
              setActiveNav('dashboard');
            }}
            onSaveSnapshot={handleSaveSnapshot}
            onDuplicateAssessment={handleDuplicateAssessment}
            onDeleteAssessment={handleDeleteAssessment}
          />
        )}

        {activeNav === 'settings' && (
          <SettingsView
            userProfile={userProfile}
            assessment={activeAssessment}
            assessmentsCount={assessments.length}
            snapshotsCount={snapshots.length}
            followUpCount={scoreResult.checklistTasks.length}
            theme={theme}
            onUpdateUserProfile={(patch) =>
              setUserProfile((prev) => ({ ...prev, ...patch, updatedAt: new Date().toISOString() }))
            }
            onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            onUpdateProperty={(patch) =>
              updateActiveAssessment((curr) => ({ ...curr, ...patch }))
            }
            onExportJson={handleExportJson}
            onResetSample={handleResetSample}
          />
        )}
      </main>

      {isModalOpen && (
        <NewPropertyModal
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreateProperty}
        />
      )}
    </div>
  );
}
