import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { CartDrawer } from './components/CartDrawer';

// Features (Phase 1 + Phase 2 Extended)
import { CompanyDashboard } from './features/dashboard/CompanyDashboard';
import { ProductManagement } from './features/products/ProductManagement';
import { InventoryManagement } from './features/inventory/InventoryManagement';
import { WarehouseManagement } from './features/warehouses/WarehouseManagement';
import { EmployeeManagement } from './features/employees/EmployeeManagement';
import { SalesRepApp } from './features/sales_rep/SalesRepApp';
import { CustomerMarketplace } from './features/marketplace/CustomerMarketplace';
import { ProductRequestSystem } from './features/requests/ProductRequestSystem';
import { DemandAiView } from './features/demand_ai/DemandAiView';
import { DeliveryManagement } from './features/delivery/DeliveryManagement';
import { ReportsView } from './features/reports/ReportsView';
import { NurAiChat } from './features/ai_assistant/NurAiChat';
import { AdCampaignsView } from './features/advertising/AdCampaignsView';
import { SubscriptionPlansView } from './features/subscriptions/SubscriptionPlansView';
import { CompanyProfileView } from './features/company/CompanyProfileView';
import { DistributorNetworkView } from './features/network/DistributorNetworkView';
import { MarketplaceAdminView } from './features/admin/MarketplaceAdminView';
import { OrderManagementView } from './features/orders/OrderManagementView';

const MainLayout: React.FC = () => {
  const { currentView } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const normalizedView = (currentView || 'dashboard').toLowerCase().replace(/-/g, '_');

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans antialiased text-stone-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Header */}
      <Header
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Navigation Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Content Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto pb-12">
            {(normalizedView === 'dashboard' || !normalizedView) && (
              <CompanyDashboard />
            )}

            {normalizedView === 'orders' && <OrderManagementView />}

            {normalizedView === 'network' && <DistributorNetworkView />}

            {normalizedView === 'products' && <ProductManagement />}

            {normalizedView === 'inventory' && <InventoryManagement />}

            {normalizedView === 'warehouses' && <WarehouseManagement />}

            {normalizedView === 'employees' && <EmployeeManagement />}

            {(normalizedView === 'sales_rep' || normalizedView === 'sales_rep_app') && (
              <SalesRepApp />
            )}

            {normalizedView === 'marketplace' && (
              <CustomerMarketplace onOpenCart={() => setIsCartOpen(true)} />
            )}

            {normalizedView === 'requests' && <ProductRequestSystem />}

            {normalizedView === 'marketplace_admin' && <MarketplaceAdminView />}

            {normalizedView === 'demand_ai' && <DemandAiView />}

            {(normalizedView === 'delivery' || normalizedView === 'deliveries') && (
              <DeliveryManagement />
            )}

            {normalizedView === 'reports' && <ReportsView />}

            {normalizedView === 'ai_assistant' && <NurAiChat />}

            {normalizedView === 'advertising' && <AdCampaignsView />}

            {normalizedView === 'subscriptions' && <SubscriptionPlansView />}

            {normalizedView === 'company_profile' && <CompanyProfileView />}
          </div>
        </main>
      </div>

      {/* B2B/B2C Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
