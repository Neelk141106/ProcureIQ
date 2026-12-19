import { FileSearch } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-slate-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-700 text-white">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-semibold tracking-tight">ProcureIQ</span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Contract Intelligence
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive
                ? 'text-violet-700'
                : 'text-slate-600 transition-colors hover:text-slate-900'
            }
          >
            Overview
          </NavLink>
          <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700">
            Foundation
          </span>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

