import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#0B0B0D] text-[#F5F5F5]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
        <footer className="border-t border-[#29292D] bg-[#09090B]">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-[11px] text-[#686872] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <span>ProcureIQ &middot; AI-Powered Procurement Decision Intelligence</span>
            <span>Dark Enterprise UI &middot; Backend &amp; Gemini integration pending</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;
