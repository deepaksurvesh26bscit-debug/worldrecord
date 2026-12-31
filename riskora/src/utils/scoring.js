import { ASSESSMENT_ITEMS, CATEGORIES, PROPERTY_TYPES } from '../data/assessmentData.js';

const STATUS_SCORE_FACTOR = {
  safe: 1.0,
  attention: 0.45,
  risk: 0.0,
  na: null,
};

export function getEffectiveStatus(response) {
  if (!response || !response.status) return 'unanswered';
  if (response.mitigated && (response.status === 'risk' || response.status === 'attention')) {
    return 'safe';
  }
  return response.status;
}

export function getRiskGrade(score) {
  if (score >= 85) {
    return {
      label: 'Low Risk',
      badge: 'Optimal',
      colorToken: 'var(--risk-low)',
      bgToken: 'var(--risk-low-bg)',
      summary: 'Your home demonstrates strong baseline safety with minimal urgent exposures.',
    };
  }
  if (score >= 68) {
    return {
      label: 'Moderate Risk',
      badge: 'Manageable',
      colorToken: 'var(--risk-moderate)',
      bgToken: 'var(--risk-moderate-bg)',
      summary: 'Solid foundation, though targeted maintenance will meaningfully lower exposure.',
    };
  }
  if (score >= 45) {
    return {
      label: 'Elevated Risk',
      badge: 'Action Needed',
      colorToken: 'var(--risk-high)',
      bgToken: 'var(--risk-high-bg)',
      summary: 'Several high-impact vulnerabilities need prompt remediation.',
    };
  }
  return {
    label: 'Critical Risk',
    badge: 'Urgent',
    colorToken: 'var(--risk-critical)',
    bgToken: 'var(--risk-critical-bg)',
    summary: 'Immediate attention required on critical life-safety or structural items.',
  };
}

function getHouseholdRiskBoost(item, household = {}) {
  const floors = household.floors || 1;
  const children = household.children || 0;
  const elderly = household.elderly || 0;
  const pets = household.pets || 0;

  let boost = 0;
  const reasons = [];

  if (floors >= 2 && ['fire-escape', 'struct-stairs', 'struct-railings', 'struct-windows'].includes(item.id)) {
    boost += 10;
    reasons.push('Multi-story household');
  }
  if (children > 0 && ['env-chemicals', 'struct-windows', 'struct-railings', 'elec-grounding', 'gas-cooking'].includes(item.id)) {
    boost += 10;
    reasons.push('Children present');
  }
  if (elderly > 0 && ['struct-stairs', 'struct-floors', 'sec-lighting', 'gas-cooking'].includes(item.id)) {
    boost += 10;
    reasons.push('Elderly residents');
  }
  if (pets > 0 && ['env-chemicals', 'prep-evacuation', 'env-kit'].includes(item.id)) {
    boost += 8;
    reasons.push('Pets in home');
  }

  return { boost, reasons };
}

/**
 * Categorizes an identified risk into High, Medium, or Low priority
 * based on status severity, life-safety weight, regional hazards, and household profile.
 */
export function classifyRiskPriority(item, rawStatus, matchingHazards, household) {
  const statusBase = rawStatus === 'risk' ? 60 : 28;
  const severityPoints =
    item.severity === 'critical' ? 30 : item.severity === 'high' ? 20 : item.severity === 'medium' ? 10 : 0;
  const hazardPoints = matchingHazards.length * 15;
  const { boost: householdPoints, reasons: householdReasons } = getHouseholdRiskBoost(item, household);

  const priorityScore = statusBase + severityPoints + hazardPoints + householdPoints;

  const reasons = [];
  if (rawStatus === 'risk') reasons.push('Flagged High Risk');
  if (item.severity === 'critical' || item.severity === 'high') reasons.push(`${item.severity} severity`);
  if (matchingHazards.length > 0) reasons.push('Regional hazard match');
  reasons.push(...householdReasons);

  if (priorityScore >= 75) {
    return {
      priorityTier: 'high',
      priorityLabel: 'High Priority',
      priorityScore,
      priorityReasons: reasons,
    };
  }
  if (priorityScore >= 45) {
    return {
      priorityTier: 'medium',
      priorityLabel: 'Medium Priority',
      priorityScore,
      priorityReasons: reasons,
    };
  }
  return {
    priorityTier: 'low',
    priorityLabel: 'Low Priority',
    priorityScore,
    priorityReasons: reasons,
  };
}

