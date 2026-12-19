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
        title="What-If Procurement Decision Simulator"
        description="Interactively adjust procurement priorities to see how vendor scores, criterion contributions, and supplier rankings respond in real time."
        badge={<Badge variant="purple">Signature Feature</Badge>}
        actions={
          <button
            type="button"
            onClick={() => setActiveWeights({ ...defaultWeights })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to Defaults
          </button>
        }
      />

      {/* Honest Illustrative Demo Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Demo Preview Data:</strong> {DEMO_SIMULATOR_NOTICE}
        </p>
      </div>

      {/* Main Simulator Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Control Column */}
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
            description="Choose which configuration to measure ranking shifts against."
          >
            <label htmlFor="baseline-select" className="sr-only">
              Select baseline scenario
            </label>
            <select
              id="baseline-select"
              value={activeBaselineScenario ? activeBaselineScenario.id : 'default'}
              onChange={(e) => setBaselineId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
            >
              <option value="default">Workspace Default Weights</option>
              {savedScenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  Saved: {scenario.name}
                </option>
              ))}
            </select>
            <p className="mt-2 text-[11px] text-slate-500">
              Tip: Change default weights in Settings or save a scenario below to compare any two strategies.
            </p>
          </SectionCard>
        </div>

        {/* Right Live Output Column */}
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
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-amber-300 bg-amber-50/70 px-6 py-10 text-center">
                <AlertCircle className="h-6 w-6 text-amber-700" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-amber-900">
                  Weights currently total {validation.total}%
                </p>
                <p className="mt-1 max-w-md text-xs text-amber-800">
                  Scoring is paused until criterion weights sum to exactly 100%. Adjust sliders or click &ldquo;Auto-normalize to 100%&rdquo; to resume live ranking.
                </p>
              </div>
            )}
          </SectionCard>

          {validation.isValid && (
            <SectionCard
              title="Score & Criteria Visualizations"
              description="Interactive Recharts views updated deterministically as you adjust priorities."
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

      {/* Scenario Management */}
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

      {/* Transparent Input Scores Table */}
      <SectionCard
        title="Underlying Illustrative Criterion Scores (0–100)"
        description="Transparent input matrix feeding the deterministic weighted scoring formula. Fictional preview values only."
        actions={<Badge variant="warning">Illustrative Demo Only</Badge>}
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                <th className="px-5 py-3">Vendor Profile</th>
                {SCORING_CRITERIA.map((criterion) => (
                  <th key={criterion.key} className="px-3 py-3 text-right">
                    {criterion.shortLabel}
                    <span className="ml-1 font-normal text-slate-400">
                      ({activeWeights[criterion.key]}%)
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_SIMULATOR_VENDORS.map((vendor) => (
                <tr key={vendor.id}>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900">{vendor.name}</p>
                    <p className="text-[11px] text-slate-500">{vendor.profile}</p>
                  </td>
                  {SCORING_CRITERIA.map((criterion) => (
                    <td
                      key={criterion.key}
                      className="px-3 py-3 text-right font-medium text-slate-700"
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
