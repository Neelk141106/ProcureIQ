import { normalizeContractForComparison, round2 } from '../utils/contractNormalizer.js';

export const DEFAULT_COMPARISON_WEIGHTS = {
  price: 35,
  warranty: 20,
  delivery: 20,
  quality: 15,
  paymentTerms: 10,
  maintenance: 0,
  flexibility: 0,
};

export const CRITERION_LABELS = {
  price: 'Price',
  warranty: 'Warranty',
  delivery: 'Delivery',
  quality: 'Quality',
  paymentTerms: 'Payment Terms',
  maintenance: 'Maintenance / Support',
  flexibility: 'Contractual Flexibility',
};

const SUPPORTED_KEYS = Object.keys(DEFAULT_COMPARISON_WEIGHTS);

export function validateComparisonWeights(rawWeights) {
  if (rawWeights === undefined || rawWeights === null) {
    return { valid: true, weights: { ...DEFAULT_COMPARISON_WEIGHTS } };
  }

  if (typeof rawWeights !== 'object' || Array.isArray(rawWeights)) {
    return {
      valid: false,
      message: 'Weights must be a JSON object mapping criteria names to percentages.',
    };
  }

  const unknownKeys = Object.keys(rawWeights).filter(
    (key) => !SUPPORTED_KEYS.includes(key)
  );
  if (unknownKeys.length > 0) {
    return {
      valid: false,
      message: `Unsupported weight criteria: ${unknownKeys.join(', ')}. Supported: ${SUPPORTED_KEYS.join(', ')}.`,
    };
  }

  const normalized = {};
  let total = 0;

  for (const key of SUPPORTED_KEYS) {
    const value = rawWeights[key] === undefined ? 0 : Number(rawWeights[key]);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      return {
        valid: false,
        message: `Weight for "${key}" must be a number between 0 and 100.`,
      };
    }
    normalized[key] = value;
    total += value;
  }

  if (Math.abs(total - 100) > 0.01) {
    return {
      valid: false,
      message: `Scoring weights must total exactly 100%. Received ${round2(total)}%.`,
    };
  }

  return { valid: true, weights: normalized };
}

function getPriceScores(vendors) {
  const withPrice = vendors.filter((v) => typeof v.normalized.price === 'number');
  const currencies = Array.from(
    new Set(
      withPrice
        .map((v) => v.normalized.currency)
        .filter((cur) => typeof cur === 'string' && cur.length > 0)
    )
  );

  const missingCurrencyCount = withPrice.filter((v) => !v.normalized.currency).length;

  if (currencies.length > 1) {
    return {
      comparable: false,
      currency: null,
      currenciesDetected: currencies,
      reason: `Incompatible currencies detected (${currencies.join(', ')}). Direct price comparison is disabled without an exchange rate.`,
      scores: new Map(),
      winnerIds: [],
    };
  }

  if (currencies.length === 1 && missingCurrencyCount > 0) {
    return {
      comparable: false,
      currency: currencies[0],
      currenciesDetected: currencies,
      reason: 'One or more vendors have a quoted price without an identified currency. Direct price comparison is paused to avoid inaccurate ranking.',
      scores: new Map(),
      winnerIds: [],
    };
  }

  if (withPrice.length < 2) {
    return {
      comparable: false,
      currency: currencies[0] || null,
      currenciesDetected: currencies,
      reason:
        withPrice.length === 1
          ? 'Only one vendor has a numeric quoted price; at least two are required for comparative price scoring.'
          : 'No vendors have a parseable numeric total price.',
      scores: new Map(),
      winnerIds: [],
    };
  }

  const positivePrices = withPrice.map((v) => v.normalized.price);
  const minPrice = Math.min(...positivePrices);
  const maxPrice = Math.max(...positivePrices);
  const scores = new Map();

  for (const vendor of withPrice) {
    const p = vendor.normalized.price;
    if (minPrice === maxPrice) {
      scores.set(vendor.contractId, 100);
    } else if (minPrice === 0) {
      scores.set(vendor.contractId, p === 0 ? 100 : round2(Math.max(0, 100 - (p / maxPrice) * 100)));
    } else {
      scores.set(vendor.contractId, round2((minPrice / p) * 100));
    }
  }

  const winnerIds = withPrice
    .filter((v) => v.normalized.price === minPrice)
    .map((v) => v.contractId);

  return {
    comparable: true,
    currency: currencies[0] || null,
    currenciesDetected: currencies,
    reason: null,
    scores,
    winnerIds,
  };
}