export function calculateAssessmentScore(assessment) {
  const { responses = {}, hazards = [], propertyType = 'single-family', household = {} } = assessment;
  const propMeta = PROPERTY_TYPES.find((p) => p.id === propertyType) || PROPERTY_TYPES[0];

  let totalWeightedEarned = 0;
  let totalWeightedPossible = 0;

  const categoryStats = {};
  CATEGORIES.forEach((cat) => {
    categoryStats[cat.id] = {
      ...cat,
      earned: 0,
      possible: 0,
      score: 100,
      safeCount: 0,
      attentionCount: 0,
      riskCount: 0,
      naCount: 0,
      incompleteCount: 0,
      totalItems: 0,
    };
  });

  const actionItems = [];
  const incompleteItems = [];

  ASSESSMENT_ITEMS.forEach((item) => {
    const resp = responses[item.id] || { status: 'unanswered', note: '', mitigated: false };
    const rawStatus = resp.status || 'unanswered';
    const effectiveStatus = getEffectiveStatus(resp);
    const catStat = categoryStats[item.categoryId];
    catStat.totalItems += 1;

    if (effectiveStatus === 'na') {
      catStat.naCount += 1;
      return;
    }

    const matchingHazards = item.hazardTags.filter((tag) => hazards.includes(tag));

    if (effectiveStatus === 'unanswered') {
      catStat.incompleteCount += 1;
      const priority = classifyRiskPriority(item, 'attention', matchingHazards, household);
      const taskStatus =
        resp.taskStatus === 'complete'
          ? 'complete'
          : resp.taskStatus === 'in_progress'
          ? 'in_progress'
          : 'pending';
      incompleteItems.push({
        ...item,
        rawStatus: 'unanswered',
        mitigated: false,
        taskStatus,
        note: resp.note || '',
        matchingHazards,
        potentialGain: 0,
        followUpType: 'incomplete',
        ...priority,
      });
      return;
    }

    if (effectiveStatus === 'safe') catStat.safeCount += 1;
    if (effectiveStatus === 'attention') catStat.attentionCount += 1;
    if (effectiveStatus === 'risk') catStat.riskCount += 1;

    const hazardMultiplier = matchingHazards.length > 0 ? 1.25 : 1.0;
    const categoryWeight = catStat.weight;

    const possiblePts = item.maxPoints * hazardMultiplier * categoryWeight;
    const factor = STATUS_SCORE_FACTOR[effectiveStatus] ?? 1.0;
    const earnedPts = possiblePts * factor;

    catStat.possible += possiblePts;
    catStat.earned += earnedPts;

    totalWeightedPossible += possiblePts;
    totalWeightedEarned += earnedPts;

    if (rawStatus === 'risk' || rawStatus === 'attention') {
      const potentialGain = possiblePts * (1 - factor);
      const priority = classifyRiskPriority(item, rawStatus, matchingHazards, household);
      const isMitigated = Boolean(resp.mitigated);
      const taskStatus =
        isMitigated || resp.taskStatus === 'complete'
          ? 'complete'
          : resp.taskStatus === 'in_progress'
          ? 'in_progress'
          : 'pending';

      actionItems.push({
        ...item,
        rawStatus,
        mitigated: isMitigated,
        taskStatus,
        note: resp.note || '',
        matchingHazards,
        potentialGain: Math.round(potentialGain * 10) / 10,
        followUpType: 'unsafe',
        ...priority,
      });
    }
  });

  Object.values(categoryStats).forEach((stat) => {
    stat.score = stat.possible > 0 ? Math.round((stat.earned / stat.possible) * 100) : 100;
  });

  const rawOverall = totalWeightedPossible > 0 ? (totalWeightedEarned / totalWeightedPossible) * 100 : 100;
  const riskGap = 100 - rawOverall;
  const calibratedScore = Math.max(0, Math.min(100, Math.round(100 - riskGap * propMeta.baseModifier)));

  actionItems.sort((a, b) => {
    if (a.mitigated !== b.mitigated) return a.mitigated ? 1 : -1;
    return b.priorityScore - a.priorityScore;
  });

  const priorityGroups = {
    high: actionItems.filter((i) => !i.mitigated && i.priorityTier === 'high'),
    medium: actionItems.filter((i) => !i.mitigated && i.priorityTier === 'medium'),
    low: actionItems.filter((i) => !i.mitigated && i.priorityTier === 'low'),
  };

  const priorityCounts = {
    high: priorityGroups.high.length,
    medium: priorityGroups.medium.length,
    low: priorityGroups.low.length,
  };

  const allCounts = Object.values(categoryStats).reduce(
    (acc, c) => ({
      safe: acc.safe + c.safeCount,
      attention: acc.attention + c.attentionCount,
      risk: acc.risk + c.riskCount,
      na: acc.na + c.naCount,
      incomplete: acc.incomplete + c.incompleteCount,
    }),
    { safe: 0, attention: 0, risk: 0, na: 0, incomplete: 0 }
  );

  // Automatically generate prioritized follow-up checklist combining unsafe & incomplete responses
  const followUpChecklist = [
    ...actionItems.filter((i) => !i.mitigated),
    ...incompleteItems,
  ].sort((a, b) => b.priorityScore - a.priorityScore);

  const checklistTasks = [...actionItems, ...incompleteItems].sort((a, b) => {
    const order = { pending: 0, in_progress: 1, complete: 2 };
    if (order[a.taskStatus] !== order[b.taskStatus]) {
      return order[a.taskStatus] - order[b.taskStatus];
    }
    return b.priorityScore - a.priorityScore;
  });

  return {
    overallScore: calibratedScore,
    grade: getRiskGrade(calibratedScore),
    categoryStats: Object.values(categoryStats),
    actionItems,
    incompleteItems,
    followUpChecklist,
    checklistTasks,
    priorityGroups,
    priorityCounts,
    counts: allCounts,
  };
}

