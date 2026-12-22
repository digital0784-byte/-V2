import React from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  Package,
  Boxes,
  Warehouse,
  Users,
  Smartphone,
  Store,
  FileQuestion,
  Flame,
  Truck,
  BarChart3,
  Sparkles,
  Megaphone,
  CreditCard,
  Building2,
  X,
  ShieldCheck,
  Network,
  ShoppingBag,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  id: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  allowedRoles: UserRole[];
  badge?: string;
}

const ALL_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'COMPANY_ADMIN',
  'MANUFACTURER',
  'IMPORTER',
  'DISTRIBUTOR',
  'WHOLESALER',
  'RETAILER',
  'SALES_MANAGER',
  'SALES_REP',
  'WAREHOUSE_MANAGER',
  'WAREHOUSE_EMPLOYEE',
  'HR_MANAGER',
  'FINANCE_MANAGER',
  'DRIVER',
  'CUSTOMER',
];

const BUSINESS_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'COMPANY_ADMIN',
  'MANUFACTURER',
  'IMPORTER',
  'DISTRIBUTOR',
  'WHOLESALER',
  'RETAILER',
  'SALES_MANAGER',
  'WAREHOUSE_MANAGER',
  'WAREHOUSE_EMPLOYEE',
  'HR_MANAGER',
  'FINANCE_MANAGER',
];

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    labelKey: 'nav.dashboard',
    icon: LayoutDashboard,
    allowedRoles: BUSINESS_ROLES,
  },
  {
    id: 'marketplace',
    labelKey: 'nav.marketplace',
    icon: Store,
    allowedRoles: ALL_ROLES,
    badge: 'B2B/B2C',
  },
  {
    id: 'orders',
    labelKey: 'nav.orders',
    icon: ShoppingBag,
    allowedRoles: BUSINESS_ROLES,
    badge: '10-Stage',
  },
  {
    id: 'network',
    labelKey: 'nav.network',
    icon: Network,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'RETAILER',
      'SALES_MANAGER',
    ],
    badge: 'B2B',
  },
  {
    id: 'products',
    labelKey: 'nav.products',
    icon: Package,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'RETAILER',
      'SALES_MANAGER',
      'WAREHOUSE_EMPLOYEE',
    ],
  },
  {
    id: 'inventory',
    labelKey: 'nav.inventory',
    icon: Boxes,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'WAREHOUSE_MANAGER',
      'WAREHOUSE_EMPLOYEE',
    ],
  },
  {
    id: 'warehouses',
    labelKey: 'nav.warehouses',
    icon: Warehouse,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'WAREHOUSE_MANAGER',
      'WAREHOUSE_EMPLOYEE',
    ],
  },
  {
    id: 'employees',
    labelKey: 'nav.employees',
    icon: Users,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'SALES_MANAGER',
      'WAREHOUSE_MANAGER',
      'HR_MANAGER',
    ],
  },
  {
    id: 'sales_rep',
    labelKey: 'nav.sales_rep',
    icon: Smartphone,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'SALES_MANAGER',
      'SALES_REP',
    ],
    badge: 'GPS',
  },
  {
    id: 'requests',
    labelKey: 'nav.requests',
    icon: FileQuestion,
    allowedRoles: ALL_ROLES,
    badge: 'Match',
  },
  {
    id: 'delivery',
    labelKey: 'nav.delivery',
    icon: Truck,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'WAREHOUSE_MANAGER',
      'DRIVER',
      'CUSTOMER',
    ],
  },
  {
    id: 'marketplace_admin',
    labelKey: 'nav.marketplace_admin',
    icon: ShieldCheck,
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN'],
    badge: 'Verify',
  },
  {
    id: 'demand_ai',
    labelKey: 'nav.demand_ai',
    icon: Flame,
    allowedRoles: BUSINESS_ROLES,
    badge: 'AI',
  },
  {
    id: 'reports',
    labelKey: 'nav.reports',
    icon: BarChart3,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'SALES_MANAGER',
      'FINANCE_MANAGER',
    ],
  },
  {
    id: 'ai_assistant',
    labelKey: 'nav.ai_assistant',
    icon: Sparkles,
    allowedRoles: ALL_ROLES,
    badge: 'Gemini',
  },
  {
    id: 'advertising',
    labelKey: 'nav.advertising',
    icon: Megaphone,
    allowedRoles: [
      'SUPER_ADMIN',
      'COMPANY_ADMIN',
      'MANUFACTURER',
      'IMPORTER',
      'DISTRIBUTOR',
      'WHOLESALER',
      'SALES_MANAGER',
    ],
  },
  {
    id: 'subscriptions',
    labelKey: 'nav.subscriptions',
    icon: CreditCard,
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'FINANCE_MANAGER'],
  },
  {
    id: 'company_profile',
    labelKey: 'nav.company_profile',
    icon: Building2,
    allowedRoles: BUSINESS_ROLES,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { currentView, setCurrentView, currentUser, activeRole, currentCompany, t } = useApp();

  const effectiveRole = currentUser?.role || activeRole;
  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(effectiveRole)
  );

  const handleSelect = (id: string) => {
    setCurrentView(id);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-stone-900 text-stone-300 border-r border-stone-800 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Active Company Card */}
        <div className="p-3.5 border-b border-stone-800 bg-stone-950/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs shrink-0">
                {(currentCompany?.name || 'NR').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {currentCompany?.name || 'NUR Commercial Hub'}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span>{currentCompany?.subscriptionPlan || 'ENTERPRISE'} Plan</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1 text-stone-400 hover:text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50 font-semibold'
                    : 'text-stone-400 hover:text-stone-100 hover:bg-stone-800/70'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-stone-400'
                    }`}
                  />
                  <span className="truncate">{t(item.labelKey)}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold tracking-wider uppercase ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : item.badge === 'AI' || item.badge === 'Gemini'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer RBAC Status */}
        <div className="p-3.5 border-t border-stone-800 bg-stone-950/60 text-[11px] text-stone-400 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-stone-300">Multi-Tenant RBAC</span>
            <span className="text-emerald-400 font-semibold">Enforced</span>
          </div>
          <div className="text-[10px] text-stone-500 truncate">
            Region: {currentCompany?.region || 'Addis Ababa'}, {currentCompany?.city || 'Addis Ababa'}
          </div>
        </div>
      </aside>
    </>
  );
};
