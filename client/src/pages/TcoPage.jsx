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

function TcoPage({ embedded = false }) {
  const { displayPrefs } = useWorkspace();
  const tcoRecords = [];

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="TCO & Hidden Cost Analysis"
          description="Structured Total Cost of Ownership model uncovering installation, freight, maintenance, service, training, and ancillary contractual charges."
          badge={<Badge variant="neutral">Currency: {displayPrefs.currency}</Badge>}
          actions={
            <Link
              to="/analysis?tab=upload"
              className="inline-flex items-center gap-2 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              Analyze Contracts
            </Link>
          }
        />
      )}

      {/* Formula Banner */}
      <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 text-xs">
        <div className="flex items-start gap-2.5">
          <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-[#F5F5F5]">
              Total Cost of Ownership Calculation ({displayPrefs.currency})
            </p>
            <p className="font-mono text-[11px] text-[#A78BFA]">
              TCO = Base Price + Installation + Transportation + Maintenance + Service Charges + Other Applicable Costs
            </p>
            <p className="text-[#9999A1]">
              <strong className="text-[#F5F5F5]">Data integrity rule:</strong> Missing or unverified cost items are never assumed to be zero. Unstated charges are flagged separately.
            </p>
          </div>
        </div>
      </div>

      {/* 8 Cost Category Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TCO_COST_CATEGORIES.map((category) => (
          <StatCard
            key={category.key}
            icon={PieChart}
            label={category.label}
            value="—"
            hint={category.description}
            badge={<Badge variant="warning">Missing</Badge>}
            tone="warning"
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <SectionCard
          title="Vendor Cost Comparison & Composition"
          description="Stacked Recharts breakdown comparing verified base and hidden cost items."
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
                  to="/analysis?tab=upload"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
                >
                  <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload Contracts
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
          <ul className="space-y-3 text-xs leading-relaxed">
            <li className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 p-3">
              <p className="font-semibold text-[#34D399]">Included (Verified)</p>
              <p className="mt-0.5 text-[#9999A1]">
                Explicitly stated in the contract with page and clause reference.
              </p>
            </li>
            <li className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3">
              <p className="font-semibold text-[#FBBF24]">Missing / Omitted</p>
              <p className="mt-0.5 text-[#9999A1]">
                Not found in uploaded documents. Never silently counted as zero.
              </p>
            </li>
            <li className="rounded-lg border border-[#29292D] bg-[#101012] p-3">
              <p className="font-semibold text-[#F5F5F5]">Unverified / Ambiguous</p>
              <p className="mt-0.5 text-[#9999A1]">
                Variable or unclear wording requiring supplier clarification.
              </p>
            </li>
          </ul>
        </SectionCard>
      </div>

      {/* Vendor-Wise TCO Table */}
      <SectionCard
        title="Vendor-Wise TCO Comparison Table"
        description="Every cost category, verification state, and incomplete total indicator per vendor."
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#29292D] bg-[#101012]/80 text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                <th className="px-5 py-3">Cost Component</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Vendor 1</th>
                <th className="px-4 py-3">Vendor 2</th>
                <th className="px-5 py-3">Vendor 3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#29292D]">
              {TCO_COST_CATEGORIES.map((category) => (
                <tr key={category.key} className="hover:bg-[#1D1D20]/40">
                  <td className="px-5 py-3 text-xs font-semibold text-[#F5F5F5]">
                    {category.label}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="warning">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      Unverified
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#686872] italic">Missing</td>
                  <td className="px-4 py-3 text-xs text-[#686872] italic">Missing</td>
                  <td className="px-5 py-3 text-xs text-[#686872] italic">Missing</td>
                </tr>
              ))}
              <tr className="bg-[#8B5CF6]/10">
                <td className="px-5 py-3.5 text-xs font-semibold text-[#A78BFA]">
                  Known Total (Incomplete)
                </td>
                <td className="px-4 py-3.5 text-[11px] text-[#9999A1]">
                  Excludes missing items
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-[#9999A1]">—</td>
                <td className="px-4 py-3.5 text-xs font-semibold text-[#9999A1]">—</td>
                <td className="px-5 py-3.5 text-xs font-semibold text-[#9999A1]">—</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-start gap-2 border-t border-[#29292D] px-5 py-3 text-[11px] text-[#686872]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            No real vendor totals are displayed until actual contract pricing schedules are extracted.
          </span>
        </div>
      </SectionCard>
    </div>
  );
}

export default TcoPage;
