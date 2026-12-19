import { useMemo, useState } from 'react';
import { AlertCircle, Info, RotateCcw } from 'lucide-react';
import Badge from '../components/common/Badge.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import WeightSliderPanel from '../components/common/WeightSliderPanel.jsx';
import RankingImpactPanel from '../components/simulator/RankingImpactPanel.jsx';
import ScenarioList from '../components/simulator/ScenarioList.jsx';
import SimulatorCharts from '../components/simulator/SimulatorCharts.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { SCORING_CRITERIA } from '../data/criteria.js';
import {
  DEMO_SIMULATOR_NOTICE,
  DEMO_SIMULATOR_VENDORS,
} from '../data/demoSimulatorData.js';
import { compareScenarios, validateWeights } from '../utils/scoring.js';

function SimulatorPage() {
  const {
    defaultWeights,
    savedScenarios,
    saveScenario,
    renameScenario,
    deleteScenario,
  } = useWorkspace();

  const [activeWeights, setActiveWeights] = useState(() => ({ ...defaultWeights }));
  const [baselineId, setBaselineId] = useState('default');

  const validation = validateWeights(activeWeights);

  const activeBaselineScenario =
    baselineId === 'default'
      ? null
      : savedScenarios.find((s) => s.id === baselineId) ?? null;

  const baselineWeights = activeBaselineScenario?.weights ?? defaultWeights;
  const baselineLabel = activeBaselineScenario?.name ?? 'Default Weights';

  const scenarioComparison = useMemo(() => {
    if (!validation.isValid) {
      return {
        baseline: [],
        current: [],
        changes: [],
        rankingChanged: false,
        weightShifts: [],
      };
    }
    return compareScenarios(
      DEMO_SIMULATOR_VENDORS,
      baselineWeights,
      activeWeights
    );
  }, [activeWeights, baselineWeights, validation.isValid]);

  const handleSaveScenario = (name) => {
    if (!validation.isValid) return;
    const leader = scenarioComparison.current[0];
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
        description="Interactively adjust procurement priorities to simulate vendor score changes, criteria contributions, and live ranking shifts."
        badge={<Badge variant="purple">Signature Feature</Badge>}
        actions={
          <button
            type="button"
            onClick={() => setActiveWeights({ ...defaultWeights })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#8B5CF6]/50 hover:text-[#A78BFA]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-3 text-xs text-[#F5F5F5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
        <p className="leading-relaxed text-[#9999A1]">
          <strong className="text-[#FBBF24]">Illustrative Demo Data:</strong>{' '}
          {DEMO_SIMULATOR_NOTICE}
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
            description="Measure ranking shifts against defaults or a saved scenario."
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
              <option value="default">Workspace Default Weights</option>
              {savedScenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  Saved: {scenario.name}
                </option>
              ))}
            </select>
            <p className="mt-2 text-[11px] text-[#686872]">
              Change default weights in Settings or save scenarios below to compare strategies.
            </p>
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
        title="Underlying Illustrative Criterion Scores (0–100)"
        description="Transparent input matrix feeding the deterministic weighted scoring formula. Fictional preview values only."
        actions={<Badge variant="warning">Demo Preview Only</Badge>}
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#29292D] bg-[#101012]/80 font-semibold text-[#9999A1]">
                <th className="px-5 py-3">Vendor Profile</th>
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
              {DEMO_SIMULATOR_VENDORS.map((vendor) => (
                <tr key={vendor.id} className="hover:bg-[#1D1D20]/40">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#F5F5F5]">{vendor.name}</p>
                    <p className="text-[11px] text-[#686872]">{vendor.profile}</p>
                  </td>
                  {SCORING_CRITERIA.map((criterion) => (
                    <td
                      key={criterion.key}
                      className="px-3 py-3 text-right font-medium text-[#F5F5F5]"
                    >
                      {vendor.scores[criterion.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

export default SimulatorPage;
