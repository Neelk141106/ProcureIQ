import {
  Calculator,
  FileSearch,
  FileUp,
  LayoutDashboard,
  MessageSquareText,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

const PLANNED_NAV_ITEMS = [
  { icon: FileUp, label: 'Upload Contracts', tag: 'Planned' },
  { icon: Sparkles, label: 'Clause Extraction', tag: 'Planned' },
  { icon: Scale, label: 'Vendor Comparison', tag: 'Planned' },
  { icon: Calculator, label: 'TCO Analysis', tag: 'Planned' },
  { icon: ShieldAlert, label: 'Risk Detection', tag: 'Planned' },
  { icon: SlidersHorizontal, label: 'What-If Simulator', tag: 'Signature', accent: true },
  { icon: MessageSquareText, label: 'AI Assistant', tag: 'Planned' },
];

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:z-auto lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <Link to="/" onClick={onClose} className="flex items-center gap-2.5 text-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-700 text-white">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight">ProcureIQ</span>
              <span className="block text-[11px] text-slate-500">Decision Intelligence</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Workspace
            </p>
            <NavLink
              to="/"
              end
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-violet-50 text-violet-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Overview</span>
            </NavLink>
          </div>

          <div className="mt-6 space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Planned Modules
            </p>
            {PLANNED_NAV_ITEMS.map(({ icon: Icon, label, tag, accent }) => (
              <div
                key={label}
                aria-disabled="true"
                title="Planned for an upcoming development phase"
                className="flex cursor-not-allowed items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 select-none"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    accent
                      ? 'bg-violet-50 text-violet-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {tag}
                </span>
              </div>
            ))}
          </div>
        </nav>

        <div className="shrink-0 border-t border-slate-200 px-5 py-4">
          <p className="text-xs font-medium text-slate-700">Phase 1 Foundation</p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Shell ready for feature modules.
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
