import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronRight,
  FileSearch,
  Menu,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { NAV_SECTIONS, ROUTE_META } from '../data/navigation.js';

const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.label }))
);

function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { orgProfile, stagedContracts } = useWorkspace();

  const meta = ROUTE_META[pathname] || {
    title: 'Workspace',
    section: 'ProcureIQ',
  };

  const [openMenu, setOpenMenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const actionsRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (actionsRef.current && !actionsRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_NAV_ITEMS.slice(0, 5);
    return ALL_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleJump = (path) => {
    setSearchQuery('');
    setSearchFocused(false);
    navigate(path);
  };

  const displayName = orgProfile.name?.trim() || 'Workspace';

  return (
    <header className="sticky top-0 z-10 border-b border-[#29292D] bg-[#101012]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Toggle / Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#29292D] bg-[#171719] text-[#9999A1] transition-colors hover:bg-[#1D1D20] hover:text-[#F5F5F5] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-[#F5F5F5] lg:hidden"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#8B5CF6] text-[#09090B]">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold tracking-tight">ProcureIQ</span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="hidden min-w-0 items-center gap-1.5 text-xs lg:flex"
          >
            <Link
              to="/dashboard"
              className="text-[#686872] transition-colors hover:text-[#F5F5F5]"
            >
              {meta.section}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#686872]" aria-hidden="true" />
            <span className="truncate font-medium text-[#F5F5F5]">{meta.title}</span>
          </nav>
        </div>

        {/* Center/Right: Search + Actions */}
        <div className="flex items-center gap-2.5">
          {/* Quick Search */}
          <div ref={searchRef} className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#686872]"
              aria-hidden="true"
            />
            <label htmlFor="header-search" className="sr-only">
              Search workspace modules
            </label>
            <input
              id="header-search"
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to module..."
              className="w-48 rounded-lg border border-[#29292D] bg-[#171719] py-1.5 pr-3 pl-8 text-xs text-[#F5F5F5] placeholder:text-[#686872] transition-all focus:w-64 focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 focus:outline-hidden"
            />

            {searchFocused && (
              <div
                role="listbox"
                aria-label="Module quick navigation"
                className="absolute top-10 right-0 z-30 w-72 rounded-xl border border-[#29292D] bg-[#171719] p-1.5 shadow-2xl"
              >
                <p className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider text-[#686872] uppercase">
                  Navigate to
                </p>
                {searchResults.length === 0 ? (
                  <p className="px-2.5 py-3 text-center text-xs text-[#686872]">
                    No matching modules
                  </p>
                ) : (
                  searchResults.map(({ path, label, description, icon: Icon }) => (
                    <button
                      key={path}
                      type="button"
                      role="option"
                      onClick={() => handleJump(path)}
                      className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#1D1D20]"
                    >
                      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-[#F5F5F5]">
                          {label}
                        </span>
                        <span className="block truncate text-[11px] text-[#686872]">
                          {description}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div ref={actionsRef} className="relative flex shrink-0 items-center gap-2">
            {/* Notifications */}
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'notifications' ? null : 'notifications'))
              }
              aria-expanded={openMenu === 'notifications'}
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29292D] bg-[#171719] text-[#9999A1] transition-colors hover:bg-[#1D1D20] hover:text-[#F5F5F5]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {stagedContracts.length > 0 && (
                <span
                  className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#8B5CF6]"
                  aria-hidden="true"
                />
              )}
            </button>

            {openMenu === 'notifications' && (
              <div
                role="dialog"
                aria-label="Workspace notifications"
                className="absolute top-11 right-0 z-30 w-72 rounded-xl border border-[#29292D] bg-[#171719] p-4 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[#29292D] pb-2.5">
                  <p className="text-xs font-semibold text-[#F5F5F5]">Notifications</p>
                  <span className="text-[11px] text-[#686872]">Local session</span>
                </div>
                {stagedContracts.length > 0 ? (
                  <div className="mt-3 rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-3 text-xs">
                    <p className="font-medium text-[#F5F5F5]">
                      {stagedContracts.length} PDF{stagedContracts.length === 1 ? '' : 's'} staged locally
                    </p>
                    <p className="mt-1 text-[#9999A1]">
                      Ready to upload and analyze via Google Gemini.
                    </p>
                    <Link
                      to="/analysis?tab=upload"
                      onClick={() => setOpenMenu(null)}
                      className="mt-2 inline-block font-medium text-[#A78BFA] hover:text-[#F5F5F5]"
                    >
                      Open Analyze Contracts &rarr;
                    </Link>
                  </div>
                ) : (
                  <p className="py-6 text-center text-xs text-[#686872]">
                    No new notifications. Staged PDF upload reminders appear here during active sessions.
                  </p>
                )}
              </div>
            )}

            {/* Profile */}
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
              }
              aria-expanded={openMenu === 'profile'}
              aria-label="Workspace profile menu"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#29292D] bg-[#171719] px-2.5 text-sm text-[#F5F5F5] transition-colors hover:bg-[#1D1D20]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8B5CF6]/20 text-[#A78BFA]">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="hidden max-w-[120px] truncate text-xs font-medium xl:inline">
                {displayName}
              </span>
            </button>

            {openMenu === 'profile' && (
              <div
                role="menu"
                aria-label="Profile options"
                className="absolute top-11 right-0 z-30 w-56 rounded-xl border border-[#29292D] bg-[#171719] p-1.5 shadow-2xl"
              >
                <div className="border-b border-[#29292D] px-3 py-2">
                  <p className="truncate text-xs font-semibold text-[#F5F5F5]">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-[#686872]">
                    {orgProfile.department || 'Procurement workspace'}
                  </p>
                </div>
                <div className="py-1">
                  <Link
                    to="/simulator"
                    role="menuitem"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#9999A1] transition-colors hover:bg-[#1D1D20] hover:text-[#F5F5F5]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    Decision Simulator
                  </Link>
                  <Link
                    to="/settings"
                    role="menuitem"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#9999A1] transition-colors hover:bg-[#1D1D20] hover:text-[#F5F5F5]"
                  >
                    <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    Settings
                  </Link>
                </div>
                <p className="border-t border-[#29292D] px-3 py-2 text-[10px] text-[#686872]">
                  Auth will be added in a later phase.
                </p>
              </div>
            )}

            {/* Quick New Analysis Button */}
            <Link
              to="/analysis?tab=upload"
              className="hidden items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Analysis
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
