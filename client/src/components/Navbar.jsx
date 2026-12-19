import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronRight,
  FileSearch,
  Menu,
  Settings,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { ROUTE_META } from '../data/navigation.js';

function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const { orgProfile, stagedContracts } = useWorkspace();
  const meta = ROUTE_META[pathname] || {
    title: 'Workspace',
    section: 'ProcureIQ',
  };

  const [openMenu, setOpenMenu] = useState(null);
  const actionsRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (actionsRef.current && !actionsRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const displayName = orgProfile.name?.trim() || 'Procurement Workspace';

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-slate-900 lg:hidden"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-700 text-white">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold tracking-tight">ProcureIQ</span>
          </Link>

          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex">
            <Link
              to="/dashboard"
              className="text-slate-500 transition-colors hover:text-slate-900"
            >
              {meta.section}
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate font-medium text-slate-900">{meta.title}</span>
          </nav>
        </div>

        <div ref={actionsRef} className="relative flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 sm:inline-flex">
            Frontend Preview
          </span>

          {/* Notifications */}
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'notifications' ? null : 'notifications'))
            }
            aria-expanded={openMenu === 'notifications'}
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {stagedContracts.length > 0 && (
              <span
                className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-violet-600"
                aria-hidden="true"
              />
            )}
          </button>

          {openMenu === 'notifications' && (
            <div
              role="dialog"
              aria-label="Workspace notifications"
              className="absolute top-11 right-0 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <p className="text-xs font-semibold text-slate-900">Notifications</p>
                <span className="text-[11px] text-slate-500">Local session</span>
              </div>
              {stagedContracts.length > 0 ? (
                <div className="mt-3 rounded-lg border border-violet-100 bg-violet-50/70 p-3 text-xs text-slate-700">
                  <p className="font-medium text-slate-900">
                    {stagedContracts.length} PDF{stagedContracts.length === 1 ? '' : 's'} staged for upload
                  </p>
                  <p className="mt-1 text-slate-600">
                    Files are held locally until backend extraction is connected.
                  </p>
                  <Link
                    to="/upload"
                    onClick={() => setOpenMenu(null)}
                    className="mt-2 inline-block font-medium text-violet-700 hover:text-violet-800"
                  >
                    Open upload queue
                  </Link>
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-slate-500">
                  No new notifications. Analysis alerts will appear here once backend processing is active.
                </p>
              )}
            </div>
          )}

          {/* Profile Menu */}
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
            }
            aria-expanded={openMenu === 'profile'}
            aria-label="Workspace profile menu"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 text-violet-700">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="hidden max-w-[140px] truncate text-xs font-medium md:inline">
              {displayName}
            </span>
          </button>

          {openMenu === 'profile' && (
            <div
              role="menu"
              aria-label="Profile options"
              className="absolute top-11 right-0 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            >
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {orgProfile.department || 'Local preview session'}
                </p>
              </div>
              <div className="py-1">
                <Link
                  to="/simulator"
                  role="menuitem"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  What-If Simulator
                </Link>
                <Link
                  to="/settings"
                  role="menuitem"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  Workspace Settings
                </Link>
              </div>
              <p className="border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400">
                Authentication will be added in a later phase.
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
