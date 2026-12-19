import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  FileUp,
  Info,
  Loader2,
  RotateCcw,
  Scale,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import WeightSliderPanel from '../components/common/WeightSliderPanel.jsx';
import RankingImpactPanel from '../components/simulator/RankingImpactPanel.jsx';
import ScenarioList from '../components/simulator/ScenarioList.jsx';
import SimulatorCharts from '../components/simulator/SimulatorCharts.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { SCORING_CRITERIA } from '../data/criteria.js';
import { compareVendors, fetchContracts } from '../services/analysisService.js';
import { compareScenarios, validateWeights } from '../utils/scoring.js';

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

function SimulatorPage() {
  const {
    defaultWeights,
    activeComparison,
    setActiveComparison,
    setLastComparisonSignature,
    setSelectedComparisonIds,
    qualityRatings,
    savedScenarios,
    saveScenario,
    renameScenario,
    deleteScenario,
  } = useWorkspace();

  const [activeWeights, setActiveWeights] = useState(() => ({ ...defaultWeights }));
  const [baselineId, setBaselineId] = useState('default');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [availableCount, setAvailableCount] = useState(null);
  const hasAttemptedLoadRef = useRef(false);

  const loadFromBackend = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const listRes = await fetchContracts({ page: 1, limit: 50 });
      const contracts = Array.isArray(listRes?.contracts) ? listRes.contracts : [];
      const totalAvailable =
        typeof listRes?.pagination?.total === 'number'
          ? listRes.pagination.total
          : contracts.length;
      setAvailableCount(totalAvailable);

      if (contracts.length < 2) {
        return;
      }

      const cappedContracts = contracts.slice(0, MAX_COMPARE_CONTRACTS);
      const ids = cappedContracts.map((c) => c.contractId);
      const scopedRatings = {};
      for (const id of ids) {
        const raw = qualityRatings?.[id];
        if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
          const num = Number(raw);
          if (Number.isFinite(num) && num >= 0 && num <= 100) {
            scopedRatings[id] = num;
          }
        }
      }

      const compareRes = await compareVendors({
        contractIds: ids,
        weights: defaultWeights,
        qualityRatings: scopedRatings,
      });
      setSelectedComparisonIds(ids);
      setActiveComparison(compareRes.comparison);
      setLastComparisonSignature(
        buildComparisonSignature(ids, defaultWeights, scopedRatings)
      );
    } catch (err) {
      setLoadError(err.message || 'Unable to load MongoDB contracts for simulation.');
    } finally {
      setLoading(false);
    }
  }, [
    defaultWeights,
    qualityRatings,
    setActiveComparison,
    setLastComparisonSignature,
    setSelectedComparisonIds,
  ]);

  useEffect(() => {
    if (!activeComparison?.vendors?.length && !hasAttemptedLoadRef.current) {
      hasAttemptedLoadRef.current = true;
      loadFromBackend();
    }
  }, [activeComparison, loadFromBackend]);

  const realVendors = activeComparison?.vendors || [];
  const validation = validateWeights(activeWeights);

  const activeBaselineScenario =
    baselineId === 'default'
      ? null
      : savedScenarios.find((s) => s.id === baselineId) ?? null;

  const baselineWeights =
    activeBaselineScenario?.weights ?? activeComparison?.weightsUsed ?? defaultWeights;
  const baselineLabel = activeBaselineScenario?.name ?? 'Comparison Baseline';

  const scenarioComparison = useMemo(() => {
    if (!realVendors.length || !validation.isValid) {
      return {
        baseline: [],
        current: [],
        changes: [],
        rankingChanged: false,
        weightShifts: [],
      };
    }
    return compareScenarios(realVendors, baselineWeights, activeWeights);
  }, [realVendors, baselineWeights, activeWeights, validation.isValid]);

  const handleSaveScenario = (name) => {
    if (!validation.isValid || !realVendors.length) return;
    const leader = scenarioComparison.current.find((v) => v.rank === 1);
    saveScenario({
      id: `scn-${Date.now()}`,
      name,
      weights: { ...activeWeights },
      createdAt: new Date().toISOString(),
      topVendor: leader?.name ?? null,
      topScore: leader?.totalScore ?? null,
    });
  };

  const handleLoadScenario = (scenario) => {
    setActiveWeights({ ...scenario.weights });
  };

  const handleDeleteScenario = (id) => {
    if (baselineId === id) {
      setBaselineId('default');
    }
    deleteScenario(id);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Decision Simulator"
        description="Simulate how changing business priorities shifts vendor rankings using the exact same deterministic engine as Vendor Comparison."
        badge={
          <Badge variant={realVendors.length >= 2 ? 'success' : 'purple'}>
            {realVendors.length >= 2
              ? `${realVendors.length} Real Vendors Loaded`
              : 'Signature Feature'}
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/comparison"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              Change Vendors
            </Link>
            <button
              type="button"
              onClick={() => setActiveWeights({ ...defaultWeights })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#8B5CF6]/50 hover:text-[#A78BFA]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Defaults
            </button>
          </div>
        }
      />

      {loading && (
        <SectionCard>
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-[#9999A1]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            Loading analyzed vendor contracts from MongoDB…
          </div>
        </SectionCard>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 text-xs text-[#F87171]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      {!loading && realVendors.length < 2 && (
        <SectionCard title="Waiting for Real Vendor Data">
          <EmptyState
            icon={Scale}
            title="At least 2 analyzed contracts are required to simulate rankings"
            description={
              availableCount === 1
                ? 'Only 1 analyzed contract was found in MongoDB. Upload and analyze at least one more vendor contract PDF in Analyze Contracts.'
                : 'No fabricated demo vendors are used here. Upload and analyze at least 2 real vendor contract PDFs to run live What-If simulations.'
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
        </SectionCard>
      )}

      {!loading && realVendors.length >= 2 && (
        <>
          {availableCount > MAX_COMPARE_CONTRACTS && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-3 text-xs text-[#FBBF24]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Showing the {MAX_COMPARE_CONTRACTS} most recently analyzed contracts (backend comparison limit is {MAX_COMPARE_CONTRACTS}). {availableCount} total contracts exist in MongoDB &mdash; use{' '}
                <Link to="/comparison" className="font-semibold underline underline-offset-2 hover:text-[#F5F5F5]">
                  Vendor Comparison
                </Link>{' '}
                to choose a specific subset.
              </span>
            </div>
          )}

          {activeComparison?.warnings?.length > 0 && (
            <div className="space-y-1 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-3 text-xs text-[#FBBF24]">
              {activeComparison.warnings.map((w) => (
                <p key={w} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-4 py-3 text-xs text-[#F5F5F5]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
            <p className="leading-relaxed text-[#9999A1]">
              Connected to live MongoDB contract comparison data using the exact same deterministic renormalization formula as Vendor Comparison. Missing criteria are excluded — never assumed to be zero.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <SectionCard
                title="Priority Weights"
                description="Drag sliders or pick a preset. Total weight must equal 100%."
              >
                <WeightSliderPanel
                  weights={activeWeights}
                  onChange={setActiveWeights}
                  onReset={() => setActiveWeights({ ...defaultWeights })}
                  idPrefix="sim"
                />
              </SectionCard>

              <SectionCard
                title="Comparison Baseline"
                description="Measure ranking shifts against the active comparison or a saved scenario."
              >
                <label htmlFor="baseline-select" className="sr-only">
                  Select baseline scenario
                </label>
                <select
                  id="baseline-select"
                  value={activeBaselineScenario ? activeBaselineScenario.id : 'default'}
                  onChange={(e) => setBaselineId(e.target.value)}
                  className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-xs font-medium text-[#F5F5F5] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                >
                  <option value="default">Active Comparison Weights</option>
                  {savedScenarios.map((scenario) => (
                    <option key={scenario.id} value={scenario.id}>
                      Saved: {scenario.name}
                    </option>
                  ))}
                </select>
              </SectionCard>
            </div>

            <div className="space-y-6 lg:col-span-8">
              <SectionCard
                title="Live Ranking & Impact Explanation"
                description={`Comparing active scenario against ${baselineLabel}`}
                actions={
                  <Badge variant={validation.isValid ? 'success' : 'warning'}>
                    {validation.isValid ? 'Live calculation active' : 'Fix weights to 100%'}
                  </Badge>
                }
              >
                {validation.isValid ? (
                  <RankingImpactPanel
                    comparison={scenarioComparison}
                    currentVendors={scenarioComparison.current}
                    baselineLabel={baselineLabel}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#F59E0B]/40 bg-[#F59E0B]/10 px-6 py-10 text-center">
                    <AlertCircle className="h-6 w-6 text-[#F59E0B]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#FBBF24]">
                      Weights currently total {validation.total}%
                    </p>
                    <p className="mt-1 max-w-md text-xs text-[#9999A1]">
                      Scoring is paused until criterion weights sum to exactly 100%. Adjust sliders or click &ldquo;Auto-normalize to 100%&rdquo;.
                    </p>
                  </div>
                )}
              </SectionCard>

              {validation.isValid && (
                <SectionCard
                  title="Score & Criteria Visualizations"
                  description="Interactive Recharts analytics updated deterministically with every slider change."
                >
                  <SimulatorCharts
                    baseline={scenarioComparison.baseline}
                    current={scenarioComparison.current}
                    baselineLabel={baselineLabel}
                  />
                </SectionCard>
              )}
            </div>
          </div>

          <SectionCard
            title="Saved Scenarios (Local Storage)"
            description="Save, rename, load, delete, or compare priority configurations across sessions."
          >
            <ScenarioList
              scenarios={savedScenarios}
              canSave={validation.isValid}
              baselineId={activeBaselineScenario?.id ?? 'default'}
              onSave={handleSaveScenario}
              onLoad={handleLoadScenario}
              onSetBaseline={setBaselineId}
              onRename={renameScenario}
              onDelete={handleDeleteScenario}
            />
          </SectionCard>

          <SectionCard
            title="Underlying Normalized Criterion Scores (0–100)"
            description="Real normalized scores derived from MongoDB contract extractions. Blank cells indicate missing or non-comparable criteria."
            contentClassName="p-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#29292D] bg-[#101012]/80 font-semibold text-[#9999A1]">
                    <th className="px-5 py-3">Vendor</th>
                    {SCORING_CRITERIA.map((criterion) => (
                      <th key={criterion.key} className="px-3 py-3 text-right">
                        {criterion.shortLabel}
                        <span className="ml-1 font-normal text-[#686872]">
                          ({activeWeights[criterion.key]}%)
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29292D]">
                  {realVendors.map((vendor) => (
                    <tr key={vendor.contractId} className="hover:bg-[#1D1D20]/40">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[#F5F5F5]">{vendor.vendorName}</p>
                        <p className="text-[11px] text-[#686872]">{vendor.originalName}</p>
                      </td>
                      {SCORING_CRITERIA.map((criterion) => {
                        const score = vendor.criterionScores?.[criterion.key];
                        return (
                          <td
                            key={criterion.key}
                            className={`px-3 py-3 text-right font-medium ${
                              score !== null && score !== undefined
                                ? 'text-[#F5F5F5]'
                                : 'text-[#686872] italic'
                            }`}
                          >
                            {score !== null && score !== undefined ? score : 'Excluded'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}

export default SimulatorPage;
