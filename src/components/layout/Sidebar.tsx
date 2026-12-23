import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  BookmarkCheck,
  Boxes,
  ChevronLeft,
  ChevronRight,
  FileClock,
  Layers,
  LayoutDashboard,
  Package,
  Scale,
  Settings,
  ShoppingCart,
  Truck,
  User,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import type { DemoAuthRole } from '../../types/auth';
import type { NavId, NavItem } from '../../types/dashboard';

interface SidebarProps {
  items: NavItem[];
  activeNav: NavId;
  userRole: DemoAuthRole;
  onSelectNav: (id: NavId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ICONS: Record<NavId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  inventory: Boxes,
  products: Package,
  warehouses: Warehouse,
  orders: ShoppingCart,
  reservations: BookmarkCheck,
  shipments: Truck,
  reconciliation: Scale,
  events: Activity,
  'audit-logs': FileClock,
  users: Users,
  settings: Settings,
  profile: User,
  movements: ArrowLeftRight,
  reports: BarChart3,
};

const SECTION_LABELS: Record<NavItem['section'], string> = {
  core: 'Core',
  operations: 'Operations',
  system: 'System',
};

export function Sidebar({
  items,
  activeNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const visibleItems = items;

  const sections: NavItem['section'][] = ['core', 'operations', 'system'];

  const renderNavList = (isCollapsed: boolean) => (
    <nav className="wf-scroll flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary Navigation">
      {sections.map((section) => {
        const sectionItems = visibleItems.filter((item) => item.section === section);
        if (sectionItems.length === 0) return null;
        return (
          <div key={section}>
            {!isCollapsed && (
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {SECTION_LABELS[section]}
              </p>
            )}
            <ul className="space-y-0.5">
              {sectionItems.map((item) => {
                const Icon = NAV_ICONS[item.id];
                const isActive = activeNav === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectNav(item.id);
                        onCloseMobile();
                      }}
                      title={isCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      } ${isCollapsed ? 'justify-center px-2' : ''}`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-indigo-600' : 'text-slate-500'
                        }`}
                      />
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{item.label}</span>
                          {item.badge && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                                isActive
                                  ? 'bg-indigo-100 text-indigo-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white border-r border-slate-200 transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                StockFlow
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Enterprise OMS
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {renderNavList(false)}
      </aside>

      {/* Desktop fixed sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col bg-white border-r border-slate-200 transition-all duration-200 ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-slate-200 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block text-base font-bold tracking-tight text-slate-900 truncate">
                  StockFlow
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Enterprise OMS
                </span>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {renderNavList(collapsed)}

        {collapsed && (
          <div className="border-t border-slate-200 p-3 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
