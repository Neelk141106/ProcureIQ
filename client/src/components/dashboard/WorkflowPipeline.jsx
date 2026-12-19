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
    path: '/analysis?tab=upload',
    icon: FileUp,
  },
  {
    step: 2,
    title: 'Extract Clauses',
    detail: 'Terms & source citations',
    path: '/analysis?tab=extract',
    icon: Sparkles,
  },
  {
    step: 3,
    title: 'Compare Vendors',
    detail: 'Scoring & TCO analysis',
    path: '/comparison',
    icon: Scale,
  },
  {
    step: 4,
    title: 'Risk & Insights',
    detail: 'Clauses, gaps & AI Q&A',
    path: '/insights',
    icon: ShieldAlert,
  },
  {
    step: 5,
    title: 'Make Decision',
    detail: 'What-If simulation',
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
                ? 'border-[#8B5CF6]/40 bg-[#8B5CF6]/10 hover:border-[#A78BFA]/60 hover:bg-[#8B5CF6]/16'
                : 'border-[#29292D] bg-[#101012] hover:border-[#8B5CF6]/40 hover:bg-[#1D1D20]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                  accent
                    ? 'bg-[#8B5CF6] text-[#09090B]'
                    : 'border border-[#29292D] bg-[#171719] text-[#A78BFA]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[10px] font-semibold text-[#686872]">
                0{step}
              </span>
            </div>
            <p className="mt-3 text-xs font-semibold text-[#F5F5F5] group-hover:text-[#A78BFA]">
              {title}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9999A1]">{detail}</p>
          </Link>

          {index < STEPS.length - 1 && (
            <ArrowRight
              className="hidden h-3.5 w-3.5 shrink-0 self-center text-[#686872] md:absolute md:top-1/2 md:-right-3.5 md:z-10 md:block md:-translate-y-1/2"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default WorkflowPipeline;
