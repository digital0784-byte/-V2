/**
 * NUR Sales & Distribution Intelligence Platform
 * Global Types & Domain Definitions (Phase 1 + Phase 2 Extended)
 */

export type UserRole =
  | 'SUPER_ADMIN'
  | 'COMPANY_ADMIN'
  | 'MANUFACTURER'
  | 'IMPORTER'
  | 'DISTRIBUTOR'
  | 'WHOLESALER'
  | 'RETAILER'
  | 'SALES_MANAGER'
  | 'SALES_REP'
  | 'WAREHOUSE_MANAGER'
  | 'WAREHOUSE_EMPLOYEE'
  | 'HR_MANAGER'
  | 'FINANCE_MANAGER'
  | 'DRIVER'
  | 'CUSTOMER';

export type LanguageCode = 'en' | 'am' | 'om' | 'ti' | 'so';

export type BusinessType =
  | 'MANUFACTURER'
  | 'IMPORTER'
  | 'DISTRIBUTOR'
  | 'WHOLESALER'
  | 'RETAILER'
  | 'LOGISTICS_PROVIDER';

export type SupplierVerificationStatus =
  | 'PENDING'
  | 'VERIFIED'
  | 'REJECTED'
  | 'SUSPENDED';

export type ProductCategory =
  | 'Food'
  | 'Beverage'
  | 'Construction'
  | 'Electronics'
  | 'Household'
  | 'Agriculture'
  | 'Cosmetics'
  | 'Pharmaceuticals';

export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK' | 'ARCHIVED';

export type InventoryTxType =
  | 'STOCK_RECEIVED'
  | 'STOCK_SOLD'
  | 'STOCK_TRANSFERRED'
  | 'STOCK_RETURNED'
  | 'STOCK_DAMAGED'
  | 'STOCK_ADJUSTED';

export type TransferStatus = 'REQUESTED' | 'APPROVED' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'PREPARING'
  | 'PROCESSING'
  | 'READY'
  | 'READY_FOR_PICKUP'
  | 'PICKED_UP'
  | 'ON_THE_WAY'
  | 'IN_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'RETURNED';

export type DeliveryStatus =
  | 'PLACED'
  | 'PENDING'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'PICKED_UP'
  | 'ON_THE_WAY'
  | 'ARRIVED'
  | 'DELIVERED'
  | 'FAILED'
  | 'CANCELLED'
  | 'RETURNED';

export type PaymentMethod = 'TELEBIRR' | 'CBE_BIRR' | 'BANK_TRANSFER' | 'CARD' | 'CASH_ON_DELIVERY';

export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'CANCELLED';

export type DemandLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'EMERGING';

export type SubscriptionTier = 'STARTER' | 'BUSINESS' | 'ENTERPRISE';

export type AdType =
  | 'FEATURED_PRODUCT'
  | 'SPONSORED_PRODUCT'
  | 'CATEGORY_PROMOTION'
  | 'LOCATION_BASED'
  | 'BANNER';

export interface GeoLocation {
  latitude: number;
  longitude: number;
  city: string;
  region: string;
  country: string;
  address?: string;
  accuracyMeters?: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  companyId: string;
  companyName: string;
  companyType?: BusinessType;
  avatarUrl?: string;
  preferredLanguage: LanguageCode;
  isActive: boolean;
  assignedTerritory?: string;
  branchId?: string;
  location?: GeoLocation;
}

export interface Company {
  id: string;
  name: string;
  type: BusinessType;
  registrationNumber: string;
  phone: string;
  email: string;
  city: string;
  region: string;
  address?: string;
  category: ProductCategory;
  logoUrl?: string;
  description?: string;
  subscriptionPlan: SubscriptionTier;
  isVerified: boolean;
  verificationStatus?: SupplierVerificationStatus;
  rating?: number;
  completedOrdersCount?: number;
  deliveryAvailable?: boolean;
  location?: GeoLocation;
  commissionRate: number; // percentage
  currency: string;
  createdAt: string;
}

export interface SupplierProfile {
  id: string;
  companyId: string;
  companyName: string;
  logoUrl: string;
  businessType: BusinessType;
  description: string;
  city: string;
  region: string;
  location: GeoLocation;
  rating: number;
  reviewCount: number;
  completedOrdersCount: number;
  deliveryAvailable: boolean;
  contactPhone: string;
  contactEmail: string;
  verificationStatus: SupplierVerificationStatus;
  verifiedAt?: string;
  categories: ProductCategory[];
}

