import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  FileBarChart2,
  FileUp,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import DataTable from '../components/common/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import { fetchDashboardIntelligence } from '../services/analysisService.js';
import { formatShortDate } from '../utils/formatters.js';

const REPORT_TYPES = [
  { key: 'all', label: 'All Records' },
  { key: 'analysis', label: 'Contract Analyses' },
  { key: 'comparison', label: 'Vendor Comparison' },
  { key: 'tco', label: 'TCO Reports' },
  { key: 'risk', label: 'Risk Reports' },
];

function getRiskVariant(level) {
  if (level === 'Critical' || level === 'High') return 'danger';
  if (level === 'Medium') return 'warning';
  if (level === 'Low') return 'success';
  return 'neutral';
}

function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [records, setRecords] = useState([]);
  const [hasComparison, setHasComparison] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardIntelligence();
      const intel = res.intelligence || {};
      const recent = Array.isArray(intel.recentAnalyses) ? intel.recentAnalyses : [];
      setHasComparison(Boolean(intel.vendorOverview));

      const derived = [];
      for (const c of recent) {
        const label = c.vendorName || c.originalName;
        derived.push({
          id: `analysis-${c.contractId}`,
          title: `${label} — Contract Extraction`,
          subtitle: c.originalName,
          type: 'analysis',
          typeLabel: 'Contract Analysis',
          status: c.totalContractValue !== null ? 'Extracted' : 'Partial',
          statusVariant: c.totalContractValue !== null ? 'success' : 'warning',
          createdAt: c.analyzedAt,
          to: '/analysis?tab=extract',
        });
        if (c.hasRiskAnalysis) {
          derived.push({
            id: `risk-${c.contractId}`,
            title: `${label} — Risk Audit`,
            subtitle: `Overall level: ${c.riskLevel || 'Unrated'}`,
            type: 'risk',
            typeLabel: 'Risk Report',
            status: c.riskLevel || 'Completed',
            statusVariant: getRiskVariant(c.riskLevel),
            createdAt: c.analyzedAt,
            to: '/insights?tab=risks',
          });
        }
        if (c.hasTcoAnalysis) {
          derived.push({
            id: `tco-${c.contractId}`,
            title: `${label} — TCO Projection`,
            subtitle: `Status: ${(c.tcoStatus || 'incomplete').replace(/_/g, ' ')}`,
            type: 'tco',
            typeLabel: 'TCO Report',
            status: c.tcoStatus === 'complete' ? 'Complete' : 'Incomplete',
            statusVariant: c.tcoStatus === 'complete' ? 'success' : 'warning',
            createdAt: c.analyzedAt,
            to: '/comparison?tab=tco',
          });
        }
      }

      if (intel.vendorOverview) {
        derived.unshift({
          id: 'comparison-latest',
          title: `Multi-Vendor Comparison (${intel.vendorOverview.comparedCount} Vendors)`,
          subtitle: intel.vendorOverview.priceComparable
            ? `Currency: ${intel.vendorOverview.comparableCurrency}`
            : 'Incompatible or incomplete prices excluded',
          type: 'comparison',
          typeLabel: 'Vendor Comparison',
          status: 'Ready',
          statusVariant: 'purple',
          createdAt: intel.generatedAt,
          to: '/comparison',
        });
      }

      setRecords(derived);
    } catch (err) {
      setError(err.message || 'Unable to load reports from backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((row) => {
      const matchType = selectedType === 'all' || row.type === selectedType;
      const matchQuery =
        !q ||
        row.title.toLowerCase().includes(q) ||
        row.subtitle.toLowerCase().includes(q) ||
        row.typeLabel.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [records, searchQuery, selectedType]);

  const columns = [
    {
      key: 'title',
      label: 'Report Title',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#F5F5F5]">{row.title}</p>
          <p className="text-[11px] text-[#686872]">{row.subtitle}</p>
        </div>
      ),
    },
    {
      key: 'typeLabel',
      label: 'Type',
      render: (row) => <span className="text-[#9999A1]">{row.typeLabel}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant={row.statusVariant}>{row.status}</Badge>,
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => <span className="text-[#9999A1]">{formatShortDate(row.createdAt)}</span>,
    },
    {
      key: 'action',
      label: 'Open',
      align: 'right',
      render: (row) => (
        <Link
          to={row.to}
          className="inline-flex items-center gap-1 font-medium text-[#A78BFA] hover:text-[#F5F5F5]"
        >
          View
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      ),
    },
  ];

  const activeTypeLabel =
    REPORT_TYPES.find((type) => type.key === selectedType)?.label || 'All Records';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Live directory of saved contract analyses, risk audits, TCO projections, and multi-vendor comparison views backed by MongoDB."
        badge={
          <Badge variant={records.length > 0 ? 'success' : 'neutral'}>
            {records.length} Available
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadReports}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
            <Link
              to="/analysis?tab=upload"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              New Analysis
            </Link>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 text-xs text-[#F87171]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <SectionCard
        title="Filter Reports"
        description="Search by vendor or filename, or filter by report category."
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
              placeholder="Search vendors, filenames, types…"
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
        description="PDF/CSV file export is planned for a future release; click View to open the live interactive report view."
        contentClassName="p-0"
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#9999A1]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            Loading saved intelligence records…
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={filteredRows}
            rowKey={(row) => row.id}
            emptyState={
              <EmptyState
                icon={FileBarChart2}
                title={
                  searchQuery.trim()
                    ? `No records match "${searchQuery.trim()}"`
                    : selectedType === 'comparison' && !hasComparison
                      ? 'At least 2 analyzed contracts are required for a comparison report'
                      : 'No saved intelligence records found yet'
                }
                description="Analyze vendor PDF contracts, run Risk Detection, or execute TCO analysis to populate this live directory."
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
        )}
      </SectionCard>
    </div>
  );
}

export default ReportsPage;
