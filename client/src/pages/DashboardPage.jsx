import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  FileBarChart2,
  FileSearch,
  FileUp,
  FolderOpen,
  Loader2,
  Plus,
  RefreshCw,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AnalyticsCard from '../components/common/AnalyticsCard.jsx';
import Badge from '../components/common/Badge.jsx';
import DataTable from '../components/common/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import WorkflowPipeline from '../components/dashboard/WorkflowPipeline.jsx';
import { fetchDashboardIntelligence } from '../services/analysisService.js';
import { checkApiHealth } from '../services/api.js';
import { formatShortDate } from '../utils/formatters.js';

const QUICK_ACCESS_ITEMS = [
  { icon: FileUp, title: 'Analyze Contracts', description: 'Upload PDFs & extract clauses.', path: '/analysis' },
  { icon: Scale, title: 'Vendor Comparison', description: 'Compare prices, TCO & recommendations.', path: '/comparison' },
  { icon: ShieldAlert, title: 'Risk & Insights', description: 'Audit risks, gaps & AI Assistant.', path: '/insights' },
  { icon: SlidersHorizontal, title: 'Decision Simulator', description: 'Simulate weight & ranking shifts.', path: '/simulator', highlight: true },
  { icon: FileBarChart2, title: 'Reports', description: 'Archive & filter procurement reports.', path: '/reports' },
];

const RISK_BAR_COLORS = {
  Critical: '#EF4444',
  High: '#F97316',
  Medium: '#F59E0B',
  Low: '#10B981',
};

const VENDOR_BAR_COLORS = ['#8B5CF6', '#6366F1', '#10B981', '#38BDF8', '#71717A'];

function getRiskVariant(level) {
  if (level === 'Critical' || level === 'High') return 'danger';
  if (level === 'Medium') return 'warning';
  if (level === 'Low') return 'success';
  return 'neutral';
}

