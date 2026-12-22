import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { DemandDataPoint, DemandForecast } from '../../types';
import {
  TrendingUp,
  MapPin,
  Sparkles,
  Calendar,
  AlertTriangle,
  Compass,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Search,
} from 'lucide-react';

export const DemandAiView: React.FC = () => {
  const { demandPoints, products, orders, currency, t } = useApp();

  const [selectedProduct, setSelectedProduct] = useState(products[0]?.id || '');
  const [forecastHorizon, setForecastHorizon] = useState<'7' | '30' | '90'>('30');
  const [forecast, setForecast] = useState<DemandForecast | null>(null);
  const [isLoadingForecast, setIsLoadingForecast] = useState(false);
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('ALL');

  const productHistoricalOrders = orders.filter(
    (o) =>
      (o.orderStatus === 'DELIVERED' || o.orderStatus === 'CONFIRMED' || o.orderStatus === 'ON_THE_WAY') &&
      o.items.some((item) => item.productId === selectedProduct)
  );
  const hasSufficientHistoricalData = productHistoricalOrders.length >= 2;

  const fetchForecast = async () => {
    setIsLoadingForecast(true);
    try {
      const res = await fetch(`/api/demand/forecast?productId=${selectedProduct}&horizon=${forecastHorizon}`);
      const data = await res.json();
      setForecast(data);
    } catch (err) {
      console.error('Forecast fetch failed:', err);
    } finally {
      setIsLoadingForecast(false);
    }
  };

  useEffect(() => {
    if (selectedProduct) {
      fetchForecast();
    }
  }, [selectedProduct, forecastHorizon]);

  const filteredPoints = demandPoints.filter(
    (p) => selectedRegionFilter === 'ALL' || p.region.includes(selectedRegionFilter)
  );

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
              Demand Heatmap & AI Predictive Intelligence
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-100 text-purple-800 rounded border border-purple-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-600" />
              Gemini 3.8 Flash
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Real-time geospatial consumption telemetry, search index demand, and stockout probability models
          </p>
        </div>

        {/* Forecast Horizon Switcher */}
        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
          {(['7', '30', '90'] as const).map((h) => (
            <button
              key={h}
              onClick={() => setForecastHorizon(h)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                forecastHorizon === h
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {h} Days Horizon
            </button>
          ))}
        </div>
      </div>

      {/* AI Forecasting Card (Section 15) */}
      <div className="p-6 bg-linear-to-br from-stone-900 via-stone-850 to-purple-950 text-white rounded-2xl border border-stone-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-bold text-white">
              AI Demand Projection & Stockout Early Warning
            </h2>
          </div>

          {/* Product Selector */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-stone-400 font-medium">Model Target:</label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-stone-800 text-white border border-stone-700 focus:outline-hidden"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!hasSufficientHistoricalData ? (
          <div className="p-5 bg-stone-800/90 rounded-xl border border-amber-500/40 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-300">
                Not enough historical sales data for prediction yet.
              </p>
              <p className="text-xs text-stone-300 mt-1">
                In accordance with Phase 2 data integrity rules, predictions are suppressed until at least 2 verified historical orders exist for the selected SKU ({productHistoricalOrders.length} recorded so far). Select a high-volume SKU or complete additional orders to unlock projections.
              </p>
            </div>
          </div>
        ) : isLoadingForecast ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-purple-300">
            <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
            <span>Generating Gemini AI run-rate projection...</span>
          </div>
        ) : forecast ? (
          <div className="space-y-4">
            
            {/* KPI Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700/60">
                <span className="text-[10px] text-stone-400 font-semibold uppercase">Predicted Demand</span>
                <p className="text-lg font-extrabold text-white mt-0.5">
                  {forecast.predictedDemandUnits.toLocaleString()} <span className="text-xs font-normal text-stone-400">units</span>
                </p>
                <span className="text-[10px] text-purple-300">Next {forecast.horizonDays} days window</span>
              </div>

              <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700/60">
                <span className="text-[10px] text-stone-400 font-semibold uppercase">Current Depot Stock</span>
                <p className="text-lg font-extrabold text-white mt-0.5">
                  {forecast.currentStockUnits.toLocaleString()} <span className="text-xs font-normal text-stone-400">units</span>
                </p>
                <span className="text-[10px] text-stone-400">Aggregated warehouses</span>
              </div>

              <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700/60">
                <span className="text-[10px] text-stone-400 font-semibold uppercase">Days Until Stockout</span>
                <p className={`text-lg font-extrabold mt-0.5 ${forecast.projectedStockoutDays < 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {forecast.projectedStockoutDays} <span className="text-xs font-normal text-stone-300">days</span>
                </p>
                <span className="text-[10px] text-stone-400">At current consumption</span>
              </div>

              <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700/60">
                <span className="text-[10px] text-stone-400 font-semibold uppercase">Recommended Reorder</span>
                <p className="text-lg font-extrabold text-emerald-400 mt-0.5">
                  +{forecast.recommendedReorderQty.toLocaleString()} <span className="text-xs font-normal text-stone-300">units</span>
                </p>
                <span className="text-[10px] text-emerald-300">Confidence: {forecast.confidenceScore}%</span>
              </div>
            </div>

            {/* Qualitative Reasoning */}
            <div className="p-3.5 bg-purple-950/60 rounded-xl border border-purple-800/50 text-xs text-purple-200 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Gemini Executive Forecasting Rationale:</span>
                <p className="mt-0.5 text-stone-300 leading-relaxed">{forecast.keyInsights}</p>
              </div>
            </div>

          </div>
        ) : null}
      </div>

      {/* Geospatial Demand Heatmap & Regional Corridor Table (Section 14) */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-stone-900">
              Geospatial Demand Heatmap & Logistics Nodes (Ethiopia)
            </h2>
            <p className="text-xs text-stone-500">
              Aggregating live buyer search queries, RFQs, and order volumes by city
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            {['ALL', 'Addis Ababa', 'Oromia', 'Sidama', 'Dire Dawa', 'Amhara', 'Tigray'].map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRegionFilter(r)}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors ${
                  selectedRegionFilter === r
                    ? 'bg-stone-900 text-white font-bold'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Heatmap Visual Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPoints.map((dp) => {
            const isHigh = dp.demandLevel === 'HIGH';
            const isMed = dp.demandLevel === 'MEDIUM';

            return (
              <div
                key={dp.id}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 hover:bg-white hover:shadow-xs transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-stone-400" />
                    <span className="font-bold text-xs text-stone-900">{dp.city}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      isHigh
                        ? 'bg-red-100 text-red-800'
                        : isMed
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {dp.demandLevel} DEMAND
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-stone-500 font-medium">Top Demanded Commodity:</span>
                  <p className="text-xs font-bold text-stone-800">{dp.productName}</p>
                </div>

                {/* Score Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-500">Demand Intensity Score</span>
                    <span className="font-extrabold text-stone-900">{dp.demandScore}/100</span>
                  </div>
                  <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isHigh ? 'bg-red-600' : isMed ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${dp.demandScore}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1 pt-2 border-t border-stone-200 text-[10px] text-stone-600">
                  <div>
                    <span className="text-stone-400 block">Searches</span>
                    <span className="font-bold text-stone-800">{dp.searchVolume}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Orders</span>
                    <span className="font-bold text-stone-800">{dp.orderVolume}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Deficit</span>
                    <span className="font-bold text-red-700">-{dp.stockDeficitUnits} u</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