export interface Product {
  id: string;
  companyId: string;
  companyName: string;
  supplierVerified?: boolean;
  supplierType?: BusinessType;
  supplierRating?: number;
  supplierCity?: string;
  supplierLocation?: GeoLocation;
  distanceKm?: number;
  estimatedDeliveryMinutes?: number;
  name: string;
  sku: string;
  barcode: string;
  category: ProductCategory;
  subcategory?: string;
  brand: string;
  description: string;
  unit: string;
  packageSize: string;
  wholesalePrice: number;
  retailPrice: number;
  discountPercent: number;
  taxPercent: number;
  moq: number;
  stockQuantity: number;
  reorderLevel: number;
  warehouseId: string;
  warehouseName: string;
  batchNumber: string;
  expiryDate?: string;
  imageUrl: string;
  status: ProductStatus;
  rating: number;
  reviewCount: number;
  isFeatured?: boolean;
}

export interface InventoryTransaction {
  id: string;
  companyId: string;
  productId: string;
  productName: string;
  sku: string;
  warehouseId: string;
  warehouseName: string;
  type: InventoryTxType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  unitPrice: number;
  userId: string;
  userName: string;
  notes?: string;
  batchNumber?: string;
  timestamp: string;
}

export interface Warehouse {
  id: string;
  companyId: string;
  name: string;
  city: string;
  region: string;
  address: string;
  location: GeoLocation;
  managerName: string;
  managerPhone: string;
  capacityUnits: number;
  currentStockUnits: number;
  utilizationPercent: number;
  branchesCount: number;
}

export interface StockTransfer {
  id: string;
  companyId: string;
  productId: string;
  productName: string;
  fromWarehouseId: string;
  fromWarehouseName: string;
  toWarehouseId: string;
  toWarehouseName: string;
  quantity: number;
  requestedBy: string;
  status: TransferStatus;
  approvedBy?: string;
  trackingNumber: string;
  requestedAt: string;
  receivedAt?: string;
}

