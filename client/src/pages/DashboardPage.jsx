import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileSearch,
  FileUp,
  FolderOpen,
  Loader2,
  MessageSquareText,
  Plus,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import WorkflowPipeline from '../components/dashboard/WorkflowPipeline.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { checkApiHealth } from '../services/api.js';

const QUICK_ACCESS_ITEMS = [
  {
    icon: FileUp,
    title: 'Contract Upload',
    description: 'Stage multiple vendor PDFs and assign suppliers locally.',
    path: '/upload',
  },
  {
    icon: Scale,
    title: 'Vendor Comparison',
    description: 'Compare commercial, delivery, and warranty terms with weights.',
    path: '/comparison',
  },
  {
    icon: Calculator,
    title: 'TCO Analysis',
    description: 'Review total ownership cost across 8 structured categories.',
    path: '/tco',
  },
  {
    icon: ShieldAlert,
    title: 'Risk Detection',
    description: 'Inspect detected risks, missing clauses, and evidence slots.',
    path: '/risks',
  },
  {
    icon: SlidersHorizontal,
    title: 'What-If Simulator',
    description: 'Adjust business priorities to observe dynamic vendor rankings.',
    path: '/simulator',
    highlight: true,
  },
  {
    icon: MessageSquareText,
    title: 'AI Assistant',
    description: 'Preview evidence-based Q&A workspace for contract queries.',
    path: '/assistant',
  },
];

function DashboardPage() {
  const { stagedContracts, savedScenarios } = useWorkspace();
  const [healthState, setHealthState] = useState({
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    let active = true;

    checkApiHealth()
      .then((data) => {
        if (active) {
          setHealthState({ loading: false, data, error: null });
        }
      })
      .catch(() => {
        if (active) {
          setHealthState({
            loading: false,
            data: null,
            error: 'Backend API unreachable (expected in standalone frontend preview).',
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const distinctVendors = new Set(
    stagedContracts
      .map((item) => item.vendorName.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement Overview"
        description="Central workspace for uploading vendor contracts, auditing terms and risks, calculating Total Cost of Ownership, and simulating supplier decisions."
        badge={<Badge variant="purple">Phase 2 Frontend</Badge>}
        actions={
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-violet-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Analysis
          </Link>
        }
      />

      {/* Signature Feature Spotlight */}
      <section className="rounded-2xl border border-violet-200 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple">Signature Feature</Badge>
              <Badge variant="neutral">Interactive Demo Ready</Badge>
            </div>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
              What-If Procurement Decision Simulator
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Procurement decisions are rarely about the lowest price alone. Adjust weights
              for price, quality, delivery, warranty, maintenance, and contractual
              flexibility to see real-time ranking shifts and understand exactly which
              criteria drive each change.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-800"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Launch Simulator
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {savedScenarios.length > 0 && (
              <span className="text-xs font-medium text-slate-500">
                {savedScenarios.length} saved scenario{savedScenarios.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Overview Metrics (Honest Empty / Preview State) */}
      <section aria-label="Workspace overview metrics">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Overview Metrics</h2>
          <span className="text-xs text-slate-500">
            No fabricated results &mdash; populated once backend analysis runs
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={FileSearch}
            label="Total Contracts Analysed"
            value="—"
            hint={
              stagedContracts.length > 0
                ? `${stagedContracts.length} PDF${stagedContracts.length === 1 ? '' : 's'} staged locally`
                : 'Awaiting real contract extraction'
            }
            badge={<Badge variant="neutral">Pending API</Badge>}
          />
          <StatCard
            icon={Scale}
            label="Vendors Compared"
            value="—"
            hint={
              distinctVendors > 0
                ? `${distinctVendors} vendor label${distinctVendors === 1 ? '' : 's'} staged`
                : 'No completed comparisons yet'
            }
            badge={<Badge variant="neutral">Pending API</Badge>}
          />
          <StatCard
            icon={ShieldAlert}
            label="Risks Identified"
            value="—"
            hint="Flagged risks require extracted clauses"
            badge={<Badge variant="neutral">Pending API</Badge>}
            tone="warning"
          />
          <StatCard
            icon={TrendingDown}
            label="Potential Cost Savings"
            value="—"
            hint="Calculated from verified TCO data"
            badge={<Badge variant="neutral">Pending API</Badge>}
            tone="success"
          />
        </div>
      </section>

      {/* Procurement Workflow */}
      <SectionCard
        title="Procurement Workflow"
        description="Follow the five-stage workflow from raw PDF contracts to transparent, evidence-backed decisions."
      >
        <WorkflowPipeline />
      </SectionCard>

      {/* Recent Analyses Table */}
      <SectionCard
        title="Recent Analyses"
        description="Completed and in-progress procurement analyses will appear here once connected to MongoDB Atlas."
        actions={
          <Link
            to="/upload"
            className="text-xs font-medium text-violet-700 hover:text-violet-800"
          >
            Stage contracts &rarr;
          </Link>
        }
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="px-5 py-3">Analysis Name</th>
                <th className="px-5 py-3">Procurement Category</th>
                <th className="px-5 py-3">Vendors</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={6} className="p-6">
                  <EmptyState
                    compact
                    icon={FolderOpen}
                    title="No procurement analyses yet"
                    description="Start by staging your vendor PDF contracts in the Upload module. Real analysis records will populate this table once backend processing is enabled."
                    action={
                      <Link
                        to="/upload"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800"
                      >
                        <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                        Upload Contracts
                      </Link>
                    }
                    secondaryAction={
                      <Link
                        to="/simulator"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        Explore Demo Simulator
                      </Link>
                    }
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Quick Access */}
      <SectionCard
        title="Quick Access"
        description="Jump directly into any module of the ProcureIQ workspace."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACCESS_ITEMS.map(({ icon: Icon, title, description, path, highlight }) => (
            <Link
              key={path}
              to={path}
              className={`group flex flex-col rounded-xl border p-4 transition-colors ${
                highlight
                  ? 'border-violet-200 bg-violet-50/40 hover:border-violet-300 hover:bg-violet-50'
                  : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-700 ring-1 ring-violet-100">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <ArrowRight
                  className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-600"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-violet-700">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {description}
              </p>
            </Link>
          ))}
        </div>
      </SectionCard>

      {/* Preserved Backend API Health Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-700">API Health Check:</span>
          {healthState.loading && (
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-700" aria-hidden="true" />
              Checking /api/health...
            </span>
          )}
          {!healthState.loading && healthState.data && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Connected ({healthState.data.service})
            </span>
          )}
          {!healthState.loading && healthState.error && (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {healthState.error}
            </span>
          )}
        </div>
        <span className="text-slate-400">Endpoint: GET /api/health</span>
      </div>
    </div>
  );
}

export default DashboardPage;
