import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AdCampaign } from '../../types';
import {
  Megaphone,
  Plus,
  Eye,
  MousePointerClick,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Sparkles,
  BarChart,
  ArrowRight,
} from 'lucide-react';

export const AdCampaignsView: React.FC = () => {
  const { adCampaigns, products, currency, t } = useApp();

  const [campaignsList, setCampaignsList] = useState<AdCampaign[]>(adCampaigns);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Campaign Form
  const [campaignTitle, setCampaignTitle] = useState('Central Region Wholesale Blast');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [dailyBudget, setDailyBudget] = useState(2500);
  const [model, setModel] = useState<'CPC' | 'CPD'>('CPC');
  const [targetCategory, setTargetCategory] = useState('Construction');

  const totalSpent = campaignsList.reduce((acc, c) => acc + (c.totalSpent || c.spentEtb || 0), 0);
  const totalImpressions = campaignsList.reduce((acc, c) => acc + c.impressions, 0);
  const totalClicks = campaignsList.reduce((acc, c) => acc + c.clicks, 0);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === selectedProductId) || products[0];

    const newCamp: AdCampaign = {
      id: `CAMP-${Date.now()}`,
      companyId: 'comp-eth-1',
      title: campaignTitle,
      type: 'SPONSORED_PRODUCT',
      productId: prod.id,
      productName: prod.name,
      dailyBudget,
      totalSpent: 0,
      impressions: 120,
      clicks: 14,
      conversions: 2,
      pricingModel: model,
      status: 'ACTIVE',
      targetCategory,
      startDate: new Date().toISOString(),
    };

    setCampaignsList([newCamp, ...campaignsList]);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Commercial Advertising & Promoted Products
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage sponsored marketplace listings, top banner placements, and track campaign ROI
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Launch Promotion Campaign</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <span className="text-xs font-semibold text-stone-500">Total Ad Spend</span>
          <p className="text-xl font-extrabold text-stone-900 mt-1">
            {totalSpent.toLocaleString()} <span className="text-xs font-normal text-stone-500">{currency}</span>
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Across all active campaigns</p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <span className="text-xs font-semibold text-stone-500">Impressions Delivered</span>
          <p className="text-xl font-extrabold text-stone-900 mt-1">
            {totalImpressions.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Verified buyer views</p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <span className="text-xs font-semibold text-stone-500">Clicks Generated</span>
          <p className="text-xl font-extrabold text-stone-900 mt-1">
            {totalClicks.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">
            CTR: {totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : 0}%
          </p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
          <span className="text-xs font-semibold text-stone-500">Commercial Conversions</span>
          <p className="text-xl font-extrabold text-emerald-700 mt-1">
            +{campaignsList.reduce((acc, c) => acc + (c.conversions || c.orders || 0), 0)} orders
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Wholesale checkouts attributed</p>
        </div>
      </div>

      {/* Active Campaigns Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-900">Live Campaigns Roster</h2>
          <span className="text-xs text-stone-500">{campaignsList.length} campaigns</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
              <tr>
                <th className="p-3.5">Campaign Name</th>
                <th className="p-3.5">Promoted Product</th>
                <th className="p-3.5">Pricing Model</th>
                <th className="p-3.5">Daily Budget</th>
                <th className="p-3.5">Impressions</th>
                <th className="p-3.5">Clicks</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {campaignsList.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50/60">
                  <td className="p-3.5 font-bold text-stone-900">{c.title || c.productName}</td>
                  <td className="p-3.5 text-stone-800">{c.productName}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-700">
                      {c.pricingModel || 'CPC'}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-stone-800">
                    {(c.dailyBudget || c.budgetEtb || 1000).toLocaleString()} {currency}/day
                  </td>
                  <td className="p-3.5 text-stone-600 font-mono">{c.impressions.toLocaleString()}</td>
                  <td className="p-3.5 text-stone-600 font-mono">{c.clicks.toLocaleString()}</td>
                  <td className="p-3.5 font-bold text-emerald-800">+{c.conversions || c.orders || 0}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">Create Advertising Campaign</h2>
            <p className="text-xs text-stone-500 mb-4">
              Boost search rankings and place featured hero banners across verified marketplace buyers
            </p>

            <form onSubmit={handleCreateCampaign} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Select Product to Promote</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Pricing Model</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value as any)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="CPC">Cost Per Click (CPC)</option>
                    <option value="CPD">Cost Per Day (CPD)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Daily Budget ({currency})</label>
                  <input
                    type="number"
                    min="500"
                    required
                    value={dailyBudget}
                    onChange={(e) => setDailyBudget(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
