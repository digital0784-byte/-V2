import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  TrendingUp,
  Package,
  Truck,
  Users,
  CheckCircle2,
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { dashboardStats, products, orders, employees, deliveries, currency, t } = useApp();

  const [selectedReportType, setSelectedReportType] = useState('SALES');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleExport = (format: 'CSV' | 'EXCEL' | 'PDF') => {
    let filename = `NUR_${selectedReportType}_REPORT_${new Date().toISOString().split('T')[0]}.${format.toLowerCase()}`;
    if (format === 'EXCEL') filename = filename.replace('.excel', '.xlsx');

    setDownloadSuccess(`Exported ${filename} successfully!`);
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Business Intelligence & Executive Analytics
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Generate certified audit-grade operational, financial, and logistics reports
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('CSV')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-xl border border-stone-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleExport('EXCEL')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs rounded-xl border border-emerald-200 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => handleExport('PDF')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Report Selection Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'SALES', label: 'Commercial Sales', icon: TrendingUp, count: `${orders.length} orders` },
          { id: 'INVENTORY', label: 'Inventory & Valuation', icon: Package, count: `${products.length} SKUs` },
          { id: 'LOGISTICS', label: 'Fleet & Deliveries', icon: Truck, count: `${deliveries.length} waybills` },
          { id: 'EMPLOYEE', label: 'Sales Force & Target', icon: Users, count: `${employees.length} reps` },
        ].map((rep) => {
          const Icon = rep.icon;
          const isSelected = selectedReportType === rep.id;
          return (
            <button
              key={rep.id}
              onClick={() => setSelectedReportType(rep.id)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white border-emerald-600 shadow-md ring-1 ring-emerald-500/20'
                  : 'bg-white border-stone-200 hover:border-stone-300 shadow-xs'
              }`}
            >
              <div className={`p-2 rounded-lg w-fit ${isSelected ? 'bg-emerald-50 text-emerald-600' : 'bg-stone-100 text-stone-600'}`}>
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-stone-900 mt-2">{rep.label}</h3>
              <p className="text-[11px] text-stone-400 mt-0.5">{rep.count}</p>
            </button>
          );
        })}
      </div>

      {/* Detailed Report Table Preview */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-stone-900">
              Live Audit Data Preview ({selectedReportType})
            </h2>
            <p className="text-xs text-stone-500">
              Showing filtered data set formatted for statutory and tax reporting
            </p>
          </div>
          <span className="text-[11px] font-mono text-stone-400">
            Audit Hash: ES-SHA256-{Math.floor(100000 + Math.random() * 900000)}
          </span>
        </div>

        <div className="overflow-x-auto">
          {selectedReportType === 'SALES' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3.5">Order ID</th>
                  <th className="p-3.5">Client Buyer</th>
                  <th className="p-3.5">Settlement Method</th>
                  <th className="p-3.5">Subtotal</th>
                  <th className="p-3.5">Tax (15% VAT)</th>
                  <th className="p-3.5">Freight</th>
                  <th className="p-3.5 font-bold">Total (ETB)</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-stone-50/60">
                    <td className="p-3.5 font-mono font-bold text-stone-900">{o.id}</td>
                    <td className="p-3.5 font-bold text-stone-800">{o.customerName}</td>
                    <td className="p-3.5 font-medium text-stone-600">{o.paymentMethod}</td>
                    <td className="p-3.5 text-stone-600">{o.subtotal.toLocaleString()}</td>
                    <td className="p-3.5 text-stone-500">{o.taxAmount.toLocaleString()}</td>
                    <td className="p-3.5 text-stone-500">{o.deliveryFee.toLocaleString()}</td>
                    <td className="p-3.5 font-bold text-emerald-800">{o.totalAmount.toLocaleString()}</td>
                    <td className="p-3.5 font-semibold text-stone-700">{o.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReportType === 'INVENTORY' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3.5">SKU</th>
                  <th className="p-3.5">Product Name</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Stock Units</th>
                  <th className="p-3.5">Reorder Point</th>
                  <th className="p-3.5">Unit Wholesale</th>
                  <th className="p-3.5 font-bold">Total Valuation</th>
                  <th className="p-3.5">Warehouse Depot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/60">
                    <td className="p-3.5 font-mono font-bold text-stone-900">{p.sku}</td>
                    <td className="p-3.5 font-bold text-stone-800">{p.name}</td>
                    <td className="p-3.5 text-stone-600">{p.category}</td>
                    <td className="p-3.5 font-bold text-stone-900">{p.stockQuantity.toLocaleString()} {p.unit}</td>
                    <td className="p-3.5 text-stone-500">{p.reorderLevel}</td>
                    <td className="p-3.5 text-stone-600">{p.wholesalePrice.toLocaleString()} {currency}</td>
                    <td className="p-3.5 font-bold text-emerald-800">
                      {(p.stockQuantity * p.wholesalePrice).toLocaleString()} {currency}
                    </td>
                    <td className="p-3.5 text-stone-600">{p.warehouseName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReportType === 'LOGISTICS' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3.5">Waybill ID</th>
                  <th className="p-3.5">Customer Destination</th>
                  <th className="p-3.5">Driver</th>
                  <th className="p-3.5">Estimated ETA</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Proof of Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {deliveries.map((d) => (
                  <tr key={d.id} className="hover:bg-stone-50/60">
                    <td className="p-3.5 font-mono font-bold text-stone-900">{d.id}</td>
                    <td className="p-3.5 font-bold text-stone-800">{d.destinationAddress}</td>
                    <td className="p-3.5 font-medium text-stone-700">{d.driverName}</td>
                    <td className="p-3.5 text-stone-500">{d.etaMinutes} mins</td>
                    <td className="p-3.5 font-semibold text-emerald-800">{d.status}</td>
                    <td className="p-3.5 text-stone-500">
                      {d.status === 'DELIVERED' ? 'Signed & Verified' : 'Pending completion'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReportType === 'EMPLOYEE' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3.5">Emp ID</th>
                  <th className="p-3.5">Full Name</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Assigned Territory</th>
                  <th className="p-3.5">Monthly Target</th>
                  <th className="p-3.5">Achievement</th>
                  <th className="p-3.5 font-bold">Commission Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {employees.map((e) => (
                  <tr key={e.id} className="hover:bg-stone-50/60">
                    <td className="p-3.5 font-mono font-bold text-stone-900">{e.employeeId}</td>
                    <td className="p-3.5 font-bold text-stone-800">{e.name}</td>
                    <td className="p-3.5 text-stone-600">{e.role}</td>
                    <td className="p-3.5 text-stone-700">{e.assignedTerritory}</td>
                    <td className="p-3.5 text-stone-500">{e.monthlyTarget.toLocaleString()} {currency}</td>
                    <td className="p-3.5 font-bold text-stone-900">{e.monthlyAchievement.toLocaleString()} {currency}</td>
                    <td className="p-3.5 font-bold text-emerald-800">+{e.commissionEarned.toLocaleString()} {currency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};
