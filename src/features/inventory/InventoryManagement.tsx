import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  AlertOctagon,
  RefreshCw,
  Plus,
  SlidersHorizontal,
  Calendar,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const InventoryManagement: React.FC = () => {
  const { products, warehouses, inventoryTransactions, receiveStock, adjustStock, currency, t } = useApp();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'AUDIT_LOGS'>('OVERVIEW');
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);

  // Receive Form
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [receiveWhId, setReceiveWhId] = useState(warehouses[0]?.id || '');
  const [receiveQty, setReceiveQty] = useState(500);
  const [receiveBatch, setReceiveBatch] = useState(`BATCH-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [receiveNotes, setReceiveNotes] = useState('Factory production lot received into central logistics');

  // Adjust Form
  const [adjustProductId, setAdjustProductId] = useState(products[0]?.id || '');
  const [adjustQtyChange, setAdjustQtyChange] = useState(-10);
  const [adjustType, setAdjustType] = useState('STOCK_DAMAGED');
  const [adjustReason, setAdjustReason] = useState('Handling breakage logged during warehouse stacking');

  const totalValuation = products.reduce((acc, p) => acc + p.stockQuantity * p.wholesalePrice, 0);

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await receiveStock({
      productId: selectedProductId,
      warehouseId: receiveWhId,
      quantity: Number(receiveQty),
      batchNumber: receiveBatch,
      notes: receiveNotes,
    });
    setIsReceiveModalOpen(false);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await adjustStock({
      productId: adjustProductId,
      quantityChange: Number(adjustQtyChange),
      type: adjustType,
      reason: adjustReason,
    });
    setIsAdjustModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Inventory & FIFO Audit Ledger
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Strict append-only inventory transactions, batch tracking, and valuation accounting
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsReceiveModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Receive Inbound Stock</span>
          </button>
          <button
            onClick={() => setIsAdjustModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-xl border border-stone-200 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Adjust / Damage</span>
          </button>
        </div>
      </div>

      {/* Valuation & Health Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <p className="text-xs font-semibold text-stone-500">Total Stock Valuation</p>
          <p className="text-xl font-extrabold text-stone-900 mt-1">
            {totalValuation.toLocaleString()} <span className="text-xs font-normal text-stone-500">{currency}</span>
          </p>
          <p className="text-[11px] text-stone-400 mt-1">
            Calculated at weighted wholesale purchase cost
          </p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <p className="text-xs font-semibold text-stone-500">Stock Velocity & Health</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {products.filter((p) => p.stockQuantity > p.reorderLevel).length} Optimal
            </span>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {products.filter((p) => p.stockQuantity <= p.reorderLevel).length} Low Stock
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1.5">
            Dynamic reorder threshold alerting active
          </p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <p className="text-xs font-semibold text-stone-500">Immutable Audit Records</p>
          <p className="text-xl font-extrabold text-stone-900 mt-1">
            {inventoryTransactions.length} <span className="text-xs font-normal text-stone-500">transactions</span>
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Append-only Firestore rules enforced
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-stone-200">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'OVERVIEW'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Warehouse Stock Levels
        </button>
        <button
          onClick={() => setActiveTab('AUDIT_LOGS')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'AUDIT_LOGS'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Transaction Audit Trail ({inventoryTransactions.length})
        </button>
      </div>

      {/* Tab 1: Current Stock Table */}
      {activeTab === 'OVERVIEW' && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3.5">Product / SKU</th>
                  <th className="p-3.5">Warehouse Hub</th>
                  <th className="p-3.5">Current Stock</th>
                  <th className="p-3.5">Reorder Point</th>
                  <th className="p-3.5">Batch / Expiry</th>
                  <th className="p-3.5">Inventory Valuation</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((p) => {
                  const isLow = p.stockQuantity <= p.reorderLevel;
                  const itemValuation = p.stockQuantity * p.wholesalePrice;
                  return (
                    <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.imageUrl}
                            alt=""
                            className="w-9 h-9 object-cover rounded-lg border border-stone-200 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-stone-900">{p.name}</p>
                            <p className="text-[11px] text-stone-400 font-mono">SKU: {p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="font-medium text-stone-700">{p.warehouseName}</span>
                      </td>
                      <td className="p-3.5">
                        <span className={`font-bold ${isLow ? 'text-red-700' : 'text-stone-900'}`}>
                          {p.stockQuantity.toLocaleString()} {p.unit}
                        </span>
                        {isLow && (
                          <span className="block text-[10px] text-red-600 font-semibold">
                            Critical Alert
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-stone-500">
                        {p.reorderLevel.toLocaleString()} {p.unit}
                      </td>
                      <td className="p-3.5">
                        <p className="font-mono text-stone-800 text-[11px]">{p.batchNumber}</p>
                        <p className="text-[10px] text-stone-400">{p.expiryDate || 'N/A'}</p>
                      </td>
                      <td className="p-3.5 font-bold text-stone-900">
                        {itemValuation.toLocaleString()} {currency}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => {
                            setSelectedProductId(p.id);
                            setIsReceiveModalOpen(true);
                          }}
                          className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-[11px] rounded-md transition-colors cursor-pointer"
                        >
                          + Receive
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Transaction Audit Trail */}
      {activeTab === 'AUDIT_LOGS' && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Transaction Type</th>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">Delta Qty</th>
                  <th className="p-3.5">Before → After</th>
                  <th className="p-3.5">Warehouse</th>
                  <th className="p-3.5">Logged By</th>
                  <th className="p-3.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {inventoryTransactions.map((tx) => {
                  const isPositive = tx.quantity > 0;
                  return (
                    <tr key={tx.id} className="hover:bg-stone-50/60">
                      <td className="p-3.5 text-stone-400 font-mono text-[11px] whitespace-nowrap">
                        {new Date(tx.timestamp).toLocaleString()}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            tx.type === 'STOCK_RECEIVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : tx.type === 'STOCK_SOLD'
                              ? 'bg-blue-100 text-blue-800'
                              : tx.type === 'STOCK_DAMAGED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-stone-900">
                        {tx.productName}
                      </td>
                      <td className="p-3.5 font-bold">
                        <span className={isPositive ? 'text-emerald-700' : 'text-red-700'}>
                          {isPositive ? `+${tx.quantity}` : tx.quantity}
                        </span>
                      </td>
                      <td className="p-3.5 text-stone-500 font-mono text-[11px]">
                        {tx.previousQuantity} → {tx.newQuantity}
                      </td>
                      <td className="p-3.5 text-stone-600">
                        {tx.warehouseName}
                      </td>
                      <td className="p-3.5 text-stone-700 font-medium">
                        {tx.userName}
                      </td>
                      <td className="p-3.5 text-stone-500 text-[11px] max-w-xs truncate">
                        {tx.notes}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Receive Modal */}
      {isReceiveModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">Receive Inbound Stock Lot</h2>
            <p className="text-xs text-stone-500 mb-4">
              Increments product stock and records an immutable FIFO audit transaction
            </p>

            <form onSubmit={handleReceiveSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700">Target Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.stockQuantity} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Receiving Depot</label>
                  <select
                    value={receiveWhId}
                    onChange={(e) => setReceiveWhId(e.target.value)}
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
                  <label className="text-xs font-bold text-stone-700">Inbound Units</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={receiveQty}
                    onChange={(e) => setReceiveQty(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Batch / Lot Code</label>
                <input
                  type="text"
                  required
                  value={receiveBatch}
                  onChange={(e) => setReceiveBatch(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Source / Inbound Notes</label>
                <input
                  type="text"
                  value={receiveNotes}
                  onChange={(e) => setReceiveNotes(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsReceiveModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Confirm Inbound
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">Inventory Adjustment / Damage Log</h2>
            <p className="text-xs text-stone-500 mb-4">
              Requires supervisor justification code to modify physical ledger balances
            </p>

            <form onSubmit={handleAdjustSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700">Product</label>
                <select
                  value={adjustProductId}
                  onChange={(e) => setAdjustProductId(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.stockQuantity} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Reason Category</label>
                  <select
                    value={adjustType}
                    onChange={(e) => setAdjustType(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="STOCK_DAMAGED">Handling Damage / Breakage</option>
                    <option value="STOCK_EXPIRED">Expired Past Date</option>
                    <option value="STOCK_ADJUSTED">Physical Cycle Count Discrepancy</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Quantity Delta</label>
                  <input
                    type="number"
                    required
                    value={adjustQtyChange}
                    onChange={(e) => setAdjustQtyChange(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Supervisor Justification</label>
                <textarea
                  rows={2}
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Commit Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
