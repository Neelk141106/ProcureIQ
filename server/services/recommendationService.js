import {
  compareContractDocuments,
  DEFAULT_COMPARISON_WEIGHTS,
} from './comparisonService.js';

const RISK_LEVEL_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function computeRiskPenaltyScore(riskAnalysis) {
  if (!riskAnalysis?.summary) return null;
  const s = riskAnalysis.summary;
  // Lower penalty is better; cap strictly >= 0
  return s.criticalCount * 40 + s.highCount * 20 + s.mediumCount * 8 + s.lowCount * 2;
}

function buildNegotiationOpportunities(contractDocs) {
  const opportunities = [];

  for (const doc of contractDocs) {
    const vendorName = doc?.extraction?.vendorName?.value || doc.originalName;
    const ext = doc?.extraction || {};
    const risks = doc?.riskAnalysis?.risks || [];

    // Evidence-backed negotiation opportunities from Risk Analysis
    for (const risk of risks) {
      if (risk.severity === 'Critical' || risk.severity === 'High') {
        opportunities.push({
          contractId: String(doc._id),
          vendorName,
          topic: risk.title,
          category: risk.category,
          suggestion: risk.recommendedAction,
          quote: risk.quote || null,
          page: risk.page || null,
          source: 'contract_evidence',
        });
      }
    }

    // Evidence-backed opportunities from extracted commercial fields
    const payment = ext.paymentTerms;
    if (payment?.value && /([4-9]\d|100)\s*%\s*(?:advance|upfront)/i.test(String(payment.value))) {
      opportunities.push({
        contractId: String(doc._id),
        vendorName,
        topic: 'Reduce advance payment requirement',
        category: 'Payment Terms',
        suggestion: `Negotiate lowering the upfront payment ("${payment.value}") closer to 10–30% tied to delivery/acceptance milestones.`,
        quote: payment.quote || null,
        page: payment.page || null,
        source: 'contract_evidence',
      });
    }

    if (!ext.warrantyPeriod?.value) {
      opportunities.push({
        contractId: String(doc._id),
        vendorName,
        topic: 'Specify warranty coverage',
        category: 'Warranty',
        suggestion: 'Warranty duration was not found in the contract. Request an explicit warranty duration and defect replacement SLA.',
        quote: null,
        page: null,
        source: 'general_suggestion',
      });
    }

    if (!ext.maintenanceSupportTerms?.value) {
      opportunities.push({
        contractId: String(doc._id),
        vendorName,
        topic: 'Clarify maintenance & support',
        category: 'Maintenance',
        suggestion: 'Maintenance/after-sales support was not specified. Ask whether AMC, spares, and support response SLAs are included.',
        quote: null,
        page: null,
        source: 'general_suggestion',
      });
    }

    if (!ext.cancellationTerms?.value) {
      opportunities.push({
        contractId: String(doc._id),
        vendorName,
        topic: 'Define cancellation & termination terms',
        category: 'Contractual Flexibility',
        suggestion: 'Cancellation terms are missing. Request mutual termination-for-convenience rights with clear notice period and fee caps.',
        quote: null,
        page: null,
        source: 'general_suggestion',
      });
    }
  }

  return opportunities.slice(0, 12);
}

/**
 * Generates deterministic, evidence-backed vendor recommendations built on top
 * of Phase 2's compareContractDocuments() engine. Never lets Gemini override rankings.
 */
