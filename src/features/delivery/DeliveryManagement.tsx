import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Delivery, DeliveryStatus, ProofOfDeliveryMethod } from '../../types';
import {
  Truck,
  MapPin,
  CheckCircle2,
  Phone,
  Camera,
  Navigation,
  FileCheck,
  KeyRound,
  PenTool,
  UserCheck,
} from 'lucide-react';

type DriverAppTab = 'DASHBOARD' | 'DELIVERIES' | 'MAP' | 'DETAILS' | 'HISTORY' | 'PROFILE';

export const DeliveryManagement: React.FC = () => {
  const {
    deliveries,
    updateDeliveryStatus,
    smartAssignDriver,
    submitProofOfDelivery,
    activeRole,
  } = useApp();

  // Switch between Business Logistics Console and Dedicated Driver App (Requirement #15 & #16)
  const [experienceMode, setExperienceMode] = useState<'DISPATCH_CONSOLE' | 'DRIVER_APP'>(
    activeRole === 'DRIVER' ? 'DRIVER_APP' : 'DISPATCH_CONSOLE'
  );
  const [driverNavTab, setDriverNavTab] = useState<DriverAppTab>('DASHBOARD');

  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(deliveries[0] || null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [assignmentResult, setAssignmentResult] = useState<any | null>(null);

  // Multi-Method Proof of Delivery State (Requirement #17)
  const [podMethods, setPodMethods] = useState<ProofOfDeliveryMethod[]>(['OTP', 'SIGNATURE']);
  const [otpInput, setOtpInput] = useState('482910');
  const [recipientName, setRecipientName] = useState('Eng. Solomon Tadesse (Site Engineer)');
  const [podNotes, setPodNotes] = useState('Unloaded at Gate 2; pallets verified intact.');
  const [photoUploaded, setPhotoUploaded] = useState(true);
  const [podFeedback, setPodFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const allStatuses: DeliveryStatus[] = [
    'PENDING',
    'ASSIGNED',
    'ACCEPTED',
    'PICKED_UP',
    'ON_THE_WAY',
    'ARRIVED',
    'DELIVERED',
    'FAILED',
    'CANCELLED',
    'RETURNED',
  ];

  const filteredDeliveries = deliveries.filter(
    (d) => filterStatus === 'ALL' || d.status === filterStatus
  );

  const togglePodMethod = (m: ProofOfDeliveryMethod) => {
    setPodMethods((prev) =>
      prev.includes(m) ? prev.filter((item) => item !== m) : [...prev, m]
    );
  };

  const handleStatusUpdate = async (status: DeliveryStatus) => {
    if (!selectedDelivery) return;
    await updateDeliveryStatus(selectedDelivery.id, status, podNotes);
    setSelectedDelivery({ ...selectedDelivery, status, proofNotes: podNotes });
  };

  const handleSmartAssign = async () => {
    if (!selectedDelivery) return;
    const res = await smartAssignDriver(selectedDelivery.id);
    if (res && res.delivery) {
      setSelectedDelivery(res.delivery);
      setAssignmentResult(res);
    }
  };

  const handleCompleteWithPod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDelivery) return;
    const res = await submitProofOfDelivery(selectedDelivery.id, {
      methodsUsed: podMethods,
      otpCode: podMethods.includes('OTP') ? otpInput : undefined,
      signatureData: podMethods.includes('SIGNATURE') ? `SIG-${recipientName}` : undefined,
      photoUploaded: podMethods.includes('PHOTO') ? photoUploaded : false,
      recipientName,
      notes: podNotes,
    });

    if (res.ok) {
      setSelectedDelivery({ ...selectedDelivery, status: 'DELIVERED', proofNotes: podNotes });
      setPodFeedback({
        ok: true,
        msg: `Delivery completed & private Proof of Delivery (${podMethods.join(', ')}) stored securely.`,
      });
    } else {
      setPodFeedback({
        ok: false,
        msg: res.error || 'At least one Proof of Delivery method is required.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar & Experience Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Delivery Management, Smart Dispatch & Driver App
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            10-stage shipment lifecycle, heuristic driver assignment, session-scoped GPS, and private Proof of Delivery
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setExperienceMode('DISPATCH_CONSOLE')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              experienceMode === 'DISPATCH_CONSOLE'
                ? 'bg-stone-900 text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            Logistics Dispatch Console
          </button>
          <button
            onClick={() => setExperienceMode('DRIVER_APP')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              experienceMode === 'DRIVER_APP'
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            Driver Mobile App View
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* EXPERIENCE 2: DEDICATED DRIVER APP (Requirement #16)                  */}
      {/* ===================================================================== */}
      {experienceMode === 'DRIVER_APP' && (
        <div className="bg-stone-900 text-white p-5 rounded-2xl border border-stone-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs text-emerald-400 font-semibold">NUR FLEET DRIVER APP</span>
              <h2 className="text-lg font-bold text-white">Bereket Assefa (ID: EMP-BND-301)</h2>
              <p className="text-xs text-stone-400">
                Vehicle Capacity: 10,000 kg · Territory: Addis Ababa & Southern Rift Valley
              </p>
            </div>
            <div className="text-xs font-mono text-stone-300">
              Session GPS: Active Only During Delivery
            </div>
          </div>

          {/* 6-Tab Driver Navigation (Requirement #16) */}
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-stone-800">
            {(
              [
                { id: 'DASHBOARD', label: 'Dashboard' },
                { id: 'DELIVERIES', label: 'Assigned Deliveries' },
                { id: 'MAP', label: 'Route Map & Navigation' },
                { id: 'DETAILS', label: 'Delivery Details & POD' },
                { id: 'HISTORY', label: 'Completed History' },
                { id: 'PROFILE', label: 'Driver Profile' },
              ] as Array<{ id: DriverAppTab; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setDriverNavTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  driverNavTab === t.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-800 text-stone-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Delivery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Deliveries Queue */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Fleet Shipments ({filteredDeliveries.length})
            </h2>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs px-2.5 py-1 border border-stone-300 rounded-lg bg-white"
            >
              <option value="ALL">All Statuses</option>
              {allStatuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {filteredDeliveries.map((deliv) => {
              const isSelected = selectedDelivery?.id === deliv.id;
              return (
                <div
                  key={deliv.id}
                  onClick={() => setSelectedDelivery(deliv)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-emerald-600 ring-1 ring-emerald-500/20'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-stone-900">
                      {deliv.id} (Order: {deliv.orderId})
                    </span>
                    <span className="font-semibold text-emerald-800">{deliv.status}</span>
                  </div>

                  <h3 className="text-xs font-bold text-stone-900 mt-1.5">{deliv.customerName}</h3>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Pickup: {deliv.pickupLocation || 'Kality Central Hub'} → Dropoff: {deliv.destinationAddress}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-100 text-xs font-mono tabular-nums">
                    <span className="font-sans text-stone-600">
                      Driver: <strong>{deliv.driverName}</strong>
                    </span>
                    <span className="text-stone-500">
                      {deliv.distanceKm || 9.4} km · ETA {deliv.etaMinutes}m
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Delivery Console, Smart Assignment & Proof of Delivery */}
        <div className="lg:col-span-7">
          {selectedDelivery ? (
            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-5">
              <div className="border-b border-stone-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-stone-500">
                    Waybill: {selectedDelivery.id} · Order: {selectedDelivery.orderId}
                  </div>
                  <h2 className="text-base font-extrabold text-stone-900 mt-0.5">
                    {selectedDelivery.customerName}
                  </h2>
                  <p className="text-xs text-stone-500">
                    Customer Phone: <span className="font-mono text-stone-800">{selectedDelivery.customerPhone}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSmartAssign}
                    className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs rounded-lg cursor-pointer"
                  >
                    Run Smart Driver Assignment
                  </button>
                </div>
              </div>

              {/* Smart Driver Assignment Transparency Output (Requirement #19) */}
              {assignmentResult && (
                <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs space-y-1.5">
                  <div className="font-bold text-stone-900">
                    Smart Driver Assignment Heuristic Evaluation (Distance, Workload, Territory & Capacity)
                  </div>
                  <p className="text-stone-600">{assignmentResult.selectedDriver?.reason}</p>
                </div>
              )}

              {/* Route & Coordinates Summary */}
              <div className="p-4 bg-stone-50 rounded-xl space-y-2 text-xs font-mono tabular-nums">
                <div className="flex justify-between font-sans">
                  <span className="text-stone-500">Pickup Warehouse:</span>
                  <span className="font-semibold text-stone-900">
                    {selectedDelivery.pickupLocation || 'Kality Central Logistics Hub'}
                  </span>
                </div>
                <div className="flex justify-between font-sans">
                  <span className="text-stone-500">Delivery Destination:</span>
                  <span className="font-semibold text-stone-900">{selectedDelivery.destinationAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-stone-500">Assigned Driver:</span>
                  <span className="font-sans font-semibold text-stone-900">{selectedDelivery.driverName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-stone-500">Estimated Delivery Time:</span>
                  <span className="font-bold text-emerald-700">~{selectedDelivery.etaMinutes} minutes</span>
                </div>
              </div>

              {/* 10-Status Lifecycle Controls (Requirement #15 & #16) */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Update Delivery Lifecycle Status
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {allStatuses.map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusUpdate(st)}
                      className={`py-1.5 px-2 text-[11px] font-semibold rounded-lg border text-center cursor-pointer ${
                        selectedDelivery.status === st
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Multi-Method Proof of Delivery (Requirement #17) */}
              <form
                onSubmit={handleCompleteWithPod}
                className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-stone-900">
                    Proof of Delivery (POD) — Select At Least One Verification Method
                  </h4>
                  <span className="text-[11px] text-stone-500">Stored Privately (Non-Public)</span>
                </div>

                {podFeedback && (
                  <div
                    className={`p-3 rounded-lg font-semibold ${
                      podFeedback.ok ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {podFeedback.msg}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'OTP', label: 'Customer OTP' },
                      { id: 'SIGNATURE', label: 'Digital Signature' },
                      { id: 'PHOTO', label: 'Private Photo' },
                      { id: 'CUSTOMER_CONFIRMATION', label: 'Customer Confirm' },
                    ] as Array<{ id: ProofOfDeliveryMethod; label: string }>
                  ).map((m) => {
                    const active = podMethods.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => togglePodMethod(m.id)}
                        className={`py-2 px-2.5 rounded-lg border font-semibold cursor-pointer ${
                          active
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-600 border-stone-300'
                        }`}
                      >
                        {active ? '✓ ' : ''}{m.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {podMethods.includes('OTP') && (
                    <div>
                      <label className="font-semibold text-stone-700 block">6-Digit Customer OTP</label>
                      <input
                        type="text"
                        required
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        className="mt-1 w-full px-3 py-1.5 border border-stone-300 rounded-lg bg-white font-mono"
                      />
                    </div>
                  )}
                  <div>
                    <label className="font-semibold text-stone-700 block">Receiving Signatory Name</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 border border-stone-300 rounded-lg bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block">Delivery Handover Notes</label>
                  <input
                    type="text"
                    value={podNotes}
                    onChange={(e) => setPodNotes(e.target.value)}
                    className="mt-1 w-full px-3 py-1.5 border border-stone-300 rounded-lg bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Verify Proof of Delivery & Mark DELIVERED
                </button>
              </form>
            </div>
          ) : (
            <div className="p-12 text-center text-stone-400 bg-white rounded-xl border border-stone-200">
              Select a delivery waybill from the list to manage dispatch.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
