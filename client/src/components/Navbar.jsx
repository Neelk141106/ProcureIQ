import { FileSearch, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

function Navbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 text-slate-900 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-700 text-white">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight">ProcureIQ</span>
          </Link>

          <div className="hidden lg:block">
            <p className="text-sm font-medium text-slate-900">Workspace Overview</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700">
            Foundation
          </span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

