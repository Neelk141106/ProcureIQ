import { useState } from 'react';
import {
  Columns3,
  FileUp,
  Info,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import WeightSliderPanel from '../components/common/WeightSliderPanel.jsx';
import ScoreBarChart from '../components/comparison/ScoreBarChart.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { SCORING_CRITERIA } from '../data/criteria.js';
import { validateWeights } from '../utils/scoring.js';

const COMPARISON_SECTIONS = [
  { id: 'overview', label: 'Vendor Overview', fields: ['Vendor name', 'Category', 'Document count'] },
  { id: 'commercial', label: 'Commercial Comparison', fields: ['Total quoted price', 'Taxes & fees', 'Additional charges'] },
  { id: 'delivery', label: 'Delivery Comparison', fields: ['Delivery timeline', 'Incoterms / conditions', 'Installation'] },
  { id: 'warranty', label: 'Warranty Comparison', fields: ['Warranty period', 'Replacement policy', 'Exclusions'] },
  { id: 'payment', label: 'Payment Terms Comparison', fields: ['Advance payment', 'Milestone schedule', 'Credit period'] },
  { id: 'maintenance', label: 'Maintenance Comparison', fields: ['AMC / upkeep', 'SLA response time', 'Support scope'] },
  { id: 'scoring', label: 'Weighted Vendor Scoring', fields: ['Normalized criterion scores', 'Weighted total (0–100)'] },
];

const DEFAULT_COLUMNS = COMPARISON_SECTIONS.reduce((acc, s) => {
  acc[s.id] = true;
  return acc;
}, {});

function ComparisonPage() {
  const { defaultWeights } = useWorkspace();
  const [weights, setWeights] = useState(() => ({ ...defaultWeights }));
  const [visibleSections, setVisibleSections] = useState(DEFAULT_COLUMNS);
  const [columnMenuOpen, setColumnMenuOpen] = useState(false);

  // Real vendor comparison data will come from backend extraction in Phase 3+.
  const realVendorRecords = [];
  const validation = validateWeights(weights);

  const activeSections = COMPARISON_SECTIONS.filter((s) => visibleSections[s.id]);

  const toggleSection = (id) => {
    setVisibleSections((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      // Prevent hiding every section at once
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendor Comparison"
        description="Side-by-side comparison workspace with configurable sections, deterministic weighted scoring, and 100% weight validation."
        badge={<Badge variant="neutral">Awaiting Vendor Data</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Try What-If Simulator
            </Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => setColumnMenuOpen((prev) => !prev)}
                aria-expanded={columnMenuOpen}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                Sections ({activeSections.length}/{COMPARISON_SECTIONS.length})
              </button>
              {columnMenuOpen && (
                <div className="absolute top-10 right-0 z-20 w-60 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                  <p className="mb-2 text-xs font-semibold text-slate-900">
                    Visible comparison sections
                  </p>
                  <div className="space-y-1.5">
                    {COMPARISON_SECTIONS.map((section) => (
                      <label
                        key={section.id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(visibleSections[section.id])}
                          onChange={() => toggleSection(section.id)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-violet-700 focus:ring-violet-600"
                        />
                        <span>{section.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        }
      />

      {/* Weight Configuration + Chart Slot */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SectionCard
          title="Configurable Scoring Weights"
          description="Weights must total exactly 100% before vendor ranking calculations run."
          className="lg:col-span-5"
        >
          <WeightSliderPanel
            weights={weights}
            onChange={setWeights}
            onReset={() => setWeights({ ...defaultWeights })}
            idPrefix="cmp"
          />
        </SectionCard>

        <div className="space-y-6 lg:col-span-7">
          <SectionCard
            title="Weighted Score Comparison Chart"
            description="Deterministic score breakdown rendered with Recharts once extracted vendor data is loaded."
            actions={
              <Badge variant={validation.isValid ? 'success' : 'warning'}>
                {validation.isValid ? 'Weights valid (100%)' : `Total: ${validation.total}%`}
              </Badge>
            }
          >
            {realVendorRecords.length > 0 && validation.isValid ? (
              <ScoreBarChart data={realVendorRecords} />
            ) : (
              <EmptyState
                compact
                icon={Scale}
                title="No comparison data loaded yet"
                description="No vendor winner is shown until real contract terms are extracted and normalized. To explore interactive weighted ranking right now, open the What-If Simulator demo."
                action={
                  <Link
                    to="/upload"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-800"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload Contracts
                  </Link>
                }
                secondaryAction={
                  <Link
                    to="/simulator"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Open Demo Simulator
                  </Link>
                }
              />
            )}
          </SectionCard>

          <SectionCard
            title="Scoring Methodology"
            description="How ProcureIQ calculates deterministic vendor scores."
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SCORING_CRITERIA.map((criterion) => (
                <div
                  key={criterion.key}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                >
                  <span
                    className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: criterion.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {criterion.label}
                      </p>
                      <span className="text-[11px] font-semibold text-violet-700">
                        {weights[criterion.key]}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                      {criterion.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-700" aria-hidden="true" />
              <p>
                <strong>Formula:</strong> Final Score = &Sigma; (Normalized Criterion Score &times; Weight / 100). Missing fields are marked unavailable rather than silently treated as zero.
              </p>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <SectionCard
        title="Side-by-Side Comparison Matrix"
        description="Showing selected comparison sections. Rows populate once extracted vendor records are available."
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="w-56 px-5 py-3">Comparison Section</th>
                <th className="px-4 py-3">Parameters Compared</th>
                <th className="px-4 py-3">Vendor 1</th>
                <th className="px-4 py-3">Vendor 2</th>
                <th className="px-5 py-3">Vendor 3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeSections.map((section) => (
                <tr key={section.id} className="align-top">
                  <td className="px-5 py-3.5 text-xs font-semibold text-slate-900">
                    {section.label}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {section.fields.join(' · ')}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-400 italic">Pending data</td>
                  <td className="px-4 py-3.5 text-xs text-slate-400 italic">Pending data</td>
                  <td className="px-5 py-3.5 text-xs text-slate-400 italic">Pending data</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

export default ComparisonPage;