export interface Employee {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  department: string;
  employeeId: string;
  assignedBranch: string;
  assignedTerritory: string;
  territories?: string[];
  joiningDate: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
  dailyTarget?: number;
  todaySales?: number;
  weeklyTarget?: number;
  monthlyTarget: number;
  monthlyAchievement: number;
  commissionEarned: number;
  assignedCustomersCount?: number;
  vehicleCapacityKg?: number;
  activeDeliveriesCount?: number;
  lastCheckIn?: {
    time: string;
    location: string;
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
}

export interface GpsFraudFlag {
  isSuspicious: boolean;
  reasons: string[];
  speedKmh?: number;
  accuracyMeters?: number;
  reviewStatus: 'CLEAN' | 'PENDING_MANAGER_REVIEW' | 'CLEARED' | 'CONFIRMED_ISSUE';
}

export interface SalesVisit {
  id: string;
  operationId?: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  status?: 'ACTIVE' | 'COMPLETED' | 'PENDING';
  location: GeoLocation;
  endLocation?: GeoLocation;
  startedAt?: string;
  endedAt?: string;
  purpose: string;
  productsDiscussed: string[];
  orderPlacedId?: string;
  orderTotal?: number;
  notes: string;
  photoUrl?: string;
  timestamp: string;
  isGpsVerified: boolean;
  deviceSessionId?: string;
  gpsFraudCheck?: GpsFraudFlag;
}

export interface SalesTerritory {
  id: string;
  companyId: string;
  name: string;
  city: string;
  zones: string[];
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  monthlyTarget: number;
  achievedSales: number;
  activeCustomersCount: number;
  visitsCompleted: number;
}

export interface SalesTarget {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  territory: string;
  dailyTarget: number;
  todayAchieved: number;
  weeklyTarget: number;
  weeklyAchieved: number;
  monthlyTarget: number;
  monthlyAchieved: number;
  productSpecificTarget?: {
    productId: string;
    productName: string;
    targetUnits: number;
    achievedUnits: number;
  };
}

export interface CommissionRule {
  id: string;
  companyId: string;
  name: string;
  type: 'PERCENTAGE_OF_SALES' | 'FIXED_PER_PRODUCT' | 'CATEGORY_RATE' | 'TARGET_BONUS';
  ratePercent?: number;
  fixedAmountEtb?: number;
  category?: ProductCategory;
  bonusThresholdPercent?: number;
  bonusAmountEtb?: number;
  isActive: boolean;
}

export interface CommissionRecord {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  orderId: string;
  orderTotal: number;
  ruleApplied: string;
  commissionRatePercent: number;
  commissionAmount: number;
  status: 'EARNED' | 'PAID' | 'VOIDED_ORDER_CANCELLED';
  createdAt: string;
}

export interface BusinessRelationship {
  id: string;
  parentCompanyId: string;
  parentCompanyName: string;
  parentType: BusinessType;
  partnerCompanyId: string;
  partnerCompanyName: string;
  partnerType: 'DISTRIBUTOR' | 'WHOLESALER' | 'RETAILER';
  status: 'INVITED' | 'APPROVED' | 'SUSPENDED';
  assignedTerritory: string;
  assignedProducts: string[];
  specialWholesaleDiscountPercent: number;
  creditLimitEtb: number;
  totalOrdersValueEtb: number;
  createdAt: string;
}

export interface CustomerAddress {
  id: string;
  customerId: string;
  label: 'Home' | 'Office' | 'Other' | 'Warehouse';
  city: string;
  region: string;
  streetDescription: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  isB2B?: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  discountAmount?: number;
  taxAmount?: number;
  subtotal: number;
}

export interface OrderTimelineEvent {
  status: string;
  timestamp: string;
  actor: string;
  note: string;
}

export interface Order {
  id: string;
  companyId: string;
  companyName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  buyerType?: 'B2C_CUSTOMER' | 'B2B_DISTRIBUTOR' | 'B2B_WHOLESALER' | 'B2B_RETAILER';
  salesRepId?: string;
  deliveryAddress: string;
  deliveryLocation?: GeoLocation;
  city: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount?: number;
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  deliveryStatus: DeliveryStatus;
  assignedDriverId?: string;
  assignedDriverName?: string;
  driverPhone?: string;
  timeline?: OrderTimelineEvent[];
  cancellationReason?: string;
  placedAt: string;
  updatedAt: string;
  notes?: string;
}

export type ProofOfDeliveryMethod = 'OTP' | 'SIGNATURE' | 'PHOTO' | 'CUSTOMER_CONFIRMATION';

export interface ProofOfDeliveryRecord {
  id: string;
  deliveryId: string;
  orderId: string;
  companyId: string;
  driverId: string;
  customerId: string;
  methodsUsed: ProofOfDeliveryMethod[];
  otpCodeVerified?: boolean;
  signatureData?: string;
  photoPrivatePath?: string;
  customerConfirmedBy?: string;
  recipientName: string;
  notes: string;
  latitude: number;
  longitude: number;
  completedAt: string;
}

export interface Delivery {
  id: string;
  orderId: string;
  companyId: string;
  customerId?: string;
  driverId: string;
  driverName: string;
  driverPhone?: string;
  pickupLocation?: string;
  pickupCoordinates?: { latitude: number; longitude: number };
  customerName: string;
  customerPhone: string;
  destinationAddress: string;
  destinationCity: string;
  destinationCoordinates?: { latitude: number; longitude: number };
  currentDriverCoordinates?: {
    latitude: number;
    longitude: number;
    updatedAt: string;
    isActiveSession: boolean;
  };
  status: DeliveryStatus;
  etaMinutes: number;
  distanceKm?: number;
  assignmentScoreReason?: string;
  pickedUpAt?: string;
  arrivedAt?: string;
  deliveredAt?: string;
  proofOfDeliveryUrl?: string;
  proofNotes?: string;
  proofRecord?: ProofOfDeliveryRecord;
}

export interface SupplierOffer {
  id: string;
  requestId: string;
  supplierCompanyId: string;
  supplierCompanyName: string;
  supplierVerified: boolean;
  productId: string;
  productName: string;
  availableQuantity: number;
  unitPrice: number;
  discountPercent: number;
  deliveryFee: number;
  totalPrice: number;
  estimatedDelivery: string;
  validityDays: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
}

export interface CustomerProductRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  productTitle: string;
  category: ProductCategory;
  quantity: number;
  targetMaxPrice?: number;
  requiredDate?: string;
  notes?: string;
  urgency: 'NORMAL' | 'HIGH' | 'URGENT' | 'LOW' | 'MEDIUM';
  city: string;
  location: GeoLocation;
  status: 'OPEN' | 'MATCHING' | 'QUOTED' | 'ACCEPTED' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED' | 'PENDING' | 'MATCHED';
  matchedSuppliers: SupplierMatch[];
  supplierOffers?: SupplierOffer[];
  createdAt: string;
}

