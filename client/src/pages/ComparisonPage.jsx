import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calculator,
  FileText,
  FileUp,
  Info,
  Loader2,
  RefreshCw,
  Scale,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import Tabs from '../components/common/Tabs.jsx';
import WeightSliderPanel from '../components/common/WeightSliderPanel.jsx';
import ScoreBarChart from '../components/comparison/ScoreBarChart.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { SCORING_CRITERIA } from '../data/criteria.js';
import { compareVendors, fetchContracts, fetchVendorRecommendations } from '../services/analysisService.js';
import { formatScore, formatShortDate } from '../utils/formatters.js';
import { validateWeights } from '../utils/scoring.js';
import TcoPage from './TcoPage.jsx';

const COMPARISON_TABS = [
  { key: 'overview', label: 'Overview', icon: Scale },
  { key: 'commercial', label: 'Commercial Comparison', icon: Table2 },
  { key: 'tco', label: 'Total Cost of Ownership', icon: Calculator },
  { key: 'scoring', label: 'Scoring Breakdown', icon: SlidersHorizontal },
];

const MATRIX_ROWS = [
  { key: 'vendorName', label: 'Vendor Name', fieldKey: 'vendorName' },
  { key: 'contractTitle', label: 'Contract Title', fieldKey: 'contractTitle' },
  {
    key: 'price',
    label: 'Total Contract Price',
    fieldKey: 'totalContractValue',
    scoreKey: 'price',
    normalized: (v) =>
      v.normalized?.price !== null
        ? `${v.normalized.currency || 'Currency ?'} ${v.normalized.price.toLocaleString()}`
        : null,
  },
  {
    key: 'delivery',
    label: 'Delivery Timeline',
    fieldKey: 'deliveryTimeline',
    scoreKey: 'delivery',
    normalized: (v) =>
      v.normalized?.deliveryDays !== null ? `${v.normalized.deliveryDays} days` : null,
  },
  {
    key: 'warranty',
    label: 'Warranty Period',
    fieldKey: 'warrantyPeriod',
    scoreKey: 'warranty',
    normalized: (v) =>
      v.normalized?.warrantyMonths !== null ? `${v.normalized.warrantyMonths} months` : null,
  },
  {
    key: 'payment',
    label: 'Payment Terms',
    fieldKey: 'paymentTerms',
    scoreKey: 'paymentTerms',
    normalized: (v) =>
      v.normalized?.paymentScore !== null ? v.normalized.paymentNote : null,
  },
  {
    key: 'maintenance',
    label: 'Maintenance / Support',
    fieldKey: 'maintenanceSupportTerms',
    scoreKey: 'maintenance',
    normalized: (v) =>
      v.normalized?.maintenanceScore !== null ? v.normalized.maintenanceNote : null,
  },
  {
    key: 'cancellation',
    label: 'Cancellation Terms',
    fieldKey: 'cancellationTerms',
    scoreKey: 'flexibility',
  },
  { key: 'penalties', label: 'Penalties', fieldKey: 'penalties' },
  {
    key: 'performanceSecurity',
    label: 'Performance Security',
    fieldKey: 'performanceSecurity',
  },
  { key: 'duration', label: 'Contract Duration', fieldKey: 'contractDuration' },
];

const MAX_COMPARE_CONTRACTS = 20;

function buildComparisonSignature(ids, weights, ratings) {
  const sortedIds = [...ids].sort();
  const normalizedRatings = sortedIds.reduce((acc, id) => {
    const val = ratings?.[id];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      acc[id] = Number(val);
    }
    return acc;
  }, {});
  return JSON.stringify({
    contractIds: sortedIds,
    weights,
    qualityRatings: normalizedRatings,
  });
}

function getConfidenceVariant(confidence) {
  if (confidence === 'high') return 'success';
  if (confidence === 'medium') return 'warning';
  if (confidence === 'low') return 'danger';
  return 'neutral';
}

function ComparisonPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    defaultWeights,
    activeComparison,
    setActiveComparison,
    lastComparisonSignature,
    setLastComparisonSignature,
    selectedComparisonIds,
    setSelectedComparisonIds,
    qualityRatings,
    setQualityRatings,
  } = useWorkspace();

  const [weights, setWeights] = useState(() => ({ ...defaultWeights }));
  const [availableContracts, setAvailableContracts] = useState([]);
  const [loadingContracts, setLoadingContracts] = useState(true);
  const [contractsError, setContractsError] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [compareError, setCompareError] = useState(null);
  const [evidenceModal, setEvidenceModal] = useState(null);
  const [recommendationsData, setRecommendationsData] = useState(null);

  const requestedTab = searchParams.get('tab');
  const activeTab = COMPARISON_TABS.some((t) => t.key === requestedTab)
    ? requestedTab
    : 'overview';

  const setTab = (key) => {
    setSearchParams({ tab: key }, { replace: true });
  };

  const loadContracts = useCallback(async () => {
    setLoadingContracts(true);
    setContractsError(null);
    try {
      const data = await fetchContracts({ page: 1, limit: 50 });
      const list = Array.isArray(data?.contracts) ? data.contracts : [];
      setAvailableContracts(list);
    } catch (err) {
      setContractsError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to load analyzed contracts from backend.'
      );
    } finally {
      setLoadingContracts(false);
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  const toggleSelect = (id) => {
    setSelectedComparisonIds((prev) => {
      if (prev.includes(id)) {
        setCompareError(null);
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= MAX_COMPARE_CONTRACTS) {
        setCompareError(
          `A maximum of ${MAX_COMPARE_CONTRACTS} contracts can be compared at once.`
        );
        return prev;
      }
      setCompareError(null);
      return [...prev, id];
    });
  };

  const handleQualityChange = (contractId, rawVal) => {
    setQualityRatings((prev) => ({
      ...prev,
      [contractId]: rawVal,
    }));
  };

  const validation = validateWeights(weights);
  const currentSignature = buildComparisonSignature(
    selectedComparisonIds,
    weights,
    qualityRatings
  );
  const isComparisonOutdated = Boolean(
    activeComparison && lastComparisonSignature !== currentSignature
  );

  const handleCompare = async () => {
    if (selectedComparisonIds.length < 2) {
      setCompareError('Select at least 2 analyzed contracts to compare.');
      return;
    }
    if (selectedComparisonIds.length > MAX_COMPARE_CONTRACTS) {
      setCompareError(`A maximum of ${MAX_COMPARE_CONTRACTS} contracts can be compared at once.`);
      return;
    }
    if (!validation.isValid) {
      setCompareError(`Scoring weights must total 100% (currently ${validation.total}%).`);
      return;
    }

    const sanitizedRatings = {};
    for (const id of selectedComparisonIds) {
      const raw = qualityRatings[id];
      if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
        const num = Number(raw);
        if (!Number.isFinite(num) || num < 0 || num > 100) {
          setCompareError('Optional quality ratings must be numbers between 0 and 100.');
          return;
        }
        sanitizedRatings[id] = num;
      }
    }

    setComparing(true);
    setCompareError(null);
    try {
      const response = await compareVendors({
        contractIds: selectedComparisonIds,
        weights,
        qualityRatings: sanitizedRatings,
      });
      setActiveComparison(response.comparison);
      setLastComparisonSignature(
        buildComparisonSignature(selectedComparisonIds, weights, sanitizedRatings)
      );
      try {
        const recRes = await fetchVendorRecommendations({
          contractIds: selectedComparisonIds,
          weights,
          qualityRatings: sanitizedRatings,
        });
        setRecommendationsData(recRes);
      } catch {
        setRecommendationsData(null);
      }
    } catch (err) {
      setCompareError(err.message || 'Failed to compare selected vendors.');
    } finally {
      setComparing(false);
    }
  };

  const comparison = isComparisonOutdated ? null : activeComparison;
  const chartData = (comparison?.vendors || [])
    .filter((v) => v.overallScore !== null)
    .map((v) => ({
      id: v.contractId,
      name: v.vendorName.length > 20 ? `${v.vendorName.slice(0, 18)}…` : v.vendorName,
      totalScore: v.overallScore,
    }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendor Comparison"
        description="Select MongoDB-backed analyzed vendor contracts to run deterministic comparison, normalization, and evidence-backed scoring."
        badge={
          <Badge variant={isComparisonOutdated ? 'warning' : comparison ? 'success' : 'neutral'}>
            {isComparisonOutdated
              ? 'Outdated — Re-run Required'
              : comparison
                ? `${comparison.vendors.length} Vendors Compared`
                : `${availableContracts.length} Saved Contract${availableContracts.length === 1 ? '' : 's'}`}
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadContracts}
              disabled={loadingContracts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingContracts ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Open Simulator
            </Link>
          </div>
        }
      />

      {/* Vendor Selection Panel */}
      <SectionCard
        title={`Select Analyzed Vendors (${selectedComparisonIds.length} selected)`}
        description="Fetched live from GET /api/contracts. Choose 2 or more contracts and optionally enter evidence-backed quality ratings (0–100)."
        actions={
          <button
            type="button"
            onClick={handleCompare}
            disabled={comparing || selectedComparisonIds.length < 2 || !validation.isValid}
            className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {comparing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {comparing ? 'Comparing…' : 'Compare Selected Vendors'}
          </button>
        }
      >
        {loadingContracts ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#9999A1]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            Loading saved contracts from MongoDB…
          </div>
        ) : contractsError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 text-xs text-[#F87171]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{contractsError}</span>
          </div>
        ) : availableContracts.length < 2 ? (
          <EmptyState
            compact
            icon={FileUp}
            title={
              availableContracts.length === 0
                ? 'No analyzed contracts found in MongoDB'
                : 'At least 2 analyzed contracts are needed to compare'
            }
            description={
              availableContracts.length === 0
                ? 'Upload and analyze procurement contract PDFs first so real vendor data can be compared.'
                : `You currently have 1 analyzed contract (${availableContracts[0]?.originalName}). Analyze at least one more vendor contract PDF to run a comparison.`
            }
            action={
              <Link
                to="/analysis?tab=upload"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
              >
                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                Analyze Contracts
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {compareError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#F87171]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{compareError}</span>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#29292D] text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                    <th className="w-10 py-2.5 pr-2">Pick</th>
                    <th className="px-3 py-2.5">Vendor / Document</th>
                    <th className="px-3 py-2.5">Price</th>
                    <th className="px-3 py-2.5">Delivery</th>
                    <th className="px-3 py-2.5">Warranty</th>
                    <th className="px-3 py-2.5">Quality Rating (Optional)</th>
                    <th className="px-3 py-2.5 text-right">Analyzed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29292D]">
                  {availableContracts.map((contract) => {
                    const checked = selectedComparisonIds.includes(contract.contractId);
                    const sum = contract.summary || {};
                    return (
                      <tr
                        key={contract.contractId}
                        className={checked ? 'bg-[#8B5CF6]/8' : 'hover:bg-[#1D1D20]/40'}
                      >
                        <td className="py-3 pr-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelect(contract.contractId)}
                            aria-label={`Select ${sum.vendorName || contract.originalName}`}
                            className="h-4 w-4 rounded border-[#29292D] bg-[#101012] text-[#8B5CF6] focus:ring-[#8B5CF6]"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold text-[#F5F5F5]">
                            {sum.vendorName || contract.originalName}
                          </p>
                          <p className="text-[11px] text-[#686872]">
                            {contract.originalName}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-[#F5F5F5]">
                          {sum.totalContractValue !== null && sum.totalContractValue !== undefined
                            ? `${sum.currency || ''} ${sum.totalContractValue}`.trim()
                            : <span className="text-[#686872] italic">Not found</span>}
                        </td>
                        <td className="px-3 py-3 text-[#9999A1]">
                          {sum.deliveryTimeline || <span className="text-[#686872] italic">Not found</span>}
                        </td>
                        <td className="px-3 py-3 text-[#9999A1]">
                          {sum.warrantyPeriod || <span className="text-[#686872] italic">Not found</span>}
                        </td>
                        <td className="px-3 py-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            placeholder="Optional (0–100)"
                            value={qualityRatings[contract.contractId] ?? ''}
                            onChange={(e) =>
                              handleQualityChange(contract.contractId, e.target.value)
                            }
                            aria-label={`Optional quality rating for ${sum.vendorName || contract.originalName}`}
                            className="w-32 rounded-md border border-[#29292D] bg-[#101012] px-2 py-1 text-xs text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                          />
                        </td>
                        <td className="px-3 py-3 text-right text-[#686872]">
                          {formatShortDate(contract.analyzedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Outdated Comparison Warning Banner */}
      {isComparisonOutdated && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/12 p-4 text-xs text-[#FBBF24] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Comparison results are outdated</p>
              <p className="mt-0.5 text-[#F5F5F5]/85">
                Selected vendors, scoring weights, or quality ratings changed since the last run. Previous results are hidden so they cannot be mistaken for the latest inputs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCompare}
            disabled={comparing || selectedComparisonIds.length < 2 || !validation.isValid}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {comparing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Re-run Comparison
          </button>
        </div>
      )}

      {/* Global Warnings (e.g., Incompatible Currencies) */}
      {comparison?.warnings?.length > 0 && (
        <div
          role="alert"
          className="space-y-1.5 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4 text-xs text-[#FBBF24]"
        >
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Data Compatibility Notices
          </p>
          <ul className="list-disc space-y-1 pl-5 text-[#F5F5F5]/90">
            {comparison.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <Tabs items={COMPARISON_TABS} activeKey={activeTab} onChange={setTab} />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {!comparison ? (
            <SectionCard title="Comparison Results">
              <EmptyState
                compact
                icon={isComparisonOutdated ? AlertTriangle : Scale}
                title={
                  isComparisonOutdated
                    ? 'Inputs changed — re-run comparison'
                    : 'No comparison executed yet'
                }
                description={
                  isComparisonOutdated
                    ? 'Click Re-run Comparison to recalculate scores and rankings using your updated vendors, weights, or quality ratings.'
                    : 'Select 2 or more analyzed vendors above and click Compare Selected Vendors to run deterministic normalization, scoring, and ranking.'
                }
                action={
                  isComparisonOutdated && (
                    <button
                      type="button"
                      onClick={handleCompare}
                      disabled={comparing || selectedComparisonIds.length < 2 || !validation.isValid}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Re-run Comparison
                    </button>
                  )
                }
              />
            </SectionCard>
          ) : (
            <>
              {/* Ranking Cards */}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {comparison.vendors.map((vendor) => {
                  const explanation = comparison.explanations.find(
                    (e) => e.contractId === vendor.contractId
                  );
                  const isLeader = vendor.rank === 1;
                  return (
                    <div
                      key={vendor.contractId}
                      className={`flex flex-col rounded-xl border p-5 ${
                        isLeader
                          ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/10'
                          : 'border-[#29292D] bg-[#171719]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-bold ${
                              isLeader
                                ? 'bg-[#8B5CF6] text-[#09090B]'
                                : 'border border-[#29292D] bg-[#1D1D20] text-[#9999A1]'
                            }`}
                          >
                            {vendor.rank !== null ? `#${vendor.rank}` : '—'}
                          </span>
                          {vendor.isTie && <Badge variant="purple">Tie</Badge>}
                        </div>
                        <Badge variant={vendor.isComplete ? 'success' : 'warning'}>
                          {vendor.isComplete ? 'Complete' : `${vendor.coveragePct}% covered`}
                        </Badge>
                      </div>

                      <h3 className="mt-3 text-sm font-semibold text-[#F5F5F5]">
                        {vendor.vendorName}
                      </h3>
                      <p className="truncate text-[11px] text-[#686872]">
                        {vendor.originalName}
                      </p>

                      <div className="mt-3 flex items-baseline gap-1 border-t border-[#29292D] pt-3">
                        <span className="text-3xl font-semibold tracking-tight text-[#F5F5F5]">
                          {vendor.overallScore !== null
                            ? formatScore(vendor.overallScore)
                            : '—'}
                        </span>
                        <span className="text-xs text-[#686872]">/ 100</span>
                      </div>

                      {explanation && (
                        <p className="mt-2 text-xs leading-relaxed text-[#9999A1]">
                          {explanation.summary}
                        </p>
                      )}

                      {vendor.excludedCriteria?.length > 0 && (
                        <p className="mt-2 text-[11px] text-[#FBBF24]">
                          Excluded:{' '}
                          {vendor.excludedCriteria.map((c) => c.label).join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <SectionCard
                  title="Overall Weighted Score Chart"
                  description="Calculated deterministically with missing criteria excluded and renormalized."
                  className="lg:col-span-7"
                >
                  {chartData.length > 0 ? (
                    <ScoreBarChart data={chartData} />
                  ) : (
                    <EmptyState
                      compact
                      icon={Scale}
                      title="No rankable scores"
                      description="Selected contracts lacked usable data for the active weighted criteria."
                    />
                  )}
                </SectionCard>

                <SectionCard
                  title="Criterion Winners"
                  description="Best-performing vendor for each evaluated parameter."
                  className="lg:col-span-5"
                >
                  <div className="space-y-2.5">
                    {comparison.criterionWinners.map((item) => (
                      <div
                        key={item.criterion}
                        className="rounded-lg border border-[#29292D] bg-[#101012] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-semibold text-[#F5F5F5]">
                            <Award className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                            {item.label}
                          </span>
                          {item.isTie && <Badge variant="purple">Tie</Badge>}
                        </div>
                        {item.winners.length > 0 ? (
                          <p className="mt-1 text-[#9999A1]">
                            {item.winners
                              .map((w) => `${w.vendorName} (${w.value})`)
                              .join(', ')}
                          </p>
                        ) : (
                          <p className="mt-1 text-[#686872] italic">
                            {item.note || 'Insufficient data'}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>

              {/* Recommendations & Negotiation Intelligence */}
              {recommendationsData?.recommendations && (
                <SectionCard
                  title="Recommendations & Negotiation Intelligence"
                  description="Deterministic awards supplemented with evidence-backed negotiation opportunities."
                >
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { key: 'bestOverall', label: 'Best Overall' },
                        { key: 'lowestCost', label: 'Lowest Cost' },
                        { key: 'bestWarranty', label: 'Best Warranty' },
                        { key: 'fastestDelivery', label: 'Fastest Delivery' },
                        { key: 'lowestRisk', label: 'Lowest Risk' },
                        { key: 'bestValue', label: 'Best Value' },
                      ].map(({ key, label }) => {
                        const rec = recommendationsData.recommendations[key];
                        return (
                          <div
                            key={key}
                            className="rounded-lg border border-[#29292D] bg-[#101012] p-3 text-xs"
                          >
                            <p className="text-[10px] font-semibold tracking-wide text-[#A78BFA] uppercase">
                              {label}
                            </p>
                            {rec ? (
                              <>
                                <p className="mt-1 font-semibold text-[#F5F5F5]">
                                  {rec.vendorName}
                                </p>
                                <p className="mt-0.5 text-[11px] leading-snug text-[#9999A1]">
                                  {rec.reason}
                                </p>
                                {rec.confidenceNote && (
                                  <p className="mt-1 text-[10px] text-[#FBBF24]">
                                    {rec.confidenceNote}
                                  </p>
                                )}
                              </>
                            ) : (
                              <p className="mt-1 text-[11px] text-[#686872] italic">
                                Insufficient data
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {recommendationsData.explanation?.tradeoffs?.length > 0 && (
                      <div className="rounded-lg border border-[#29292D] bg-[#101012] p-3 text-xs">
                        <p className="font-semibold text-[#F5F5F5]">
                          Tradeoffs for {recommendationsData.explanation.vendorName}
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-[#9999A1]">
                          {recommendationsData.explanation.tradeoffs.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {recommendationsData.negotiationOpportunities?.length > 0 && (
                      <div className="border-t border-[#29292D] pt-4">
                        <p className="mb-2.5 text-xs font-semibold text-[#F5F5F5]">
                          Negotiation Opportunities ({recommendationsData.negotiationOpportunities.length})
                        </p>
                        <div className="grid gap-2.5 md:grid-cols-2">
                          {recommendationsData.negotiationOpportunities.map((opp, idx) => (
                            <div
                              key={`${opp.contractId}-${idx}`}
                              className="rounded-lg border border-[#29292D] bg-[#101012] p-3 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="font-semibold text-[#F5F5F5]">
                                  {opp.vendorName} · {opp.topic}
                                </span>
                                <Badge
                                  variant={
                                    opp.source === 'contract_evidence' ? 'purple' : 'neutral'
                                  }
                                >
                                  {opp.source === 'contract_evidence'
                                    ? 'Contract Evidence'
                                    : 'General Suggestion'}
                                </Badge>
                              </div>
                              <p className="mt-1 text-[11px] text-[#9999A1]">
                                {opp.suggestion}
                              </p>
                              {opp.quote && (
                                <p className="mt-1 text-[10px] text-[#686872] italic">
                                  {opp.page ? `p.${opp.page}: ` : ''}&ldquo;{opp.quote}&rdquo;
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </SectionCard>
              )}

              {/* Transparent Explanations & Missing Data */}
              <div className="grid gap-6 lg:grid-cols-2">
                <SectionCard
                  title="Ranking Explanations"
                  description="Exact criterion scores, effective renormalized weights, and point contributions."
                >
                  <div className="space-y-3">
                    {comparison.explanations.map((exp) => (
                      <div
                        key={exp.contractId}
                        className="rounded-lg border border-[#29292D] bg-[#101012] p-3.5 text-xs"
                      >
                        <p className="font-semibold text-[#F5F5F5]">{exp.vendorName}</p>
                        <p className="mt-0.5 text-[#9999A1]">{exp.summary}</p>
                        {exp.strengths.length > 0 && (
                          <ul className="mt-2 space-y-1 text-[11px] text-[#34D399]">
                            {exp.strengths.map((s) => (
                              <li key={s}>+ {s}</li>
                            ))}
                          </ul>
                        )}
                        {exp.gaps.length > 0 && (
                          <ul className="mt-2 space-y-1 text-[11px] text-[#FBBF24]">
                            {exp.gaps.map((g) => (
                              <li key={g}>! {g}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  title={`Missing / Excluded Data (${comparison.missingData.length})`}
                  description="Criteria omitted from calculations rather than silently treated as zero."
                >
                  {comparison.missingData.length === 0 ? (
                    <p className="text-xs text-[#34D399]">
                      All active weighted criteria had usable data across selected vendors.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {comparison.missingData.map((entry, idx) => (
                        <li
                          key={`${entry.contractId}-${entry.criterion}-${idx}`}
                          className="rounded-lg border border-[#F59E0B]/25 bg-[#F59E0B]/8 p-3"
                        >
                          <p className="font-semibold text-[#F5F5F5]">
                            {entry.vendorName} &middot; {entry.label} ({entry.configuredWeight}%)
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#9999A1]">{entry.reason}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </SectionCard>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: COMMERCIAL COMPARISON MATRIX */}
      {activeTab === 'commercial' && (
        <SectionCard
          title="Side-by-Side Comparison Matrix"
          description="Click any cell with evidence to inspect its verbatim quotation, page reference, and confidence indicator."
          contentClassName="p-0"
        >
          {!comparison ? (
            <div className="p-6">
              <EmptyState
                compact
                icon={Table2}
                title="Run a comparison to populate the matrix"
                description="Select 2 or more vendors above and click Compare Selected Vendors."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#29292D] bg-[#101012]/80 text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                    <th className="w-48 px-5 py-3">Criterion</th>
                    {comparison.vendors.map((vendor) => (
                      <th key={vendor.contractId} className="px-4 py-3">
                        <p className="text-[#F5F5F5]">{vendor.vendorName}</p>
                        <p className="font-normal normal-case text-[#686872]">
                          {vendor.rank !== null ? `Rank #${vendor.rank}` : 'Unranked'}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29292D]">
                  {MATRIX_ROWS.map((row) => (
                    <tr key={row.key} className="align-top hover:bg-[#1D1D20]/35">
                      <td className="px-5 py-3.5 font-semibold text-[#F5F5F5]">
                        {row.label}
                      </td>
                      {comparison.vendors.map((vendor) => {
                        const field = vendor.fields?.[row.fieldKey];
                        const rawVal = field?.value;
                        const normVal = row.normalized ? row.normalized(vendor) : null;
                        const score = row.scoreKey
                          ? vendor.criterionScores?.[row.scoreKey]
                          : undefined;
                        const hasEvidence = Boolean(field?.quote || field?.page);

                        return (
                          <td key={vendor.contractId} className="px-4 py-3.5">
                            {rawVal !== null && rawVal !== undefined ? (
                              <div className="space-y-1">
                                <p className="font-medium text-[#F5F5F5]">{String(rawVal)}</p>
                                {normVal && (
                                  <p className="text-[11px] text-[#9999A1]">
                                    Normalized: {normVal}
                                  </p>
                                )}
                                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                  {score !== undefined && (
                                    <Badge variant={score !== null ? 'purple' : 'warning'}>
                                      {score !== null ? `${score}/100` : 'Excluded'}
                                    </Badge>
                                  )}
                                  {hasEvidence && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEvidenceModal({
                                          vendorName: vendor.vendorName,
                                          label: row.label,
                                          field,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 rounded border border-[#29292D] bg-[#1D1D20] px-1.5 py-0.5 text-[10px] font-medium text-[#A78BFA] hover:border-[#8B5CF6]/50"
                                    >
                                      <FileText className="h-2.5 w-2.5" aria-hidden="true" />
                                      Evidence
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#686872] italic">Not found</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}

      {/* TAB 3: TOTAL COST OF OWNERSHIP */}
      {activeTab === 'tco' && <TcoPage embedded />}

      {/* TAB 4: SCORING BREAKDOWN */}
      {activeTab === 'scoring' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard
            title="Configurable Criterion Weights"
            description="Adjust weights (must sum to 100%) and re-run Compare Selected Vendors."
            className="lg:col-span-5"
          >
            <WeightSliderPanel
              weights={weights}
              onChange={setWeights}
              onReset={() => setWeights({ ...defaultWeights })}
              idPrefix="cmp"
            />
          </SectionCard>

          <SectionCard
            title="Deterministic Scoring Methodology"
            description="Identical formula used across backend API and Decision Simulator."
            className="lg:col-span-7"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {SCORING_CRITERIA.map((criterion) => (
                <div
                  key={criterion.key}
                  className="rounded-lg border border-[#29292D] bg-[#101012] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#F5F5F5]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: criterion.color }}
                        aria-hidden="true"
                      />
                      {criterion.label}
                    </span>
                    <span className="text-xs font-semibold text-[#A78BFA]">
                      {weights[criterion.key]}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#9999A1]">
                    {criterion.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#29292D] bg-[#101012] px-3.5 py-2.5 text-[11px] text-[#9999A1]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
              <p>
                <strong className="text-[#F5F5F5]">Formula:</strong> Score = &Sigma;(criterionScore &times; configuredWeight / applicableWeightSum). Missing criteria are excluded and remaining weights renormalized to 100%. Incompatible currencies disable price scoring.
              </p>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Evidence Inspection Modal */}
      <Modal
        isOpen={Boolean(evidenceModal)}
        onClose={() => setEvidenceModal(null)}
        title={evidenceModal ? `${evidenceModal.vendorName} — ${evidenceModal.label}` : 'Evidence'}
        description="Supporting source quotation extracted directly from the contract PDF."
      >
        {evidenceModal && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">
                Page: {evidenceModal.field?.page ?? 'Not specified'}
              </Badge>
              <Badge variant={getConfidenceVariant(evidenceModal.field?.confidence)}>
                Confidence: {evidenceModal.field?.confidence ?? 'Not specified'}
              </Badge>
            </div>
            <div className="rounded-lg border border-[#29292D] bg-[#101012] p-3">
              <p className="text-[11px] text-[#686872]">Extracted Value</p>
              <p className="mt-1 font-medium text-[#F5F5F5]">
                {evidenceModal.field?.value ?? 'Not found'}
              </p>
            </div>
            <div className="rounded-lg border border-[#29292D] bg-[#101012] p-3">
              <p className="text-[11px] text-[#686872]">Source Quotation</p>
              <p className="mt-1 leading-relaxed text-[#9999A1]">
                {evidenceModal.field?.quote
                  ? `"${evidenceModal.field.quote}"`
                  : 'No verbatim quotation stored for this field.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ComparisonPage;
