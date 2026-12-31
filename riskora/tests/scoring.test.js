import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSESSMENT_ITEMS,
  CATEGORIES,
  INITIAL_ASSESSMENTS,
  createDefaultResponses,
} from '../src/data/assessmentData.js';
import {
  calculateAssessmentScore,
  classifyRiskPriority,
  generatePersonalizedRecommendations,
  getEffectiveStatus,
} from '../src/utils/scoring.js';

test('ASSESSMENT_ITEMS all map to valid CATEGORIES', () => {
  const validCatIds = new Set(CATEGORIES.map((c) => c.id));
  assert.ok(ASSESSMENT_ITEMS.length >= 30);
  ASSESSMENT_ITEMS.forEach((item) => {
    assert.ok(validCatIds.has(item.categoryId), `Invalid categoryId on ${item.id}`);
    assert.ok(item.title && item.description && item.remediation);
  });
});

test('createDefaultResponses("blank") marks all items unanswered', () => {
  const blank = createDefaultResponses('blank');
  assert.equal(Object.keys(blank).length, ASSESSMENT_ITEMS.length);
  Object.values(blank).forEach((resp) => {
    assert.equal(resp.status, 'unanswered');
    assert.equal(resp.mitigated, false);
  });
});

test('calculateAssessmentScore categorizes risks into high, medium, and low priority', () => {
  const sample = INITIAL_ASSESSMENTS[0];
  const result = calculateAssessmentScore(sample);

  assert.ok(result.overallScore >= 0 && result.overallScore <= 100);
  assert.ok(result.counts.risk > 0);
  assert.ok(result.counts.attention > 0);
  assert.ok(result.counts.incomplete > 0);

  const tiers = new Set(result.actionItems.map((i) => i.priorityTier));
  assert.ok(tiers.has('high'));
  assert.ok(tiers.has('medium'));
});

test('classifyRiskPriority boosts priority for household vulnerabilities', () => {
  const stairsItem = ASSESSMENT_ITEMS.find((i) => i.id === 'struct-stairs');
  const base = classifyRiskPriority(stairsItem, 'attention', [], { floors: 1, elderly: 0 });
  const boosted = classifyRiskPriority(stairsItem, 'attention', [], { floors: 2, elderly: 1 });
  assert.ok(boosted.priorityScore > base.priorityScore);
  assert.ok(boosted.priorityReasons.includes('Multi-story household'));
  assert.ok(boosted.priorityReasons.includes('Elderly residents'));
});

test('followUpChecklist combines unsafe and incomplete responses sorted by priorityScore', () => {
  const sample = INITIAL_ASSESSMENTS[0];
  const result = calculateAssessmentScore(sample);

  assert.ok(result.followUpChecklist.length > 0);
  const types = new Set(result.followUpChecklist.map((i) => i.followUpType));
  assert.ok(types.has('unsafe'));
  assert.ok(types.has('incomplete'));

  for (let i = 1; i < result.followUpChecklist.length; i += 1) {
    assert.ok(result.followUpChecklist[i - 1].priorityScore >= result.followUpChecklist[i].priorityScore);
  }
});

test('checklistTasks tracks pending, in_progress, and complete statuses and mitigation restores score', () => {
  const baseAssessment = structuredClone(INITIAL_ASSESSMENTS[0]);
  const baseResult = calculateAssessmentScore(baseAssessment);

  baseAssessment.responses['fire-dryer'].taskStatus = 'in_progress';
  baseAssessment.responses['water-sump'].mitigated = true;
  baseAssessment.responses['water-sump'].taskStatus = 'complete';

  const updatedResult = calculateAssessmentScore(baseAssessment);
  assert.ok(updatedResult.overallScore > baseResult.overallScore);

  const dryerTask = updatedResult.checklistTasks.find((t) => t.id === 'fire-dryer');
  const sumpTask = updatedResult.checklistTasks.find((t) => t.id === 'water-sump');
  assert.equal(dryerTask.taskStatus, 'in_progress');
  assert.equal(sumpTask.taskStatus, 'complete');
  assert.equal(getEffectiveStatus(baseAssessment.responses['water-sump']), 'safe');
});

test('generatePersonalizedRecommendations produces tailored guidance with timeframes', () => {
  const sample = INITIAL_ASSESSMENTS[0];
  const result = calculateAssessmentScore(sample);
  const recs = generatePersonalizedRecommendations(sample, result);

  assert.ok(recs.length > 0);
  recs.forEach((rec) => {
    assert.ok(['Immediate (24–48 hrs)', 'This Week', 'This Month'].includes(rec.timeframe));
    assert.ok(rec.why.length > 10);
    assert.ok(rec.action.length > 10);
  });
});
