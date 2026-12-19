import { useState } from 'react';
import { FileBarChart2, FileUp, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';

const REPORT_TYPES = [
  { key: 'all', label: 'All Reports' },
  { key: 'analysis', label: 'Procurement Analysis' },
  { key: 'comparison', label: 'Vendor Comparison' },
  { key: 'risk', label: 'Risk Reports' },
  { key: 'tco', label: 'TCO Reports' },
];

function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const activeTypeLabel =
    REPORT_TYPES.find((type) => type.key === selectedType)?.label || 'All Reports';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Centralized archive for procurement analysis summaries, vendor comparison reports, risk audits, and TCO breakdowns."
        badge={<Badge variant="neutral">Awaiting Backend Reports</Badge>}
        actions={
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800"
          >
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            New Analysis
          </Link>
        }
      />

      {/* Search & Filters */}
      <SectionCard
        title="Filter Reports"
        description="Search by analysis title or filter by report category."
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="report-search" className="sr-only">
              Search reports
            </label>
            <input
              id="report-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reports..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {REPORT_TYPES.map((type) => {
              const active = selectedType === type.key;
              return (
                <button
                  key={type.key}
                  type="button"
                  onClick={() => setSelectedType(type.key)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-violet-600 bg-violet-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700'
                  }`}
                >
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* Reports Table / Empty State */}
      <SectionCard
        title={activeTypeLabel}
        description="Real downloadable reports will populate here after contract analyses are processed."
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="px-5 py-3">Report Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created Date</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="p-6">
                  <EmptyState
                    icon={FileBarChart2}
                    title={
                      searchQuery.trim()
                        ? `No reports match "${searchQuery.trim()}"`
                        : 'No procurement reports generated yet'
                    }
                    description="No fake downloadable reports are included in Phase 2. Reports will be generated from verified backend analyses and extracted vendor contracts."
                    action={
                      <Link
                        to="/upload"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-800"
                      >
                        <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                        Upload Contracts
                      </Link>
                    }
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

export default ReportsPage;
