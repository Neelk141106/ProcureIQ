import { FileSearch, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_SECTIONS } from '../data/navigation.js';

function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 ease-out lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-64 lg:w-[72px]' : 'w-64'}`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-200 ${
            collapsed ? 'justify-between px-5 lg:justify-center lg:px-0' : 'justify-between px-5'
          }`}
        >
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5 text-slate-900"
            title="ProcureIQ — Procurement Decision Intelligence"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-700 text-white">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className={`leading-tight ${collapsed ? 'lg:hidden' : ''}`}>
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

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-5">
            {NAV_SECTIONS.map((section) => (
              <div key={section.id} className="space-y-1">
                <p
                  className={`px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase ${
                    collapsed ? 'lg:hidden' : ''
                  }`}
                >
                  {section.label}
                </p>
                {section.items.map(({ label, path, icon: Icon, badge }) => (
                  <NavLink
                    key={path}
                    to={path}
                    onClick={onClose}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      `group flex items-center rounded-lg py-2 text-sm font-medium transition-colors ${
                        collapsed ? 'gap-2.5 px-3 lg:justify-center lg:px-0' : 'justify-between gap-2 px-3'
                      } ${
                        isActive
                          ? 'bg-violet-50 text-violet-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                        {label}
                      </span>
                    </span>
                    {badge && (
                      <span
                        className={`shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700 ${
                          collapsed ? 'lg:hidden' : ''
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </div>
        </nav>

        <div className="hidden shrink-0 border-t border-slate-200 p-3 lg:block">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 ${
              collapsed ? 'justify-center px-0' : 'justify-between'
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <span className={collapsed ? 'hidden' : ''}>Collapse sidebar</span>
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