export function buildVendorRecommendations(
  contractDocs = [],
  { weights = DEFAULT_COMPARISON_WEIGHTS, qualityRatings = {} } = {}
) {
  if (!Array.isArray(contractDocs) || contractDocs.length === 0) {
    return {
      sufficientData: false,
      message: 'No analyzed contracts found in MongoDB.',
      recommendations: {
        bestOverall: null,
        lowestCost: null,
        bestWarranty: null,
        fastestDelivery: null,
        lowestRisk: null,
        bestValue: null,
      },
      explanation: null,
      negotiationOpportunities: [],
      missingInformation: ['At least 2 analyzed contracts are required for comparative recommendations.'],
    };
  }

  if (contractDocs.length === 1) {
    const onlyDoc = contractDocs[0];
    return {
      sufficientData: false,
      message: 'Only 1 analyzed contract exists. Analyze at least one more vendor contract to generate comparative recommendations.',
      recommendations: {
        bestOverall: null,
        lowestCost: null,
        bestWarranty: null,
        fastestDelivery: null,
        lowestRisk: null,
        bestValue: null,
      },
      explanation: null,
      negotiationOpportunities: buildNegotiationOpportunities(contractDocs),
      missingInformation: [`Upload a second vendor contract to compare against ${onlyDoc.originalName}.`],
    };
  }

  const comparison = compareContractDocuments(contractDocs, {
    weights,
    qualityRatings,
  });

  const docById = new Map(contractDocs.map((d) => [String(d._id), d]));
  const vendorById = new Map(comparison.vendors.map((v) => [v.contractId, v]));

  // Best Overall (from deterministic Phase 2 ranking)
  const topRanking = comparison.rankings[0] || null;
  const bestOverall = topRanking
    ? {
        contractId: topRanking.contractId,
        vendorName: topRanking.vendorName,
        score: topRanking.overallScore,
        coveragePct: topRanking.coveragePct,
        isComplete: topRanking.isComplete,
        isTie: topRanking.isTie,
        lowConfidence: topRanking.coveragePct < 50,
        confidenceNote:
          topRanking.coveragePct < 50
            ? 'Low confidence: less than 50% of scoring weight is backed by extracted contract data.'
            : topRanking.coveragePct < 70
              ? 'Moderate confidence: some scoring criteria are missing and were renormalized.'
              : null,
        reason: `Ranked #${topRanking.rank}${topRanking.isTie ? ' (tied)' : ''} using deterministic weighted scoring (${topRanking.overallScore}/100, ${topRanking.coveragePct}% weight covered).`,
      }
    : null;

  // Lowest Cost — prefer complete TCO when >= 2 vendors have matching-currency complete TCO; else price winner
  const completeTcoVendors = contractDocs
    .map((doc) => ({
      contractId: String(doc._id),
      vendorName: doc?.extraction?.vendorName?.value || doc.originalName,
      tco: doc?.tcoAnalysis,
    }))
    .filter((entry) => entry.tco?.status === 'complete' && typeof entry.tco?.totals?.totalTco === 'number');

  const tcoCurrencies = Array.from(
    new Set(completeTcoVendors.map((v) => v.tco.currency).filter(Boolean))
  );

  let lowestCost = null;
  if (completeTcoVendors.length >= 2 && tcoCurrencies.length === 1) {
    completeTcoVendors.sort((a, b) => a.tco.totals.totalTco - b.tco.totals.totalTco);
    const bestTco = completeTcoVendors[0];
    lowestCost = {
      contractId: bestTco.contractId,
      vendorName: bestTco.vendorName,
      basis: 'complete_tco',
      value: `${bestTco.tco.currency} ${bestTco.tco.totals.totalTco.toLocaleString()}`,
      reason: `Lowest verified complete TCO over ${bestTco.tco.ownershipYears} year(s) across ${completeTcoVendors.length} vendors.`,
    };
  } else {
    const priceWinner = comparison.criterionWinners.find((c) => c.criterion === 'price');
    if (priceWinner?.comparable && priceWinner.winners.length > 0) {
      lowestCost = {
        contractId: priceWinner.winners[0].contractId,
        vendorName: priceWinner.winners[0].vendorName,
        basis: 'quoted_price',
        value: priceWinner.winners[0].value,
        isTie: priceWinner.isTie,
        reason: 'Lowest comparable quoted contract price (complete TCO not yet available across vendors).',
      };
    }
  }

  // Best Warranty
  const warrantyWinner = comparison.criterionWinners.find((c) => c.criterion === 'warranty');
  const bestWarranty =
    warrantyWinner?.comparable && warrantyWinner.winners.length > 0
      ? {
          contractId: warrantyWinner.winners[0].contractId,
          vendorName: warrantyWinner.winners[0].vendorName,
          value: warrantyWinner.winners[0].value,
          isTie: warrantyWinner.isTie,
          reason: 'Longest normalized warranty duration among comparable contracts.',
        }
      : null;

  // Fastest Delivery
  const deliveryWinner = comparison.criterionWinners.find((c) => c.criterion === 'delivery');
  const fastestDelivery =
    deliveryWinner?.comparable && deliveryWinner.winners.length > 0
      ? {
          contractId: deliveryWinner.winners[0].contractId,
          vendorName: deliveryWinner.winners[0].vendorName,
          value: deliveryWinner.winners[0].value,
          isTie: deliveryWinner.isTie,
          reason: 'Shortest normalized delivery timeline among comparable contracts.',
        }
      : null;

  // Lowest Risk (only when >= 2 contracts have completed riskAnalysis)
  const riskScored = contractDocs
    .map((doc) => ({
      contractId: String(doc._id),
      vendorName: doc?.extraction?.vendorName?.value || doc.originalName,
      riskSummary: doc?.riskAnalysis?.summary || null,
      penaltyScore: computeRiskPenaltyScore(doc?.riskAnalysis),
    }))
    .filter((entry) => entry.penaltyScore !== null);

  let lowestRisk = null;
  if (riskScored.length >= 2) {
    riskScored.sort((a, b) => {
      if (a.penaltyScore !== b.penaltyScore) return a.penaltyScore - b.penaltyScore;
      return (
        (RISK_LEVEL_WEIGHT[a.riskSummary.overallRiskLevel] || 0) -
        (RISK_LEVEL_WEIGHT[b.riskSummary.overallRiskLevel] || 0)
      );
    });
    const bestRisk = riskScored[0];
    lowestRisk = {
      contractId: bestRisk.contractId,
      vendorName: bestRisk.vendorName,
      overallRiskLevel: bestRisk.riskSummary.overallRiskLevel,
      totalRisks: bestRisk.riskSummary.totalRisks,
      reason: `Lowest detected contractual risk exposure (${bestRisk.riskSummary.criticalCount} critical, ${bestRisk.riskSummary.highCount} high, ${bestRisk.riskSummary.mediumCount} medium).`,
    };
  }

  // Best Value (only if price/TCO is comparable, non-price data exists, AND >=50% weight covered)
  let bestValue = null;
  let bestValueWithheldReason = null;
  if (bestOverall && lowestCost) {
    const topVendor = vendorById.get(bestOverall.contractId);
    const hasPriceAndOther =
      topVendor?.criterionScores?.price !== null &&
      Object.entries(topVendor?.criterionScores || {}).some(
        ([k, val]) => k !== 'price' && val !== null
      );

    if (hasPriceAndOther && topVendor.coveragePct >= 50) {
      bestValue = {
        contractId: topVendor.contractId,
        vendorName: topVendor.vendorName,
        score: topVendor.overallScore,
        coveragePct: topVendor.coveragePct,
        reason: `Strongest balanced score across cost and non-price terms (${topVendor.overallScore}/100, ${topVendor.coveragePct}% weight covered).`,
      };
    } else if (hasPriceAndOther && topVendor.coveragePct < 50) {
      bestValueWithheldReason =
        `Best Value recommendation withheld for ${topVendor.vendorName} because only ${topVendor.coveragePct}% of scoring criteria weight is available.`;
    }
  }

  // Build detailed explanation for #1 ranked vendor
  let explanation = null;
  if (bestOverall) {
    const leaderVendor = vendorById.get(bestOverall.contractId);
    const leaderExp = comparison.explanations.find(
      (e) => e.contractId === bestOverall.contractId
    );
    const weaknesses = Object.entries(leaderVendor?.criterionScores || {})
      .filter(([, score]) => typeof score === 'number' && score < 70)
      .map(([key, score]) => `${key}: ${score}/100`);

    const tradeoffs = [];
    if (lowestCost && lowestCost.contractId !== bestOverall.contractId) {
      tradeoffs.push(`Not the lowest cost option (${lowestCost.vendorName} leads on ${lowestCost.basis === 'complete_tco' ? 'TCO' : 'price'}).`);
    }
    if (bestWarranty && bestWarranty.contractId !== bestOverall.contractId) {
      tradeoffs.push(`Shorter warranty than ${bestWarranty.vendorName} (${bestWarranty.value}).`);
    }
    if (fastestDelivery && fastestDelivery.contractId !== bestOverall.contractId) {
      tradeoffs.push(`Slower delivery than ${fastestDelivery.vendorName} (${fastestDelivery.value}).`);
    }
    if (lowestRisk && lowestRisk.contractId !== bestOverall.contractId) {
      tradeoffs.push(`Higher detected risk profile than ${lowestRisk.vendorName}.`);
    }

    explanation = {
      vendorName: bestOverall.vendorName,
      whyRankedFirst: leaderExp?.summary || bestOverall.reason,
      strengths: leaderExp?.strengths || [],
      weaknesses,
      tradeoffs,
      influencingCriteria: Object.entries(leaderVendor?.effectiveWeights || {})
        .filter(([, w]) => w > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([key, effectiveWeight]) => ({ key, effectiveWeight })),
      missingInformation: (leaderVendor?.excludedCriteria || []).map(
        (c) => `${c.label}: ${c.reason}`
      ),
    };
  }

  const missingInformation = [...comparison.warnings];
  if (!lowestRisk) {
    missingInformation.push(
      'Run Risk Detection on at least 2 contracts to unlock the Lowest-Risk recommendation.'
    );
  }
  if (completeTcoVendors.length < 2) {
    missingInformation.push(
      'Complete TCO analysis is unavailable for 2+ vendors; price-based comparisons use quoted base price only.'
    );
  }
  if (!contractDocs.some((d) => qualityRatings?.[String(d._id)] !== undefined)) {
    missingInformation.push(
      'No explicit quality ratings were provided; Quality criterion is excluded and weights renormalized.'
    );
  }
  if (bestValueWithheldReason) {
    missingInformation.push(bestValueWithheldReason);
  }

  return {
    sufficientData: true,
    comparedCount: contractDocs.length,
    weightsUsed: comparison.weightsUsed,
    rankings: comparison.rankings,
    recommendations: {
      bestOverall,
      lowestCost,
      bestWarranty,
      fastestDelivery,
      lowestRisk,
      bestValue,
    },
    explanation,
    negotiationOpportunities: buildNegotiationOpportunities(contractDocs),
    missingInformation,
  };
}
