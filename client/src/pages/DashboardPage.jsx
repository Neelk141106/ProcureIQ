import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileBarChart2,
  FileSearch,
  FileUp,
  FolderOpen,
  Loader2,
  Plus,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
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
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { DEMO_SIMULATOR_VENDORS } from '../data/demoSimulatorData.js';
import { checkApiHealth } from '../services/api.js';
import { calculateVendorScores } from '../utils/scoring.js';

const QUICK_ACCESS_ITEMS = [
  {
    icon: FileUp,
    title: 'Analyze Contracts',
    description: 'Upload PDFs, extract clauses, and review source evidence.',
    path: '/analysis',
  },
  {
    icon: Scale,
    title: 'Vendor Comparison',
    description: 'Compare commercial terms, TCO, and weighted scoring.',
    path: '/comparison',
  },
  {
    icon: ShieldAlert,
    title: 'Risk & Insights',
    description: 'Inspect risks, missing clauses, and the AI Assistant.',
    path: '/insights',
  },
  {
    icon: SlidersHorizontal,
    title: 'Decision Simulator',
    description: 'Adjust weights to see real-time ranking shifts.',
    path: '/simulator',
    highlight: true,
  },
  {
    icon: FileBarChart2,
    title: 'Reports',
    description: 'Filter and manage procurement, risk, and TCO reports.',
    path: '/reports',
  },
];

const RECENT_COLUMNS = [
  { key: 'name', label: 'Analysis Name' },
  { key: 'category', label: 'Category' },
  { key: 'vendors', label: 'Vendors' },
  { key: 'status', label: 'Status' },
  { key: 'date', label: 'Date' },
  { key: 'action', label: 'Action', align: 'right' },
];

const BAR_COLORS = ['#8B5CF6', '#6366F1', '#10B981'];

