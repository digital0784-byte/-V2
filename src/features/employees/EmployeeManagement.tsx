import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCategory } from '../../types';
import {
  Users,
  MapPin,
  ShieldCheck,
  Navigation,
  AlertTriangle,
  Plus,
  CheckCircle2,
} from 'lucide-react';

export const EmployeeManagement: React.FC = () => {
  const {
    employees,
    salesVisits,
    salesTerritories,
    salesTargets,
    commissionRules,
    commissionRecords,
    currency,
    checkInEmployee,
    reviewGpsFlag,
    assignTerritory,
    updateSalesTarget,
    createCommissionRule,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'ROSTER' | 'VISITS_ANTIFRAUD' | 'TERRITORIES' | 'TARGETS' | 'COMMISSIONS'
  >('ROSTER');

  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || '');
  const [checkInLocation, setCheckInLocation] = useState('Bole Medhanialem Commercial Sector, Addis Ababa');

  // Territory Assignment Form
  const [terrName, setTerrName] = useState('');
  const [terrCity, setTerrCity] = useState('Addis Ababa');
  const [terrZones, setTerrZones] = useState('Bole, Kazanchis, Saris');
  const [terrEmpId, setTerrEmpId] = useState(employees[0]?.id || '');
  const [terrTarget, setTerrTarget] = useState(1500000);

  // Commission Rule Form
  const [ruleName, setRuleName] = useState('');
  const [ruleType, setRuleType] = useState<'PERCENTAGE_OF_SALES' | 'FIXED_PER_PRODUCT' | 'CATEGORY_RATE' | 'TARGET_BONUS'>('PERCENTAGE_OF_SALES');
  const [ruleRate, setRuleRate] = useState(3.5);
  const [ruleFixed, setRuleFixed] = useState(50);
  const [ruleCategory, setRuleCategory] = useState<ProductCategory>('Construction');

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await checkInEmployee(selectedEmpId, checkInLocation, 8.9954, 38.7889);
    setIsCheckInOpen(false);
  };

  const handleTerritorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await assignTerritory({
      name: terrName || 'Addis Commercial Sector',
      city: terrCity,
      zones: terrZones,
      assignedEmployeeId: terrEmpId,
      monthlyTarget: terrTarget,
    });
    setTerrName('');
  };

  const handleRuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCommissionRule({
      name: ruleName || 'Custom Sales Incentive Rule',
      type: ruleType,
      ratePercent: ruleRate,
      fixedAmountEtb: ruleFixed,
      category: ruleCategory,
    });
    setRuleName('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Sales Force, Territories, Targets, Commissions & GPS Anti-Fraud
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage sales representatives, territory zones, automatic target achievement, commission rules, and GPS review queues
          </p>
        </div>

        <button
          onClick={() => setIsCheckInOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
        >
          <Navigation className="w-4 h-4" />
          <span>Record Field GPS Check-In</span>
        </button>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-stone-200 pb-2">
        {[
          { id: 'ROSTER', label: `1. Employee Roster (${employees.length})` },
          { id: 'VISITS_ANTIFRAUD', label: `2. Visits & GPS Anti-Fraud (${salesVisits.length})` },
          { id: 'TERRITORIES', label: `3. Sales Territories (${salesTerritories.length})` },
          { id: 'TARGETS', label: `4. Automatic Sales Targets (${salesTargets.length})` },
          { id: 'COMMISSIONS', label: `5. Commission Rules & Ledger (${commissionRecords.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: EMPLOYEE ROSTER                                                */}
      {/* ===================================================================== */}
      {activeTab === 'ROSTER' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => {
            const hasTarget = emp.monthlyTarget > 0;
            const progress = hasTarget
              ? Math.min(100, Math.round((emp.monthlyAchievement / emp.monthlyTarget) * 100))
              : 0;

            return (
              <div
                key={emp.id}
                className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-mono font-bold text-stone-800">{emp.employeeId}</span>
                    <span>{emp.role}</span>
                  </div>

                  <h3 className="text-sm font-bold text-stone-900 mt-1.5">{emp.name}</h3>
                  <p className="text-xs text-stone-500">{emp.department}</p>

                  <div className="mt-3 pt-3 border-t border-stone-100 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-stone-400">Assigned Territory:</span>
                      <span className="font-semibold text-stone-800 text-right max-w-[190px] truncate">
                        {emp.assignedTerritory}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-400">Branch:</span>
                      <span className="text-stone-600">{emp.assignedBranch}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-400">Phone:</span>
                      <span className="font-mono text-stone-700">{emp.phone}</span>
                    </div>
                  </div>

                  {hasTarget && (
                    <div className="mt-4 p-3 bg-stone-50 rounded-xl space-y-2 font-mono tabular-nums">
                      <div className="flex justify-between text-xs font-sans">
                        <span className="text-stone-500">Sales Achievement</span>
                        <span className="font-bold text-stone-800 font-mono">
                          {progress}% ({emp.monthlyAchievement.toLocaleString()} {currency})
                        </span>
                      </div>
                      <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-stone-500">
                        <span>Target: {emp.monthlyTarget.toLocaleString()} {currency}</span>
                        <span className="font-bold text-emerald-700">
                          Comm: +{emp.commissionEarned.toLocaleString()} {currency}
                        </span>
                      </div>
                    </div>
                  )}

                  {emp.lastCheckIn && (
                    <div className="mt-3 text-[11px] bg-stone-50 p-2.5 rounded-lg text-stone-600">
                      <div className="font-semibold text-stone-800">
                        Last GPS Lock: {emp.lastCheckIn.location}
                      </div>
                      <div className="text-[10px] text-stone-400 font-mono">
                        {emp.lastCheckIn.latitude}°N, {emp.lastCheckIn.longitude}°E · {new Date(emp.lastCheckIn.time).toLocaleTimeString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: GPS VISITS & ANTI-FRAUD MANAGER REVIEW (Requirement #9)        */}
      {/* ===================================================================== */}
      {activeTab === 'VISITS_ANTIFRAUD' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 text-xs text-stone-600">
            <strong className="text-stone-900">GPS Anti-Fraud Protection Policy:</strong> Visits record timestamp, latitude, longitude, accuracy, user ID, and device session ID. Suspicious cases (impossible movement speed, repeated identical coordinates, or poor GPS accuracy &gt;100m) are flagged for manager review and never automatically punish employees.
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-500 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="p-3.5">Time & Status</th>
                    <th className="p-3.5">Field Rep</th>
                    <th className="p-3.5">Customer & Purpose</th>
                    <th className="p-3.5">GPS Coordinates & Accuracy</th>
                    <th className="p-3.5">Anti-Fraud Review</th>
                    <th className="p-3.5">Order Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {salesVisits.map((visit) => {
                    const isFlagged = visit.gpsFraudCheck?.isSuspicious;
                    return (
                      <tr key={visit.id} className="hover:bg-stone-50/60">
                        <td className="p-3.5 font-mono text-[11px] text-stone-500 whitespace-nowrap">
                          <div>{new Date(visit.timestamp).toLocaleTimeString()}</div>
                          <div className="font-sans font-semibold text-stone-800">{visit.status || 'COMPLETED'}</div>
                        </td>
                        <td className="p-3.5 font-bold text-stone-900">{visit.employeeName}</td>
                        <td className="p-3.5">
                          <div className="font-bold text-stone-900">{visit.customerName}</div>
                          <div className="text-stone-500 text-[11px]">{visit.purpose}</div>
                        </td>
                        <td className="p-3.5 font-mono text-[11px] text-stone-600">
                          <div>
                            {visit.location.latitude}°N, {visit.location.longitude}°E
                          </div>
                          <div className="text-stone-400">
                            Accuracy: ±{visit.location.accuracyMeters || 12}m · {visit.location.address}
                          </div>
                        </td>
                        <td className="p-3.5">
                          {isFlagged ? (
                            <div className="space-y-1.5">
                              <div className="text-amber-700 font-semibold">
                                Flagged: {visit.gpsFraudCheck?.reasons.join(', ')} ({visit.gpsFraudCheck?.reviewStatus})
                              </div>
                              {visit.gpsFraudCheck?.reviewStatus === 'PENDING_MANAGER_REVIEW' && (
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => reviewGpsFlag(visit.id, 'CLEARED')}
                                    className="px-2 py-1 bg-emerald-600 text-white rounded text-[11px] font-semibold cursor-pointer"
                                  >
                                    Clear Flag
                                  </button>
                                  <button
                                    onClick={() => reviewGpsFlag(visit.id, 'CONFIRMED_ISSUE')}
                                    className="px-2 py-1 border border-red-300 text-red-700 rounded text-[11px] font-semibold cursor-pointer"
                                  >
                                    Log Coaching Note
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-emerald-700 font-semibold">✓ Verified Clean GPS</span>
                          )}
                        </td>
                        <td className="p-3.5 font-mono font-bold text-stone-900 tabular-nums">
                          {visit.orderTotal && visit.orderTotal > 0 ? (
                            <span className="text-emerald-700">
                              +{visit.orderTotal.toLocaleString()} {currency}
                            </span>
                          ) : (
                            <span className="text-stone-400 font-sans">Consultation</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: SALES TERRITORIES (Requirement #10)                            */}
      {/* ===================================================================== */}
      {activeTab === 'TERRITORIES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {salesTerritories.map((terr) => {
              const pct = Math.min(100, Math.round((terr.achievedSales / Math.max(1, terr.monthlyTarget)) * 100));
              return (
                <div key={terr.id} className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs text-stone-500">
                        City: {terr.city} · Rep: <strong className="text-stone-900">{terr.assignedEmployeeName}</strong>
                      </span>
                      <h3 className="text-sm font-bold text-stone-900 mt-0.5">{terr.name}</h3>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-700">{pct}% Target Met</span>
                  </div>

                  <div className="text-xs text-stone-600">
                    Assigned Zones: <strong>{terr.zones.join(' → ')}</strong>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 text-xs font-mono tabular-nums">
                    <div>
                      <span className="font-sans text-stone-400 block">Territory Target</span>
                      <span className="font-bold text-stone-900">{terr.monthlyTarget.toLocaleString()} {currency}</span>
                    </div>
                    <div>
                      <span className="font-sans text-stone-400 block">Achieved Sales</span>
                      <span className="font-bold text-emerald-700">{terr.achievedSales.toLocaleString()} {currency}</span>
                    </div>
                    <div>
                      <span className="font-sans text-stone-400 block">Completed Visits</span>
                      <span className="font-bold text-stone-900">{terr.visitsCompleted} visits</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleTerritorySubmit} className="bg-white rounded-xl border border-stone-200 p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-stone-900">Assign Sales Representative to Territory</h3>
              <div>
                <label className="font-semibold text-stone-700 block">Territory Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Addis South Industrial Axis"
                  value={terrName}
                  onChange={(e) => setTerrName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Zones (comma-separated)</label>
                <input
                  type="text"
                  required
                  value={terrZones}
                  onChange={(e) => setTerrZones(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Assign Sales Representative</label>
                <select
                  value={terrEmpId}
                  onChange={(e) => setTerrEmpId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.role})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Territory Monthly Target ({currency})</label>
                <input
                  type="number"
                  value={terrTarget}
                  onChange={(e) => setTerrTarget(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
              >
                Assign Territory
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: AUTOMATIC SALES TARGETS (Requirement #11)                      */}
      {/* ===================================================================== */}
      {activeTab === 'TARGETS' && (
        <div className="space-y-4">
          {salesTargets.map((t) => {
            const pct = Math.min(100, Math.round((t.monthlyAchieved / Math.max(1, t.monthlyTarget)) * 100));
            return (
              <div key={t.id} className="bg-white rounded-xl border border-stone-200 p-5 space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">{t.employeeName}</h3>
                    <p className="text-stone-500">Territory: {t.territory}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateSalesTarget(t.employeeId, t.monthlyTarget + 100000)}
                      className="px-3 py-1.5 border border-stone-300 rounded-lg font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      +100,000 {currency} Monthly Target
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-stone-100 font-mono tabular-nums">
                  <div className="p-3 bg-stone-50 rounded-lg">
                    <span className="font-sans text-stone-500 block">Daily Target</span>
                    <strong className="text-stone-900">
                      {t.todayAchieved.toLocaleString()} / {t.dailyTarget.toLocaleString()} {currency}
                    </strong>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-lg">
                    <span className="font-sans text-stone-500 block">Weekly Target</span>
                    <strong className="text-stone-900">
                      {t.weeklyAchieved.toLocaleString()} / {t.weeklyTarget.toLocaleString()} {currency}
                    </strong>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-lg">
                    <span className="font-sans text-stone-500 block">Monthly Target</span>
                    <strong className="text-stone-900">
                      {t.monthlyAchieved.toLocaleString()} / {t.monthlyTarget.toLocaleString()} {currency} ({pct}%)
                    </strong>
                  </div>
                  {t.productSpecificTarget && (
                    <div className="p-3 bg-stone-50 rounded-lg">
                      <span className="font-sans text-stone-500 block truncate">
                        Product: {t.productSpecificTarget.productName}
                      </span>
                      <strong className="text-emerald-700">
                        {t.productSpecificTarget.achievedUnits} / {t.productSpecificTarget.targetUnits} units
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: COMMISSION MANAGEMENT (Requirement #12)                        */}
      {/* ===================================================================== */}
      {activeTab === 'COMMISSIONS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-stone-900">Active Commission Rules</h3>
              <div className="divide-y divide-stone-100">
                {commissionRules.map((rule) => (
                  <div key={rule.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <strong className="text-stone-900">{rule.name}</strong>
                      <span className="text-stone-500 ml-2">({rule.type})</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-700">
                      {rule.ratePercent
                        ? `${rule.ratePercent}% of Sales`
                        : rule.bonusAmountEtb
                        ? `+${rule.bonusAmountEtb.toLocaleString()} ${currency} Bonus`
                        : `${rule.fixedAmountEtb} ${currency}/unit`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-stone-900">
                Order-Referenced Commission Records (Auto-Voids on Cancelled/Refunded Orders)
              </h3>
              <div className="divide-y divide-stone-100 font-mono tabular-nums">
                {commissionRecords.map((rec) => (
                  <div key={rec.id} className="py-2.5 flex items-center justify-between">
                    <div className="font-sans">
                      <strong className="text-stone-900">{rec.employeeName}</strong> · Order #{rec.orderId}
                      <div className="text-stone-500 text-[11px]">
                        Sales: {rec.orderTotal.toLocaleString()} {currency} · {rec.ruleApplied}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-bold ${
                          rec.status === 'VOIDED_ORDER_CANCELLED'
                            ? 'line-through text-red-600'
                            : 'text-emerald-700'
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
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleRuleSubmit} className="bg-white rounded-xl border border-stone-200 p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-stone-900">Create Configurable Commission Rule</h3>
              <div>
                <label className="font-semibold text-stone-700 block">Rule Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Bulk Cement Accelerator"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Commission Rule Type</label>
                <select
                  value={ruleType}
                  onChange={(e) => setRuleType(e.target.value as any)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="PERCENTAGE_OF_SALES">Percentage of Sales (%)</option>
                  <option value="FIXED_PER_PRODUCT">Fixed Amount per Product Unit</option>
                  <option value="CATEGORY_RATE">Product-Category Commission Rate</option>
                  <option value="TARGET_BONUS">Target Achievement Bonus</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Commission Rate (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={ruleRate}
                  onChange={(e) => setRuleRate(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
              >
                Save Commission Rule
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Check-In Modal */}
      {isCheckInOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">Field Sales Rep GPS Check-In</h2>
            <form onSubmit={handleCheckInSubmit} className="space-y-3 mt-3 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block">Select Field Rep</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.assignedTerritory})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Check-In Location</label>
                <input
                  type="text"
                  required
                  value={checkInLocation}
                  onChange={(e) => setCheckInLocation(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCheckInOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Confirm Check-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
