import { SCORING_CRITERIA } from '../data/criteria.js';

function round2(value) {
  return Math.round(value * 100) / 100;
}

export function getTotalWeight(weights = {}) {
  return SCORING_CRITERIA.reduce((sum, criterion) => {
    const raw = Number(weights[criterion.key]);
    return sum + (Number.isFinite(raw) ? raw : 0);
  }, 0);
}

export function validateWeights(weights = {}) {
  const total = round2(getTotalWeight(weights));
  const remaining = round2(100 - total);
  const hasInvalidValue = SCORING_CRITERIA.some((criterion) => {
    const value = weights[criterion.key] === undefined ? 0 : Number(weights[criterion.key]);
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
  const activeCriteria = SCORING_CRITERIA.filter(
    (c) => (Number(weights[c.key]) || 0) > 0
  );
  const targets = activeCriteria.length > 0 ? activeCriteria : SCORING_CRITERIA;
  const total = targets.reduce(
    (sum, c) => sum + Math.max(0, Number(weights[c.key]) || 0),
    0
  );

  const normalized = SCORING_CRITERIA.reduce((acc, c) => {
    acc[c.key] = 0;
    return acc;
  }, {});

  if (total <= 0) {
    const equal = Math.floor(100 / targets.length);
    const remainder = 100 - equal * targets.length;
    targets.forEach((c, idx) => {
      normalized[c.key] = equal + (idx === 0 ? remainder : 0);
    });
    return normalized;
  }

  let running = 0;
  targets.forEach((criterion, index) => {
    const value = Math.max(0, Number(weights[criterion.key]) || 0);
    if (index === targets.length - 1) {
      normalized[criterion.key] = Math.max(0, 100 - running);
    } else {
      const scaled = Math.round((value / total) * 100);
      normalized[criterion.key] = scaled;
      running += scaled;
    }
  });
  return normalized;
}

/**
 * Deterministic scoring formula identical to server/services/comparisonService.js:
 * - Excludes any missing/null criterion for that vendor (never assumes 0).
 * - Renormalizes remaining applicable weights to 100%.
 * - Assigns shared competition rank on equal scores (#1, #1, #3).
 */
export function calculateVendorScores(vendors = [], weights = {}) {
  const validation = validateWeights(weights);
  if (!vendors.length || !validation.isValid) {
    return [];
  }

  const scored = vendors.map((vendor) => {
    const id = vendor.contractId || vendor.id;
    const name = vendor.vendorName || vendor.name || 'Unnamed Vendor';
    const rawScores = vendor.criterionScores || vendor.scores || {};

    const contributions = {};
    const effectiveWeights = {};
    const excludedCriteria = [];
    let applicableWeightSum = 0;

    SCORING_CRITERIA.forEach((criterion) => {
      const configuredWeight = Number(weights[criterion.key]) || 0;
      const val = rawScores[criterion.key];
      const hasScore = typeof val === 'number' && Number.isFinite(val);

      if (configuredWeight > 0) {
        if (hasScore) {
          applicableWeightSum += configuredWeight;
        } else {
          excludedCriteria.push({
            key: criterion.key,
            label: criterion.label,
            configuredWeight,
          });
        }
      }
    });

    let totalScore = null;
    if (applicableWeightSum > 0) {
      let weightedSum = 0;
      SCORING_CRITERIA.forEach((criterion) => {
        const configuredWeight = Number(weights[criterion.key]) || 0;
        const val = rawScores[criterion.key];
        const hasScore = typeof val === 'number' && Number.isFinite(val);

        if (configuredWeight > 0 && hasScore) {
          const effWeight = (configuredWeight / applicableWeightSum) * 100;
          const contribution = (val * configuredWeight) / applicableWeightSum;
          effectiveWeights[criterion.key] = round2(effWeight);
          contributions[criterion.key] = round2(contribution);
          weightedSum += contribution;
        } else {
          effectiveWeights[criterion.key] = 0;
          contributions[criterion.key] = 0;
        }
      });
      totalScore = round2(weightedSum);
    } else {
      SCORING_CRITERIA.forEach((criterion) => {
        effectiveWeights[criterion.key] = 0;
        contributions[criterion.key] = 0;
      });
    }

    return {
      ...vendor,
      id,
      name,
      contributions,
      effectiveWeights,
      excludedCriteria,
      coveragePct: round2(applicableWeightSum),
      isComplete: excludedCriteria.length === 0,
      isRankable: totalScore !== null,
      totalScore,
    };
  });

  const rankable = scored
    .filter((v) => v.isRankable)
    .sort((a, b) => {
      if (Math.abs(b.totalScore - a.totalScore) > 0.01) {
        return b.totalScore - a.totalScore;
      }
      if (b.coveragePct !== a.coveragePct) {
        return b.coveragePct - a.coveragePct;
      }
      return a.name.localeCompare(b.name);
    });

  const unrankable = scored.filter((v) => !v.isRankable);

  let currentRank = 1;
  rankable.forEach((vendor, index) => {
    if (
      index > 0 &&
      Math.abs(vendor.totalScore - rankable[index - 1].totalScore) > 0.01
    ) {
      currentRank = index + 1;
    }
    vendor.rank = currentRank;
    vendor.isTie = rankable.some(
      (other) =>
        other.id !== vendor.id &&
        Math.abs(other.totalScore - vendor.totalScore) <= 0.01
    );
  });

  unrankable.forEach((vendor) => {
    vendor.rank = null;
    vendor.isTie = false;
  });

  return [...rankable, ...unrankable];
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
      delta: round2(to - from),
    };
  }).filter((shift) => shift.delta !== 0);

  const changes = current.map((vendor) => {
    const prev = baselineMap.get(vendor.id);
    const hasRanks = prev?.rank !== null && vendor.rank !== null;
    const rankDelta = hasRanks ? prev.rank - vendor.rank : 0;
    const hasScores = prev?.totalScore !== null && vendor.totalScore !== null;
    const scoreDelta = hasScores
      ? round2(vendor.totalScore - prev.totalScore)
      : null;

    const drivers = SCORING_CRITERIA.map((criterion) => {
      const prevContribution = prev?.contributions?.[criterion.key] ?? 0;
      const nextContribution = vendor.contributions?.[criterion.key] ?? 0;
      const contributionDelta = round2(nextContribution - prevContribution);
      return {
        key: criterion.key,
        label: criterion.label,
        contributionDelta,
        weightDelta:
          (Number(currentWeights[criterion.key]) || 0) -
          (Number(baselineWeights[criterion.key]) || 0),
      };
    })
      .filter((driver) => Math.abs(driver.contributionDelta) >= 0.05)
      .sort((a, b) => Math.abs(b.contributionDelta) - Math.abs(a.contributionDelta));

    return {
      id: vendor.id,
      name: vendor.name,
      baselineRank: prev?.rank ?? null,
      currentRank: vendor.rank,
      isTie: vendor.isTie,
      rankDelta,
      baselineScore: prev?.totalScore ?? null,
      currentScore: vendor.totalScore,
      scoreDelta,
      coveragePct: vendor.coveragePct,
      isComplete: vendor.isComplete,
      excludedCriteria: vendor.excludedCriteria,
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
