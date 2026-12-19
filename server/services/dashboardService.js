import { compareContractDocuments } from './comparisonService.js';
import { buildVendorRecommendations } from './recommendationService.js';

/**
 * Aggregates real MongoDB-backed procurement intelligence metrics with zero
 * fabricated demo values.
 */
export function buildDashboardIntelligence(contractDocs = []) {
  const totalContracts = contractDocs.length;

  const vendorNames = new Set(
    contractDocs
      .map((doc) => doc?.extraction?.vendorName?.value)
      .filter((name) => typeof name === 'string' && name.trim() !== '')
      .map((name) => name.trim().toLowerCase())
  );

  // Risk summary across analyzed contracts
  let riskAnalyzedContracts = 0;
  let criticalRisks = 0;
  let highRisks = 0;
  let mediumRisks = 0;
  let lowRisks = 0;
  let highOrCriticalContracts = 0;

  for (const doc of contractDocs) {
    const summary = doc?.riskAnalysis?.summary;
    if (!summary) continue;
    riskAnalyzedContracts += 1;
    criticalRisks += summary.criticalCount || 0;
    highRisks += summary.highCount || 0;
    mediumRisks += summary.mediumCount || 0;
    lowRisks += summary.lowCount || 0;
    if ((summary.criticalCount || 0) > 0 || (summary.highCount || 0) > 0) {
      highOrCriticalContracts += 1;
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
    if (comparisonSnapshot?.warnings?.length > 0) {
      importantMissingInfo.push(...comparisonSnapshot.warnings);
    }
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
      highOrCriticalRiskContracts: highOrCriticalContracts,
      riskAnalyzedContracts,
      tcoAnalyzedContracts,
      tcoCompleteContracts,
    },
    riskSummary: {
      analyzedContracts: riskAnalyzedContracts,
      criticalRisks,
      highRisks,
      mediumRisks,
      lowRisks,
      overallRiskLevel,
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
          rankings: comparisonSnapshot.rankings,
        }
      : null,
    bestRecommendation: recommendations?.recommendations?.bestOverall || null,
    recentAnalyses,
    importantMissingInfo,
    generatedAt: new Date().toISOString(),
  };
}
