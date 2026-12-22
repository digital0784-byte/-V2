import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  Package,
  AlertTriangle,
  Truck,
  Users,
  Compass,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Building2,
  Sparkles,
} from 'lucide-react';

export const CompanyDashboard: React.FC = () => {
  const { dashboardStats, currency, orders, deliveries, products, setActiveTab, t } = useApp();

  if (!dashboardStats) {
    return <div className="p-8 text-center text-stone-500">Loading dashboard telemetry...</div>;
  }

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-linear-to-r from-stone-900 via-stone-850 to-stone-900 text-white p-6 rounded-2xl shadow-sm border border-stone-800">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
            Real-Time Operations
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1.5">
            Enterprise Distribution Intelligence
          </h1>
          <p className="text-xs text-stone-400 mt-1 max-w-xl">
            Live supply chain visibility, multi-warehouse inventory tracking, and demand analytics across Ethiopia and East Africa corridors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('products')}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            + Add Product
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold rounded-xl border border-stone-700 transition-colors cursor-pointer"
          >
            Receive Stock
          </button>
          <button
            onClick={() => setActiveTab('ai_assistant')}
            className="px-3.5 py-2 bg-purple-900/60 hover:bg-purple-900 text-purple-200 text-xs font-semibold rounded-xl border border-purple-700/60 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>AI Copilot</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Monthly Sales & Target */}
        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">{t('monthlySales')}</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-xl font-bold text-stone-900">
              {dashboardStats.monthlySales.toLocaleString()} <span className="text-xs font-normal text-stone-500">{currency}</span>
            </p>
            <div className="flex items-center justify-between mt-2 text-xs">
              <span className="text-stone-500">Target: {dashboardStats.monthlySalesTarget.toLocaleString()} {currency}</span>
              <span className="text-emerald-700 font-bold">{dashboardStats.salesAchievementPercent}%</span>
            </div>
            <div className="w-full bg-stone-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full"
                style={{ width: `${Math.min(dashboardStats.salesAchievementPercent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 2: Inventory In Stock & Valuation */}
        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">{t('totalStock')}</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-xl font-bold text-stone-900">
              {dashboardStats.totalStockUnits.toLocaleString()} <span className="text-xs font-normal text-stone-500">units</span>
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-stone-500">
                Across {dashboardStats.activeProductsCount} active SKUs
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              {dashboardStats.lowStockCount > 0 ? (
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  {dashboardStats.lowStockCount} {t('lowStock')}
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Stock Healthy
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Metric 3: Orders & Deliveries In Flight */}
        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">Active Logistics</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-xl font-bold text-stone-900">
              {dashboardStats.pendingDeliveries} <span className="text-xs font-normal text-stone-500">in-transit</span>
            </p>
            <p className="text-xs text-stone-500 mt-2">
              {dashboardStats.ordersCount} total orders processed this cycle
            </p>
            <button
              onClick={() => setActiveTab('delivery')}
              className="mt-2 text-[11px] font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Track Dispatches</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Metric 4: High Demand Hotspot */}
        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">Highest Demand Hub</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-base font-bold text-stone-900 truncate">
              {dashboardStats.topDemandedHub}
            </p>
            <p className="text-xs text-purple-700 font-medium mt-1">
              Score: 96/100 (Unfulfilled: {dashboardStats.unfulfilledRequestsCount})
            </p>
            <button
              onClick={() => setActiveTab('demand_ai')}
              className="mt-2 text-[11px] font-bold text-purple-700 hover:text-purple-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View Demand Heatmap</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>

      {/* Low Stock Warning Banner if applicable */}
      {dashboardStats.lowStockCount > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-lg shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900">
                Critical Stock Replenishment Alert: {dashboardStats.lowStockCount} Products Below Threshold
              </p>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Rebar Steel Reinforcement Bar 12mm has only 120 units left (Reorder point: 300). Immediate warehouse transfer or factory lot required.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('inventory')}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer"
          >
            Manage Reorders
          </button>
        </div>
      )}

      {/* Charts & Regional Distribution Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Revenue Trend */}
        <div className="lg:col-span-2 p-5 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
            <div>
              <h2 className="text-sm font-bold text-stone-900">Weekly Revenue Inflow</h2>
              <p className="text-xs text-stone-500">Commercial transactions clearing through Telebirr & CBE</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              +14.8% vs last week
            </span>
          </div>

          <div className="h-48 flex items-end gap-3 pt-6">
            {dashboardStats.salesTrend.map((item) => {
              const max = 800000;
              const heightPercent = Math.min(100, Math.round((item.sales / max) * 100));
              return (
                <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] text-stone-500 font-semibold">
                    {(item.sales / 1000).toFixed(0)}k
                  </span>
                  <div
                    className="w-full bg-linear-to-t from-emerald-600 to-teal-500 rounded-t-md hover:opacity-90 transition-all cursor-pointer"
                    style={{ height: `${heightPercent}%` }}
                    title={`${item.day}: ${item.sales.toLocaleString()} ETB`}
                  />
                  <span className="text-xs font-medium text-stone-600">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Regional Market Share */}
        <div className="p-5 bg-white rounded-xl border border-stone-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="border-b border-stone-100 pb-3 mb-4">
              <h2 className="text-sm font-bold text-stone-900">Regional Revenue Share</h2>
              <p className="text-xs text-stone-500">Territory sales velocity</p>
            </div>

            <div className="space-y-3">
              {dashboardStats.regionalSales.map((r) => (
                <div key={r.region}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-stone-800">{r.region}</span>
                    <span className="text-stone-500">{r.share}% ({r.value.toLocaleString()} {currency})</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{ width: `${r.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 mt-4">
            <button
              onClick={() => setActiveTab('reports')}
              className="w-full py-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-lg text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
            >
              Export Full BI Audit Report
            </button>
          </div>
        </div>

      </div>

      {/* Recent Orders & In-Flight Dispatches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Orders */}
        <div className="p-5 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-3">
            <div>
              <h2 className="text-sm font-bold text-stone-900">Recent Customer Orders</h2>
              <p className="text-xs text-stone-500">Live multilateral marketplace transactions</p>
            </div>
            <button
              onClick={() => setActiveTab('delivery')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900">{order.customerName}</span>
                    <span className="px-1.5 py-0.5 text-[9px] font-bold bg-stone-200 text-stone-700 rounded">
                      {order.paymentMethod}
                    </span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-0.5">
                    {order.items.length} items • {order.city}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-stone-900">
                    {order.totalAmount.toLocaleString()} {currency}
                  </p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold mt-1 ${
                      order.orderStatus === 'CONFIRMED' || order.orderStatus === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Dispatches */}
        <div className="p-5 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-3">
            <div>
              <h2 className="text-sm font-bold text-stone-900">Dispatches & Proof of Delivery</h2>
              <p className="text-xs text-stone-500">Fleet tracking with assigned drivers</p>
            </div>
            <button
              onClick={() => setActiveTab('delivery')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Driver Console
            </button>
          </div>

          <div className="space-y-3">
            {deliveries.slice(0, 4).map((deliv) => (
              <div
                key={deliv.id}
                className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-stone-500" />
                    <span className="font-bold text-stone-900">{deliv.customerName}</span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-0.5">
                    Driver: <span className="font-semibold text-stone-700">{deliv.driverName}</span> • ETA: {deliv.etaMinutes} mins
                  </p>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      deliv.status === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : deliv.status === 'ON_THE_WAY'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {deliv.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
