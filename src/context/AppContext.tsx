import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  UserRole,
  LanguageCode,
  Product,
  InventoryTransaction,
  Warehouse,
  StockTransfer,
  Employee,
  SalesVisit,
  Order,
  Delivery,
  CustomerProductRequest,
  DemandDataPoint,
  AdCampaign,
  AuditLog,
  CartItem,
  DeliveryStatus,
  SupplierProfile,
  CustomerAddress,
  SalesTerritory,
  SalesTarget,
  CommissionRule,
  CommissionRecord,
  BusinessRelationship,
  SupplierOffer,
  ReviewRecord,
  AppNotification,
  NotificationPreference,
  MarketplaceAnalytics,
  SupplierVerificationStatus,
  ProofOfDeliveryMethod,
} from '../types';
import { getTranslation } from '../localization/translations';

interface DashboardStats {
  todaySales: number;
  monthlySales: number;
  ordersCount: number;
  activeProductsCount: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  employeeCount: number;
  monthlySalesTarget: number;
  salesAchievementPercent: number;
  pendingDeliveries: number;
  unfulfilledRequestsCount: number;
  topDemandedHub: string;
  salesTrend: Array<{ day: string; sales: number }>;
  regionalSales: Array<{ region: string; share: number; value: number }>;
}

interface AppContextType {
  currentUser: User | null;
  activeRole: UserRole;
  language: LanguageCode;
  currency: string;
  isOffline: boolean;
  dashboardStats: DashboardStats | null;
  products: Product[];
  warehouses: Warehouse[];
  inventoryTransactions: InventoryTransaction[];
  stockTransfers: StockTransfer[];
  employees: Employee[];
  salesVisits: SalesVisit[];
  orders: Order[];
  deliveries: Delivery[];
  customerRequests: CustomerProductRequest[];
  demandPoints: DemandDataPoint[];
  adCampaigns: AdCampaign[];
  auditLogs: AuditLog[];
  cart: CartItem[];
  isLoading: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
  currentCompany: any;
  company: any;
  setLanguage: (lang: LanguageCode) => void;
  toggleOfflineMode: () => void;
  switchRole: (role: UserRole, companyId?: string) => Promise<void>;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  refreshAllData: () => Promise<void>;
  createProduct: (productData: Partial<Product>) => Promise<boolean>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<boolean>;
  receiveStock: (data: { productId: string; warehouseId: string; quantity: number; unitPrice?: number; batchNumber?: string; notes?: string }) => Promise<boolean>;
  adjustStock: (data: { productId: string; quantityChange: number; type: string; reason: string }) => Promise<boolean>;
  transferStock: (data: { productId: string; fromWarehouseId: string; toWarehouseId: string; quantity: number }) => Promise<boolean>;
  checkInEmployee: (employeeId: string, locationName: string, lat?: number, lng?: number) => Promise<boolean>;
  recordSalesVisit: (visitData: Partial<SalesVisit>) => Promise<boolean>;
  placeOrder: (orderData: { customerName: string; customerPhone: string; deliveryAddress: string; city: string; paymentMethod: string }) => Promise<boolean>;
  updateDeliveryStatus: (deliveryId: string, status: DeliveryStatus, proofNotes?: string) => Promise<boolean>;
  submitProductRequest: (reqData: Partial<CustomerProductRequest>) => Promise<boolean>;
  askAiAssistant: (question: string) => Promise<{ answer: string; source: string }>;
  t: (key: string) => string;

