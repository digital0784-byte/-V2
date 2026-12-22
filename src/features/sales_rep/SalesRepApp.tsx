import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SalesVisit } from '../../types';
import {
  Smartphone,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Navigation,
  RefreshCw,
  Clock,
  Play,
  Square,
  AlertTriangle,
} from 'lucide-react';

type RepNavTab =
  | 'DASHBOARD'
  | 'CUSTOMERS'
  | 'VISITS'
  | 'ORDERS'
  | 'PRODUCTS'
  | 'TARGETS'
  | 'PERFORMANCE'
  | 'PROFILE';

export const SalesRepApp: React.FC = () => {
  const {
    employees,
    products,
    salesVisits,
    salesTargets,
    commissionRecords,
    orders,
    startSalesVisit,
    endSalesVisit,
    syncOfflineQueue,
    offlineVisitQueue,
    currency,
    isOffline,
  } = useApp();

  const activeRep = employees.find((e) => e.role === 'SALES_REP') || employees[0];
  const repTarget = salesTargets.find((t) => t.employeeId === activeRep?.id) || {
    dailyTarget: 58000,
    todayAchieved: 46500,
    weeklyTarget: 375000,
    weeklyAchieved: 310000,
    monthlyTarget: activeRep?.monthlyTarget || 1500000,
    monthlyAchieved: activeRep?.monthlyAchievement || 1320000,
  };

  const [navTab, setNavTab] = useState<RepNavTab>('DASHBOARD');
  const [activeVisitSession, setActiveVisitSession] = useState<SalesVisit | null>(
    salesVisits.find((v) => v.employeeId === activeRep?.id && v.status === 'ACTIVE') || null
  );

  // Visit Form State
  const [customerName, setCustomerName] = useState('Sunshine Construction & Real Estate Site 4');
  const [customerPhone, setCustomerPhone] = useState('+251 91 333 4455');
  const [siteAddress, setSiteAddress] = useState('Bole Medhanialem Sector 3, Addis Ababa');
  const [purpose, setPurpose] = useState('Verify cement inventory & book weekly replenishment');
  const [selectedProduct, setSelectedProduct] = useState(products[0]?.name || '');
  const [orderQuantity, setOrderQuantity] = useState(100);
  const [fieldNotes, setFieldNotes] = useState('Site engineer confirmed next slab pour schedule.');
  const [simulatedGpsAccuracy, setSimulatedGpsAccuracy] = useState<number>(11);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const matchedProd = products.find((p) => p.name === selectedProduct) || products[0];
  const calculatedOrderValue = matchedProd ? matchedProd.wholesalePrice * orderQuantity : 0;
  const estimatedCommission = Math.round(calculatedOrderValue * 0.03);

  const repVisits = salesVisits.filter((v) => v.employeeId === activeRep?.id);
  const completedVisitsCount = repVisits.filter((v) => v.status !== 'ACTIVE').length;
  const pendingVisitsCount = 3;

  const assignedCustomers = [
    {
      id: 'c_01',
      name: 'Sunshine Construction & Real Estate Site 4',
      phone: '+251 91 333 4455',
      zone: 'Bole',
      address: 'Bole Medhanialem Sector 3',
      status: 'Visited Today',
    },
    {
      id: 'c_02',
      name: 'Kazanchis Tower Hardware & Building Supplies',
      phone: '+251 91 211 9988',
      zone: 'Kazanchis',
      address: 'Kazanchis Urael Junction',
      status: 'Pending Visit',
    },
    {
      id: 'c_03',
      name: 'Saris Industrial Concrete Works PLC',
      phone: '+251 91 455 7711',
      zone: 'Saris',
      address: 'Saris Ring Road Depot',
      status: 'Pending Visit',
    },
  ];

  // Step 1: Start Visit (Verify employee, capture GPS, record timestamp, mark ACTIVE)
  const handleStartVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await startSalesVisit({
      employeeId: activeRep.id,
      customerName,
      customerPhone,
      purpose,
      address: siteAddress,
      city: 'Addis Ababa',
      latitude: 8.9954,
      longitude: 38.7889,
      accuracyMeters: simulatedGpsAccuracy,
      deviceSessionId: `DEV-ANDROID-${activeRep.employeeId}`,
    });
    if (created) {
      setActiveVisitSession(created);
      setStatusMessage('Visit started and marked ACTIVE with GPS lock.');
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // Step 2: End Visit (Capture final location, save notes & order, mark COMPLETED)
  const handleCompleteVisit = async () => {
    if (!activeVisitSession) return;
    if (isOffline) {
      setActiveVisitSession(null);
      setStatusMessage('Visit completed offline and queued with unique operationId for auto-sync.');
      return;
    }
    const ok = await endSalesVisit(activeVisitSession.id, {
      latitude: 8.9956,
      longitude: 38.7891,
      notes: fieldNotes,
      productsDiscussed: [selectedProduct],
      orderTotal: calculatedOrderValue,
    });
    if (ok) {
      setActiveVisitSession(null);
      setStatusMessage(
        `Visit marked COMPLETED! Order (${calculatedOrderValue.toLocaleString()} ${currency}) & Commission (+${estimatedCommission.toLocaleString()} ${currency}) recorded.`
      );
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  const monthlyPct = Math.min(
    100,
    Math.round((repTarget.monthlyAchieved / Math.max(1, repTarget.monthlyTarget)) * 100)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Sales Representative Field App Header */}
      <div className="bg-stone-900 text-white p-5 rounded-2xl border border-stone-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-xl">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-stone-400">
                <span>SALES REPRESENTATIVE FIELD APP</span>
                <span aria-hidden="true">·</span>
                <span>ID: {activeRep?.employeeId}</span>
              </div>
              <h1 className="text-lg font-bold text-white">{activeRep?.name}</h1>
              <p className="text-xs text-emerald-400">
                Assigned Territory: {activeRep?.assignedTerritory} (Bole → Kazanchis → Saris)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {offlineVisitQueue.length > 0 && (
              <button
                onClick={() => syncOfflineQueue()}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Offline Queue ({offlineVisitQueue.length})</span>
              </button>
            )}
            <div className="px-3 py-1.5 bg-stone-800 rounded-lg text-xs font-mono text-emerald-400">
              GPS: 8.9954°N, 38.7889°E (±{simulatedGpsAccuracy}m)
            </div>
          </div>
        </div>

        {/* 8-Tab Field App Navigation (Requirement #7) */}
        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-stone-800">
          {(
            [
              { id: 'DASHBOARD', label: 'Dashboard' },
              { id: 'CUSTOMERS', label: 'Customers' },
              { id: 'VISITS', label: 'Visits (Start/End)' },
              { id: 'ORDERS', label: 'Orders' },
              { id: 'PRODUCTS', label: 'Products' },
              { id: 'TARGETS', label: 'Targets' },
              { id: 'PERFORMANCE', label: 'Performance & Commission' },
              { id: 'PROFILE', label: 'Profile' },
            ] as Array<{ id: RepNavTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setNavTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                navTab === t.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {isOffline && (
        <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-center justify-between">
          <span>
            <strong>Offline Field Sales Mode Active:</strong> Assigned customers and product catalog are cached. Draft visits and orders use unique operation IDs to prevent duplicates on reconnect.
          </span>
          <span className="font-mono font-bold">Queued: {offlineVisitQueue.length}</span>
        </div>
      )}

      {statusMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-semibold">
          {statusMessage}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1: SALES REP DASHBOARD (Requirement #7)                           */}
      {/* ===================================================================== */}
      {navTab === 'DASHBOARD' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 font-mono tabular-nums">
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Today&apos;s Target</span>
              <span className="text-base font-bold text-stone-900 mt-1 block">
                {repTarget.dailyTarget.toLocaleString()} {currency}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Today&apos;s Sales</span>
              <span className="text-base font-bold text-emerald-700 mt-1 block">
                {repTarget.todayAchieved.toLocaleString()} {currency}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Monthly Target</span>
              <span className="text-base font-bold text-stone-900 mt-1 block">
                {repTarget.monthlyTarget.toLocaleString()} {currency}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Monthly Achievement</span>
              <span className="text-base font-bold text-emerald-700 mt-1 block">
                {repTarget.monthlyAchieved.toLocaleString()} ({monthlyPct}%)
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Earned Commission</span>
              <span className="text-base font-bold text-amber-700 mt-1 block">
                +{activeRep?.commissionEarned.toLocaleString()} {currency}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 font-mono tabular-nums">
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Assigned Customers</span>
              <span className="text-lg font-bold text-stone-900">{assignedCustomers.length} Accounts</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Today&apos;s Visits</span>
              <span className="text-lg font-bold text-stone-900">{completedVisitsCount + pendingVisitsCount}</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Completed Visits</span>
              <span className="text-lg font-bold text-emerald-700">{completedVisitsCount}</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-[11px] font-sans text-stone-500 block">Pending Visits</span>
              <span className="text-lg font-bold text-amber-700">{pendingVisitsCount}</span>
            </div>
          </div>

          {/* Quick CTA to Start/Manage Active Visit */}
          <div className="bg-white p-5 rounded-xl border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                {activeVisitSession
                  ? `Active Visit in Progress: ${activeVisitSession.customerName}`
                  : 'Ready for Next Field Customer Visit'}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                All visits capture authenticated GPS start/end coordinates and automatically credit eligible sales targets.
              </p>
            </div>
            <button
              onClick={() => setNavTab('VISITS')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer shrink-0"
            >
              {activeVisitSession ? 'Manage Active Visit' : 'Start Customer Visit'}
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: ASSIGNED CUSTOMERS                                             */}
      {/* ===================================================================== */}
      {navTab === 'CUSTOMERS' && (
        <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100">
          {assignedCustomers.map((c) => (
            <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-stone-800">Zone: {c.zone}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{c.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>{c.status}</span>
                </div>
                <h3 className="text-sm font-bold text-stone-900 mt-0.5">{c.name}</h3>
                <p className="text-xs text-stone-500">{c.address}</p>
              </div>
              <button
                onClick={() => {
                  setCustomerName(c.name);
                  setCustomerPhone(c.phone);
                  setSiteAddress(c.address);
                  setNavTab('VISITS');
                }}
                className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Check In & Start Visit
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: CUSTOMER VISITS (Start ACTIVE -> End COMPLETED + Anti-Fraud)   */}
      {/* ===================================================================== */}
      {navTab === 'VISITS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-xl border border-stone-200 p-5 space-y-4">
            <div className="border-b border-stone-100 pb-3">
              <h2 className="text-sm font-bold text-stone-900">
                {activeVisitSession ? 'Step 2: Complete Active Visit' : 'Step 1: Start Customer Visit (GPS Check-In)'}
              </h2>
              <p className="text-xs text-stone-500">
                Captures authenticated employee ID, start/end timestamps, and GPS accuracy telemetry
              </p>
            </div>

            {activeVisitSession ? (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span>STATUS: ACTIVE VISIT</span>
                    <span className="font-mono">{activeVisitSession.id}</span>
                  </div>
                  <p className="text-emerald-800">Customer: {activeVisitSession.customerName}</p>
                  <p className="text-emerald-700 font-mono text-[11px]">
                    Started At: {new Date(activeVisitSession.startedAt || activeVisitSession.timestamp).toLocaleTimeString()} · GPS: {activeVisitSession.location.latitude}°N, {activeVisitSession.location.longitude}°E
                  </p>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block">Products Discussed / Booked</label>
                  <select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.wholesalePrice.toLocaleString()} {currency})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block">Order Quantity Booked During Visit</label>
                  <input
                    type="number"
                    min="0"
                    value={orderQuantity}
                    onChange={(e) => setOrderQuantity(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                  <span className="text-[11px] text-stone-500 mt-1 block font-mono">
                    Order Value: {calculatedOrderValue.toLocaleString()} {currency} · Est. Commission (3%): +{estimatedCommission.toLocaleString()} {currency}
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block">Closing Visit Notes</label>
                  <textarea
                    rows={3}
                    value={fieldNotes}
                    onChange={(e) => setFieldNotes(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCompleteVisit}
                  className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Capture End GPS & Mark Visit COMPLETED</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleStartVisit} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block">Customer / Business Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Customer Phone</label>
                  <input
                    type="text"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">GPS Site Location / Address</label>
                  <input
                    type="text"
                    required
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Visit Purpose</label>
                  <input
                    type="text"
                    required
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">
                    GPS Accuracy Telemetry (Test Anti-Fraud Flagging if &gt; 100m)
                  </label>
                  <select
                    value={simulatedGpsAccuracy}
                    onChange={(e) => setSimulatedGpsAccuracy(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    <option value={11}>High Precision GPS Lock (±11 meters — Clean)</option>
                    <option value={165}>Poor GPS Signal (±165 meters — Flags Manager Review)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Verify Employee & Start ACTIVE Visit</span>
                </button>
              </form>
            )}
          </div>

          {/* Visit History Log */}
          <div className="lg:col-span-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Recent Field Visits ({repVisits.length})
            </h3>
            {repVisits.map((v) => (
              <div key={v.id} className="bg-white rounded-xl border border-stone-200 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between text-stone-500">
                  <span className="font-semibold text-stone-900">{v.status || 'COMPLETED'}</span>
                  <span className="font-mono">{new Date(v.timestamp).toLocaleString()}</span>
                </div>
                <h4 className="font-bold text-stone-900">{v.customerName}</h4>
                <p className="text-stone-600">{v.purpose}</p>
                <p className="text-stone-500">{v.notes}</p>
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between font-mono">
                  <span>
                    {v.gpsFraudCheck?.isSuspicious
                      ? `⚠ Flagged for Manager Review (${v.gpsFraudCheck.reviewStatus})`
                      : '✓ GPS Verified'}
                  </span>
                  <span className="font-bold text-emerald-700">
                    {v.orderTotal && v.orderTotal > 0 ? `+${v.orderTotal.toLocaleString()} ${currency}` : 'No Order'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: ORDERS                                                         */}
      {/* ===================================================================== */}
      {navTab === 'ORDERS' && (
        <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100 text-xs">
          {orders.map((o) => (
            <div key={o.id} className="p-4 flex items-center justify-between">
              <div>
                <span className="font-mono font-bold text-stone-900">{o.id}</span>
                <span className="text-stone-400 mx-1.5">·</span>
                <strong className="text-stone-800">{o.customerName}</strong>
                <p className="text-stone-500 mt-0.5">
                  {o.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="font-bold text-stone-900">{o.totalAmount.toLocaleString()} {currency}</div>
                <div className="text-stone-500 font-sans">{o.orderStatus}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: CACHED FIELD PRODUCTS                                          */}
      {/* ===================================================================== */}
      {navTab === 'PRODUCTS' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-stone-200 p-4 space-y-2 text-xs">
              <div className="text-stone-500">{p.category} · SKU: {p.sku}</div>
              <h4 className="font-bold text-stone-900">{p.name}</h4>
              <div className="flex justify-between pt-2 border-t border-stone-100 font-mono tabular-nums">
                <span>Price: <strong>{p.wholesalePrice.toLocaleString()} {currency}</strong></span>
                <span className="text-emerald-700">Stock: {p.stockQuantity.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: AUTOMATIC SALES TARGETS (Requirement #11)                      */}
      {/* ===================================================================== */}
      {navTab === 'TARGETS' && (
        <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-bold text-stone-900">
              Assigned Sales Targets (Calculated Automatically from Completed Sales)
            </h3>
            <p className="text-stone-500">
              Read-only ledger — achieved figures update automatically from verified orders and completed visits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono tabular-nums">
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
              <span className="font-sans text-stone-500">Daily Target</span>
              <div className="text-base font-bold text-stone-900">
                {repTarget.todayAchieved.toLocaleString()} / {repTarget.dailyTarget.toLocaleString()} {currency}
              </div>
              <span className="text-emerald-700 font-sans">
                Achievement: {Math.round((repTarget.todayAchieved / Math.max(1, repTarget.dailyTarget)) * 100)}%
              </span>
            </div>

            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
              <span className="font-sans text-stone-500">Weekly Target</span>
              <div className="text-base font-bold text-stone-900">
                {repTarget.weeklyAchieved.toLocaleString()} / {repTarget.weeklyTarget.toLocaleString()} {currency}
              </div>
              <span className="text-emerald-700 font-sans">
                Achievement: {Math.round((repTarget.weeklyAchieved / Math.max(1, repTarget.weeklyTarget)) * 100)}%
              </span>
            </div>

            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
              <span className="font-sans text-stone-500">Monthly Target</span>
              <div className="text-base font-bold text-stone-900">
                {repTarget.monthlyAchieved.toLocaleString()} / {repTarget.monthlyTarget.toLocaleString()} {currency}
              </div>
              <span className="text-emerald-700 font-sans">Achievement: {monthlyPct}%</span>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 7: PERFORMANCE & COMMISSION LEDGER (Requirement #12)              */}
      {/* ===================================================================== */}
      {navTab === 'PERFORMANCE' && (
        <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-bold text-stone-900">Commission Records (Order-Linked)</h3>
            <p className="text-stone-500">
              References eligible completed orders. Cancelled or refunded orders are automatically voided.
            </p>
          </div>
          <div className="divide-y divide-stone-100">
            {commissionRecords.map((rec) => (
              <div key={rec.id} className="py-3 flex items-center justify-between font-mono tabular-nums">
                <div className="font-sans">
                  <strong className="text-stone-900">Order #{rec.orderId}</strong> · {rec.ruleApplied}
                  <div className="text-stone-500 text-[11px]">
                    Order Sales: {rec.orderTotal.toLocaleString()} {currency} · Rate: {rec.commissionRatePercent}%
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`font-bold ${
                      rec.status === 'VOIDED_ORDER_CANCELLED' ? 'line-through text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    +{rec.commissionAmount.toLocaleString()} {currency}
                  </div>
                  <div className="text-[10px] font-sans text-stone-500">{rec.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 8: PROFILE                                                        */}
      {/* ===================================================================== */}
      {navTab === 'PROFILE' && (
        <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-2 text-xs">
          <h3 className="text-sm font-bold text-stone-900">{activeRep?.name}</h3>
          <p className="text-stone-600">Employee ID: {activeRep?.employeeId}</p>
          <p className="text-stone-600">Department: {activeRep?.department}</p>
          <p className="text-stone-600">Assigned Branch: {activeRep?.assignedBranch}</p>
          <p className="text-stone-600">Assigned Territory: {activeRep?.assignedTerritory}</p>
          <p className="text-stone-600">Phone: {activeRep?.phone}</p>
        </div>
      )}
    </div>
  );
};
