import {
  ArrowRight,
  CheckCircle2,
  FileUp,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const STEPS = [
  {
    step: 1,
    title: 'Upload Contracts',
    detail: 'Stage multi-vendor PDFs',
    path: '/upload',
    icon: FileUp,
  },
  {
    step: 2,
    title: 'Extract Clauses',
    detail: 'Review terms & citations',
    path: '/extraction',
    icon: Sparkles,
  },
  {
    step: 3,
    title: 'Compare Vendors',
    detail: 'Side-by-side scoring',
    path: '/comparison',
    icon: Scale,
  },
  {
    step: 4,
    title: 'Analyse Risks',
    detail: 'Flag clauses & gaps',
    path: '/risks',
    icon: ShieldAlert,
  },
  {
    step: 5,
    title: 'Make Decision',
    detail: 'What-If priority simulation',
    path: '/simulator',
    icon: CheckCircle2,
    accent: true,
  },
];

function WorkflowPipeline() {
  return (
    <div className="grid gap-3 md:grid-cols-5">
      {STEPS.map(({ step, title, detail, path, icon: Icon, accent }, index) => (
        <div key={title} className="relative flex items-stretch">
          <Link
            to={path}
            className={`group flex w-full flex-col rounded-xl border p-4 transition-colors ${
              accent
                ? 'border-violet-200 bg-violet-50/50 hover:border-violet-300 hover:bg-violet-50'
                : 'border-slate-200 bg-slate-50/60 hover:border-violet-200 hover:bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                  accent
                    ? 'bg-violet-700 text-white'
                    : 'bg-white text-violet-700 ring-1 ring-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                0{step}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-violet-700">
              {title}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{detail}</p>
          </Link>

          {index < STEPS.length - 1 && (
            <ArrowRight
              className="hidden h-4 w-4 shrink-0 self-center text-slate-300 md:absolute md:top-1/2 md:-right-3.5 md:z-10 md:block md:-translate-y-1/2"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default WorkflowPipeline;
