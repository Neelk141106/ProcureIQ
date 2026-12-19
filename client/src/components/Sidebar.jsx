import { FileSearch, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_SECTIONS } from '../data/navigation.js';

function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#29292D] bg-[#09090B] transition-all duration-200 ease-out lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-60 lg:w-[70px]' : 'w-60'}`}
      >
        {/* Brand */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[#29292D] ${
            collapsed
              ? 'justify-between px-4 lg:justify-center lg:px-0'
              : 'justify-between px-4'
          }`}
        >
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5 text-[#F5F5F5]"
            title="ProcureIQ — Procurement Decision Intelligence"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6] text-[#09090B]">
              <FileSearch className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
            </div>
            <div className={`leading-tight ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block text-sm font-semibold tracking-tight text-[#F5F5F5]">
                ProcureIQ
              </span>
              <span className="block text-[10px] font-medium text-[#686872]">
                Decision Intelligence
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9999A1] transition-colors hover:bg-[#1D1D20] hover:text-[#F5F5F5] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-5">
          <div className="space-y-6">
            {NAV_SECTIONS.map((section) => (
              <div key={section.id} className="space-y-1">
                <p
                  className={`px-2.5 pb-1.5 text-[10px] font-semibold tracking-widest text-[#686872] uppercase ${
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
                      `group flex items-center rounded-lg py-2 text-[13px] font-medium transition-colors ${
                        collapsed
                          ? 'gap-2.5 px-2.5 lg:justify-center lg:px-0'
                          : 'justify-between gap-2 px-2.5'
                      } ${
                        isActive
                          ? 'bg-[#8B5CF6]/14 text-[#F5F5F5] ring-1 ring-[#8B5CF6]/30'
                          : 'text-[#9999A1] hover:bg-[#171719] hover:text-[#F5F5F5]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive
                                ? 'text-[#A78BFA]'
                                : 'text-[#686872] group-hover:text-[#9999A1]'
                            }`}
                            aria-hidden="true"
                          />
                          <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                            {label}
                          </span>
                        </span>
                        {badge && (
                          <span
                            className={`shrink-0 rounded border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-[#A78BFA] uppercase ${
                              collapsed ? 'lg:hidden' : ''
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </div>
        </nav>

        {/* Collapse Control */}
        <div className="hidden shrink-0 border-t border-[#29292D] p-2.5 lg:block">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`flex w-full items-center rounded-lg px-2.5 py-2 text-xs font-medium text-[#686872] transition-colors hover:bg-[#171719] hover:text-[#F5F5F5] ${
              collapsed ? 'justify-center px-0' : 'justify-between'
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <span className={collapsed ? 'hidden' : ''}>Collapse</span>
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
