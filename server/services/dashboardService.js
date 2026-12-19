import { parseNumericValue, normalizeCurrency, round2 } from '../utils/contractNormalizer.js';
import { compareContractDocuments } from './comparisonService.js';
import { buildVendorRecommendations } from './recommendationService.js';

/**
 * Aggregates real MongoDB-backed procurement intelligence metrics with zero
 * fabricated demo values. Never sums incompatible currencies or treats missing
 * values as zero.
 */
export function buildDashboardIntelligence(contractDocs = []) {
  const totalContracts = contractDocs.length;

  const vendorNames = new Set(
    contractDocs
      .map((doc) => doc?.extraction?.vendorName?.value)
      .filter((name) => typeof name === 'string' && name.trim() !== '')
      .map((name) => name.trim().toLowerCase())
  );

  // Total quoted contract value (only summed when currencies match!)
  let pricedCount = 0;
  let valueSum = 0;
  const quotedCurrencies = new Set();
  let missingCurrencyOnPrice = false;

  for (const doc of contractDocs) {
    const rawPrice = doc?.extraction?.totalContractValue?.value;
    const numPrice = parseNumericValue(rawPrice);
    if (numPrice === null) continue;
    pricedCount += 1;
    valueSum += numPrice;
    const cur = normalizeCurrency(
      doc?.extraction?.currency?.value,
      typeof rawPrice === 'string' ? rawPrice : null
    );
    if (cur) quotedCurrencies.add(cur);
    else missingCurrencyOnPrice = true;
  }

  let totalContractValue = null;
  let contractValueStatus = 'unavailable';
  let contractValueCurrency = null;

  if (pricedCount === 0) {
    contractValueStatus = 'unavailable';
  } else if (quotedCurrencies.size > 1) {
    contractValueStatus = 'currency_mismatch';
  } else if (quotedCurrencies.size === 1 && missingCurrencyOnPrice) {
    contractValueStatus = 'mixed_currency_metadata';
    contractValueCurrency = Array.from(quotedCurrencies)[0];
  } else {
    totalContractValue = round2(valueSum);
    contractValueCurrency = quotedCurrencies.size === 1 ? Array.from(quotedCurrencies)[0] : null;
    contractValueStatus = pricedCount === totalContracts ? 'complete' : 'partial';
  }

  // Risk summary across analyzed contracts
  let riskAnalyzedContracts = 0;
  let criticalRisks = 0;
  let highRisks = 0;
  let mediumRisks = 0;
  let lowRisks = 0;
  let totalDetectedRisks = 0;
  let highOrCriticalContracts = 0;
  let highestRiskContract = null;

  for (const doc of contractDocs) {
    const summary = doc?.riskAnalysis?.summary;
    if (!summary) continue;
    riskAnalyzedContracts += 1;
    const c = summary.criticalCount || 0;
    const h = summary.highCount || 0;
    const m = summary.mediumCount || 0;
    const l = summary.lowCount || 0;
    const total = typeof summary.totalRisks === 'number' ? summary.totalRisks : c + h + m + l;

    criticalRisks += c;
    highRisks += h;
    mediumRisks += m;
    lowRisks += l;
    totalDetectedRisks += total;

    if (c > 0 || h > 0) {
      highOrCriticalContracts += 1;
    }

    const severityScore = c * 40 + h * 20 + m * 8 + l * 2;
    if (severityScore > 0 && (!highestRiskContract || severityScore > highestRiskContract.severityScore)) {
      highestRiskContract = {
        contractId: String(doc._id),
        vendorName: doc?.extraction?.vendorName?.value || doc.originalName,
        overallRiskLevel: summary.overallRiskLevel,
        totalRisks: total,
        severityScore,
      };
    }
  }

  let overallRiskLevel = null;
  if (riskAnalyzedContracts > 0) {
    if (criticalRisks > 0) overallRiskLevel = 'Critical';
    else if (highRisks > 0) overallRiskLevel = 'High';
    else if (mediumRisks > 0) overallRiskLevel = 'Medium';
    else overallRiskLevel = 'Low';
  }

  // TCO summary
  let tcoAnalyzedContracts = 0;
  let tcoCompleteContracts = 0;
  const tcoCurrencyCounts = {};
  const tcoVendorBars = [];

  for (const doc of contractDocs) {
    const tco = doc?.tcoAnalysis;
    if (!tco) continue;
    tcoAnalyzedContracts += 1;
    if (tco.status === 'complete') {
      tcoCompleteContracts += 1;
    }
    if (tco.currency) {
      tcoCurrencyCounts[tco.currency] = (tcoCurrencyCounts[tco.currency] || 0) + 1;
    }
    if (typeof tco.totals?.knownSubtotal === 'number') {
      tcoVendorBars.push({
        contractId: String(doc._id),
        vendorName: doc?.extraction?.vendorName?.value || doc.originalName,
        status: tco.status,
        currency: tco.currency,
        basePrice: tco.totals.basePrice ?? 0,
        additional: (tco.totals.additionalOneTime ?? 0) + (tco.totals.recurringForPeriod ?? 0),
        knownSubtotal: tco.totals.knownSubtotal,
        totalTco: tco.totals.totalTco,
      });
    }
  }

  // Vendor comparison snapshot & recommendations (capped at 20 contracts)
  const compareSubset = contractDocs.slice(0, 20);
  const comparisonSnapshot =
    compareSubset.length >= 2 ? compareContractDocuments(compareSubset) : null;
  const recommendations =
    compareSubset.length >= 2 ? buildVendorRecommendations(compareSubset) : null;

  const rankableScores = (comparisonSnapshot?.rankings || [])
    .map((r) => r.overallScore)
    .filter((s) => typeof s === 'number' && Number.isFinite(s));
  const averageVendorScore =
    rankableScores.length > 0
      ? round2(rankableScores.reduce((sum, s) => sum + s, 0) / rankableScores.length)
      : null;

  // Important missing info rollup
  const importantMissingInfo = [];
  if (totalContracts === 0) {
    importantMissingInfo.push('No procurement contracts uploaded or analyzed yet.');
  } else {
    const missingRiskCount = totalContracts - riskAnalyzedContracts;
    const missingTcoCount = totalContracts - tcoAnalyzedContracts;
    if (missingRiskCount > 0) {
      importantMissingInfo.push(
        `${missingRiskCount} contract(s) have not had Risk Detection executed yet.`
      );
    }
    if (missingTcoCount > 0) {
      importantMissingInfo.push(
        `${missingTcoCount} contract(s) have not had TCO extraction executed yet.`
      );
    }
    if (contractValueStatus === 'currency_mismatch') {
      importantMissingInfo.push(
        `Multiple currencies detected (${Array.from(quotedCurrencies).join(', ')}); total contract value cannot be summed without exchange rates.`
      );
    }
    if (comparisonSnapshot?.warnings?.length > 0) {
      importantMissingInfo.push(...comparisonSnapshot.warnings);
    }
  }

  // Derived deterministic procurement insights (strictly real data)
  const insights = [];
  if (recommendations?.recommendations?.bestOverall) {
    const best = recommendations.recommendations.bestOverall;
    insights.push(
      `Top-ranked vendor: ${best.vendorName} (${best.score}/100, ${best.coveragePct}% criteria coverage).`
    );
  }
  if (highestRiskContract) {
    insights.push(
      `Highest risk exposure: ${highestRiskContract.vendorName} (${highestRiskContract.overallRiskLevel}, ${highestRiskContract.totalRisks} risk(s) detected).`
    );
  }
  if (recommendations?.recommendations?.lowestCost?.basis === 'complete_tco') {
    const lc = recommendations.recommendations.lowestCost;
    insights.push(`Lowest verified complete TCO: ${lc.vendorName} (${lc.value}).`);
  }
  if (totalContracts > 20) {
    insights.push(
      `Comparison overview covers the 20 most recently analyzed contracts out of ${totalContracts} stored.`
    );
  }

  const recentAnalyses = contractDocs.slice(0, 6).map((doc) => ({
    contractId: String(doc._id),
    originalName: doc.originalName,
    vendorName: doc?.extraction?.vendorName?.value || null,
    contractTitle: doc?.extraction?.contractTitle?.value || null,
    totalContractValue: doc?.extraction?.totalContractValue?.value ?? null,
    currency: doc?.extraction?.currency?.value || null,
    pageCount: doc.pageCount ?? null,
    hasRiskAnalysis: Boolean(doc.riskAnalysis),
    riskLevel: doc?.riskAnalysis?.summary?.overallRiskLevel || null,
    hasTcoAnalysis: Boolean(doc.tcoAnalysis),
    tcoStatus: doc?.tcoAnalysis?.status || null,
    analyzedAt: doc.analyzedAt || doc.createdAt || null,
  }));

  return {
    totals: {
      contractsAnalyzed: totalContracts,
      vendorsIdentified: vendorNames.size,
      totalDetectedRisks: riskAnalyzedContracts > 0 ? totalDetectedRisks : null,
      highOrCriticalRiskContracts: riskAnalyzedContracts > 0 ? highOrCriticalContracts : null,
      riskAnalyzedContracts,
      tcoAnalyzedContracts,
      tcoCompleteContracts,
      totalContractValue,
      contractValueCurrency,
      contractValueStatus,
      pricedContractsCount: pricedCount,
      averageVendorScore,
    },
    riskSummary: {
      analyzedContracts: riskAnalyzedContracts,
      totalRisks: totalDetectedRisks,
      criticalRisks,
      highRisks,
      mediumRisks,
      lowRisks,
      overallRiskLevel,
      highestRiskContract,
    },
    tcoOverview: {
      analyzedContracts: tcoAnalyzedContracts,
      completeContracts: tcoCompleteContracts,
      currencyBreakdown: tcoCurrencyCounts,
      vendors: tcoVendorBars,
    },
    vendorOverview: comparisonSnapshot
      ? {
          comparedCount: compareSubset.length,
          truncatedTo20: totalContracts > 20,
          priceComparable: comparisonSnapshot.priceComparable,
          comparableCurrency: comparisonSnapshot.comparableCurrency,
          averageScore: averageVendorScore,
          rankings: comparisonSnapshot.rankings,
        }
      : null,
    bestRecommendation: recommendations?.recommendations?.bestOverall || null,
    insights,
    recentAnalyses,
    importantMissingInfo,
    generatedAt: new Date().toISOString(),
  };
}
