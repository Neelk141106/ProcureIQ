import { SCORING_CRITERIA } from '../data/criteria.js';

export function getTotalWeight(weights = {}) {
  return SCORING_CRITERIA.reduce((sum, criterion) => {
    const raw = Number(weights[criterion.key]);
    return sum + (Number.isFinite(raw) ? raw : 0);
  }, 0);
}

export function validateWeights(weights = {}) {
  const total = Math.round(getTotalWeight(weights) * 100) / 100;
  const remaining = Math.round((100 - total) * 100) / 100;
  const hasInvalidValue = SCORING_CRITERIA.some((criterion) => {
    const value = Number(weights[criterion.key]);
    return !Number.isFinite(value) || value < 0 || value > 100;
  });

  return {
    total,
    remaining,
    hasInvalidValue,
    isValid: !hasInvalidValue && Math.abs(remaining) < 0.01,
  };
}

export function normalizeWeightsTo100(weights = {}) {
  const total = getTotalWeight(weights);
  if (total <= 0) {
    const equal = Math.floor(100 / SCORING_CRITERIA.length);
    const remainder = 100 - equal * SCORING_CRITERIA.length;
    return SCORING_CRITERIA.reduce((acc, criterion, index) => {
      acc[criterion.key] = equal + (index === 0 ? remainder : 0);
      return acc;
    }, {});
  }

  let running = 0;
  const normalized = {};
  SCORING_CRITERIA.forEach((criterion, index) => {
    const value = Math.max(0, Number(weights[criterion.key]) || 0);
    if (index === SCORING_CRITERIA.length - 1) {
      normalized[criterion.key] = Math.max(0, 100 - running);
    } else {
      const scaled = Math.round((value / total) * 100);
      normalized[criterion.key] = scaled;
      running += scaled;
    }
  });
  return normalized;
}

export function calculateVendorScores(vendors = [], weights = {}) {
  const validation = validateWeights(weights);
  if (!vendors.length || !validation.isValid) {
    return [];
  }

  const scored = vendors.map((vendor) => {
    const contributions = {};
    let totalScore = 0;

    SCORING_CRITERIA.forEach((criterion) => {
      const score = Number(vendor.scores?.[criterion.key]);
      const weight = Number(weights[criterion.key]) || 0;
      const safeScore = Number.isFinite(score) ? score : 0;
      const contribution = (safeScore * weight) / 100;
      contributions[criterion.key] = Math.round(contribution * 100) / 100;
      totalScore += contribution;
    });

    return {
      ...vendor,
      contributions,
      totalScore: Math.round(totalScore * 100) / 100,
    };
  });

  scored.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return a.name.localeCompare(b.name);
  });

  return scored.map((vendor, index) => ({
    ...vendor,
    rank: index + 1,
  }));
}

export function compareScenarios(vendors = [], baselineWeights = {}, currentWeights = {}) {
  const baseline = calculateVendorScores(vendors, baselineWeights);
  const current = calculateVendorScores(vendors, currentWeights);

  if (!baseline.length || !current.length) {
    return {
      baseline: [],
      current: [],
      changes: [],
      rankingChanged: false,
      weightShifts: [],
    };
  }

  const baselineMap = new Map(baseline.map((v) => [v.id, v]));

  const weightShifts = SCORING_CRITERIA.map((criterion) => {
    const from = Number(baselineWeights[criterion.key]) || 0;
    const to = Number(currentWeights[criterion.key]) || 0;
    return {
      key: criterion.key,
      label: criterion.label,
      from,
      to,
      delta: Math.round((to - from) * 100) / 100,
    };
  }).filter((shift) => shift.delta !== 0);

  const changes = current.map((vendor) => {
    const prev = baselineMap.get(vendor.id);
    const rankDelta = prev ? prev.rank - vendor.rank : 0;
    const scoreDelta = prev
      ? Math.round((vendor.totalScore - prev.totalScore) * 100) / 100
      : 0;

    const drivers = SCORING_CRITERIA.map((criterion) => {
      const prevContribution = prev?.contributions?.[criterion.key] ?? 0;
      const nextContribution = vendor.contributions?.[criterion.key] ?? 0;
      const contributionDelta =
        Math.round((nextContribution - prevContribution) * 100) / 100;
      return {
        key: criterion.key,
        label: criterion.label,
        contributionDelta,
        weightDelta: (Number(currentWeights[criterion.key]) || 0) -
          (Number(baselineWeights[criterion.key]) || 0),
      };
    })
      .filter((driver) => Math.abs(driver.contributionDelta) >= 0.05)
      .sort((a, b) => Math.abs(b.contributionDelta) - Math.abs(a.contributionDelta));

    return {
      id: vendor.id,
      name: vendor.name,
      baselineRank: prev?.rank ?? vendor.rank,
      currentRank: vendor.rank,
      rankDelta,
      baselineScore: prev?.totalScore ?? vendor.totalScore,
      currentScore: vendor.totalScore,
      scoreDelta,
      drivers,
    };
  });

  const rankingChanged = changes.some((item) => item.rankDelta !== 0);

  return {
    baseline,
    current,
    changes,
    rankingChanged,
    weightShifts,
  };
}

/**
 * Deterministic TCO calculation that never silently treats missing costs as zero.
 */
export function calculateTcoSummary(costItems = {}, categoryKeys = []) {
  let knownTotal = 0;
  let includedCount = 0;
  const missingKeys = [];

  categoryKeys.forEach((key) => {
    const val = costItems[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      knownTotal += val;
      includedCount += 1;
    } else {
      missingKeys.push(key);
    }
  });

  return {
    knownTotal: includedCount > 0 ? knownTotal : null,
    includedCount,
    missingKeys,
    isComplete: missingKeys.length === 0 && categoryKeys.length > 0,
  };
}