function DashboardPage() {
  const { stagedContracts, savedScenarios, defaultWeights } = useWorkspace();
  const [healthState, setHealthState] = useState({
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    let active = true;
    checkApiHealth()
      .then((data) => {
        if (active) setHealthState({ loading: false, data, error: null });
      })
      .catch(() => {
        if (active) {
          setHealthState({
            loading: false,
            data: null,
            error: 'Backend API offline (expected in standalone frontend preview).',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const distinctVendors = useMemo(
    () =>
      new Set(
        stagedContracts
          .map((item) => item.vendorName.trim().toLowerCase())
          .filter(Boolean)
      ).size,
    [stagedContracts]
  );

  const assignedDocs = stagedContracts.filter((item) => item.vendorName.trim()).length;
  const unassignedDocs = stagedContracts.length - assignedDocs;

  // Clearly labelled illustrative demo ranking calculated live from user's default weights
  const simulatorPreviewData = useMemo(() => {
    const ranked = calculateVendorScores(DEMO_SIMULATOR_VENDORS, defaultWeights);
    return ranked.map((v) => ({
      name: v.name.replace('Illustrative ', ''),
      score: v.totalScore,
      rank: v.rank,
    }));
  }, [defaultWeights]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement Overview"
        description="Executive command center for contract analysis, vendor comparison, TCO tracking, risk audits, and interactive decision simulation."
        badge={<Badge variant="purple">Enterprise Workspace</Badge>}
        actions={
          <Link
            to="/analysis?tab=upload"
            className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Analysis
          </Link>
        }
      />

      {/* KPI Metrics */}
      <section aria-label="Procurement metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={FileSearch}
            label="Contracts Analysed"
            value="—"
            hint={
              stagedContracts.length > 0
                ? `${stagedContracts.length} PDF${stagedContracts.length === 1 ? '' : 's'} staged locally`
                : 'Awaiting backend extraction'
            }
            badge={<Badge variant="neutral">Pending API</Badge>}
          />
          <StatCard
            icon={Scale}
            label="Vendors Compared"
            value="—"
            hint={
              distinctVendors > 0
                ? `${distinctVendors} vendor label${distinctVendors === 1 ? '' : 's'} assigned`
                : 'No completed comparisons'
            }
            badge={<Badge variant="neutral">Pending API</Badge>}
          />
          <StatCard
            icon={ShieldAlert}
            label="Risks Identified"
            value="—"
            hint="Requires extracted contract clauses"
            badge={<Badge variant="warning">Unverified</Badge>}
            tone="warning"
          />
          <StatCard
            icon={TrendingDown}
            label="Potential Cost Savings"
            value="—"
            hint="Derived from verified TCO data"
            badge={<Badge variant="success">TCO Ready</Badge>}
            tone="success"
          />
        </div>
      </section>

      {/* Signature What-If Spotlight + Live Demo Chart */}
      <section className="grid gap-6 rounded-2xl border border-[#8B5CF6]/35 bg-[#171719] p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple">Signature Feature</Badge>
            <Badge variant="warning">Illustrative Demo Preview</Badge>
          </div>
          <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#F5F5F5]">
            What-If Procurement Decision Simulator
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9999A1]">
            Go beyond lowest price. Shift business weights across Price, Quality, Delivery,
            Warranty, Maintenance, and Contractual Flexibility to see vendor rankings update
            deterministically with causal driver explanations.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Open Decision Simulator
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {savedScenarios.length > 0 && (
              <span className="text-xs text-[#9999A1]">
                {savedScenarios.length} saved scenario{savedScenarios.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#29292D] bg-[#101012] p-4 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-[#F5F5F5]">
              Score Snapshot (Your Default Weights)
            </p>
            <span className="text-[10px] text-[#FBBF24]">Demo data only</span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={simulatorPreviewData}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#29292D" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#9999A1', fontSize: 11 }}
                  axisLine={{ stroke: '#29292D' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#686872', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#1D1D20' }}
                  contentStyle={{
                    backgroundColor: '#171719',
                    borderColor: '#29292D',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F5F5F5',
                  }}
                />
                <Bar dataKey="score" name="Score" radius={[5, 5, 0, 0]} maxBarSize={42}>
                  {simulatorPreviewData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={BAR_COLORS[idx % BAR_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Analytics Row: Activity + Risk Distribution + Contract Status */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AnalyticsCard
          title="Procurement Activity"
          subtitle="Analyses and contract uploads over time"
          badge={<Badge variant="neutral">Pending API</Badge>}
          className="lg:col-span-5"
        >
          <EmptyState
            compact
            icon={Activity}
            title="No historical activity yet"
            description="Activity trends will render here once real procurement analyses are stored in MongoDB."
          />
        </AnalyticsCard>

        <AnalyticsCard
          title="Risk Distribution"
          subtitle="High / Medium / Low breakdown"
          badge={<Badge variant="neutral">Pending API</Badge>}
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            {[
              { label: 'High Severity', color: 'bg-[#EF4444]', count: '—' },
              { label: 'Medium Severity', color: 'bg-[#F59E0B]', count: '—' },
              { label: 'Low Severity', color: 'bg-[#10B981]', count: '—' },
              { label: 'Missing Clauses', color: 'bg-[#686872]', count: '—' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-[#9999A1]">
                  <span className={`h-2 w-2 rounded-full ${row.color}`} aria-hidden="true" />
                  {row.label}
                </span>
                <span className="font-semibold text-[#F5F5F5]">{row.count}</span>
              </div>
            ))}
            <p className="text-[11px] text-[#686872]">
              No fabricated risk counts. Populates after clause extraction.
            </p>
          </div>
        </AnalyticsCard>

        <AnalyticsCard
          title="Contract Analysis Status"
          subtitle="Current browser staging session"
          className="lg:col-span-3"
        >
          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-[#29292D] bg-[#101012] p-3">
              <p className="text-[#686872]">Staged PDFs</p>
              <p className="mt-1 text-xl font-semibold text-[#F5F5F5]">
                {stagedContracts.length}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-[#29292D] bg-[#101012] p-2.5">
                <p className="text-[10px] text-[#686872]">Vendor Set</p>
                <p className="mt-0.5 text-sm font-semibold text-[#34D399]">
                  {assignedDocs}
                </p>
              </div>
              <div className="rounded-lg border border-[#29292D] bg-[#101012] p-2.5">
                <p className="text-[10px] text-[#686872]">Unassigned</p>
                <p className="mt-0.5 text-sm font-semibold text-[#FBBF24]">
                  {unassignedDocs}
                </p>
              </div>
            </div>
            <Link
              to="/analysis?tab=upload"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#8B5CF6]/50 hover:text-[#A78BFA]"
            >
              Manage Upload Queue
            </Link>
          </div>
        </AnalyticsCard>
      </div>

      {/* Procurement Workflow */}
      <SectionCard
        title="Procurement Workflow"
        description="Unified five-stage flow from contract PDFs to transparent supplier decisions."
      >
        <WorkflowPipeline />
      </SectionCard>

      {/* Recent Procurement Analyses */}
      <SectionCard
        title="Recent Procurement Analyses"
        description="Completed and active analyses will populate here once connected to the backend database."
        actions={
          <Link
            to="/analysis?tab=upload"
            className="text-xs font-medium text-[#A78BFA] hover:text-[#F5F5F5]"
          >
            Start analysis &rarr;
          </Link>
        }
        contentClassName="p-0"
      >
        <DataTable
          columns={RECENT_COLUMNS}
          rows={[]}
          emptyState={
            <EmptyState
              compact
              icon={FolderOpen}
              title="No procurement analyses recorded yet"
              description="Upload vendor contracts under Analyze Contracts to prepare your first batch. Real records appear here once backend processing is integrated."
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

      {/* Vendor Comparison Overview + Quick Access */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AnalyticsCard
          title="Vendor Comparison Overview"
          subtitle="Side-by-side matrix & TCO status"
          badge={<Badge variant="neutral">Awaiting Data</Badge>}
          className="lg:col-span-5"
        >
          <EmptyState
            compact
            icon={Scale}
            title="No verified vendor records"
            description="Commercial comparison, TCO breakdown, and weighted scoring will populate here after contract extraction."
            action={
              <Link
                to="/comparison"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
              >
                Open Comparison Workspace
              </Link>
            }
          />
        </AnalyticsCard>

        <SectionCard
          title="Quick Access"
          description="Navigate directly to any ProcureIQ workspace module."
          className="lg:col-span-7"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {QUICK_ACCESS_ITEMS.map(({ icon: Icon, title, description, path, highlight }) => (
              <Link
                key={path}
                to={path}
                className={`group flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  highlight
                    ? 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 hover:border-[#A78BFA]/60'
                    : 'border-[#29292D] bg-[#101012] hover:border-[#8B5CF6]/40 hover:bg-[#1D1D20]'
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/12 text-[#A78BFA]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[#F5F5F5] group-hover:text-[#A78BFA]">
                    {title}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#686872] transition-transform group-hover:translate-x-0.5 group-hover:text-[#A78BFA]" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-[#9999A1]">
                    {description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Preserved Backend API Health Status */}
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
