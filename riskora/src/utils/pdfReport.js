import { ASSESSMENT_ITEMS, CATEGORIES, PROPERTY_TYPES } from '../data/assessmentData';
import { generatePersonalizedRecommendations } from './scoring';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatStatusLabel(status, mitigated) {
  if (mitigated && (status === 'risk' || status === 'attention')) return 'Mitigated (Safe)';
  switch (status) {
    case 'safe':
      return 'Safe';
    case 'attention':
      return 'Needs Attention';
    case 'risk':
      return 'High Risk';
    case 'na':
      return 'N/A';
    default:
      return 'Incomplete';
  }
}

function formatTaskStatus(taskStatus) {
  if (taskStatus === 'complete') return 'Complete';
  if (taskStatus === 'in_progress') return 'In Progress';
  return 'Pending';
}

export function buildReportHtml({ assessment, scoreResult, userProfile }) {
  const propLabel =
    PROPERTY_TYPES.find((p) => p.id === assessment.propertyType)?.label || assessment.propertyType;
  const categoryMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
  const recommendations = generatePersonalizedRecommendations(assessment, scoreResult);
  const identifiedRisks = scoreResult.actionItems.filter((item) => !item.mitigated);
  const followUpTasks = scoreResult.checklistTasks || [];
  const household = assessment.household || {};

  const answersRows = ASSESSMENT_ITEMS.map((item) => {
    const resp = assessment.responses[item.id] || { status: 'unanswered', note: '', mitigated: false };
    const statusText = formatStatusLabel(resp.status, resp.mitigated);
    return `
      <tr>
        <td>${escapeHtml(categoryMap[item.categoryId] || item.categoryId)}</td>
        <td><strong>${escapeHtml(item.title)}</strong></td>
        <td><span class="pill pill-${escapeHtml(resp.mitigated ? 'safe' : resp.status)}">${escapeHtml(statusText)}</span></td>
        <td>${escapeHtml(resp.note || '—')}</td>
      </tr>
    `;
  }).join('');

  const risksRows =
    identifiedRisks.length === 0
      ? '<tr><td colspan="4" class="empty">No active unmitigated risks identified.</td></tr>'
      : identifiedRisks
          .map(
            (risk) => `
          <tr>
            <td><strong>${escapeHtml(risk.title)}</strong><br/><span class="muted">${escapeHtml(categoryMap[risk.categoryId])}</span></td>
            <td><span class="pill pill-${escapeHtml(risk.priorityTier)}">${escapeHtml(risk.priorityLabel)}</span></td>
            <td>${escapeHtml(risk.priorityScore)}</td>
            <td>${escapeHtml(risk.remediation)}</td>
          </tr>
        `
          )
          .join('');

  const recommendationsHtml =
    recommendations.length === 0
      ? '<p class="empty">All checks are verified safe—no pending recommendations.</p>'
      : recommendations
          .map(
            (rec) => `
          <div class="card">
            <div class="card-head">
              <strong>${escapeHtml(rec.title)}</strong>
              <span class="pill pill-${escapeHtml(rec.priorityTier)}">${escapeHtml(rec.priorityLabel)} · ${escapeHtml(rec.timeframe)}</span>
            </div>
            <p class="muted"><strong>Why:</strong> ${escapeHtml(rec.why)}</p>
            <p><strong>Action:</strong> ${escapeHtml(rec.action)} <span class="muted">(${escapeHtml(rec.effort)} · Est. ${escapeHtml(rec.estimatedCost)})</span></p>
          </div>
        `
          )
          .join('');

  const followUpRows =
    followUpTasks.length === 0
      ? '<tr><td colspan="4" class="empty">No follow-up tasks pending.</td></tr>'
      : followUpTasks
          .map(
            (task, idx) => `
          <tr>
            <td>#${idx + 1}</td>
            <td><strong>${escapeHtml(task.title)}</strong><br/><span class="muted">${escapeHtml(categoryMap[task.categoryId])}</span></td>
            <td><span class="pill">${escapeHtml(formatTaskStatus(task.taskStatus))}</span></td>
            <td>${escapeHtml(task.followUpType === 'incomplete' ? 'Verify & complete check' : task.remediation)}</td>
          </tr>
        `
          )
          .join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Riskora Home Risk Assessment Report — ${escapeHtml(assessment.name)}</title>
    <style>
      @page { margin: 14mm; size: A4; }
      * { box-sizing: border-box; }
      body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: #0f172a;
        line-height: 1.45;
        margin: 0;
        font-size: 11.5px;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #0f766e;
        padding-bottom: 10px;
        margin-bottom: 14px;
      }
      h1 { margin: 0; font-size: 20px; color: #0f766e; }
      h2 { margin: 18px 0 8px; font-size: 14px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
      p { margin: 4px 0; }
      .muted { color: #475569; font-size: 10.5px; }
      .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-bottom: 14px;
      }
      .kpi {
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        padding: 8px 10px;
        background: #f8fafc;
      }
      .kpi-val { font-size: 18px; font-weight: 700; }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 12px;
      }
      th, td {
        border: 1px solid #e2e8f0;
        padding: 6px 8px;
        text-align: left;
        vertical-align: top;
      }
      th { background: #f1f5f9; font-weight: 600; }
      tr { break-inside: avoid; }
      .card {
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        padding: 8px 10px;
        margin-bottom: 8px;
        break-inside: avoid;
      }
      .card-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
      }
      .pill {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 600;
        background: #e2e8f0;
        color: #1e293b;
      }
      .pill-safe { background: #dcfce7; color: #166534; }
      .pill-attention, .pill-medium { background: #fef3c7; color: #92400e; }
      .pill-risk, .pill-high { background: #fee2e2; color: #991b1b; }
      .pill-low, .pill-na, .pill-unanswered { background: #f1f5f9; color: #475569; }
      .empty { text-align: center; color: #64748b; padding: 10px; }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>Riskora — Home Risk Assessment Report</h1>
        <p><strong>${escapeHtml(assessment.name)}</strong> · ${escapeHtml(propLabel)} · Built ${escapeHtml(assessment.yearBuilt)} · ${escapeHtml((assessment.sqft || 0).toLocaleString())} sq ft</p>
        <p class="muted">
          Prepared for: ${escapeHtml(userProfile?.fullName || 'Homeowner')} (${escapeHtml(userProfile?.role || 'Homeowner')})
          · Household: ${escapeHtml(household.floors || 1)} floor(s), ${escapeHtml(household.residents || 1)} resident(s), ${escapeHtml(household.children || 0)} children, ${escapeHtml(household.elderly || 0)} elderly, ${escapeHtml(household.pets || 0)} pets
        </p>
      </div>
      <div style="text-align: right;">
        <div class="kpi-val" style="color: #0f766e;">${escapeHtml(scoreResult.overallScore)} / 100</div>
        <div class="muted">${escapeHtml(scoreResult.grade.label)}</div>
        <div class="muted">Generated ${escapeHtml(new Date().toLocaleDateString())}</div>
      </div>
    </header>

    <div class="summary-grid">
      <div class="kpi">
        <div class="muted">Safe Checks</div>
        <div class="kpi-val">${escapeHtml(scoreResult.counts.safe)}</div>
      </div>
      <div class="kpi">
        <div class="muted">Identified Risks</div>
        <div class="kpi-val">${escapeHtml(identifiedRisks.length)}</div>
      </div>
      <div class="kpi">
        <div class="muted">Incomplete</div>
        <div class="kpi-val">${escapeHtml(scoreResult.counts.incomplete || 0)}</div>
      </div>
      <div class="kpi">
        <div class="muted">Follow-Up Tasks</div>
        <div class="kpi-val">${escapeHtml(followUpTasks.length)}</div>
      </div>
    </div>

    <h2>1. Identified Risks (Prioritized)</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 26%;">Risk Item</th>
          <th style="width: 16%;">Priority</th>
          <th style="width: 10%;">Score</th>
          <th>Recommended Remediation</th>
        </tr>
      </thead>
      <tbody>${risksRows}</tbody>
    </table>

    <h2>2. Personalized Safety Recommendations</h2>
    ${recommendationsHtml}

    <h2>3. Follow-Up Actions Checklist</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 8%;">Rank</th>
          <th style="width: 28%;">Task</th>
          <th style="width: 16%;">Status</th>
          <th>Action Required</th>
        </tr>
      </thead>
      <tbody>${followUpRows}</tbody>
    </table>

    <h2>4. Complete Assessment Answers</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 20%;">Zone</th>
          <th style="width: 30%;">Inspection Item</th>
          <th style="width: 16%;">Response</th>
          <th>Inspector Notes</th>
        </tr>
      </thead>
      <tbody>${answersRows}</tbody>
    </table>
  </body>
</html>`;
}

export function downloadAssessmentHtmlReport({ assessment, scoreResult, userProfile }) {
  const html = buildReportHtml({ assessment, scoreResult, userProfile });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = (assessment.name || 'home')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = url;
  link.download = `riskora-report-${slug || 'home'}-${new Date().toISOString().slice(0, 10)}.html`;
  link.click();
  URL.revokeObjectURL(url);
}

export function generateAssessmentPdfReport({ assessment, scoreResult, userProfile }) {
  const html = buildReportHtml({ assessment, scoreResult, userProfile });

  const printFrame = document.createElement('iframe');
  printFrame.style.position = 'fixed';
  printFrame.style.right = '0';
  printFrame.style.bottom = '0';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  printFrame.style.border = '0';
  printFrame.setAttribute('aria-hidden', 'true');
  document.body.appendChild(printFrame);

  const doc = printFrame.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(printFrame);
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    printFrame.contentWindow?.focus();
    printFrame.contentWindow?.print();
    setTimeout(() => {
      if (printFrame.parentNode) {
        printFrame.parentNode.removeChild(printFrame);
      }
    }, 1000);
  }, 150);
}
