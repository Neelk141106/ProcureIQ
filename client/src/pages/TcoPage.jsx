import { AlertCircle, Calculator, FileUp, Info, PieChart } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import TcoBreakdownChart from '../components/tco/TcoBreakdownChart.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { TCO_COST_CATEGORIES } from '../data/criteria.js';

function TcoPage() {
  const { displayPrefs } = useWorkspace();

  // Real TCO records will populate once backend extraction extracts cost terms.
  const tcoRecords = [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="TCO & Hidden Cost Analysis"
        description="Structured Total Cost of Ownership model uncovering installation, freight, maintenance, service, training, and ancillary contractual charges."
        badge={<Badge variant="neutral">Currency: {displayPrefs.currency}</Badge>}
        actions={
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Contracts
          </Link>
        }
      />

      {/* Formula Explanation Banner */}
      <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-xs text-violet-950">
        <div className="flex items-start gap-2.5">
          <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-violet-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-violet-900">
              Total Cost of Ownership Calculation
            </p>
            <p className="font-mono text-[11px] text-violet-800">
              TCO = Base Price + Installation + Transportation + Maintenance + Service Charges + Other Applicable Costs
            </p>
            <p className="text-slate-700">
              <strong>Data integrity rule:</strong> Missing or unverified cost items are never assumed to be zero. Any unstated charge is flagged separately until confirmed from the contract.
            </p>
          </div>
        </div>
      </div>

      {/* Cost Breakdown Cards (8 Categories) */}
      <section aria-label="TCO cost categories">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Cost Breakdown Categories
          </h2>
          <span className="text-xs text-slate-500">
            All values marked unverified until extracted
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TCO_COST_CATEGORIES.map((category) => (
            <StatCard
              key={category.key}
              icon={PieChart}
              label={category.label}
              value="—"
              hint={category.description}
              badge={<Badge variant="warning">Missing / Unverified</Badge>}
            />
          ))}
        </div>
      </section>

      {/* Chart + Composition Explanation */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SectionCard
          title="Vendor Cost Comparison & Composition"
          description="Stacked Recharts visualization comparing verified base and hidden cost components."
          className="lg:col-span-8"
        >
          {tcoRecords.length > 0 ? (
            <TcoBreakdownChart data={tcoRecords} categories={TCO_COST_CATEGORIES} />
          ) : (
            <EmptyState
              icon={Calculator}
              title="No verified TCO data available yet"
              description="Upload and extract real vendor procurement contracts to compare total ownership cost and detect hidden fees across vendors."
              action={
                <Link
                  to="/upload"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-800"
                >
                  <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Stage Contracts
                </Link>
              }
            />
          )}
        </SectionCard>

        <SectionCard
          title="Cost Status Legend"
          description="How missing and excluded charges are handled."
          className="lg:col-span-4"
        >
          <ul className="space-y-3 text-xs leading-relaxed text-slate-600">
            <li className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="font-semibold text-emerald-800">Included (Verified)</p>
              <p className="mt-0.5 text-emerald-900/80">
                Explicitly stated in the contract with supporting page and clause reference.
              </p>
            </li>
            <li className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
              <p className="font-semibold text-amber-800">Missing / Omitted</p>
              <p className="mt-0.5 text-amber-900/80">
                Not mentioned in the uploaded documents. Never silently counted as zero.
              </p>
            </li>
            <li className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="font-semibold text-slate-800">Unverified / Ambiguous</p>
              <p className="mt-0.5 text-slate-600">
                Variable, usage-based, or unclear wording requiring vendor clarification.
              </p>
            </li>
          </ul>
        </SectionCard>
      </div>

      {/* Vendor-Wise TCO Table */}
      <SectionCard
        title="Vendor-Wise TCO Comparison Table"
        description="Structured matrix showing each cost category, included total, and count of missing items per vendor."
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3">Cost Component</th>
                <th className="px-4 py-3">Status Rule</th>
                <th className="px-4 py-3">Vendor 1</th>
                <th className="px-4 py-3">Vendor 2</th>
                <th className="px-5 py-3">Vendor 3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TCO_COST_CATEGORIES.map((category) => (
                <tr key={category.key}>
                  <td className="px-5 py-3 text-xs font-semibold text-slate-900">
                    {category.label}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="warning">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      Unverified
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400 italic">Missing</td>
                  <td className="px-4 py-3 text-xs text-slate-400 italic">Missing</td>
                  <td className="px-5 py-3 text-xs text-slate-400 italic">Missing</td>
                </tr>
              ))}
              <tr className="bg-violet-50/50">
                <td className="px-5 py-3.5 text-xs font-semibold text-violet-900">
                  Known Total (Incomplete)
                </td>
                <td className="px-4 py-3.5 text-[11px] text-slate-600">
                  Excludes missing items
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-slate-500">—</td>
                <td className="px-4 py-3.5 text-xs font-semibold text-slate-500">—</td>
                <td className="px-5 py-3.5 text-xs font-semibold text-slate-500">—</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-start gap-2 border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            No real vendor totals are shown until actual contract pricing schedules are uploaded and parsed.
          </span>
        </div>
      </SectionCard>
    </div>
  );
}

export default TcoPage;