function getDeliveryScores(vendors) {
  const withDelivery = vendors.filter((v) => typeof v.normalized.deliveryDays === 'number');
  if (withDelivery.length < 2) {
    return {
      comparable: false,
      scores: new Map(),
      winnerIds: withDelivery.map((v) => v.contractId),
      reason:
        withDelivery.length === 1
          ? 'Only one vendor specifies a parseable delivery timeline.'
          : 'No vendors specify a parseable delivery timeline.',
    };
  }

  const daysList = withDelivery.map((v) => v.normalized.deliveryDays);
  const minDays = Math.min(...daysList);
  const maxDays = Math.max(...daysList);
  const scores = new Map();

  for (const vendor of withDelivery) {
    const d = vendor.normalized.deliveryDays;
    if (minDays === maxDays) {
      scores.set(vendor.contractId, 100);
    } else if (minDays === 0) {
      scores.set(vendor.contractId, d === 0 ? 100 : round2(Math.max(0, 100 - (d / maxDays) * 100)));
    } else {
      scores.set(vendor.contractId, round2((minDays / d) * 100));
    }
  }

  const winnerIds = withDelivery
    .filter((v) => v.normalized.deliveryDays === minDays)
    .map((v) => v.contractId);

  return { comparable: true, scores, winnerIds, reason: null };
}

function getWarrantyScores(vendors) {
  const withWarranty = vendors.filter((v) => typeof v.normalized.warrantyMonths === 'number');
  if (withWarranty.length < 2) {
    return {
      comparable: false,
      scores: new Map(),
      winnerIds: withWarranty.map((v) => v.contractId),
      reason:
        withWarranty.length === 1
          ? 'Only one vendor specifies a parseable warranty duration.'
          : 'No vendors specify a parseable warranty duration.',
    };
  }

  const monthsList = withWarranty.map((v) => v.normalized.warrantyMonths);
  const maxMonths = Math.max(...monthsList);
  const scores = new Map();

  for (const vendor of withWarranty) {
    const m = vendor.normalized.warrantyMonths;
    scores.set(vendor.contractId, maxMonths === 0 ? 100 : round2((m / maxMonths) * 100));
  }

  const winnerIds = withWarranty
    .filter((v) => v.normalized.warrantyMonths === maxMonths)
    .map((v) => v.contractId);

  return { comparable: true, scores, winnerIds, reason: null };
}

function buildDirectCriterionScores(vendors, getter) {
  const scores = new Map();
  let maxScore = -1;

  for (const vendor of vendors) {
    const val = getter(vendor);
    if (typeof val === 'number' && Number.isFinite(val)) {
      scores.set(vendor.contractId, round2(val));
      if (val > maxScore) maxScore = val;
    }
  }

  const winnerIds =
    maxScore < 0
      ? []
      : vendors
          .filter((v) => scores.get(v.contractId) === maxScore)
          .map((v) => v.contractId);

  return { scores, winnerIds };
}

/**
 * Runs deterministic multi-vendor comparison across MongoDB Contract documents.
 * Missing or incomparable criteria are excluded per-vendor and remaining weights
 * are renormalized cleanly so missing data is never silently treated as zero.
 */