export function generatePersonalizedRecommendations(assessment, scoreResult) {
  const { household = {}, hazards = [], yearBuilt = 2000, propertyType = 'single-family' } = assessment;
  const openItems = scoreResult.actionItems.filter((item) => !item.mitigated);

  const recommendations = openItems.map((item) => {
    const contextNotes = [];
    if (item.rawStatus === 'risk') {
      contextNotes.push('Flagged as High Risk in your assessment');
    } else {
      contextNotes.push('Marked Needs Attention in your assessment');
    }

    if (item.matchingHazards.length > 0) {
      contextNotes.push(`amplified by your ${item.matchingHazards.join('/')} exposure`);
    }

    if ((household.children || 0) > 0 && ['env-chemicals', 'struct-windows', 'struct-railings', 'elec-grounding', 'gas-cooking'].includes(item.id)) {
      contextNotes.push('critical with children in the home');
    }
    if ((household.elderly || 0) > 0 && ['struct-stairs', 'struct-floors', 'sec-lighting', 'gas-cooking'].includes(item.id)) {
      contextNotes.push('high impact for elderly residents');
    }
    if ((household.floors || 1) >= 2 && ['fire-escape', 'struct-stairs', 'struct-railings', 'struct-windows'].includes(item.id)) {
      contextNotes.push(`important for your ${household.floors}-story layout`);
    }
    if ((household.pets || 0) > 0 && ['env-chemicals', 'prep-evacuation', 'env-kit'].includes(item.id)) {
      contextNotes.push('needed for pet safety');
    }

    const timeframe =
      item.priorityTier === 'high'
        ? 'Immediate (24–48 hrs)'
        : item.priorityTier === 'medium'
        ? 'This Week'
        : 'This Month';

    return {
      id: `rec-${item.id}`,
      itemId: item.id,
      categoryId: item.categoryId,
      title: item.title,
      priorityTier: item.priorityTier,
      priorityLabel: item.priorityLabel,
      timeframe,
      why: `${contextNotes.join(' · ')}.${item.note ? ` Your note: “${item.note}”` : ''}`,
      action: item.remediation,
      estimatedCost: item.estimatedCost,
      effort: item.effort,
      potentialGain: item.potentialGain,
    };
  });

  // Add property/household proactive tip when open items are low
  if (recommendations.length < 3 && yearBuilt < 1985) {
    recommendations.push({
      id: 'rec-proactive-age',
      itemId: 'fire-panel',
      categoryId: 'fire',
      title: `Pre-1985 Home Wiring & Plumbing Check (${propertyType})`,
      priorityTier: 'medium',
      priorityLabel: 'Proactive Tip',
      timeframe: 'This Month',
      why: `Built in ${yearBuilt}: older homes benefit from periodic AFCI/GFCI and supply-line checks even when no active defects are visible.`,
      action: 'Schedule a preventive electrical panel & supply-valve inspection every 2–3 years.',
      estimatedCost: '$0–$150',
      effort: 'Pro Inspection',
      potentialGain: 0,
    });
  }

  if (recommendations.length < 3 && hazards.length > 0) {
    recommendations.push({
      id: 'rec-proactive-hazard',
      itemId: 'prep-evacuation',
      categoryId: 'environment',
      title: 'Seasonal Regional Hazard Drill',
      priorityTier: 'low',
      priorityLabel: 'Proactive Tip',
      timeframe: 'This Month',
      why: `Tailored to your selected regional exposures (${hazards.join(', ')}).`,
      action: 'Review emergency shutoffs and run a 5-minute household evacuation drill at the start of each season.',
      estimatedCost: '$0',
      effort: 'Quick Win (15m)',
      potentialGain: 0,
    });
  }

  return recommendations;
}
