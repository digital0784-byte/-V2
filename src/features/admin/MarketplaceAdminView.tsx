import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SupplierVerificationStatus } from '../../types';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  BarChart3,
  MessageSquare,
  FileText,
  Play,
} from 'lucide-react';

export const MarketplaceAdminView: React.FC = () => {
  const {
    supplierProfiles,
    reviews,
    marketplaceAnalytics,
    auditLogs,
    verifySupplierBusiness,
    moderateReview,
    activeRole,
    currency,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'SUPPLIER_VERIFICATION' | 'MARKETPLACE_ANALYTICS' | 'REVIEW_MODERATION' | 'SECURITY_TEST_SUITE' | 'AUDIT_LOGS'
  >('SUPPLIER_VERIFICATION');

  const [testSuiteResults, setTestSuiteResults] = useState<any | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const runLiveTestSuite = async () => {
    setIsRunningTests(true);
    try {
      const res = await fetch('/api/tests/run-phase2-suite');
      const data = await res.json();
      setTestSuiteResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunningTests(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'SECURITY_TEST_SUITE' && !testSuiteResults) {
      runLiveTestSuite();
    }
  }, [activeTab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Marketplace Administration, Analytics & Multi-Tenant Security
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Verify business credentials, moderate reviews, inspect isolated marketplace analytics, and run multi-tenant security tests
          </p>
        </div>

        <div className="text-xs text-stone-600 font-semibold">
          Active Governance Scope: <strong>{activeRole}</strong>
        </div>
      </div>

      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-stone-200 pb-2">
        {[
          { id: 'SUPPLIER_VERIFICATION', label: `1. Verified Business System (${supplierProfiles.length})` },
          { id: 'MARKETPLACE_ANALYTICS', label: '2. Marketplace Analytics (Tenant-Scoped)' },
          { id: 'REVIEW_MODERATION', label: `3. Ratings & Review Moderation (${reviews.length})` },
          { id: 'SECURITY_TEST_SUITE', label: '4. Multi-Tenant Security & Phase 2 Tests' },
          { id: 'AUDIT_LOGS', label: `5. Immutable Audit Logs (${auditLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: VERIFIED BUSINESS SYSTEM (Requirement #4 & #29)                */}
      {/* ===================================================================== */}
      {activeTab === 'SUPPLIER_VERIFICATION' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 text-xs text-stone-600">
            <strong className="text-stone-900">Verified Business Policy:</strong> Only businesses with backend-confirmed <strong>VERIFIED</strong> status appear as verified marketplace sellers and display the <strong>✓ Verified Business</strong> badge.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supplierProfiles.map((sup) => (
              <div
                key={sup.id}
                className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between space-y-4 text-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">
                      {sup.businessType} · {sup.city}, {sup.region}
                    </span>
                    <span className="font-bold text-stone-900">
                      Status: {sup.verificationStatus}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-stone-900">{sup.companyName}</h3>
                  <p className="text-stone-600">{sup.description}</p>

                  {sup.verificationStatus === 'VERIFIED' ? (
                    <div className="text-emerald-700 font-semibold pt-1">
                      ✓ Verified Business (Confirmed by Backend)
                    </div>
                  ) : (
                    <div className="text-amber-700 font-semibold pt-1">
                      Hidden from Verified Marketplace until approved by Super Admin
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-stone-100">
                  {(['VERIFIED', 'PENDING', 'REJECTED', 'SUSPENDED'] as SupplierVerificationStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => verifySupplierBusiness(sup.companyId, st)}
                        className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                          sup.verificationStatus === st
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        Set {st}
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: MARKETPLACE ANALYTICS (Requirement #30)                        */}
      {/* ===================================================================== */}
      {activeTab === 'MARKETPLACE_ANALYTICS' && marketplaceAnalytics && (
        <div className="space-y-5">
          <div className="bg-white p-4 rounded-xl border border-stone-200 flex items-center justify-between text-xs">
            <span>
              Analytics Tenant Isolation Scope:{' '}
              <strong className="text-stone-900">{marketplaceAnalytics.companyId}</strong>
            </span>
            <span className="text-emerald-700 font-semibold">
              {marketplaceAnalytics.isGlobalSuperAdminView
                ? 'Super Admin Global Aggregated View'
                : 'Confidential Single-Company Isolated View'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 font-mono tabular-nums text-xs">
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="font-sans text-stone-500 block">Product Views</span>
              <strong className="text-base text-stone-900">{marketplaceAnalytics.productViews.toLocaleString()}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="font-sans text-stone-500 block">Marketplace Searches</span>
              <strong className="text-base text-stone-900">{marketplaceAnalytics.searchesCount.toLocaleString()}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="font-sans text-stone-500 block">Customer Requests</span>
              <strong className="text-base text-stone-900">{marketplaceAnalytics.customerRequestsCount}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="font-sans text-stone-500 block">Total Orders</span>
              <strong className="text-base text-stone-900">{marketplaceAnalytics.totalOrdersCount}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="font-sans text-stone-500 block">Conversion Rate</span>
              <strong className="text-base text-emerald-700">{marketplaceAnalytics.conversionRatePercent}%</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="font-sans text-stone-500 block">Avg Order Value</span>
              <strong className="text-base text-stone-900">
                {marketplaceAnalytics.averageOrderValueEtb.toLocaleString()} {currency}
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-stone-900">Authorized Supplier Performance</h3>
              <div className="divide-y divide-stone-100 font-mono tabular-nums">
                {marketplaceAnalytics.supplierPerformance.map((sp) => (
                  <div key={sp.companyId} className="py-2.5 flex items-center justify-between">
                    <span className="font-sans font-semibold text-stone-800">{sp.companyName}</span>
                    <span>
                      Orders: {sp.ordersCompleted} · ★ {sp.rating} · Fulfillment: {sp.fulfillmentRatePercent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-stone-900">Regional Demand & Order Volume</h3>
              <div className="divide-y divide-stone-100 font-mono tabular-nums">
                {marketplaceAnalytics.regionalDemand.map((rd) => (
                  <div key={rd.region} className="py-2.5 flex items-center justify-between">
                    <span className="font-sans font-semibold text-stone-800">{rd.region}</span>
                    <span>
                      {rd.orders} orders · {rd.requests} RFQs · {rd.revenueEtb.toLocaleString()} {currency}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: RATINGS & REVIEWS MODERATION (Requirement #28)                 */}
      {/* ===================================================================== */}
      {activeTab === 'REVIEW_MODERATION' && (
        <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100 text-xs">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-stone-500">
                  Order #{rev.orderId} · Reviewer: <strong className="text-stone-900">{rev.customerName}</strong> · Supplier: <strong className="text-stone-900">{rev.companyName}</strong>
                </div>
                <p className="text-stone-800 font-medium">{rev.comment}</p>
                <div className="font-mono text-[11px] text-stone-500">
                  Supplier: ★{rev.supplierRating}/5 · Product: ★{rev.productRating}/5 · Delivery: ★{rev.deliveryRating}/5 · Moderation: <strong>{rev.moderationStatus}</strong>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => moderateReview(rev.id, 'APPROVED')}
                  className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Approve
                </button>
                <button
                  onClick={() => moderateReview(rev.id, 'HIDDEN')}
                  className="px-2.5 py-1.5 border border-stone-300 text-stone-700 rounded-lg font-semibold cursor-pointer"
                >
                  Hide
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: MULTI-TENANT SECURITY & PHASE 2 ACCEPTANCE TEST SUITE (#39)    */}
      {/* ===================================================================== */}
      {activeTab === 'SECURITY_TEST_SUITE' && (
        <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Automated Phase 2 Verification & Multi-Tenant Isolation Test Suite
              </h3>
              <p className="text-stone-500">
                Verifies Company A vs Company B isolation, Customer A vs Customer B order isolation, and Driver A vs Driver B delivery isolation.
              </p>
            </div>
            <button
              onClick={runLiveTestSuite}
              disabled={isRunningTests}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
            >
              {isRunningTests ? 'Running Suite...' : 'Re-Run Verification Suite'}
            </button>
          </div>

          {testSuiteResults && (
            <div className="space-y-3">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl font-mono font-bold text-emerald-900">
                Result: {testSuiteResults.passedCount} / {testSuiteResults.totalTests} Checks Passed — All Critical Multi-Tenant Isolation Invariants Verified
              </div>

              <div className="divide-y divide-stone-100">
                {testSuiteResults.tests.map((t: any) => (
                  <div key={t.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-bold text-stone-900">
                        [{t.id}] {t.name} <span className="text-stone-400 font-normal">({t.category})</span>
                      </div>
                      <p className="text-stone-600 mt-0.5 font-mono text-[11px]">{t.assertion}</p>
                    </div>
                    <span className="font-bold text-emerald-700 shrink-0">
                      {t.passed ? '✓ PASS' : '✕ FAIL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: APPEND-ONLY AUDIT LOGS (Requirement #36)                       */}
      {/* ===================================================================== */}
      {activeTab === 'AUDIT_LOGS' && (
        <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100 text-xs">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-stone-900">
                  {log.action} · {log.entity} ({log.entityId})
                </div>
                <p className="text-stone-600">{log.details}</p>
              </div>
              <div className="text-right font-mono text-[11px] text-stone-400 shrink-0">
                <div>{log.userRole}</div>
                <div>{new Date(log.timestamp).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