  // Phase 2 State & Operations
  supplierProfiles: SupplierProfile[];
  customerAddresses: CustomerAddress[];
  salesTerritories: SalesTerritory[];
  salesTargets: SalesTarget[];
  commissionRules: CommissionRule[];
  commissionRecords: CommissionRecord[];
  businessRelationships: BusinessRelationship[];
  supplierOffers: SupplierOffer[];
  reviews: ReviewRecord[];
  notifications: AppNotification[];
  notificationPreferences: NotificationPreference | null;
  marketplaceAnalytics: MarketplaceAnalytics | null;
  offlineVisitQueue: any[];
  userGpsLocation: { latitude: number; longitude: number; city: string; permissionGranted: boolean };
  requestUserGpsLocation: (cityOverride?: string) => void;
  startSalesVisit: (data: any) => Promise<SalesVisit | null>;
  endSalesVisit: (visitId: string, data: any) => Promise<boolean>;
  reviewGpsFlag: (visitId: string, reviewStatus: 'CLEARED' | 'CONFIRMED_ISSUE') => Promise<boolean>;
  syncOfflineQueue: () => Promise<{ syncedCount: number; skippedDuplicatesCount: number }>;
  assignTerritory: (data: any) => Promise<boolean>;
  updateSalesTarget: (employeeId: string, monthlyTarget: number) => Promise<boolean>;
  createCommissionRule: (data: Partial<CommissionRule>) => Promise<boolean>;
  createBusinessRelationship: (data: any) => Promise<boolean>;
  placeB2BOrder: (data: any) => Promise<{ ok: boolean; error?: string; order?: Order }>;
  cancelOrderWithRules: (orderId: string, reason: string) => Promise<{ ok: boolean; outcome?: string; message?: string }>;
  smartAssignDriver: (deliveryId: string) => Promise<any>;
  submitProofOfDelivery: (deliveryId: string, data: { methodsUsed: ProofOfDeliveryMethod[]; otpCode?: string; signatureData?: string; photoUploaded?: boolean; recipientName?: string; notes?: string }) => Promise<{ ok: boolean; error?: string }>;
  submitSupplierOffer: (requestId: string, data: any) => Promise<boolean>;
  acceptSupplierOffer: (requestId: string, offerId: string) => Promise<boolean>;
  addCustomerAddress: (data: Partial<CustomerAddress>) => Promise<boolean>;
  deleteCustomerAddress: (id: string) => Promise<boolean>;
  submitReview: (data: any) => Promise<{ ok: boolean; error?: string }>;
  moderateReview: (reviewId: string, moderationStatus: 'APPROVED' | 'FLAGGED' | 'HIDDEN') => Promise<boolean>;
  verifySupplierBusiness: (companyId: string, status: SupplierVerificationStatus, reason?: string) => Promise<boolean>;
  markNotificationRead: (notifId: string) => Promise<void>;
  updateNotificationPreferences: (prefs: Partial<NotificationPreference>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'Addis Ababa': { lat: 8.9954, lng: 38.7889 },
  Adama: { lat: 8.5414, lng: 39.2689 },
  Hawassa: { lat: 7.0504, lng: 38.4764 },
  'Dire Dawa': { lat: 9.6009, lng: 41.8501 },
  Bishoftu: { lat: 8.7523, lng: 38.9785 },
  'Bahir Dar': { lat: 11.5936, lng: 37.3908 },
  Mekelle: { lat: 13.4967, lng: 39.4753 },
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRole] = useState<UserRole>('COMPANY_ADMIN');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [currency] = useState<string>('ETB');
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [inventoryTransactions, setInventoryTransactions] = useState<InventoryTransaction[]>([]);
  const [stockTransfers, setStockTransfers] = useState<StockTransfer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [salesVisits, setSalesVisits] = useState<SalesVisit[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [customerRequests, setCustomerRequests] = useState<CustomerProductRequest[]>([]);
  const [demandPoints, setDemandPoints] = useState<DemandDataPoint[]>([]);
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Phase 2 Extended State
  const [supplierProfiles, setSupplierProfiles] = useState<SupplierProfile[]>([]);
  const [customerAddresses, setCustomerAddresses] = useState<CustomerAddress[]>([]);
  const [salesTerritories, setSalesTerritories] = useState<SalesTerritory[]>([]);
  const [salesTargets, setSalesTargets] = useState<SalesTarget[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [commissionRecords, setCommissionRecords] = useState<CommissionRecord[]>([]);
  const [businessRelationships, setBusinessRelationships] = useState<BusinessRelationship[]>([]);
  const [supplierOffers, setSupplierOffers] = useState<SupplierOffer[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreference | null>(null);
  const [marketplaceAnalytics, setMarketplaceAnalytics] = useState<MarketplaceAnalytics | null>(null);
  const [offlineVisitQueue, setOfflineVisitQueue] = useState<any[]>([]);
  const [userGpsLocation, setUserGpsLocation] = useState({
    latitude: 8.9954,
    longitude: 38.7889,
    city: 'Addis Ababa',
    permissionGranted: true,
  });

  const t = (key: string): string => getTranslation(key, language);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('nur_lang', lang);
  };

  const requestUserGpsLocation = (cityOverride?: string) => {
    if (cityOverride && CITY_COORDINATES[cityOverride]) {
      setUserGpsLocation({
        latitude: CITY_COORDINATES[cityOverride].lat,
        longitude: CITY_COORDINATES[cityOverride].lng,
        city: cityOverride,
        permissionGranted: true,
      });
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserGpsLocation({
            latitude: Number(pos.coords.latitude.toFixed(4)),
            longitude: Number(pos.coords.longitude.toFixed(4)),
            city: 'Current GPS Coordinates',
            permissionGranted: true,
          });
        },
        () => {
          setUserGpsLocation({
            latitude: 8.9954,
            longitude: 38.7889,
            city: 'Addis Ababa (Bole)',
            permissionGranted: true,
          });
        }
      );
    }
  };

