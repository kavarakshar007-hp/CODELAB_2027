import React, { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Building2,
  Compass,
  Database,
  FileBarChart2,
  GitCompareArrows,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { BrandMark } from './BrandMark';

interface NavGroup {
  label: string;
  items: Array<{
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    end?: boolean;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { to: '/workspace', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/workspace/curriculum', label: 'Curriculum Intelligence', icon: BookOpen },
      { to: '/workspace/industry', label: 'Industry Intelligence', icon: Building2 },
      { to: '/workspace/gaps', label: 'Skill Gap Analysis', icon: GitCompareArrows },
    ],
  },
  {
    label: 'Decision Support',
    items: [
      { to: '/workspace/recommendations', label: 'Recommendations', icon: Lightbulb },
      { to: '/workspace/simulator', label: 'Curriculum Simulator', icon: SlidersHorizontal },
      { to: '/workspace/pathways', label: 'Career Pathways', icon: Compass },
      { to: '/workspace/employer-validation', label: 'Employer Validation', icon: BarChart3 },
      { to: '/workspace/workforce', label: 'Workforce Planning', icon: MapPin },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/workspace/reports', label: 'Reports', icon: FileBarChart2 },
      { to: '/workspace/sources', label: 'Data Sources', icon: Database },
      { to: '/workspace/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function AppShell() {
  const { settings, updateSettings, subjects, industryRecords } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const collapsed = settings.sidebarCollapsed;
  const postingCount = industryRecords.filter((r) => r.recordType === 'job_posting').length;

  const pageTitle = (() => {
    const path = location.pathname;
    for (const g of NAV_GROUPS) {
      for (const item of g.items) {
        if (item.end ? path === item.to : path.startsWith(item.to)) {
          return item.label;
        }
      }
    }
    return 'Overview';
  })();

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#112D32] text-[#E6EFED]">
      <div
        className={`flex items-center justify-between gap-2 px-4 h-16 border-b border-white/10 shrink-0 ${
          collapsed && !isMobile ? 'justify-center px-2' : ''
        }`}
      >
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 min-w-0 focus-visible:outline-[#88BDBC]"
        >
          <BrandMark className="w-7 h-7 shrink-0" variant="light" />
          {(!collapsed || isMobile) && (
            <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap truncate">
              SkillBridge AI
            </span>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 text-[#C5D8D6] hover:text-white rounded"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => updateSettings({ sidebarCollapsed: true })}
              className="p-1.5 text-[#9BB7B5] hover:text-white rounded transition-colors"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {collapsed && !isMobile && (
        <div className="flex justify-center py-2 border-b border-white/10">
          <button
            type="button"
            onClick={() => updateSettings({ sidebarCollapsed: false })}
            className="p-1.5 text-[#9BB7B5] hover:text-white rounded transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Workspace navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-2 text-[11px] font-medium tracking-wider text-[#88BDBC]/75 uppercase">
                {group.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                          collapsed && !isMobile ? 'justify-center px-2' : ''
                        } ${
                          isActive
                            ? 'bg-[#254E58] text-white'
                            : 'text-[#C5D8D6] hover:bg-white/6 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0 opacity-90" />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {(!collapsed || isMobile) && (
        <div className="px-4 py-3.5 border-t border-white/10 text-xs text-[#9BB7B5] shrink-0">
          <div className="font-medium text-[#E6EFED]">Demonstration Workspace</div>
          <div className="mt-1 text-[11px] tabular-nums text-[#88BDBC]">
            {subjects.length} subjects · {postingCount} job refs
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7F5] text-[#172C2E]">
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-out no-print ${
          collapsed ? 'w-[68px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#112D32]/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-50 shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E1E9E7] px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#254E58] hover:bg-[#F5F7F5] rounded-md"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#6E6658] whitespace-nowrap truncate">
                <span className="truncate max-w-[260px]">{settings.institutionName}</span>
                <span aria-hidden="true">/</span>
                <span className="truncate hidden sm:inline">{settings.programName}</span>
              </div>
              <div className="font-display text-[15px] font-semibold text-[#172C2E] leading-tight truncate">
                {pageTitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden xl:flex items-center gap-2 text-xs text-[#6E6658] whitespace-nowrap">
              <span>Dataset: Preliminary</span>
              <span aria-hidden="true">·</span>
              <span>Pending official verification</span>
            </div>
            <Link
              to="/workspace/reports"
              className="px-3.5 py-2 text-xs font-medium text-[#254E58] bg-[#F5F7F5] hover:bg-[#E1E9E7]/70 border border-[#E1E9E7] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Export Report
            </Link>
            <Link
              to="/workspace/simulator"
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-medium text-white bg-[#254E58] hover:bg-[#112D32] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Run Simulator
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