export interface SupplierMatch {
  supplierId: string;
  supplierName: string;
  supplierType: BusinessType;
  isVerified?: boolean;
  city: string;
  distanceKm: number;
  availableStock: number;
  unitPrice: number;
  rating: number;
  orderReliabilityPercent?: number;
  deliveryAvailable?: boolean;
  estimatedDeliveryTime: string;
  matchScore: number; // 0 - 100
  matchReasons?: string[];
  scoreBreakdown: {
    availabilityScore: number;
    distanceScore: number;
    priceScore: number;
    ratingScore: number;
    deliveryScore: number;
    reliabilityScore?: number;
  };
}

export interface ReviewRecord {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  companyId: string;
  companyName: string;
  productId?: string;
  productName?: string;
  deliveryId?: string;
  supplierRating: number; // 1-5
  productRating: number; // 1-5
  deliveryRating: number; // 1-5
  comment: string;
  moderationStatus: 'APPROVED' | 'FLAGGED' | 'HIDDEN';
  createdAt: string;
}

export interface NotificationPreference {
  userId: string;
  pushEnabled: boolean;
  smsEnabled: boolean;
  emailEnabled: boolean;
  promotionalEnabled: boolean;
  orderNotifications: boolean;
  deliveryNotifications: boolean;
  transactionalMandatory: true;
}

export interface AppNotification {
  id: string;
  userId?: string;
  companyId?: string;
  targetRole?: UserRole | 'ALL';
  titleKey: string;
  title?: string;
  messageKey: string;
  message?: string;
  params?: Record<string, string | number>;
  type: 'ORDER' | 'STOCK' | 'TRANSFER' | 'DEMAND' | 'PAYMENT' | 'SYSTEM' | 'DELIVERY' | 'VISIT_ALERT' | 'REQUEST';
  isRead: boolean;
  createdAt: string;
}

export interface MarketplaceAnalytics {
  companyId: string;
  isGlobalSuperAdminView: boolean;
  productViews: number;
  searchesCount: number;
  customerRequestsCount: number;
  totalOrdersCount: number;
  conversionRatePercent: number;
  averageOrderValueEtb: number;
  deliveryCompletionRatePercent: number;
  averageDeliveryMinutes: number;
  supplierPerformance: Array<{
    companyId: string;
    companyName: string;
    ordersCompleted: number;
    rating: number;
    fulfillmentRatePercent: number;
  }>;
  regionalDemand: Array<{
    region: string;
    orders: number;
    requests: number;
    revenueEtb: number;
  }>;
}

export interface DemandDataPoint {
  id: string;
  region: string;
  city: string;
  latitude: number;
  longitude: number;
  category: ProductCategory;
  productName: string;
  demandLevel: DemandLevel;
  demandScore: number;
  searchVolume: number;
  orderVolume: number;
  unfulfilledRequests: number;
  stockDeficitUnits: number;
  confidenceScore: number;
  lastUpdated: string;
}

export interface DemandForecast {
  productId: string;
  productName: string;
  category: ProductCategory;
  location: string;
  horizonDays: 7 | 30 | 90;
  predictedDemandUnits: number;
  currentStockUnits: number;
  projectedStockoutDays: number;
  recommendedReorderQty: number;
  confidenceScore: number;
  trend: 'UPWARD' | 'STABLE' | 'DOWNWARD';
  keyInsights: string;
  updatedAt: string;
}

export interface AdCampaign {
  id: string;
  companyId: string;
  companyName?: string;
  title?: string;
  productId: string;
  productName: string;
  type: AdType;
  targetLocation?: string;
  targetCategory?: string;
  budgetEtb?: number;
  spentEtb?: number;
  dailyBudget?: number;
  totalSpent?: number;
  pricingModel?: 'CPC' | 'CPD';
  impressions: number;
  clicks: number;
  orders?: number;
  conversions?: number;
  conversionRate?: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  startDate: string;
  endDate?: string;
}

export interface AuditLog {
  id: string;
  companyId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export interface CountryConfig {
  countryCode: string;
  countryName: string;
  currency: string;
  currencySymbol: string;
  phonePrefix: string;
  phoneFormat: string;
  defaultTaxPercent: number;
  primaryLanguages: LanguageCode[];
  paymentProviders: string[];
  majorRegions: string[];
}
