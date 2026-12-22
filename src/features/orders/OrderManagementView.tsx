import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'REJECTED',
  'PREPARING',
  'READY',
  'PICKED_UP',
  'ON_THE_WAY',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
];

export const OrderManagementView: React.FC = () => {
  const {
    orders,
    currency,
    cancelOrderWithRules,
    refreshAllData,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(orders[0] || null);
  const [actionNote, setActionNote] = useState('');
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const filteredOrders = orders.filter(
    (o) => statusFilter === 'ALL' || o.orderStatus === statusFilter
  );

  const handleTransitionStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          note: actionNote || `Order transitioned to ${nextStatus} by seller operations.`,
        }),
      });
      await refreshAllData();
      setBannerMsg(`Order ${orderId} updated to ${nextStatus}`);
      setActionNote('');
      setTimeout(() => setBannerMsg(null), 4000);
    } catch {
      setBannerMsg('Failed to update order status');
    }
  };

  const handleCancelOrder = async (orderId: string, approveBySeller: boolean) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: actionNote || 'Seller/Admin approved order cancellation',
          approvedBySeller: approveBySeller,
        }),
      });
      const data = await res.json();
      await refreshAllData();
      setBannerMsg(data.message || 'Order cancellation processed');
      setTimeout(() => setBannerMsg(null), 4000);
    } catch {
      const fallback = await cancelOrderWithRules(orderId, actionNote || 'Cancelled');
      setBannerMsg(fallback.message || 'Processed');
    }
  };

  const pendingConfirmationCount = orders.filter((o) => o.orderStatus === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Commercial Order Pipeline & Cancellation Governance
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Complete 10-stage order lifecycle, immutable status timeline, B2B/B2C fulfillment, and configurable cancellation rules
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-stone-900 text-white font-bold">
            Total Orders: {orders.length}
          </span>
          {pendingConfirmationCount > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              {pendingConfirmationCount} Pending Seller Confirmation
            </span>
          )}
        </div>
      </div>

      {bannerMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {/* Cancellation Rule Policy Card (Requirement #27) */}
      <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
          <span className="font-bold text-emerald-900 block">1. Before Seller Confirmation (PENDING)</span>
          <p className="text-emerald-700 mt-0.5">
            Customer can cancel immediately without approval. Inventory is automatically restored.
          </p>
        </div>
        <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200">
          <span className="font-bold text-amber-900 block">2. During Preparation (CONFIRMED / PREPARING / READY)</span>
          <p className="text-amber-800 mt-0.5">
            Customer cancellation requires Seller or Admin approval before stock restoration and commission reversal.
          </p>
        </div>
        <div className="p-3 rounded-lg bg-red-50/70 border border-red-200">
          <span className="font-bold text-red-900 block">3. After Shipment (PICKED_UP / ON_THE_WAY / DELIVERED)</span>
          <p className="text-red-700 mt-0.5">
            Direct cancellation is restricted. Must follow formal return/refund dispute workflow.
          </p>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
            statusFilter === 'ALL'
              ? 'bg-stone-900 text-white'
              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          ALL ({orders.length})
        </button>
        {ALL_ORDER_STATUSES.map((st) => {
          const count = orders.filter((o) => o.orderStatus === st).length;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              {st} ({count})
            </button>
          );
        })}
      </div>

      {/* Main Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Orders List */}
        <div className="lg:col-span-7 space-y-3">
          {filteredOrders.map((order) => {
            const isSelected = selectedOrder?.id === order.id;
            const isB2B = order.buyerType && order.buyerType !== 'B2C_CUSTOMER';
            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={`p-4 rounded-xl border transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/15 shadow-sm'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-sm text-stone-900">
                      {order.id}
                    </span>
                    {isB2B && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-800 rounded">
                        {order.buyerType}
                      </span>
                    )}
                    {order.cancellationReason && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded border border-amber-300">
                        CANCEL NOTE
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      order.orderStatus === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.orderStatus === 'CANCELLED' || order.orderStatus === 'REJECTED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                  <div>
                    <span className="font-bold text-stone-800">{order.customerName}</span>
                    <span className="mx-1.5 text-stone-300">•</span>
                    <span>Seller: {order.companyName}</span>
                  </div>
                  <div className="font-extrabold text-stone-900">
                    {order.totalAmount.toLocaleString()} {currency}
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
                  <span>{order.items.length} line item(s) • Payment: {order.paymentMethod}</span>
                  <span>{new Date(order.placedAt).toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Order Inspector & Timeline */}
        <div className="lg:col-span-5">
          {selectedOrder ? (
            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-5 sticky top-4 shadow-xs">
              <div className="flex items-start justify-between border-b border-stone-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Order Inspector
                  </span>
                  <h2 className="text-base font-extrabold text-stone-900 font-mono">
                    {selectedOrder.id}
                  </h2>
                  <p className="text-xs text-stone-500">
                    Buyer: <strong className="text-stone-800">{selectedOrder.customerName}</strong>
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-stone-900 text-white">
                  {selectedOrder.orderStatus}
                </span>
              </div>

              {/* Seller Cancellation Approval Action */}
              {['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(selectedOrder.orderStatus) && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Cancellation Governance Action</span>
                  </div>
                  {selectedOrder.cancellationReason && (
                    <p className="text-xs text-amber-800">
                      Customer Note: "{selectedOrder.cancellationReason}"
                    </p>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleCancelOrder(selectedOrder.id, true)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Approve Cancel & Void Commission
                    </button>
                  </div>
                </div>
              )}

              {/* Line Items */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Order Items
                </h3>
                <div className="divide-y divide-stone-100 border border-stone-100 rounded-lg p-2.5 bg-stone-50/50 text-xs">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="py-1.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-stone-800">{item.productName}</span>
                        <span className="text-stone-400 block text-[10px]">
                          {item.quantity} × {item.unitPrice.toLocaleString()} {currency}
                        </span>
                      </div>
                      <span className="font-bold text-stone-900">
                        {item.subtotal.toLocaleString()} {currency}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Transition Controls */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Update Order Lifecycle Status
                </h3>
                <input
                  type="text"
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="Optional audit note for status transition..."
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-200"
                />
                <div className="flex flex-wrap gap-1.5">
                  {ALL_ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      onClick={() => handleTransitionStatus(selectedOrder.id, st)}
                      disabled={selectedOrder.orderStatus === st}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        selectedOrder.orderStatus === st
                          ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          : 'bg-stone-100 hover:bg-emerald-700 hover:text-white text-stone-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Complete Order Timeline (Requirement #26) */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Immutable Order Timeline</span>
                </h3>
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {(selectedOrder.timeline || []).map((entry, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs border-l-2 border-emerald-500 pl-3 py-0.5"
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-stone-900">{entry.status}</span>
                          <span className="text-[10px] text-stone-400">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600">{entry.note}</p>
                        <span className="text-[10px] text-stone-400">
                          Actor: {entry.actor}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-stone-200 p-8 text-center text-xs text-stone-400">
              Select an order to inspect its timeline and manage transitions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