  const refreshAllData = async () => {
    try {
      setIsLoading(true);
      const [
        userRes,
        statsRes,
        productsRes,
        whRes,
        invRes,
        transfersRes,
        empRes,
        visitsRes,
        ordersRes,
        delivRes,
        requestsRes,
        demandRes,
        adsRes,
        logsRes,
        suppliersRes,
        addrsRes,
        territoriesRes,
        targetsRes,
        commRes,
        relRes,
        offersRes,
        reviewsRes,
        notifsRes,
        mktAnalyticsRes,
      ] = await Promise.all([
        fetch('/api/auth/current-user').then((r) => r.json()),
        fetch('/api/stats/dashboard').then((r) => r.json()),
        fetch('/api/products').then((r) => r.json()),
        fetch('/api/warehouses').then((r) => r.json()),
        fetch('/api/inventory').then((r) => r.json()),
        fetch('/api/stock-transfers').then((r) => r.json()),
        fetch('/api/employees').then((r) => r.json()),
        fetch('/api/sales-visits').then((r) => r.json()),
        fetch('/api/orders').then((r) => r.json()),
        fetch('/api/deliveries').then((r) => r.json()),
        fetch('/api/customer-requests').then((r) => r.json()),
        fetch('/api/demand/heatmap').then((r) => r.json()),
        fetch('/api/advertisements').then((r) => r.json()),
        fetch('/api/audit-logs').then((r) => r.json()),
        fetch('/api/marketplace/suppliers?includeAll=true').then((r) => r.json()),
        fetch('/api/customer-addresses').then((r) => r.json()),
        fetch('/api/sales-territories').then((r) => r.json()),
        fetch('/api/sales-targets').then((r) => r.json()),
        fetch('/api/commissions').then((r) => r.json()),
        fetch('/api/network/relationships').then((r) => r.json()),
        fetch('/api/supplier-offers').then((r) => r.json()),
        fetch('/api/reviews').then((r) => r.json()),
        fetch('/api/notifications').then((r) => r.json()),
        fetch('/api/marketplace/analytics').then((r) => r.json()),
      ]);

      setCurrentUser(userRes);
      setDashboardStats(statsRes);
      setProducts(Array.isArray(productsRes) ? productsRes : []);
      setWarehouses(Array.isArray(whRes) ? whRes : []);
      if (invRes && invRes.recentTransactions) {
        setInventoryTransactions(invRes.recentTransactions);
      }
      setStockTransfers(Array.isArray(transfersRes) ? transfersRes : []);
      setEmployees(Array.isArray(empRes) ? empRes : []);
      setSalesVisits(Array.isArray(visitsRes) ? visitsRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      setDeliveries(Array.isArray(delivRes) ? delivRes : []);
      setCustomerRequests(Array.isArray(requestsRes) ? requestsRes : []);
      setDemandPoints(Array.isArray(demandRes) ? demandRes : []);
      setAdCampaigns(Array.isArray(adsRes) ? adsRes : []);
      setAuditLogs(Array.isArray(logsRes) ? logsRes : []);

      setSupplierProfiles(Array.isArray(suppliersRes) ? suppliersRes : []);
      setCustomerAddresses(Array.isArray(addrsRes) ? addrsRes : []);
      setSalesTerritories(Array.isArray(territoriesRes) ? territoriesRes : []);
      setSalesTargets(Array.isArray(targetsRes) ? targetsRes : []);
      if (commRes) {
        setCommissionRules(Array.isArray(commRes.rules) ? commRes.rules : []);
        setCommissionRecords(Array.isArray(commRes.records) ? commRes.records : []);
      }
      setBusinessRelationships(Array.isArray(relRes) ? relRes : []);
      setSupplierOffers(Array.isArray(offersRes) ? offersRes : []);
      setReviews(Array.isArray(reviewsRes) ? reviewsRes : []);
      if (notifsRes) {
        setNotifications(Array.isArray(notifsRes.notifications) ? notifsRes.notifications : []);
        setNotificationPreferences(notifsRes.preferences || null);
      }
      setMarketplaceAnalytics(mktAnalyticsRes || null);
    } catch (err) {
      console.error('Error fetching NUR platform data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('nur_lang') as LanguageCode;
    if (savedLang) setLanguageState(savedLang);
    refreshAllData();
  }, []);

  const syncOfflineQueue = async () => {
    if (offlineVisitQueue.length === 0) return { syncedCount: 0, skippedDuplicatesCount: 0 };
    try {
      const res = await fetch('/api/sales-visits/sync-offline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queue: offlineVisitQueue }),
      });
      const data = await res.json();
      setOfflineVisitQueue([]);
      await refreshAllData();
      return {
        syncedCount: data.syncedCount || 0,
        skippedDuplicatesCount: data.skippedDuplicatesCount || 0,
      };
    } catch {
      return { syncedCount: 0, skippedDuplicatesCount: 0 };
    }
  };

  const toggleOfflineMode = () => {
    setIsOffline((prev) => {
      const next = !prev;
      if (!next && offlineVisitQueue.length > 0) {
        setTimeout(() => {
          syncOfflineQueue();
        }, 200);
      }
      return next;
    });
  };

  const switchRole = async (newRole: UserRole, companyId?: string) => {
    setActiveRole(newRole);
    try {
      await fetch('/api/auth/switch-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole, companyId }),
      });
      await refreshAllData();
      // Route user to the dedicated experience for their role automatically if appropriate
      if (newRole === 'CUSTOMER') setActiveTab('marketplace');
      else if (newRole === 'SALES_REP') setActiveTab('sales_rep');
      else if (newRole === 'DRIVER') setActiveTab('driver_app');
      else if (newRole === 'SUPER_ADMIN') setActiveTab('marketplace_admin');
    } catch (err) {
      console.error('Failed to switch role:', err);
    }
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  // Phase 1 Mutations
  const createProduct = async (productData: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const receiveStock = async (data: {
    productId: string;
    warehouseId: string;
    quantity: number;
    unitPrice?: number;
    batchNumber?: string;
    notes?: string;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/inventory/receive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const adjustStock = async (data: {
    productId: string;
    quantityChange: number;
    type: string;
    reason: string;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const transferStock = async (data: {
    productId: string;
    fromWarehouseId: string;
    toWarehouseId: string;
    quantity: number;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/stock-transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const checkInEmployee = async (
    employeeId: string,
    locationName: string,
    lat?: number,
    lng?: number
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/employees/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, locationName, latitude: lat, longitude: lng }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const recordSalesVisit = async (visitData: Partial<SalesVisit>): Promise<boolean> => {
    const opId = visitData.operationId || `op_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    if (isOffline) {
      setOfflineVisitQueue((prev) => [
        ...prev,
        {
          ...visitData,
          operationId: opId,
          timestamp: new Date().toISOString(),
        },
      ]);
      return true;
    }
    try {
      const res = await fetch('/api/sales-visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...visitData, operationId: opId }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const placeOrder = async (orderData: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    city: string;
    paymentMethod: string;
  }): Promise<boolean> => {
    try {
      const itemsPayload = cart.map((c) => ({
        productId: c.product.id,
        quantity: c.quantity,
      }));
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...orderData, items: itemsPayload }),
      });
      if (res.ok) {
        clearCart();
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const updateDeliveryStatus = async (
    deliveryId: string,
    status: DeliveryStatus,
    proofNotes?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/deliveries/${deliveryId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, proofNotes }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const submitProductRequest = async (
    reqData: Partial<CustomerProductRequest>
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/customer-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqData),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const askAiAssistant = async (
    question: string
  ): Promise<{ answer: string; source: string }> => {
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      return {
        answer: data.answer || 'Analysis complete.',
        source: data.source || 'NUR AI Engine',
      };
    } catch {
      return {
        answer: 'Failed to connect to AI engine. Please verify network.',
        source: 'Error',
      };
    }
  };

  // Phase 2 Mutations
  const startSalesVisit = async (data: any): Promise<SalesVisit | null> => {
    const operationId = data.operationId || `op_${Date.now()}`;
    if (isOffline) {
      const offlineVisit: any = {
        id: `vst_local_${Date.now()}`,
        operationId,
        status: 'ACTIVE',
        startedAt: new Date().toISOString(),
        timestamp: new Date().toISOString(),
        ...data,
        location: {
          latitude: data.latitude || 8.9954,
          longitude: data.longitude || 38.7889,
          city: data.city || 'Addis Ababa',
          region: 'Addis Ababa',
          country: 'Ethiopia',
          address: data.address || 'Offline Site',
        },
        isGpsVerified: true,
      };
      setOfflineVisitQueue((prev) => [...prev, offlineVisit]);
      return offlineVisit;
    }
    try {
      const res = await fetch('/api/sales-visits/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, operationId }),
      });
      if (res.ok) {
        const created = await res.json();
        await refreshAllData();
        return created;
      }
      return null;
    } catch {
      return null;
    }
  };

  const endSalesVisit = async (visitId: string, data: any): Promise<boolean> => {
    try {
      const res = await fetch(`/api/sales-visits/${visitId}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const reviewGpsFlag = async (
    visitId: string,
    reviewStatus: 'CLEARED' | 'CONFIRMED_ISSUE'
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/sales-visits/${visitId}/review-gps`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewStatus }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const assignTerritory = async (data: any): Promise<boolean> => {
    try {
      const res = await fetch('/api/sales-territories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const updateSalesTarget = async (employeeId: string, monthlyTarget: number): Promise<boolean> => {
    try {
      const res = await fetch('/api/sales-targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, monthlyTarget }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const createCommissionRule = async (data: Partial<CommissionRule>): Promise<boolean> => {
    try {
      const res = await fetch('/api/commission-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const createBusinessRelationship = async (data: any): Promise<boolean> => {
    try {
      const res = await fetch('/api/network/relationships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const placeB2BOrder = async (
    data: any
  ): Promise<{ ok: boolean; error?: string; order?: Order }> => {
    try {
      const res = await fetch('/api/orders/b2b', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        return { ok: false, error: json.error || 'B2B Order validation failed' };
      }
      await refreshAllData();
      return { ok: true, order: json.order };
    } catch {
      return { ok: false, error: 'Network error' };
    }
  };

  const cancelOrderWithRules = async (
    orderId: string,
    reason: string
  ): Promise<{ ok: boolean; outcome?: string; message?: string }> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, actorRole: activeRole }),
      });
      const json = await res.json();
      if (res.ok) {
        await refreshAllData();
        return { ok: true, outcome: json.outcome, message: json.message };
      }
      return { ok: false, message: json.error };
    } catch {
      return { ok: false, message: 'Failed to process order cancellation' };
    }
  };

  const smartAssignDriver = async (deliveryId: string): Promise<any> => {
    try {
      const res = await fetch(`/api/deliveries/${deliveryId}/smart-assign`, {
        method: 'POST',
      });
      if (res.ok) {
        const json = await res.json();
        await refreshAllData();
        return json;
      }
      return null;
    } catch {
      return null;
    }
  };

  const submitProofOfDelivery = async (
    deliveryId: string,
    data: {
      methodsUsed: ProofOfDeliveryMethod[];
      otpCode?: string;
      signatureData?: string;
      photoUploaded?: boolean;
      recipientName?: string;
      notes?: string;
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/deliveries/${deliveryId}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        return { ok: false, error: json.error || 'POD verification failed' };
      }
      await refreshAllData();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error submitting Proof of Delivery' };
    }
  };

  const submitSupplierOffer = async (requestId: string, data: any): Promise<boolean> => {
    try {
      const res = await fetch(`/api/customer-requests/${requestId}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const acceptSupplierOffer = async (requestId: string, offerId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/customer-requests/${requestId}/accept-offer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerId }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const addCustomerAddress = async (data: Partial<CustomerAddress>): Promise<boolean> => {
    try {
      const res = await fetch('/api/customer-addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const deleteCustomerAddress = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/customer-addresses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const submitReview = async (data: any): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        return { ok: false, error: json.error || 'Failed to submit review' };
      }
      await refreshAllData();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error' };
    }
  };

  const moderateReview = async (
    reviewId: string,
    moderationStatus: 'APPROVED' | 'FLAGGED' | 'HIDDEN'
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}/moderate`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moderationStatus }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const verifySupplierBusiness = async (
    companyId: string,
    status: SupplierVerificationStatus,
    reason?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/admin/suppliers/${companyId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reason }),
      });
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const markNotificationRead = async (notifId: string) => {
    await fetch(`/api/notifications/${notifId}/read`, { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)));
  };

  const updateNotificationPreferences = async (prefs: Partial<NotificationPreference>) => {
    const res = await fetch('/api/notification-preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prefs),
    });
    if (res.ok) {
      const updated = await res.json();
      setNotificationPreferences(updated);
    }
  };

  const companyMeta = {
    id: currentUser?.companyId || 'comp_mfg_01',
    name: currentUser?.companyName || 'Muger Cement & Industrial Works',
    tin: '0049281920',
    registrationNumber: 'ETH-MIM-2018-9941',
    businessType: currentUser?.companyType || 'MANUFACTURER',
    city: 'Addis Ababa',
    address: 'Bole Subcity, Woreda 03, House 412',
    phone: '+251 11 662 8899',
    email: 'sales@mugercement.et',
    subscriptionTier: 'ENTERPRISE',
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activeRole,
        language,
        currency,
        isOffline,
        dashboardStats,
        products,
        warehouses,
        inventoryTransactions,
        stockTransfers,
        employees,
        salesVisits,
        orders,
        deliveries,
        customerRequests,
        demandPoints,
        adCampaigns,
        auditLogs,
        cart,
        isLoading,
        activeTab,
        setActiveTab,
        currentView: activeTab,
        setCurrentView: setActiveTab,
        currentCompany: companyMeta,
        company: companyMeta,
        setLanguage,
        toggleOfflineMode,
        switchRole,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        refreshAllData,
        createProduct,
        updateProduct,
        receiveStock,
        adjustStock,
        transferStock,
        checkInEmployee,
        recordSalesVisit,
        placeOrder,
        updateDeliveryStatus,
        submitProductRequest,
        askAiAssistant,
        t,
        supplierProfiles,
        customerAddresses,
        salesTerritories,
        salesTargets,
        commissionRules,
        commissionRecords,
        businessRelationships,
        supplierOffers,
        reviews,
        notifications,
        notificationPreferences,
        marketplaceAnalytics,
        offlineVisitQueue,
        userGpsLocation,
        requestUserGpsLocation,
        startSalesVisit,
        endSalesVisit,
        reviewGpsFlag,
        syncOfflineQueue,
        assignTerritory,
        updateSalesTarget,
        createCommissionRule,
        createBusinessRelationship,
        placeB2BOrder,
        cancelOrderWithRules,
        smartAssignDriver,
        submitProofOfDelivery,
        submitSupplierOffer,
        acceptSupplierOffer,
        addCustomerAddress,
        deleteCustomerAddress,
        submitReview,
        moderateReview,
        verifySupplierBusiness,
        markNotificationRead,
        updateNotificationPreferences,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
