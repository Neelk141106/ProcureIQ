import { useState } from 'react';
import {
  Calculator,
  Columns3,
  FileUp,
  Info,
  Scale,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import Tabs from '../components/common/Tabs.jsx';
import WeightSliderPanel from '../components/common/WeightSliderPanel.jsx';
import ScoreBarChart from '../components/comparison/ScoreBarChart.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { SCORING_CRITERIA } from '../data/criteria.js';
import { validateWeights } from '../utils/scoring.js';
import TcoPage from './TcoPage.jsx';

const COMPARISON_TABS = [
  { key: 'overview', label: 'Overview', icon: Scale },
  { key: 'commercial', label: 'Commercial Comparison', icon: Table2 },
  { key: 'tco', label: 'Total Cost of Ownership', icon: Calculator },
  { key: 'scoring', label: 'Scoring Breakdown', icon: SlidersHorizontal },
];

const COMPARISON_SECTIONS = [
  { id: 'overview', label: 'Vendor Overview', fields: ['Vendor name', 'Category', 'Documents'] },
  { id: 'commercial', label: 'Commercial Terms', fields: ['Base price', 'Taxes & fees', 'Additional charges'] },
  { id: 'delivery', label: 'Delivery', fields: ['Lead time', 'Conditions', 'Installation'] },
  { id: 'warranty', label: 'Warranty', fields: ['Warranty period', 'Replacement policy', 'Exclusions'] },
  { id: 'payment', label: 'Payment Terms', fields: ['Advance payment', 'Milestones', 'Credit period'] },
  { id: 'maintenance', label: 'Maintenance', fields: ['AMC / upkeep', 'SLA response', 'Support scope'] },
];

const DEFAULT_VISIBLE = COMPARISON_SECTIONS.reduce((acc, s) => {
  acc[s.id] = true;
  return acc;
}, {});

function ComparisonPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { defaultWeights } = useWorkspace();

  const [weights, setWeights] = useState(() => ({ ...defaultWeights }));
  const [visibleSections, setVisibleSections] = useState(DEFAULT_VISIBLE);
  const [columnMenuOpen, setColumnMenuOpen] = useState(false);

  const requestedTab = searchParams.get('tab');
  const activeTab = COMPARISON_TABS.some((t) => t.key === requestedTab)
    ? requestedTab
    : 'overview';

  const setTab = (key) => {
    setSearchParams({ tab: key }, { replace: true });
  };

  const realVendorRecords = [];
  const validation = validateWeights(weights);
  const activeSections = COMPARISON_SECTIONS.filter((s) => visibleSections[s.id]);

  const toggleSection = (id) => {
    setVisibleSections((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendor Comparison"
        description="Unified comparison workspace combining side-by-side vendor evaluation, Total Cost of Ownership (TCO), hidden cost checks, and configurable weighted scoring."
        badge={<Badge variant="neutral">Awaiting Vendor Data</Badge>}
        actions={
          <Link
            to="/simulator"
            className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Launch Simulator
          </Link>
        }
      />

      <Tabs items={COMPARISON_TABS} activeKey={activeTab} onChange={setTab} />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard
            title="Vendor Score Overview"
            description="No fake vendor winner is displayed until real contracts are extracted."
            actions={
              <Badge variant={validation.isValid ? 'success' : 'warning'}>
                Weights: {validation.total}%
              </Badge>
            }
            className="lg:col-span-7"
          >
            {realVendorRecords.length > 0 && validation.isValid ? (
              <ScoreBarChart data={realVendorRecords} />
            ) : (
              <EmptyState
                icon={Scale}
                title="No comparison data loaded yet"
                description="Upload and extract real vendor agreements to unlock side-by-side rankings, or explore live interactive scoring inside the Decision Simulator."
                action={
                  <Link
                    to="/analysis?tab=upload"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Analyze Contracts
                  </Link>
                }
                secondaryAction={
                  <Link
                    to="/simulator"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
                  >
                    Explore Simulator Demo
                  </Link>
                }
              />
            )}
          </SectionCard>

          <SectionCard
            title="Active Evaluation Weights"
            description="Derived from your workspace scoring configuration."
            actions={
              <button
                type="button"
                onClick={() => setTab('scoring')}
                className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F5F5]"
              >
                Edit weights &rarr;
              </button>
            }
            className="lg:col-span-5"
          >
            <div className="space-y-2.5">
              {SCORING_CRITERIA.map((criterion) => (
                <div key={criterion.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-[#F5F5F5]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: criterion.color }}
                        aria-hidden="true"
                      />
                      {criterion.label}
                    </span>
                    <span className="font-semibold text-[#A78BFA]">
                      {weights[criterion.key]}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#101012]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, Math.max(0, weights[criterion.key] || 0))}%`,
                        backgroundColor: criterion.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {/* TAB 2: COMMERCIAL COMPARISON */}
      {activeTab === 'commercial' && (
        <SectionCard
          title="Side-by-Side Comparison Matrix"
          description="Toggle visible parameter groups. Missing values are always displayed explicitly."
          actions={
            <div className="relative">
              <button
                type="button"
                onClick={() => setColumnMenuOpen((prev) => !prev)}
                aria-expanded={columnMenuOpen}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
              >
                <Columns3 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                Sections ({activeSections.length}/{COMPARISON_SECTIONS.length})
              </button>
              {columnMenuOpen && (
                <div className="absolute top-10 right-0 z-20 w-56 rounded-xl border border-[#29292D] bg-[#171719] p-2.5 shadow-2xl">
                  <p className="mb-1.5 px-1 text-[11px] font-semibold text-[#F5F5F5]">
                    Visible sections
                  </p>
                  {COMPARISON_SECTIONS.map((section) => (
                    <label
                      key={section.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[#9999A1] hover:bg-[#1D1D20] hover:text-[#F5F5F5]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(visibleSections[section.id])}
                        onChange={() => toggleSection(section.id)}
                        className="h-3.5 w-3.5 rounded border-[#29292D] bg-[#101012] text-[#8B5CF6] focus:ring-[#8B5CF6]"
                      />
                      <span>{section.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          }
          contentClassName="p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#29292D] bg-[#101012]/80 text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                  <th className="w-52 px-5 py-3">Section</th>
                  <th className="px-4 py-3">Parameters</th>
                  <th className="px-4 py-3">Vendor 1</th>
                  <th className="px-4 py-3">Vendor 2</th>
                  <th className="px-5 py-3">Vendor 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#29292D]">
                {activeSections.map((section) => (
                  <tr key={section.id} className="hover:bg-[#1D1D20]/40">
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#F5F5F5]">
                      {section.label}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#9999A1]">
                      {section.fields.join(' · ')}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#686872] italic">Missing</td>
                    <td className="px-4 py-3.5 text-xs text-[#686872] italic">Missing</td>
                    <td className="px-5 py-3.5 text-xs text-[#686872] italic">Missing</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* TAB 3: TOTAL COST OF OWNERSHIP */}
      {activeTab === 'tco' && <TcoPage embedded />}

      {/* TAB 4: SCORING BREAKDOWN */}
      {activeTab === 'scoring' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard
            title="Configurable Criterion Weights"
            description="Weights must equal exactly 100% for deterministic vendor scoring."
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
            title="Scoring Formula & Criteria Guide"
            description="Transparent deterministic calculations — never delegated to an LLM."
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
                <strong className="text-[#F5F5F5]">Formula:</strong> Final Score = &Sigma; (Normalized Criterion Score &times; Weight / 100). Missing terms remain flagged as unavailable rather than silently treated as zero.
              </p>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
}

export default ComparisonPage;
