import { useState } from 'react';
import { FileBarChart2, FileUp, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import DataTable from '../components/common/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';

const REPORT_TYPES = [
  { key: 'all', label: 'All Reports' },
  { key: 'analysis', label: 'Procurement Analysis' },
  { key: 'comparison', label: 'Vendor Comparison' },
  { key: 'tco', label: 'TCO Reports' },
  { key: 'risk', label: 'Risk Reports' },
];

const REPORT_COLUMNS = [
  { key: 'title', label: 'Report Title' },
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Created Date' },
  { key: 'action', label: 'Action', align: 'right' },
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
        description="Centralized archive for procurement analysis summaries, vendor comparison reports, TCO breakdowns, and risk audits."
        badge={<Badge variant="neutral">Awaiting Backend Reports</Badge>}
        actions={
          <Link
            to="/analysis?tab=upload"
            className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
          >
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            New Analysis
          </Link>
        }
      />

      <SectionCard
        title="Filter Reports"
        description="Search by analysis title or filter by report category."
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#686872]"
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
              className="w-full rounded-lg border border-[#29292D] bg-[#101012] py-2 pr-3 pl-9 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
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
                      ? 'border-[#8B5CF6] bg-[#8B5CF6] text-[#F5F5F5]'
                      : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:border-[#8B5CF6]/50 hover:text-[#F5F5F5]'
                  }`}
                >
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title={activeTypeLabel}
        description="Real downloadable reports populate here once backend analyses are completed."
        contentClassName="p-0"
      >
        <DataTable
          columns={REPORT_COLUMNS}
          rows={[]}
          emptyState={
            <EmptyState
              icon={FileBarChart2}
              title={
                searchQuery.trim()
                  ? `No reports match "${searchQuery.trim()}"`
                  : 'No procurement reports generated yet'
              }
              description="No fake downloadable reports are shown. Reports will be generated from verified backend analyses and extracted vendor contracts."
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
          }
        />
      </SectionCard>
    </div>
  );
}

export default ReportsPage;
