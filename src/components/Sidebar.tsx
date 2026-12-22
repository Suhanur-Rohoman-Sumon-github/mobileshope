import React, { useState } from "react";
import {
  LayoutDashboard,
  Smartphone,
  Headphones,
  ShoppingCart,
  Receipt,
  Truck,
  Wrench,
  Users,
  BarChart3,
  Settings,
  AlertTriangle,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Store,
  type LucideIcon,
} from "lucide-react";

export type NavId =
  | "dashboard"
  | "pos"
  | "devices"
  | "accessories"
  | "imei"
  | "low-stock"
  | "sales"
  | "suppliers"
  | "repairs"
  | "customers"
  | "reports"
  | "settings";

interface NavItem {
  id: NavId;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
  badgeColor?: "red" | "amber" | "blue";
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  activeId: NavId;
  onSelect: (id: NavId) => void;
  shopName?: string;
  userName?: string;
  userRole?: string;
  onLogout?: () => void;
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "pos", label: "POS / Billing", icon: ShoppingCart },
    ],
  },
  {
    title: "Inventory",
    items: [
      { id: "devices", label: "Mobile Phones", icon: Smartphone },
      { id: "accessories", label: "Accessories & Parts", icon: Headphones },

      // {
      //   id: "low-stock",
      //   label: "Low Stock Alerts",
      //   icon: AlertTriangle,
      //   badge: 8,
      //   badgeColor: "red",
      // },
    ],
  },
  {
    title: "Operations",
    items: [
      { id: "sales", label: "Sales & Invoices", icon: Receipt },
      // { id: "suppliers", label: "Purchases & Suppliers", icon: Truck },
      // {
      //   id: "repairs",
      //   label: "Repair & Servicing",
      //   icon: Wrench,
      //   badge: 4,
      //   badgeColor: "amber",
      // },
    ],
  },
  {
    title: "Management",
    items: [
      { id: "customers", label: "Customers & Warranty", icon: Users },
      { id: "reports", label: "Reports & Profit", icon: BarChart3 },
      { id: "settings", label: "Shop Settings", icon: Settings },
    ],
  },
];

const BADGE_STYLES: Record<NonNullable<NavItem["badgeColor"]>, string> = {
  red: "bg-red-500/15 text-red-400 border border-red-500/30",
  amber: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  blue: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeId,
  onSelect,
  shopName = "CellStock POS",
  userName = "Shop Admin",
  userRole = "Store Manager",
  onLogout,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleItemClick = (id: NavId) => {
    onSelect(id);
    setIsMobileOpen(false);
  };

  const renderNavContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200 select-none">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Store className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <p className="truncate text-sm font-bold text-white">
                {shopName}
              </p>
              <p className="truncate text-xs text-slate-400">
                Mobile Inventory
              </p>
            </div>
          )}
        </div>

        {/* Desktop Collapse Button */}
        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:inline-flex"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {group.title}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeId === item.id;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item.id)}
                      title={collapsed ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      } ${collapsed ? "justify-center" : ""}`}
                    >
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-white"
                        }`}
                      />

                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate text-left">
                            {item.label}
                          </span>
                          {item.badge !== undefined && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : BADGE_STYLES[item.badgeColor ?? "blue"]
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}

                      {/* Dot indicator when collapsed and item has a badge */}
                      {collapsed && item.badge !== undefined && (
                        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User / Shop Footer */}
      <div className="border-t border-slate-800 p-3">
        <div
          className={`flex items-center gap-3 rounded-lg bg-slate-800/50 p-2.5 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300">
            {userName.charAt(0).toUpperCase()}
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {userName}
              </p>
              <p className="truncate text-xs text-slate-400">{userRole}</p>
            </div>
          )}

          {!collapsed && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-semibold text-slate-900">{shopName}</span>
        </div>
      </header>

      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Mobile Slide-Over Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out lg:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden h-screen shrink-0 transition-all duration-300 lg:sticky lg:top-0 lg:block ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {renderNavContent(isCollapsed)}
      </aside>
    </>
  );
};
