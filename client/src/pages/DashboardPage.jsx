import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  FileUp,
  Loader2,
  MessageSquareText,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import ModuleCard from '../components/ModuleCard.jsx';
import { checkApiHealth } from '../services/api.js';

const PLANNED_MODULES = [
  {
    icon: FileUp,
    title: 'Multi-Vendor Contract Upload',
    description:
      'Upload multiple vendor PDF agreements inside a single procurement analysis workspace.',
    status: 'Planned',
  },
  {
    icon: Sparkles,
    title: 'AI Clause Extraction',
    description:
      'Extract pricing, payment terms, delivery timelines, warranties, and penalties using Google Gemini.',
    status: 'Planned',
  },
  {
    icon: Scale,
    title: 'Vendor Comparison & Scoring',
    description:
      'Evaluate suppliers side by side with deterministic normalization and configurable weights.',
    status: 'Planned',
  },
  {
    icon: Calculator,
    title: 'TCO & Hidden Cost Analysis',
    description:
      'Calculate Total Cost of Ownership and surface additional taxes, shipping, and fee obligations.',
    status: 'Planned',
  },
  {
    icon: ShieldAlert,
    title: 'Risk & Missing Clause Detection',
    description:
      'Surface high advance requirements, unclear penalties, and omitted policies with document evidence.',
    status: 'Planned',
  },
  {
    icon: SlidersHorizontal,
    title: 'What-If Decision Simulator',
    description:
      'Adjust business priorities and scoring weights interactively to model vendor ranking shifts.',
    status: 'Signature',
    highlight: true,
  },
  {
    icon: MessageSquareText,
    title: 'AI Procurement Assistant',
    description:
      'Ask natural-language questions grounded in uploaded contract excerpts and references.',
    status: 'Planned',
  },
];

function DashboardPage() {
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
            error: 'Backend API unreachable. Start the server on port 5000.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-violet-700 uppercase">
            Enterprise Procurement Workspace
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            AI-Powered Procurement Contract Intelligence &amp; Vendor Analysis
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            This is the initial foundation for ProcureIQ. The React frontend, Express API,
            and modular folder structure are configured and ready for collaborative feature
            development.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <span className="font-medium text-slate-700">API Health:</span>
          {healthState.loading && (
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-violet-700" aria-hidden="true" />
              Checking /api/health...
            </span>
          )}
          {!healthState.loading && healthState.data && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Connected ({healthState.data.service})
            </span>
          )}
          {!healthState.loading && healthState.error && (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {healthState.error}
            </span>
          )}
        </div>
      </section>

      <section aria-labelledby="roadmap-heading" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 id="roadmap-heading" className="text-base font-semibold text-slate-900">
            Planned Platform Modules
          </h2>
          <span className="text-xs text-slate-500">Ready for implementation</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLANNED_MODULES.map((mod) => (
            <ModuleCard
              key={mod.title}
              icon={mod.icon}
              title={mod.title}
              description={mod.description}
              status={mod.status}
              highlight={mod.highlight}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;