function DashboardPage() {
  const [intelligence, setIntelligence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [healthState, setHealthState] = useState({ loading: true, data: null, error: null });

  const loadIntelligence = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardIntelligence();
      setIntelligence(res.intelligence || null);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard intelligence.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIntelligence();
    let active = true;
    checkApiHealth()
      .then((data) => {
        if (active) setHealthState({ loading: false, data, error: null });
      })
      .catch(() => {
        if (active) setHealthState({ loading: false, data: null, error: 'Backend API offline.' });
      });
    return () => {
      active = false;
    };
  }, [loadIntelligence]);

  const totals = intelligence?.totals || {
    contractsAnalyzed: 0,
    vendorsIdentified: 0,
    totalDetectedRisks: null,
    highOrCriticalRiskContracts: null,
    riskAnalyzedContracts: 0,
    tcoAnalyzedContracts: 0,
    tcoCompleteContracts: 0,
    totalContractValue: null,
    contractValueCurrency: null,
    contractValueStatus: 'unavailable',
    pricedContractsCount: 0,
    averageVendorScore: null,
  };
  const riskSummary = intelligence?.riskSummary || null;
  const vendorOverview = intelligence?.vendorOverview || null;
  const tcoOverview = intelligence?.tcoOverview || null;
  const bestRecommendation = intelligence?.bestRecommendation || null;
  const insights = intelligence?.insights || [];
  const recentAnalyses = intelligence?.recentAnalyses || [];
  const missingInfo = intelligence?.importantMissingInfo || [];

  const totalValueDisplay = (() => {
    if (loading) return '…';
    if (totals.contractValueStatus === 'currency_mismatch') return 'Mixed';
    if (totals.totalContractValue === null || totals.totalContractValue === undefined) {
      return '—';
    }
    return `${totals.contractValueCurrency || ''} ${totals.totalContractValue.toLocaleString()}`.trim();
  })();

  const totalValueHint = (() => {
    if (totals.contractValueStatus === 'currency_mismatch') {
      return 'Incompatible currencies cannot be summed';
    }
    if (totals.contractValueStatus === 'mixed_currency_metadata') {
      return 'Some priced contracts lack currency metadata';
    }
    if (totals.contractValueStatus === 'partial') {
      return `Sum of ${totals.pricedContractsCount} of ${totals.contractsAnalyzed} contracts`;
    }
    if (totals.contractValueStatus === 'complete') {
      return `Across all ${totals.contractsAnalyzed} contracts`;
    }
    return 'No numeric contract prices available';
  })();

  const riskChartData = riskSummary
    ? [
        { name: 'Critical', count: riskSummary.criticalRisks },
        { name: 'High', count: riskSummary.highRisks },
        { name: 'Medium', count: riskSummary.mediumRisks },
        { name: 'Low', count: riskSummary.lowRisks },
      ]
    : [];

  const vendorChartData = (vendorOverview?.rankings || []).map((r) => ({
    name: r.vendorName.length > 16 ? `${r.vendorName.slice(0, 14)}…` : r.vendorName,
    score: r.overallScore,
  }));

  const recentColumns = [
    {
      key: 'vendor',
      label: 'Vendor / Document',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#F5F5F5]">{row.vendorName || row.originalName}</p>
          <p className="text-[11px] text-[#686872]">{row.originalName}</p>
        </div>
      ),
    },
    {
      key: 'value',
      label: 'Quoted Value',
      render: (row) =>
        row.totalContractValue !== null && row.totalContractValue !== undefined
          ? `${row.currency || ''} ${row.totalContractValue}`.trim()
          : <span className="text-[#686872] italic">Not found</span>,
    },
    {
      key: 'risk',
      label: 'Risk Level',
      render: (row) =>
        row.riskLevel ? (
          <Badge variant={getRiskVariant(row.riskLevel)}>{row.riskLevel}</Badge>
        ) : (
          <Badge variant="neutral">Not run</Badge>
        ),
    },
    {
      key: 'tco',
      label: 'TCO Status',
      render: (row) =>
        row.tcoStatus ? (
          <Badge variant={row.tcoStatus === 'complete' ? 'success' : 'warning'}>
            {row.tcoStatus.replace(/_/g, ' ')}
          </Badge>
        ) : (
          <Badge variant="neutral">Not run</Badge>
        ),
    },
    {
      key: 'date',
      label: 'Analyzed',
      align: 'right',
      render: (row) => <span className="text-[#9999A1]">{formatShortDate(row.analyzedAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement Overview"
        description="Unified intelligence dashboard powered directly by your MongoDB-backed contract analyses, risk audits, TCO extractions, and deterministic vendor rankings."
        badge={<Badge variant="purple">Live Database Intelligence</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadIntelligence}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
            <Link
              to="/analysis?tab=upload"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Analysis
            </Link>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 text-xs text-[#F87171]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Metrics (100% real MongoDB aggregates) */}
      <section aria-label="Live procurement metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            icon={FileSearch}
            label="Total Contracts Analysed"
            value={loading ? '…' : totals.contractsAnalyzed}
            hint="Stored in MongoDB Atlas"
          />
          <StatCard
            icon={Users}
            label="Vendors Identified"
            value={loading ? '…' : totals.vendorsIdentified}
            hint="Distinct extracted supplier names"
          />
          <StatCard
            icon={ShieldAlert}
            label="Detected Risks"
            value={
              loading
                ? '…'
                : totals.totalDetectedRisks !== null && totals.totalDetectedRisks !== undefined
                  ? totals.totalDetectedRisks
                  : '—'
            }
            hint={
              totals.riskAnalyzedContracts > 0
                ? `${totals.highOrCriticalRiskContracts || 0} high/critical contract(s)`
                : 'No risk audits run yet'
            }
            badge={
              riskSummary?.overallRiskLevel ? (
                <Badge variant={getRiskVariant(riskSummary.overallRiskLevel)}>
                  {riskSummary.overallRiskLevel}
                </Badge>
              ) : null
            }
            tone="danger"
          />
          <StatCard
            icon={Calculator}
            label="Total Contract Value"
            value={totalValueDisplay}
            hint={totalValueHint}
            badge={
              totals.contractValueStatus === 'partial' ? (
                <Badge variant="warning">Partial</Badge>
              ) : totals.contractValueStatus === 'currency_mismatch' ? (
                <Badge variant="danger">Mixed</Badge>
              ) : null
            }
            tone="success"
          />
          <StatCard
            icon={Scale}
            label="Average Vendor Score"
            value={
              loading
                ? '…'
                : totals.averageVendorScore !== null && totals.averageVendorScore !== undefined
                  ? `${totals.averageVendorScore}`
                  : '—'
            }
            hint={
              vendorOverview
                ? `Across ${vendorOverview.comparedCount} ranked contract(s)`
                : 'Requires 2+ contracts'
            }
          />
        </div>
      </section>

      {insights.length > 0 && (
        <SectionCard
          title="Key Procurement Insights"
          description="Deterministic takeaways derived directly from stored MongoDB analyses."
        >
          <ul className="grid gap-2.5 text-xs md:grid-cols-2">
            {insights.map((line, idx) => (
              <li
                key={`${line}-${idx}`}
                className="flex items-start gap-2 rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/8 px-3 py-2.5 text-[#F5F5F5]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* Best-Supported Recommendation Spotlight */}
      <section className="rounded-2xl border border-[#8B5CF6]/35 bg-[#171719] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Badge variant="purple">
              <Award className="h-3 w-3" aria-hidden="true" />
              Best-Supported Recommendation
            </Badge>
            {bestRecommendation ? (
              <>
                <h2 className="mt-2.5 text-xl font-semibold text-[#F5F5F5]">
                  {bestRecommendation.vendorName}{' '}
                  <span className="text-base font-medium text-[#A78BFA]">
                    ({bestRecommendation.score}/100)
                  </span>
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#9999A1]">
                  {bestRecommendation.reason}
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-2.5 text-lg font-semibold text-[#F5F5F5]">
                  Insufficient data for a recommendation yet
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#9999A1]">
                  Upload and analyze at least 2 real vendor contracts to compute deterministic vendor rankings and evidence-backed recommendations.
                </p>
              </>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              to="/comparison"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
            >
              View Comparison
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 rounded-lg border border-[#29292D] bg-[#1D1D20] px-4 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Simulator
            </Link>
          </div>
        </div>
      </section>

      {/* Real Analytics Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AnalyticsCard
          title="Vendor Comparison Overview"
          subtitle="Deterministic weighted scores (0–100) from real MongoDB contracts"
          badge={
            vendorOverview?.truncatedTo20 ? (
              <Badge variant="warning">Latest 20</Badge>
            ) : null
          }
          className="lg:col-span-6"
        >
          {vendorChartData.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vendorChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#29292D" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#9999A1', fontSize: 11 }} axisLine={{ stroke: '#29292D' }} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#686872', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#1D1D20' }}
                    contentStyle={{ backgroundColor: '#171719', borderColor: '#29292D', borderRadius: '10px', fontSize: '12px', color: '#F5F5F5' }}
                  />
                  <Bar dataKey="score" name="Score" radius={[5, 5, 0, 0]} maxBarSize={48}>
                    {vendorChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={VENDOR_BAR_COLORS[idx % VENDOR_BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              compact
              icon={Scale}
              title="Need 2+ contracts to compare"
              description="Vendor ranking bars appear automatically once at least two real contracts are stored."
            />
          )}
        </AnalyticsCard>

        <AnalyticsCard
          title="Risk Severity Distribution"
          subtitle="Aggregated across contracts that have completed Risk Detection"
          className="lg:col-span-6"
        >
          {riskSummary?.analyzedContracts > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#29292D" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#9999A1', fontSize: 11 }} axisLine={{ stroke: '#29292D' }} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#686872', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#1D1D20' }}
                    contentStyle={{ backgroundColor: '#171719', borderColor: '#29292D', borderRadius: '10px', fontSize: '12px', color: '#F5F5F5' }}
                  />
                  <Bar dataKey="count" name="Risks" radius={[5, 5, 0, 0]} maxBarSize={48}>
                    {riskChartData.map((entry) => (
                      <Cell key={entry.name} fill={RISK_BAR_COLORS[entry.name] || '#8B5CF6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              compact
              icon={ShieldAlert}
              title="No risk audits completed yet"
              description="Run Risk Detection under Risk & Insights to populate severity metrics."
              action={
                <Link
                  to="/insights?tab=risks"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
                >
                  Open Risk Detection
                </Link>
              }
            />
          )}
        </AnalyticsCard>
      </div>

      {/* Missing Info + TCO Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AnalyticsCard
          title="Important Missing Information"
          subtitle="Honest gaps detected across your current procurement dataset"
          className="lg:col-span-6"
        >
          {missingInfo.length === 0 ? (
            <p className="flex items-center gap-2 text-xs text-[#34D399]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              All stored contracts have complete extraction, risk, and TCO analysis.
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {missingInfo.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-start gap-2 rounded-lg border border-[#F59E0B]/25 bg-[#F59E0B]/8 p-3 text-[#F5F5F5]"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </AnalyticsCard>

        <AnalyticsCard
          title="TCO Overview"
          subtitle="Known cost subtotals (excludes missing items)"
          className="lg:col-span-6"
        >
          {tcoOverview?.vendors?.length > 0 ? (
            <ul className="space-y-2 text-xs">
              {tcoOverview.vendors.map((v) => (
                <li
                  key={v.contractId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#29292D] bg-[#101012] p-3"
                >
                  <div>
                    <p className="font-semibold text-[#F5F5F5]">{v.vendorName}</p>
                    <p className="text-[11px] text-[#686872]">
                      Base: {v.currency || ''} {v.basePrice.toLocaleString()} · Addl: {v.currency || ''} {v.additional.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#F5F5F5]">
                      {v.currency || ''} {v.knownSubtotal.toLocaleString()}
                    </p>
                    <Badge variant={v.status === 'complete' ? 'success' : 'warning'}>
                      {v.status === 'complete' ? 'Complete' : 'Incomplete'}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              compact
              icon={Calculator}
              title="No TCO extractions yet"
              description="Run TCO analysis on your saved contracts under Vendor Comparison → TCO."
            />
          )}
        </AnalyticsCard>
      </div>

      {/* Procurement Workflow */}
      <SectionCard
        title="Procurement Workflow"
        description="End-to-end flow from contract PDFs to evidence-backed vendor decisions."
      >
        <WorkflowPipeline />
      </SectionCard>

      {/* Recent Analyses Table */}
      <SectionCard
        title="Recent Contract Analyses"
        description="Latest procurement contracts stored in MongoDB Atlas."
        contentClassName="p-0"
      >
        <DataTable
          columns={recentColumns}
          rows={recentAnalyses}
          rowKey={(row) => row.contractId}
          emptyState={
            <EmptyState
              compact
              icon={FolderOpen}
              title="No procurement analyses recorded yet"
              description="Upload your first vendor contract PDF to populate real dashboard intelligence."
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

      {/* Quick Access */}
      <SectionCard title="Quick Access" description="Jump directly to any workspace module.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QUICK_ACCESS_ITEMS.map(({ icon: Icon, title, description, path, highlight }) => (
            <Link
              key={path}
              to={path}
              className={`group flex flex-col rounded-xl border p-3.5 transition-colors ${
                highlight
                  ? 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 hover:border-[#A78BFA]/60'
                  : 'border-[#29292D] bg-[#101012] hover:border-[#8B5CF6]/40 hover:bg-[#1D1D20]'
              }`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/12 text-[#A78BFA]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="mt-2.5 text-xs font-semibold text-[#F5F5F5] group-hover:text-[#A78BFA]">
                {title}
              </span>
              <span className="mt-0.5 text-[11px] leading-snug text-[#9999A1]">
                {description}
              </span>
            </Link>
          ))}
        </div>
      </SectionCard>

      {/* Backend Health Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#29292D] bg-[#171719] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#F5F5F5]">API Health:</span>
          {healthState.loading && (
            <span className="inline-flex items-center gap-1.5 text-[#9999A1]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8B5CF6]" aria-hidden="true" />
              Checking /api/health...
            </span>
          )}
          {!healthState.loading && healthState.data && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#34D399]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Connected ({healthState.data.service})
            </span>
          )}
          {!healthState.loading && healthState.error && (
            <span className="inline-flex items-center gap-1.5 text-[#FBBF24]">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {healthState.error}
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-[#686872]">GET /api/health</span>
      </div>
    </div>
  );
}

export default DashboardPage;
