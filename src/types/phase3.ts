/**
 * NUR Sales & Distribution Intelligence Platform
 * PHASE 3 READINESS INTERFACES (Requirement #42)
 *
 * Clean, strongly-typed contracts prepared so Phase 3 (Advanced AI Demand Forecasting,
 * Predictive Inventory, Geo-Spatial Heatmaps, and Complex AI Recommendations) can plug in
 * without modifying Phase 1 or Phase 2 domain models.
 */

import { ProductCategory, GeoLocation } from './index';

export interface HistoricalSalesSeriesPoint {
  date: string;
  productId: string;
  companyId: string;
  region: string;
  unitsSold: number;
  unitPriceEtb: number;
}

export interface ForecastResultOrInsufficient {
  hasSufficientHistoricalData: boolean;
  minimumDataPointsRequired: number;
  actualDataPointsAvailable: number;
  message: string; // Must return "Insufficient data for reliable forecast." when data is insufficient
  forecast?: {
    horizonDays: 7 | 30 | 90;
    predictedUnits: number;
    confidenceIntervalLow: number;
    confidenceIntervalHigh: number;
    seasonalityFactor: number;
  };
}

export interface IDemandForecastingEngine {
  evaluateHistoricalReadiness(productId: string, companyId: string): Promise<ForecastResultOrInsufficient>;
  generateTimeSeriesForecast(
    series: HistoricalSalesSeriesPoint[],
    horizonDays: 7 | 30 | 90
  ): Promise<ForecastResultOrInsufficient>;
}

export interface IDemandHeatmapProvider {
  getRegionalDemandClusters(params: {
    category?: ProductCategory;
    region?: string;
    timeWindowDays: number;
  }): Promise<
    Array<{
      location: GeoLocation;
      searchCount: number;
      unfulfilledRequestCount: number;
      completedOrderCount: number;
    }>
  >;
}

export interface IPredictiveInventoryService {
  computeSafetyStockAndReorderPoint(params: {
    productId: string;
    warehouseId: string;
    leadTimeDays: number;
    dailyUsageHistory: number[];
  }): Promise<{
    hasSufficientData: boolean;
    safetyStockUnits: number | null;
    reorderTriggerUnits: number | null;
    statusMessage: string;
  }>;
}

export interface IAIRecommendationEngine {
  getCrossSellProducts(productId: string, buyerCompanyId?: string): Promise<string[]>;
  getOptimalTerritoryRouting(employeeId: string, targetLocations: GeoLocation[]): Promise<GeoLocation[]>;
}
