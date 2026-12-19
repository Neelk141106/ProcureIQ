import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Download,
  FileBarChart2,
  FileJson,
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
import {
  fetchContracts,
  fetchDashboardIntelligence,
} from '../services/analysisService.js';
import { formatShortDate } from '../utils/formatters.js';
import {
  downloadReportsCsv,
  downloadReportsJson,
} from '../utils/reportExport.js';

const REPORT_TYPES = [
  { key: 'all', label: 'All Records' },
  { key: 'analysis', label: 'Contract Analyses' },
  { key: 'comparison', label: 'Vendor Comparison' },
  { key: 'tco', label: 'TCO Reports' },
  { key: 'risk', label: 'Risk Reports' },
];

const PAGE_SIZE = 50;
const MAX_PAGES_TO_LOAD = 5;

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
  const [reportMeta, setReportMeta] = useState({
    totalStored: 0,
    loadedContracts: 0,
    truncated: false,
    vendorsCount: 0,
    earliestDate: null,
    latestDate: null,
  });
  const [hasComparison, setHasComparison] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [firstPage, intelRes] = await Promise.all([
        fetchContracts({ page: 1, limit: PAGE_SIZE }),
        fetchDashboardIntelligence().catch(() => null),
      ]);

      const allContracts = Array.isArray(firstPage?.contracts)
        ? [...firstPage.contracts]
        : [];
      const totalStored =
        typeof firstPage?.pagination?.total === 'number'
          ? firstPage.pagination.total
          : allContracts.length;
      const totalPages = Math.min(
        firstPage?.pagination?.totalPages || 1,
        MAX_PAGES_TO_LOAD
      );

      if (totalPages > 1) {
        const pagePromises = [];
        for (let p = 2; p <= totalPages; p += 1) {
          pagePromises.push(fetchContracts({ page: p, limit: PAGE_SIZE }));
        }
        const extraPages = await Promise.all(pagePromises);
        for (const extra of extraPages) {
          if (Array.isArray(extra?.contracts)) {
            allContracts.push(...extra.contracts);
          }
        }
      }

      const intel = intelRes?.intelligence || {};
      setHasComparison(Boolean(intel.vendorOverview));

      const vendorSet = new Set();
      let earliestTs = null;
      let latestTs = null;

      const derived = [];
      for (const c of allContracts) {
        const summary = c.summary || {};
        const label = summary.vendorName || c.originalName;
        if (summary.vendorName && String(summary.vendorName).trim()) {
          vendorSet.add(String(summary.vendorName).trim().toLowerCase());
        }

        if (c.analyzedAt) {
          const ts = new Date(c.analyzedAt).getTime();
          if (Number.isFinite(ts)) {
            if (earliestTs === null || ts < earliestTs) earliestTs = ts;
            if (latestTs === null || ts > latestTs) latestTs = ts;
          }
        }

        const docTypeLabel = summary.documentType
          ? String(summary.documentType).replace(/_/g, ' ')
          : null;

        const hasPrice =
          summary.totalContractValue !== null &&
          summary.totalContractValue !== undefined;

        derived.push({
          id: `analysis-${c.contractId}`,
          contractId: c.contractId,
          title: `${label} — Contract Extraction`,
          subtitle: c.originalName,
          type: 'analysis',
          typeLabel: 'Contract Analysis',
          documentType: docTypeLabel,
          status: hasPrice ? 'Extracted' : 'Partial',
          statusVariant: hasPrice ? 'success' : 'warning',
          createdAt: c.analyzedAt,
          to: '/analysis?tab=extract',
        });

        if (summary.hasRiskAnalysis) {
          derived.push({
            id: `risk-${c.contractId}`,
            contractId: c.contractId,
            title: `${label} — Risk Audit`,
            subtitle: `Overall level: ${summary.riskLevel || 'Unrated'}`,
            type: 'risk',
            typeLabel: 'Risk Report',
            documentType: docTypeLabel,
            status: summary.riskLevel || 'Completed',
            statusVariant: getRiskVariant(summary.riskLevel),
            createdAt: c.analyzedAt,
            to: '/insights?tab=risks',
          });
        }

        if (summary.hasTcoAnalysis) {
          derived.push({
            id: `tco-${c.contractId}`,
            contractId: c.contractId,
            title: `${label} — TCO Projection`,
            subtitle: `Status: ${(summary.tcoStatus || 'incomplete').replace(/_/g, ' ')}`,
            type: 'tco',
            typeLabel: 'TCO Report',
            documentType: docTypeLabel,
            status: summary.tcoStatus === 'complete' ? 'Complete' : 'Incomplete',
            statusVariant: summary.tcoStatus === 'complete' ? 'success' : 'warning',
            createdAt: c.analyzedAt,
            to: '/comparison?tab=tco',
          });
        }
      }

      if (intel.vendorOverview) {
        derived.unshift({
          id: 'comparison-latest',
          contractId: null,
          title: `Multi-Vendor Comparison (${intel.vendorOverview.comparedCount} Vendors)`,
          subtitle: intel.vendorOverview.priceComparable
            ? `Currency: ${intel.vendorOverview.comparableCurrency}`
            : 'Incompatible or incomplete prices excluded',
          type: 'comparison',
          typeLabel: 'Vendor Comparison',
          documentType: null,
          status: 'Ready',
          statusVariant: 'purple',
          createdAt: intel.generatedAt,
          to: '/comparison',
        });
      }

      setReportMeta({
        totalStored,
        loadedContracts: allContracts.length,
        truncated: totalStored > allContracts.length,
        vendorsCount: vendorSet.size,
        earliestDate: earliestTs !== null ? new Date(earliestTs).toISOString() : null,
        latestDate: latestTs !== null ? new Date(latestTs).toISOString() : null,
      });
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
        row.typeLabel.toLowerCase().includes(q) ||
        (row.documentType && row.documentType.toLowerCase().includes(q));
      return matchType && matchQuery;
    });
  }, [records, searchQuery, selectedType]);

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    downloadReportsCsv(filteredRows, `procureiq-reports-${selectedType}.csv`);
  };

  const handleExportJson = () => {
    if (filteredRows.length === 0) return;
    downloadReportsJson(
      filteredRows,
      {
        filter: selectedType,
        searchQuery: searchQuery.trim() || null,
        ...reportMeta,
      },
      `procureiq-reports-${selectedType}.json`
    );
  };

  const columns = [
    {
      key: 'title',
      label: 'Report Title',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#F5F5F5]">{row.title}</p>
          <p className="text-[11px] text-[#686872]">
            {row.subtitle}
            {row.documentType ? ` · ${row.documentType}` : ''}
          </p>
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
      render: (row) => (
        <span className="text-[#9999A1]">{formatShortDate(row.createdAt)}</span>
      ),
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
              onClick={handleExportCsv}
              disabled={loading || filteredRows.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              disabled={loading || filteredRows.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={loadReports}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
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

      {!loading && reportMeta.loadedContracts > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#29292D] bg-[#171719] px-4 py-3 text-xs text-[#9999A1]">
          <span>
            <strong className="text-[#F5F5F5]">{reportMeta.loadedContracts}</strong> of{' '}
            <strong className="text-[#F5F5F5]">{reportMeta.totalStored}</strong> contracts loaded
          </span>
          <span>
            Vendors identified:{' '}
            <strong className="text-[#F5F5F5]">{reportMeta.vendorsCount}</strong>
          </span>
          {reportMeta.earliestDate && reportMeta.latestDate && (
            <span>
              Reporting period:{' '}
              <strong className="text-[#F5F5F5]">
                {formatShortDate(reportMeta.earliestDate)} –{' '}
                {formatShortDate(reportMeta.latestDate)}
              </strong>
            </span>
          )}
          {reportMeta.truncated && (
            <Badge variant="warning">
              Showing newest {reportMeta.loadedContracts} contracts
            </Badge>
          )}
        </div>
      )}

      <SectionCard
        title="Filter Reports"
        description="Search by vendor, filename, or document type, or filter by report category."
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
        description="Export the currently filtered live records as CSV (formula-safe) or JSON, or click View to inspect details."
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