export function compareContractDocuments(
  contractDocs = [],
  { weights = DEFAULT_COMPARISON_WEIGHTS, qualityRatings = {} } = {}
) {
  const vendors = contractDocs.map((doc) => {
    const rating = qualityRatings?.[String(doc._id)];
    const parsedRating =
      typeof rating === 'number' ? rating : rating !== undefined ? Number(rating) : null;
    return normalizeContractForComparison(
      doc,
      Number.isFinite(parsedRating) ? parsedRating : null
    );
  });

  const priceResult = getPriceScores(vendors);
  const deliveryResult = getDeliveryScores(vendors);
  const warrantyResult = getWarrantyScores(vendors);
  const qualityResult = buildDirectCriterionScores(
    vendors,
    (v) => v.normalized.qualityRating
  );
  const paymentResult = buildDirectCriterionScores(
    vendors,
    (v) => v.normalized.paymentScore
  );
  const maintenanceResult = buildDirectCriterionScores(
    vendors,
    (v) => v.normalized.maintenanceScore
  );
  const flexibilityResult = buildDirectCriterionScores(
    vendors,
    (v) => v.normalized.flexibilityScore
  );

  const criterionMaps = {
    price: priceResult.scores,
    warranty: warrantyResult.scores,
    delivery: deliveryResult.scores,
    quality: qualityResult.scores,
    paymentTerms: paymentResult.scores,
    maintenance: maintenanceResult.scores,
    flexibility: flexibilityResult.scores,
  };

  const globalWarnings = [];
  const missingData = [];

  if (!priceResult.comparable && priceResult.reason) {
    globalWarnings.push(priceResult.reason);
  }
  if (!deliveryResult.comparable && deliveryResult.reason && weights.delivery > 0) {
    globalWarnings.push(deliveryResult.reason);
  }
  if (!warrantyResult.comparable && warrantyResult.reason && weights.warranty > 0) {
    globalWarnings.push(warrantyResult.reason);
  }

  // Compute per-vendor scores with missing-criterion exclusion & weight renormalization
  const enrichedVendors = vendors.map((vendor) => {
    const criterionScores = {};
    const contributions = {};
    const effectiveWeights = {};
    const excludedCriteria = [];

    let applicableWeightSum = 0;

    for (const key of SUPPORTED_KEYS) {
      const score = criterionMaps[key].has(vendor.contractId)
        ? criterionMaps[key].get(vendor.contractId)
        : null;
      criterionScores[key] = score;

      const configuredWeight = Number(weights[key]) || 0;
      if (configuredWeight > 0) {
        if (score !== null) {
          applicableWeightSum += configuredWeight;
        } else {
          excludedCriteria.push({
            key,
            label: CRITERION_LABELS[key],
            configuredWeight,
            reason:
              key === 'price' && !priceResult.comparable
                ? priceResult.reason
                : key === 'quality'
                  ? 'No evidence-backed or user-provided quality rating.'
                  : `${CRITERION_LABELS[key]} data missing or not directly comparable.`,
          });
          missingData.push({
            contractId: vendor.contractId,
            vendorName: vendor.vendorName,
            criterion: key,
            label: CRITERION_LABELS[key],
            configuredWeight,
            reason:
              key === 'price' && !priceResult.comparable
                ? priceResult.reason
                : key === 'quality'
                  ? 'No evidence-backed or user-provided quality rating.'
                  : 'Missing or unparseable extracted value.',
          });
        }
      }
    }

    let overallScore = null;
    if (applicableWeightSum > 0) {
      let weightedSum = 0;
      for (const key of SUPPORTED_KEYS) {
        const configuredWeight = Number(weights[key]) || 0;
        const score = criterionScores[key];
        if (configuredWeight > 0 && score !== null) {
          const effWeight = (configuredWeight / applicableWeightSum) * 100;
          const contribution = (score * configuredWeight) / applicableWeightSum;
          effectiveWeights[key] = round2(effWeight);
          contributions[key] = round2(contribution);
          weightedSum += contribution;
        } else {
          effectiveWeights[key] = 0;
          contributions[key] = 0;
        }
      }
      overallScore = round2(weightedSum);
    } else {
      for (const key of SUPPORTED_KEYS) {
        effectiveWeights[key] = 0;
        contributions[key] = 0;
      }
    }

    const coveragePct = round2(applicableWeightSum);
    const isComplete = excludedCriteria.length === 0;

    return {
      ...vendor,
      criterionScores,
      effectiveWeights,
      contributions,
      overallScore,
      coveragePct,
      isComplete,
      isRankable: overallScore !== null,
      excludedCriteria,
    };
  });

  // Sort rankable vendors descending; ties share competition rank (#1, #1, #3)
  const rankable = enrichedVendors
    .filter((v) => v.isRankable)
    .sort((a, b) => {
      if (Math.abs(b.overallScore - a.overallScore) > 0.01) {
        return b.overallScore - a.overallScore;
      }
      if (b.coveragePct !== a.coveragePct) {
        return b.coveragePct - a.coveragePct;
      }
      return a.vendorName.localeCompare(b.vendorName);
    });

  const unrankable = enrichedVendors.filter((v) => !v.isRankable);

  let currentRank = 1;
  const rankings = rankable.map((vendor, index) => {
    if (
      index > 0 &&
      Math.abs(vendor.overallScore - rankable[index - 1].overallScore) > 0.01
    ) {
      currentRank = index + 1;
    }

    const isTie = rankable.some(
      (other) =>
        other.contractId !== vendor.contractId &&
        Math.abs(other.overallScore - vendor.overallScore) <= 0.01
    );

    vendor.rank = currentRank;
    vendor.isTie = isTie;

    return {
      rank: currentRank,
      isTie,
      contractId: vendor.contractId,
      vendorName: vendor.vendorName,
      overallScore: vendor.overallScore,
      coveragePct: vendor.coveragePct,
      isComplete: vendor.isComplete,
      excludedCriteria: vendor.excludedCriteria.map((c) => c.key),
    };
  });

  for (const vendor of unrankable) {
    vendor.rank = null;
    vendor.isTie = false;
  }

  // Build criterion winners list
  const vendorById = new Map(enrichedVendors.map((v) => [v.contractId, v]));
  const winnersMeta = [
    { key: 'price', info: priceResult, format: (v) => `${v.normalized.currency || ''} ${v.normalized.price?.toLocaleString()}`.trim() },
    { key: 'delivery', info: deliveryResult, format: (v) => `${v.normalized.deliveryDays} days` },
    { key: 'warranty', info: warrantyResult, format: (v) => `${v.normalized.warrantyMonths} months` },
    { key: 'quality', info: qualityResult, format: (v) => `${v.normalized.qualityRating}/100` },
    { key: 'paymentTerms', info: paymentResult, format: (v) => `${v.normalized.paymentScore}/100 (${v.normalized.paymentNote})` },
    { key: 'maintenance', info: maintenanceResult, format: (v) => `${v.normalized.maintenanceScore}/100 (${v.normalized.maintenanceNote})` },
    { key: 'flexibility', info: flexibilityResult, format: (v) => `${v.normalized.flexibilityScore}/100 (${v.normalized.flexibilityNote})` },
  ];

  const criterionWinners = winnersMeta.map(({ key, info, format }) => {
    const winners = (info.winnerIds || [])
      .map((id) => vendorById.get(id))
      .filter(Boolean)
      .map((v) => ({
        contractId: v.contractId,
        vendorName: v.vendorName,
        value: format(v),
      }));

    return {
      criterion: key,
      label: CRITERION_LABELS[key],
      comparable: info.comparable !== undefined ? info.comparable : winners.length > 0,
      isTie: winners.length > 1,
      winners,
      note:
        info.reason ||
        (winners.length === 0 ? 'Insufficient data to determine winner.' : null),
    };
  });

  // Build transparent explanations per vendor
  const explanations = enrichedVendors.map((vendor) => {
    if (!vendor.isRankable) {
      return {
        contractId: vendor.contractId,
        vendorName: vendor.vendorName,
        summary: `${vendor.vendorName} could not be ranked because none of the weighted criteria had usable extracted data.`,
        strengths: [],
        gaps: vendor.excludedCriteria.map((c) => `${c.label} (${c.configuredWeight}%) excluded`),
      };
    }

    const strengths = SUPPORTED_KEYS.filter(
      (key) => (weights[key] || 0) > 0 && vendor.criterionScores[key] !== null
    )
      .map((key) => ({
        key,
        label: CRITERION_LABELS[key],
        score: vendor.criterionScores[key],
        effectiveWeight: vendor.effectiveWeights[key],
        contribution: vendor.contributions[key],
      }))
      .sort((a, b) => b.contribution - a.contribution)
      .map(
        (item) =>
          `${item.label}: ${item.score}/100 (effective weight ${item.effectiveWeight}%, +${item.contribution} pts)`
      );

    const gaps = vendor.excludedCriteria.map(
      (c) => `${c.label} (${c.configuredWeight}% weight excluded — remaining weights renormalized)`
    );

    const completenessNote = vendor.isComplete
      ? 'All weighted criteria were evaluated.'
      : `Partial data (${vendor.coveragePct}% of configured weight covered; remaining weights renormalized to 100%).`;

    return {
      contractId: vendor.contractId,
      vendorName: vendor.vendorName,
      summary: `Ranked #${vendor.rank}${vendor.isTie ? ' (tied)' : ''} with score ${vendor.overallScore}/100. ${completenessNote}`,
      strengths,
      gaps,
    };
  });

  return {
    weightsUsed: { ...weights },
    priceComparable: priceResult.comparable,
    comparableCurrency: priceResult.currency,
    currenciesDetected: priceResult.currenciesDetected,
    warnings: globalWarnings,
    vendors: enrichedVendors,
    rankings,
    criterionWinners,
    explanations,
    missingData,
  };
}
