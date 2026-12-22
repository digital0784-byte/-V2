import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Warehouse, StockTransfer } from '../../types';
import {
  Building2,
  ArrowRightLeft,
  MapPin,
  Phone,
  Layers,
  Truck,
  Plus,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export const WarehouseManagement: React.FC = () => {
  const { warehouses, stockTransfers, products, transferStock, refreshAllData, t } = useApp();

  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [fromWhId, setFromWhId] = useState(warehouses[0]?.id || '');
  const [toWhId, setToWhId] = useState(warehouses[1]?.id || '');
  const [transferQty, setTransferQty] = useState(100);

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fromWhId === toWhId) {
      alert('Source and destination warehouses must be different');
      return;
    }

    await transferStock({
      productId: selectedProductId,
      fromWarehouseId: fromWhId,
      toWarehouseId: toWhId,
      quantity: Number(transferQty),
    });

    setIsTransferModalOpen(false);
  };

  const handleMarkReceived = async (transferId: string) => {
    await fetch(`/api/stock-transfers/${transferId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'RECEIVED' }),
    });
    await refreshAllData();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Warehouses, Regional Hubs & Inter-Branch Transfers
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage multi-tier logistics nodes across Ethiopian industrial and trade corridors
          </p>
        </div>

        <button
          onClick={() => setIsTransferModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Dispatch Stock Transfer</span>
        </button>
      </div>

      {/* Warehouse Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {warehouses.map((wh) => {
          const util = wh.utilizationPercent;
          return (
            <div
              key={wh.id}
              className="bg-white rounded-xl border border-stone-200 p-4 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-stone-100 text-stone-700 rounded">
                    {wh.region}
                  </span>
                  <span className="text-[11px] text-stone-400 font-mono">
                    {wh.branchesCount} Branches
                  </span>
                </div>

                <h3 className="text-sm font-bold text-stone-900 mt-2 truncate">
                  {wh.name}
                </h3>

                <p className="text-xs text-stone-500 flex items-center gap-1 mt-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>{wh.address}</span>
                </p>

                <div className="mt-3 pt-3 border-t border-stone-100 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-stone-400">Manager:</span>
                    <span className="font-semibold text-stone-700">{wh.managerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Phone:</span>
                    <span className="font-mono text-stone-600">{wh.managerPhone}</span>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-500">Capacity Usage</span>
                    <span className="font-bold text-stone-800">{util}%</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        util > 80 ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${util}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1">
                    {wh.currentStockUnits.toLocaleString()} / {wh.capacityUnits.toLocaleString()} units
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inter-Warehouse Stock Transfers Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <h2 className="text-sm font-bold text-stone-900">Inter-Depot Stock Transfers</h2>
            <p className="text-xs text-stone-500">
              Transfer workflow: Request → Approval → Transit → Receiving Audit
            </p>
          </div>
          <span className="text-xs font-semibold text-stone-600 bg-white px-2.5 py-1 rounded-md border border-stone-200">
            {stockTransfers.length} Active Waybills
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
              <tr>
                <th className="p-3.5">Tracking Number</th>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Transfer Route</th>
                <th className="p-3.5">Quantity</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Requested At</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {stockTransfers.map((trf) => (
                <tr key={trf.id} className="hover:bg-stone-50/60">
                  <td className="p-3.5 font-mono font-bold text-stone-900">
                    {trf.trackingNumber}
                  </td>
                  <td className="p-3.5 font-bold text-stone-800">
                    {trf.productName}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5 text-stone-700">
                      <span>{trf.fromWarehouseName}</span>
                      <span className="text-stone-400">→</span>
                      <span className="font-semibold text-emerald-800">{trf.toWarehouseName}</span>
                    </div>
                  </td>
                  <td className="p-3.5 font-bold text-stone-900">
                    {trf.quantity.toLocaleString()} units
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        trf.status === 'RECEIVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}
                    >
                      {trf.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3.5 text-stone-400 text-[11px] whitespace-nowrap">
                    {new Date(trf.requestedAt).toLocaleString()}
                  </td>
                  <td className="p-3.5 text-right">
                    {trf.status !== 'RECEIVED' ? (
                      <button
                        onClick={() => handleMarkReceived(trf.id)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg shadow-xs transition-colors cursor-pointer"
                      >
                        Confirm Receipt
                      </button>
                    ) : (
                      <span className="text-[11px] text-stone-400 flex items-center justify-end gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Stocked
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">Dispatch Inter-Warehouse Stock Transfer</h2>
            <p className="text-xs text-stone-500 mb-4">
              Transfers units from origin to target depot with real-time waypoint tracking
            </p>

            <form onSubmit={handleTransferSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700">Select Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stock: {p.stockQuantity} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Origin Depot</label>
                  <select
                    value={fromWhId}
                    onChange={(e) => setFromWhId(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Destination Depot</label>
                  <select
                    value={toWhId}
                    onChange={(e) => setToWhId(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Transfer Units</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={transferQty}
                  onChange={(e) => setTransferQty(Number(e.target.value))}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Dispatch Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
