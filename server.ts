import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { registerPhase2Routes } from './src/backend/phase2Engine';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Server-Side Gemini AI Client safely
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (e) {
      console.error('Failed to initialize Gemini AI client:', e);
    }
  }
  return aiClient;
}

// ----------------------------------------------------
// IN-MEMORY PERSISTENT SEED DATA FOR ETHIOPIA & HORN OF AFRICA
// ----------------------------------------------------

let companies = [
  {
    id: 'comp_mfg_01',
    name: 'Muger Cement & Industrial Works',
    type: 'MANUFACTURER',
    registrationNumber: 'ETH-MIM-2018-9941',
    phone: '+251 91 123 4567',
    email: 'sales@mugercement.et',
    city: 'Addis Ababa',
    region: 'Oromia / Finfinnee Zone',
    category: 'Construction',
    subscriptionPlan: 'ENTERPRISE',
    isVerified: true,
    commissionRate: 2.5,
    currency: 'ETB',
    createdAt: '2023-01-15T08:00:00Z',
  },
  {
    id: 'comp_imp_02',
    name: 'Ethio Agri-Foods & Edible Oils Import',
    type: 'IMPORTER',
    registrationNumber: 'ETH-IMP-2021-3412',
    phone: '+251 92 345 6789',
    email: 'procurement@ethioagrifoods.et',
    city: 'Adama',
    region: 'Oromia',
    category: 'Food',
    subscriptionPlan: 'ENTERPRISE',
    isVerified: true,
    commissionRate: 3.0,
    currency: 'ETB',
    createdAt: '2023-03-20T10:30:00Z',
  },
  {
    id: 'comp_dist_03',
    name: 'Blue Nile National Beverage Distributors',
    type: 'DISTRIBUTOR',
    registrationNumber: 'ETH-DST-2022-7781',
    phone: '+251 93 456 7890',
    email: 'info@blueniledist.et',
    city: 'Hawassa',
    region: 'Sidama',
    category: 'Beverage',
    subscriptionPlan: 'BUSINESS',
    isVerified: true,
    commissionRate: 4.0,
    currency: 'ETB',
    createdAt: '2023-06-11T09:00:00Z',
  },
  {
    id: 'comp_whs_04',
    name: 'Merkato Grand Wholesale Supply Hub',
    type: 'WHOLESALER',
    registrationNumber: 'ETH-WHL-2020-5521',
    phone: '+251 94 567 8901',
    email: 'contact@merkatowholesale.et',
    city: 'Addis Ababa',
    region: 'Addis Ababa',
    category: 'Household',
    subscriptionPlan: 'BUSINESS',
    isVerified: true,
    commissionRate: 3.5,
    currency: 'ETB',
    createdAt: '2023-08-04T12:00:00Z',
  },
  {
    id: 'comp_ret_05',
    name: 'Arada Central Supermarket & Retail',
    type: 'RETAILER',
    registrationNumber: 'ETH-RET-2023-1109',
    phone: '+251 95 678 9012',
    email: 'support@aradaretail.et',
    city: 'Addis Ababa',
    region: 'Addis Ababa',
    category: 'Food',
    subscriptionPlan: 'STARTER',
    isVerified: true,
    commissionRate: 5.0,
    currency: 'ETB',
    createdAt: '2024-01-10T14:20:00Z',
  },
];

let warehouses = [
  {
    id: 'wh_kality',
    companyId: 'comp_mfg_01',
    name: 'Kality Central Logistics Hub',
    city: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Kality Ring Road, Industrial Zone Sector 4',
    location: {
      latitude: 8.9133,
      longitude: 38.7618,
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      country: 'Ethiopia',
    },
    managerName: 'Dawit Mengistu',
    managerPhone: '+251 91 222 3344',
    capacityUnits: 50000,
    currentStockUnits: 36200,
    utilizationPercent: 72,
    branchesCount: 4,
  },
  {
    id: 'wh_adama',
    companyId: 'comp_imp_02',
    name: 'Adama Expressway Depot',
    city: 'Adama',
    region: 'Oromia',
    address: 'Adama Toll Gate Logistics Park, Plot 12',
    location: {
      latitude: 8.5414,
      longitude: 39.2689,
      city: 'Adama',
      region: 'Oromia',
      country: 'Ethiopia',
    },
    managerName: 'Chala Gemechu',
    managerPhone: '+251 92 444 5566',
    capacityUnits: 35000,
    currentStockUnits: 28400,
    utilizationPercent: 81,
    branchesCount: 3,
  },
  {
    id: 'wh_hawassa',
    companyId: 'comp_dist_03',
    name: 'Hawassa Industrial & Regional Store',
    city: 'Hawassa',
    region: 'Sidama',
    address: 'Hawassa Industrial Park access road',
    location: {
      latitude: 7.0504,
      longitude: 38.4764,
      city: 'Hawassa',
      region: 'Sidama',
      country: 'Ethiopia',
    },
    managerName: 'Kalkidan Alemayehu',
    managerPhone: '+251 93 777 8899',
    capacityUnits: 25000,
    currentStockUnits: 14200,
    utilizationPercent: 57,
    branchesCount: 2,
  },
  {
    id: 'wh_diredawa',
    companyId: 'comp_whs_04',
    name: 'Dire Dawa Eastern Corridor Depot',
    city: 'Dire Dawa',
    region: 'Dire Dawa',
    address: 'Free Trade Zone Boulevard, Gate 2',
    location: {
      latitude: 9.6009,
      longitude: 41.8501,
      city: 'Dire Dawa',
      region: 'Dire Dawa',
      country: 'Ethiopia',
    },
    managerName: 'Abdi Mohammed',
    managerPhone: '+251 94 999 0011',
    capacityUnits: 30000,
    currentStockUnits: 19800,
    utilizationPercent: 66,
    branchesCount: 2,
  },
];

let products = [
  {
    id: 'prod_001',
    companyId: 'comp_mfg_01',
    companyName: 'Muger Cement & Industrial Works',
    name: 'Muger OPC 42.5N Structural Cement (50kg)',
    sku: 'MUG-CEM-50KG',
    barcode: '6001234567890',
    category: 'Construction',
    subcategory: 'Building Materials',
    brand: 'Muger',
    description: 'High-strength Ordinary Portland Cement compliant with Ethiopian Standard ES EN 197-1. Ideal for heavy infrastructure and multi-story structures.',
    unit: '50kg Bag',
    packageSize: '1 Bag (50kg)',
    wholesalePrice: 1150,
    retailPrice: 1320,
    discountPercent: 3,
    taxPercent: 15,
    moq: 50,
    stockQuantity: 4200,
    reorderLevel: 800,
    warehouseId: 'wh_kality',
    warehouseName: 'Kality Central Logistics Hub',
    batchNumber: 'BATCH-2026-M04',
    expiryDate: '2026-12-31',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.8,
    reviewCount: 142,
  },
  {
    id: 'prod_002',
    companyId: 'comp_imp_02',
    companyName: 'Ethio Agri-Foods & Edible Oils Import',
    name: 'Ethio Harvest Pure Refined Sunflower Oil (5L)',
    sku: 'EAF-SUN-5L',
    barcode: '6001234567891',
    category: 'Food',
    subcategory: 'Cooking Essentials',
    brand: 'Ethio Harvest',
    description: 'Triple-refined vitamin A & D fortified sunflower oil. High smoke point, cholesterol-free.',
    unit: '5L Jerrycan',
    packageSize: 'Box of 4 x 5L',
    wholesalePrice: 1450,
    retailPrice: 1680,
    discountPercent: 5,
    taxPercent: 0,
    moq: 20,
    stockQuantity: 1850,
    reorderLevel: 400,
    warehouseId: 'wh_adama',
    warehouseName: 'Adama Expressway Depot',
    batchNumber: 'BATCH-2026-OIL-88',
    expiryDate: '2027-04-15',
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.7,
    reviewCount: 89,
  },
  {
    id: 'prod_003',
    companyId: 'comp_dist_03',
    companyName: 'Blue Nile National Beverage Distributors',
    name: 'Habesha Cold Gold Premium Lager Beer (Crate of 24)',
    sku: 'HBS-BEER-CR24',
    barcode: '6001234567892',
    category: 'Beverage',
    subcategory: 'Brewed Beverages',
    brand: 'Habesha',
    description: 'Golden cold lager brewed with pure Debre Birhan mountain spring water and Ethiopian malt.',
    unit: 'Crate (24 Bottles)',
    packageSize: '24 x 330ml Glass',
    wholesalePrice: 1380,
    retailPrice: 1600,
    discountPercent: 2,
    taxPercent: 15,
    moq: 15,
    stockQuantity: 920,
    reorderLevel: 250,
    warehouseId: 'wh_hawassa',
    warehouseName: 'Hawassa Industrial & Regional Store',
    batchNumber: 'BATCH-2026-BEER-09',
    expiryDate: '2026-10-20',
    imageUrl: 'https://images.unsplash.com/photo-1608270546103-97749ff66cd0?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.9,
    reviewCount: 310,
  },
  {
    id: 'prod_004',
    companyId: 'comp_whs_04',
    name: 'Awash Premium Grade-1 Magna White Teff (100kg)',
    companyName: 'Merkato Grand Wholesale Supply Hub',
    sku: 'AW-TEFF-100KG',
    barcode: '6001234567893',
    category: 'Agriculture',
    subcategory: 'Staple Grains',
    brand: 'Awash Harvest',
    description: 'Hand-picked, debris-free Magna super white teff sourced directly from East Shewa highlands. Natural iron & calcium richness for Injera.',
    unit: '100kg Sack',
    packageSize: '1 Quintal (100kg)',
    wholesalePrice: 9800,
    retailPrice: 10600,
    discountPercent: 0,
    taxPercent: 0,
    moq: 5,
    stockQuantity: 340,
    reorderLevel: 100,
    warehouseId: 'wh_kality',
    warehouseName: 'Kality Central Logistics Hub',
    batchNumber: 'BATCH-2026-TEFF-31',
    expiryDate: '2027-02-28',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.9,
    reviewCount: 220,
  },
  {
    id: 'prod_005',
    companyId: 'comp_mfg_01',
    companyName: 'Muger Cement & Industrial Works',
    name: 'Deformed Rebar Steel Reinforcement Bar 12mm (12m)',
    sku: 'STL-REB-12MM',
    barcode: '6001234567894',
    category: 'Construction',
    subcategory: 'Steel Products',
    brand: 'Muger Steel',
    description: 'Grade 60 high-tensile hot rolled steel rebars for civil concrete columns and foundation slabs.',
    unit: 'Piece (12m Bar)',
    packageSize: 'Bundle of 10 bars',
    wholesalePrice: 1950,
    retailPrice: 2200,
    discountPercent: 4,
    taxPercent: 15,
    moq: 30,
    stockQuantity: 120, // Low stock on purpose
    reorderLevel: 300,
    warehouseId: 'wh_kality',
    warehouseName: 'Kality Central Logistics Hub',
    batchNumber: 'BATCH-2026-STL-01',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.6,
    reviewCount: 45,
  },
  {
    id: 'prod_006',
    companyId: 'comp_whs_04',
    companyName: 'Merkato Grand Wholesale Supply Hub',
    name: 'Ambo Sparkling Mineral Water (Pack of 24 x 500ml)',
    sku: 'AMB-MIN-24PK',
    barcode: '6001234567895',
    category: 'Beverage',
    subcategory: 'Water',
    brand: 'Ambo Water',
    description: 'Iconic naturally carbonated volcanic thermal mineral water straight from the Senkele springs of Ambo.',
    unit: 'Carton (24 Bottles)',
    packageSize: '24 x 500ml Glass',
    wholesalePrice: 780,
    retailPrice: 920,
    discountPercent: 5,
    taxPercent: 15,
    moq: 10,
    stockQuantity: 1450,
    reorderLevel: 200,
    warehouseId: 'wh_adama',
    warehouseName: 'Adama Expressway Depot',
    batchNumber: 'BATCH-2026-AMB-14',
    expiryDate: '2027-08-30',
    imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.8,
    reviewCount: 96,
  },
  {
    id: 'prod_007',
    companyId: 'comp_imp_02',
    companyName: 'Ethio Agri-Foods & Edible Oils Import',
    name: 'Sheba Pure Virgin Shea & Cocoa Body Cream (500ml)',
    sku: 'SHB-CRM-500ML',
    barcode: '6001234567896',
    category: 'Cosmetics',
    subcategory: 'Personal Care',
    brand: 'Sheba Botanicals',
    description: 'Organic unrefined shea butter enriched with Ethiopian honey and vitamin E for deep skin hydration.',
    unit: 'Jar (500ml)',
    packageSize: 'Box of 12 Jars',
    wholesalePrice: 420,
    retailPrice: 580,
    discountPercent: 8,
    taxPercent: 15,
    moq: 12,
    stockQuantity: 640,
    reorderLevel: 150,
    warehouseId: 'wh_diredawa',
    warehouseName: 'Dire Dawa Eastern Corridor Depot',
    batchNumber: 'BATCH-2026-SHB-77',
    expiryDate: '2027-11-01',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 4.7,
    reviewCount: 54,
  }
];

let inventoryTransactions = [
  {
    id: 'tx_001',
    companyId: 'comp_mfg_01',
    productId: 'prod_001',
    productName: 'Muger OPC 42.5N Structural Cement (50kg)',
    sku: 'MUG-CEM-50KG',
    warehouseId: 'wh_kality',
    warehouseName: 'Kality Central Logistics Hub',
    type: 'STOCK_RECEIVED',
    quantity: 5000,
    previousQuantity: 0,
    newQuantity: 5000,
    unitPrice: 1150,
    userId: 'usr_wh_01',
    userName: 'Dawit Mengistu',
    notes: 'Initial production batch arrival from Mugher factory line 2',
    batchNumber: 'BATCH-2026-M04',
    timestamp: '2026-03-01T09:15:00Z',
  },
  {
    id: 'tx_002',
    companyId: 'comp_mfg_01',
    productId: 'prod_001',
    productName: 'Muger OPC 42.5N Structural Cement (50kg)',
    sku: 'MUG-CEM-50KG',
    warehouseId: 'wh_kality',
    warehouseName: 'Kality Central Logistics Hub',
    type: 'STOCK_SOLD',
    quantity: -800,
    previousQuantity: 5000,
    newQuantity: 4200,
    unitPrice: 1150,
    userId: 'usr_rep_01',
    userName: 'Yonas Tadesse',
    notes: 'Bulk order fulfillment for Addis Mega Construction Plc',
    batchNumber: 'BATCH-2026-M04',
    timestamp: '2026-03-10T14:40:00Z',
  },
  {
    id: 'tx_003',
    companyId: 'comp_imp_02',
    productId: 'prod_002',
    productName: 'Ethio Harvest Pure Refined Sunflower Oil (5L)',
    sku: 'EAF-SUN-5L',
    warehouseId: 'wh_adama',
    warehouseName: 'Adama Expressway Depot',
    type: 'STOCK_RECEIVED',
    quantity: 2000,
    previousQuantity: 0,
    newQuantity: 2000,
    unitPrice: 1450,
    userId: 'usr_wh_02',
    userName: 'Chala Gemechu',
    notes: 'Customs cleared cargo container from Djibouti Port via railway',
    batchNumber: 'BATCH-2026-OIL-88',
    timestamp: '2026-03-12T11:00:00Z',
  },
  {
    id: 'tx_004',
    companyId: 'comp_imp_02',
    productId: 'prod_002',
    productName: 'Ethio Harvest Pure Refined Sunflower Oil (5L)',
    sku: 'EAF-SUN-5L',
    warehouseId: 'wh_adama',
    warehouseName: 'Adama Expressway Depot',
    type: 'STOCK_SOLD',
    quantity: -150,
    previousQuantity: 2000,
    newQuantity: 1850,
    unitPrice: 1450,
    userId: 'usr_rep_02',
    userName: 'Selamawit Kebede',
    notes: 'Wholesale order dispatch to Oromia Consumers Coop',
    batchNumber: 'BATCH-2026-OIL-88',
    timestamp: '2026-03-18T16:20:00Z',
  },
  {
    id: 'tx_005',
    companyId: 'comp_mfg_01',
    productId: 'prod_005',
    productName: 'Deformed Rebar Steel Reinforcement Bar 12mm (12m)',
    sku: 'STL-REB-12MM',
    warehouseId: 'wh_kality',
    warehouseName: 'Kality Central Logistics Hub',
    type: 'STOCK_DAMAGED',
    quantity: -15,
    previousQuantity: 135,
    newQuantity: 120,
    unitPrice: 1950,
    userId: 'usr_wh_01',
    userName: 'Dawit Mengistu',
    notes: 'Forklift handling bend damage logged for insurance reimbursement',
    batchNumber: 'BATCH-2026-STL-01',
    timestamp: '2026-03-21T08:30:00Z',
  }
];

let stockTransfers = [
  {
    id: 'trf_001',
    companyId: 'comp_mfg_01',
    productId: 'prod_001',
    productName: 'Muger OPC 42.5N Structural Cement (50kg)',
    fromWarehouseId: 'wh_kality',
    fromWarehouseName: 'Kality Central Logistics Hub',
    toWarehouseId: 'wh_adama',
    toWarehouseName: 'Adama Expressway Depot',
    quantity: 400,
    requestedBy: 'Chala Gemechu',
    status: 'IN_TRANSIT',
    approvedBy: 'Dawit Mengistu',
    trackingNumber: 'TRF-ETH-9921',
    requestedAt: '2026-03-21T10:00:00Z',
  },
  {
    id: 'trf_002',
    companyId: 'comp_whs_04',
    productId: 'prod_004',
    productName: 'Awash Premium Grade-1 Magna White Teff (100kg)',
    fromWarehouseId: 'wh_kality',
    fromWarehouseName: 'Kality Central Logistics Hub',
    toWarehouseId: 'wh_diredawa',
    toWarehouseName: 'Dire Dawa Eastern Corridor Depot',
    quantity: 50,
    requestedBy: 'Abdi Mohammed',
    status: 'RECEIVED',
    approvedBy: 'Merkato Hub Supervisor',
    trackingNumber: 'TRF-ETH-8814',
    requestedAt: '2026-03-15T09:30:00Z',
    receivedAt: '2026-03-18T14:15:00Z',
  }
];

let employees = [
  {
    id: 'emp_001',
    companyId: 'comp_mfg_01',
    name: 'Yonas Tadesse',
    phone: '+251 91 188 7766',
    email: 'yonas.t@mugercement.et',
    role: 'SALES_REP',
    department: 'Commercial Field Sales',
    employeeId: 'EMP-MUG-104',
    assignedBranch: 'Addis South Branch',
    assignedTerritory: 'Bole & Kazanchis Commercial Corridor',
    joiningDate: '2022-04-10',
    status: 'ACTIVE',
    monthlyTarget: 1500000,
    monthlyAchievement: 1320000,
    commissionEarned: 39600,
    lastCheckIn: {
      time: '2026-03-22T08:45:00Z',
      location: 'Bole Medhanialem, Addis Ababa',
      latitude: 8.9954,
      longitude: 38.7889,
    },
  },
  {
    id: 'emp_002',
    companyId: 'comp_imp_02',
    name: 'Selamawit Kebede',
    phone: '+251 92 233 4455',
    email: 'selamawit.k@ethioagrifoods.et',
    role: 'SALES_REP',
    department: 'Institutional FMCG Sales',
    employeeId: 'EMP-EAF-208',
    assignedBranch: 'Adama Regional Office',
    assignedTerritory: 'Adama Central Market & Mojo Corridor',
    joiningDate: '2023-01-15',
    status: 'ACTIVE',
    monthlyTarget: 1200000,
    monthlyAchievement: 1280000,
    commissionEarned: 51200,
    lastCheckIn: {
      time: '2026-03-22T09:10:00Z',
      location: 'Adama Posta Bet Square',
      latitude: 8.5401,
      longitude: 39.2711,
    },
  },
  {
    id: 'emp_003',
    companyId: 'comp_mfg_01',
    name: 'Dawit Mengistu',
    phone: '+251 91 222 3344',
    email: 'dawit.m@mugercement.et',
    role: 'WAREHOUSE_MANAGER',
    department: 'Supply Chain & Inventory',
    employeeId: 'EMP-MUG-088',
    assignedBranch: 'Kality Logistics Hub',
    assignedTerritory: 'Kality Industrial Zone',
    joiningDate: '2021-08-01',
    status: 'ACTIVE',
    monthlyTarget: 0,
    monthlyAchievement: 0,
    commissionEarned: 0,
    lastCheckIn: {
      time: '2026-03-22T08:00:00Z',
      location: 'Kality Depot Gate 1',
      latitude: 8.9133,
      longitude: 38.7618,
    },
  },
  {
    id: 'emp_004',
    companyId: 'comp_dist_03',
    name: 'Bereket Assefa',
    phone: '+251 94 444 3322',
    email: 'bereket.a@blueniledist.et',
    role: 'DRIVER',
    department: 'Fleet Logistics',
    employeeId: 'EMP-BND-301',
    assignedBranch: 'Hawassa Hub',
    assignedTerritory: 'Southern Rift Valley Routes',
    joiningDate: '2023-09-01',
    status: 'ACTIVE',
    monthlyTarget: 80, // 80 successful deliveries
    monthlyAchievement: 68,
    commissionEarned: 13600,
    lastCheckIn: {
      time: '2026-03-22T09:30:00Z',
      location: 'Piazza Roundabout, Hawassa',
      latitude: 7.0588,
      longitude: 38.4812,
    },
  }
];

let salesVisits = [
  {
    id: 'vst_001',
    companyId: 'comp_mfg_01',
    employeeId: 'emp_001',
    employeeName: 'Yonas Tadesse',
    customerName: 'Sunshine Construction & Real Estate Site 4',
    customerPhone: '+251 91 333 4455',
    location: {
      latitude: 8.9912,
      longitude: 38.7844,
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      country: 'Ethiopia',
      address: 'CMC Michael Residential Towers Project',
    },
    purpose: 'Follow up on structural cement delivery schedule for Tower B slab casting',
    productsDiscussed: ['Muger OPC 42.5N Structural Cement (50kg)', 'Deformed Rebar Steel Reinforcement Bar 12mm'],
    orderPlacedId: 'ord_101',
    orderTotal: 230000,
    notes: 'Site project engineer confirmed satisfaction with batch compression test strength. Requested 200 bags next Tuesday.',
    timestamp: '2026-03-22T09:45:00Z',
    isGpsVerified: true,
  },
  {
    id: 'vst_002',
    companyId: 'comp_imp_02',
    employeeId: 'emp_002',
    employeeName: 'Selamawit Kebede',
    customerName: 'Biftu Oromia Consumer Goods Union',
    customerPhone: '+251 92 444 5566',
    location: {
      latitude: 8.5410,
      longitude: 39.2690,
      city: 'Adama',
      region: 'Oromia',
      country: 'Ethiopia',
      address: 'Adama Commercial Center shop 18',
    },
    purpose: 'Introduce new 5L sunflower oil wholesale bundle pricing and promotional banners',
    productsDiscussed: ['Ethio Harvest Pure Refined Sunflower Oil (5L)'],
    orderPlacedId: 'ord_102',
    orderTotal: 72500,
    notes: 'Customer placed 50 jerrycan order with immediate Telebirr down-payment.',
    timestamp: '2026-03-22T10:15:00Z',
    isGpsVerified: true,
  }
];

let orders = [
  {
    id: 'ord_101',
    companyId: 'comp_mfg_01',
    companyName: 'Muger Cement & Industrial Works',
    customerId: 'cust_001',
    customerName: 'Sunshine Construction Plc',
    customerPhone: '+251 91 333 4455',
    deliveryAddress: 'CMC Michael Site, Gate 2',
    city: 'Addis Ababa',
    items: [
      {
        productId: 'prod_001',
        productName: 'Muger OPC 42.5N Structural Cement (50kg)',
        sku: 'MUG-CEM-50KG',
        unitPrice: 1150,
        quantity: 200,
        subtotal: 230000,
      }
    ],
    subtotal: 230000,
    taxAmount: 34500,
    deliveryFee: 4500,
    totalAmount: 269000,
    currency: 'ETB',
    paymentMethod: 'CBE_BIRR',
    paymentStatus: 'PAID',
    orderStatus: 'PROCESSING',
    deliveryStatus: 'PREPARING',
    assignedDriverId: 'emp_004',
    assignedDriverName: 'Bereket Assefa',
    driverPhone: '+251 94 444 3322',
    placedAt: '2026-03-22T08:30:00Z',
    updatedAt: '2026-03-22T09:15:00Z',
    notes: 'Unloading crane available on site at 2:00 PM',
  },
  {
    id: 'ord_102',
    companyId: 'comp_imp_02',
    companyName: 'Ethio Agri-Foods & Edible Oils Import',
    customerId: 'cust_002',
    customerName: 'Biftu Oromia Consumer Union',
    customerPhone: '+251 92 444 5566',
    deliveryAddress: 'Adama Commercial Hub No. 18',
    city: 'Adama',
    items: [
      {
        productId: 'prod_002',
        productName: 'Ethio Harvest Pure Refined Sunflower Oil (5L)',
        sku: 'EAF-SUN-5L',
        unitPrice: 1450,
        quantity: 50,
        subtotal: 72500,
      }
    ],
    subtotal: 72500,
    taxAmount: 0,
    deliveryFee: 1500,
    totalAmount: 74000,
    currency: 'ETB',
    paymentMethod: 'TELEBIRR',
    paymentStatus: 'PAID',
    orderStatus: 'IN_DELIVERY',
    deliveryStatus: 'ON_THE_WAY',
    assignedDriverId: 'emp_004',
    assignedDriverName: 'Bereket Assefa',
    driverPhone: '+251 94 444 3322',
    placedAt: '2026-03-22T07:15:00Z',
    updatedAt: '2026-03-22T09:40:00Z',
    notes: 'Call 15 minutes before arrival',
  }
];

let deliveries: any[] = [
  {
    id: 'deliv_101',
    orderId: 'ord_101',
    companyId: 'comp_mfg_01',
    driverId: 'emp_004',
    driverName: 'Bereket Assefa',
    customerName: 'Sunshine Construction Plc',
    customerPhone: '+251 91 333 4455',
    destinationAddress: 'CMC Michael Site, Gate 2, Addis Ababa',
    destinationCity: 'Addis Ababa',
    status: 'PREPARING',
    etaMinutes: 65,
    pickedUpAt: undefined,
    deliveredAt: undefined,
    proofOfDeliveryUrl: undefined,
    proofNotes: undefined,
  },
  {
    id: 'deliv_102',
    orderId: 'ord_102',
    companyId: 'comp_imp_02',
    driverId: 'emp_004',
    driverName: 'Bereket Assefa',
    customerName: 'Biftu Oromia Consumer Union',
    customerPhone: '+251 92 444 5566',
    destinationAddress: 'Adama Commercial Hub No. 18, Adama',
    destinationCity: 'Adama',
    status: 'ON_THE_WAY',
    etaMinutes: 22,
    pickedUpAt: '2026-03-22T09:20:00Z',
    deliveredAt: undefined,
    proofOfDeliveryUrl: undefined,
    proofNotes: 'En route on express bypass',
  }
];

let customerRequests = [
  {
    id: 'req_001',
    customerId: 'cust_003',
    customerName: 'Addis Ababa Housing Dev Corporation',
    customerPhone: '+251 91 555 6677',
    productTitle: 'Reinforced Concrete Precast Culverts 1000mm',
    category: 'Construction',
    quantity: 120,
    targetMaxPrice: 4500,
    urgency: 'HIGH',
    city: 'Addis Ababa',
    location: {
      latitude: 9.0227,
      longitude: 38.7468,
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      country: 'Ethiopia',
    },
    status: 'MATCHED',
    matchedSuppliers: [
      {
        supplierId: 'comp_mfg_01',
        supplierName: 'Muger Cement & Industrial Works',
        supplierType: 'MANUFACTURER',
        city: 'Addis Ababa',
        distanceKm: 8.4,
        availableStock: 350,
        unitPrice: 4200,
        rating: 4.8,
        estimatedDeliveryTime: '45 mins',
        matchScore: 94,
        scoreBreakdown: {
          availabilityScore: 98,
          distanceScore: 92,
          priceScore: 95,
          ratingScore: 96,
          deliveryScore: 89,
        },
      }
    ],
    createdAt: '2026-03-22T07:45:00Z',
  },
  {
    id: 'req_002',
    customerId: 'cust_004',
    customerName: 'Rift Valley Fresh Groceries Chain',
    customerPhone: '+251 92 777 8899',
    productTitle: 'Imported Pure Vegetable Shortening 20kg',
    category: 'Food',
    quantity: 60,
    targetMaxPrice: 3800,
    urgency: 'URGENT',
    city: 'Adama',
    location: {
      latitude: 8.5400,
      longitude: 39.2700,
      city: 'Adama',
      region: 'Oromia',
      country: 'Ethiopia',
    },
    status: 'PENDING',
    matchedSuppliers: [
      {
        supplierId: 'comp_imp_02',
        supplierName: 'Ethio Agri-Foods & Edible Oils Import',
        supplierType: 'IMPORTER',
        city: 'Adama',
        distanceKm: 3.1,
        availableStock: 180,
        unitPrice: 3650,
        rating: 4.7,
        estimatedDeliveryTime: '30 mins',
        matchScore: 96,
        scoreBreakdown: {
          availabilityScore: 95,
          distanceScore: 98,
          priceScore: 97,
          ratingScore: 94,
          deliveryScore: 96,
        },
      }
    ],
    createdAt: '2026-03-22T08:15:00Z',
  }
];

let demandDataPoints = [
  {
    id: 'dmd_01',
    region: 'Addis Ababa',
    city: 'Addis Ababa (Bole / CMC Corridor)',
    latitude: 8.9954,
    longitude: 38.7889,
    category: 'Construction',
    productName: 'Muger OPC Cement & Rebar',
    demandLevel: 'HIGH',
    demandScore: 96,
    searchVolume: 4820,
    orderVolume: 1240,
    unfulfilledRequests: 42,
    stockDeficitUnits: 3500,
    confidenceScore: 94,
    lastUpdated: '2026-03-22T10:00:00Z',
  },
  {
    id: 'dmd_02',
    region: 'Oromia',
    city: 'Adama / Mojo Logistics Belt',
    latitude: 8.5414,
    longitude: 39.2689,
    category: 'Food',
    productName: 'Ethio Harvest Edible Sunflower Oil',
    demandLevel: 'HIGH',
    demandScore: 91,
    searchVolume: 3650,
    orderVolume: 890,
    unfulfilledRequests: 28,
    stockDeficitUnits: 1200,
    confidenceScore: 89,
    lastUpdated: '2026-03-22T09:45:00Z',
  },
  {
    id: 'dmd_03',
    region: 'Sidama',
    city: 'Hawassa Urban Hub',
    latitude: 7.0504,
    longitude: 38.4764,
    category: 'Beverage',
    productName: 'Habesha Lager & Mineral Waters',
    demandLevel: 'MEDIUM',
    demandScore: 78,
    searchVolume: 2100,
    orderVolume: 620,
    unfulfilledRequests: 14,
    stockDeficitUnits: 450,
    confidenceScore: 85,
    lastUpdated: '2026-03-22T09:30:00Z',
  },
  {
    id: 'dmd_04',
    region: 'Dire Dawa',
    city: 'Dire Dawa Eastern Commercial Free Zone',
    latitude: 9.6009,
    longitude: 41.8501,
    category: 'Household',
    productName: 'Awash Teff & Packaged Staples',
    demandLevel: 'MEDIUM',
    demandScore: 72,
    searchVolume: 1840,
    orderVolume: 490,
    unfulfilledRequests: 9,
    stockDeficitUnits: 300,
    confidenceScore: 82,
    lastUpdated: '2026-03-22T08:50:00Z',
  },
  {
    id: 'dmd_05',
    region: 'Amhara',
    city: 'Bahir Dar Lakefront Commerce',
    latitude: 11.5936,
    longitude: 37.3908,
    category: 'Food',
    productName: 'Edible Oils & Flours',
    demandLevel: 'HIGH',
    demandScore: 88,
    searchVolume: 2950,
    orderVolume: 740,
    unfulfilledRequests: 22,
    stockDeficitUnits: 980,
    confidenceScore: 87,
    lastUpdated: '2026-03-22T09:15:00Z',
  },
  {
    id: 'dmd_06',
    region: 'Tigray',
    city: 'Mekelle Northern Trade Corridor',
    latitude: 13.4967,
    longitude: 39.4753,
    category: 'Construction',
    productName: 'Structural Cement & Roofing Sheets',
    demandLevel: 'HIGH',
    demandScore: 93,
    searchVolume: 3400,
    orderVolume: 810,
    unfulfilledRequests: 35,
    stockDeficitUnits: 2800,
    confidenceScore: 91,
    lastUpdated: '2026-03-22T09:00:00Z',
  },
  {
    id: 'dmd_07',
    region: 'Oromia / West',
    city: 'Jimma Coffee & Agricultural Basin',
    latitude: 7.6734,
    longitude: 36.8344,
    category: 'Agriculture',
    productName: 'Fertilizers & Grain Sacks',
    demandLevel: 'LOW',
    demandScore: 48,
    searchVolume: 920,
    orderVolume: 280,
    unfulfilledRequests: 4,
    stockDeficitUnits: 50,
    confidenceScore: 80,
    lastUpdated: '2026-03-22T07:20:00Z',
  }
];

let adCampaigns = [
  {
    id: 'ad_001',
    companyId: 'comp_mfg_01',
    companyName: 'Muger Cement & Industrial Works',
    productId: 'prod_001',
    productName: 'Muger OPC 42.5N Structural Cement (50kg)',
    type: 'FEATURED_PRODUCT',
    targetLocation: 'Addis Ababa & Adama',
    budgetEtb: 45000,
    spentEtb: 28400,
    impressions: 48200,
    clicks: 3410,
    orders: 142,
    conversionRate: 4.16,
    status: 'ACTIVE',
    startDate: '2026-03-01',
    endDate: '2026-03-31',
  },
  {
    id: 'ad_002',
    companyId: 'comp_imp_02',
    companyName: 'Ethio Agri-Foods & Edible Oils Import',
    productId: 'prod_002',
    productName: 'Ethio Harvest Pure Refined Sunflower Oil (5L)',
    type: 'BANNER',
    targetLocation: 'National Coverage',
    budgetEtb: 30000,
    spentEtb: 19800,
    impressions: 32600,
    clicks: 2190,
    orders: 88,
    conversionRate: 4.02,
    status: 'ACTIVE',
    startDate: '2026-03-05',
    endDate: '2026-04-05',
  }
];

let auditLogs = [
  {
    id: 'log_001',
    companyId: 'comp_mfg_01',
    userId: 'usr_admin_01',
    userName: 'Kassahun Worku (Director)',
    userRole: 'COMPANY_ADMIN',
    action: 'PRICE_UPDATE',
    entity: 'Product',
    entityId: 'prod_001',
    details: 'Adjusted wholesale price from 1,120 ETB to 1,150 ETB reflecting raw gypsum freight cost index',
    timestamp: '2026-03-20T11:45:00Z',
    ipAddress: '197.156.104.22',
  },
  {
    id: 'log_002',
    companyId: 'comp_imp_02',
    userId: 'usr_wh_02',
    userName: 'Chala Gemechu',
    userRole: 'WAREHOUSE_MANAGER',
    action: 'INVENTORY_RECEIVE',
    entity: 'Inventory',
    entityId: 'tx_003',
    details: 'Received 2,000 units of 5L Sunflower Oil batch BATCH-2026-OIL-88 at Adama Depot',
    timestamp: '2026-03-12T11:00:00Z',
    ipAddress: '197.156.92.14',
  }
];

// Current active simulation state
let currentActiveRole = 'COMPANY_ADMIN';
let currentCompanyId = 'comp_mfg_01';

// ----------------------------------------------------
// SMART SUPPLIER MATCHING ALGORITHM (Requirement #12 & #13)
// ----------------------------------------------------
function calculateSmartSupplierMatch(req: {
  productTitle: string;
  category: string;
  quantity: number;
  targetMaxPrice?: number;
  customerLat?: number;
  customerLng?: number;
}) {
  const matches = companies
    .filter((c) => c.type === 'MANUFACTURER' || c.type === 'IMPORTER' || c.type === 'DISTRIBUTOR' || c.type === 'WHOLESALER')
    .map((company, index) => {
      // Find representative product if available
      const matchingProduct = products.find((p) => p.companyId === company.id && p.category === req.category) || products[index % products.length];
      
      const availableStock = matchingProduct ? matchingProduct.stockQuantity : 850 + index * 320;
      const unitPrice = matchingProduct ? matchingProduct.wholesalePrice : 1200 + index * 150;
      const distanceKm = Number((2.1 + index * 3.4).toFixed(1));
      const rating = Number((4.5 + (index % 5) * 0.1).toFixed(1));
      const etaMinutes = Math.round(distanceKm * 4 + 15);

      // Scoring Breakdown (0 to 100)
      // 1. Availability Score: how easily stock fulfills requested quantity
      const stockRatio = Math.min(availableStock / (req.quantity || 1), 2);
      const availabilityScore = Math.min(100, Math.round(stockRatio * 50));

      // 2. Distance Score: closer is higher
      const distanceScore = Math.max(10, Math.round(100 - distanceKm * 4));

      // 3. Price Score: comparison to target or base price
      let priceScore = 85;
      if (req.targetMaxPrice && req.targetMaxPrice > 0) {
        priceScore = unitPrice <= req.targetMaxPrice ? 100 : Math.max(20, Math.round(100 - ((unitPrice - req.targetMaxPrice) / req.targetMaxPrice) * 100));
      }

      // 4. Rating Score: 5.0 -> 100
      const ratingScore = Math.round((rating / 5.0) * 100);

      // 5. Delivery Score: ETA efficiency
      const deliveryScore = Math.max(30, Math.round(100 - etaMinutes * 0.7));

      // Weighted Composite Score (Configurable Admin weights)
      // Weights: Availability: 35%, Distance: 25%, Price: 20%, Rating: 10%, Delivery: 10%
      const matchScore = Math.round(
        availabilityScore * 0.35 +
        distanceScore * 0.25 +
        priceScore * 0.20 +
        ratingScore * 0.10 +
        deliveryScore * 0.10
      );

      return {
        supplierId: company.id,
        supplierName: company.name,
        supplierType: company.type,
        city: company.city,
        distanceKm,
        availableStock,
        unitPrice,
        rating,
        estimatedDeliveryTime: `${etaMinutes} mins`,
        matchScore,
        scoreBreakdown: {
          availabilityScore,
          distanceScore,
          priceScore,
          ratingScore,
          deliveryScore,
        },
      };
    });

  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

// ----------------------------------------------------
// REST API ENDPOINTS
// ----------------------------------------------------

// 1. Authentication & Role Switcher
app.get('/api/auth/current-user', (req: Request, res: Response) => {
  const comp = companies.find((c) => c.id === currentCompanyId) || companies[0];
  res.json({
    id: 'usr_active_session',
    name: 'Ato Kassahun Worku',
    email: 'kassahun.w@nurplatform.et',
    phone: '+251 91 100 2233',
    role: currentActiveRole,
    companyId: comp.id,
    companyName: comp.name,
    companyType: comp.type,
    preferredLanguage: 'en',
    isActive: true,
  });
});

app.post('/api/auth/switch-role', (req: Request, res: Response) => {
  const { role, companyId } = req.body;
  if (role) currentActiveRole = role;
  if (companyId) {
    const found = companies.find((c) => c.id === companyId);
    if (found) currentCompanyId = companyId;
  }
  res.json({
    status: 'success',
    activeRole: currentActiveRole,
    companyId: currentCompanyId,
  });
});

// 2. Company & Dashboard Metrics
app.get('/api/companies', (req: Request, res: Response) => {
  res.json(companies);
});

app.get('/api/stats/dashboard', (req: Request, res: Response) => {
  const totalStockUnits = products.reduce((acc, p) => acc + p.stockQuantity, 0);
  const lowStockCount = products.filter((p) => p.stockQuantity <= p.reorderLevel).length;
  const outOfStockCount = products.filter((p) => p.stockQuantity === 0).length;
  const pendingOrders = orders.filter((o) => o.orderStatus === 'PENDING' || o.orderStatus === 'PROCESSING').length;
  const pendingDeliveries = deliveries.filter((d) => d.status !== 'DELIVERED' && d.status !== 'CANCELLED').length;
  const totalMonthlySales = orders.reduce((acc, o) => acc + o.totalAmount, 0) + 12850000;

  res.json({
    todaySales: 342500,
    monthlySales: totalMonthlySales,
    ordersCount: orders.length + 84,
    activeProductsCount: products.filter((p) => p.status === 'ACTIVE').length,
    totalStockUnits,
    lowStockCount,
    outOfStockCount,
    employeeCount: employees.length,
    monthlySalesTarget: 18000000,
    salesAchievementPercent: 78.4,
    pendingDeliveries,
    unfulfilledRequestsCount: customerRequests.filter((r) => r.status === 'PENDING').length,
    topDemandedHub: 'Addis Ababa (Bole - CMC Axis)',
    salesTrend: [
      { day: 'Mon', sales: 480000 },
      { day: 'Tue', sales: 520000 },
      { day: 'Wed', sales: 610000 },
      { day: 'Thu', sales: 590000 },
      { day: 'Fri', sales: 740000 },
      { day: 'Sat', sales: 680000 },
      { day: 'Sun', sales: 342500 },
    ],
    regionalSales: [
      { region: 'Addis Ababa', share: 44, value: 5650000 },
      { region: 'Oromia (Adama/Mojo)', share: 26, value: 3340000 },
      { region: 'Sidama (Hawassa)', share: 14, value: 1800000 },
      { region: 'Dire Dawa', share: 9, value: 1150000 },
      { region: 'Amhara (Bahir Dar)', share: 7, value: 910000 },
    ]
  });
});

// 3. Products Endpoints
app.get('/api/products', (req: Request, res: Response) => {
  const { category, search, companyId } = req.query;
  let result = [...products];

  if (companyId) {
    result = result.filter((p) => p.companyId === companyId);
  }
  if (category && category !== 'ALL') {
    result = result.filter((p) => p.category === category);
  }
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }
  res.json(result);
});

app.post('/api/products', (req: Request, res: Response) => {
  const newProduct = {
    id: `prod_${Date.now()}`,
    companyId: req.body.companyId || currentCompanyId,
    companyName: req.body.companyName || 'Muger Cement & Industrial Works',
    name: req.body.name || 'New Product',
    sku: req.body.sku || `SKU-${Date.now().toString().slice(-4)}`,
    barcode: req.body.barcode || `600${Math.floor(100000000 + Math.random() * 900000000)}`,
    category: req.body.category || 'Construction',
    subcategory: req.body.subcategory || '',
    brand: req.body.brand || 'Generic',
    description: req.body.description || '',
    unit: req.body.unit || 'Piece',
    packageSize: req.body.packageSize || '1 Unit',
    wholesalePrice: Number(req.body.wholesalePrice) || 100,
    retailPrice: Number(req.body.retailPrice) || 120,
    discountPercent: Number(req.body.discountPercent) || 0,
    taxPercent: Number(req.body.taxPercent) || 15,
    moq: Number(req.body.moq) || 1,
    stockQuantity: Number(req.body.stockQuantity) || 0,
    reorderLevel: Number(req.body.reorderLevel) || 10,
    warehouseId: req.body.warehouseId || warehouses[0].id,
    warehouseName: req.body.warehouseName || warehouses[0].name,
    batchNumber: req.body.batchNumber || `BATCH-${new Date().getFullYear()}-01`,
    expiryDate: req.body.expiryDate || '',
    imageUrl: req.body.imageUrl || 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80',
    status: 'ACTIVE',
    rating: 5.0,
    reviewCount: 0,
  };

  products.unshift(newProduct as any);

  // If initial stock was provided, create an audit inventory transaction (Rule: Never overwrite stock without a transaction)
  if (newProduct.stockQuantity > 0) {
    inventoryTransactions.unshift({
      id: `tx_${Date.now()}`,
      companyId: newProduct.companyId,
      productId: newProduct.id,
      productName: newProduct.name,
      sku: newProduct.sku,
      warehouseId: newProduct.warehouseId,
      warehouseName: newProduct.warehouseName,
      type: 'STOCK_RECEIVED',
      quantity: newProduct.stockQuantity,
      previousQuantity: 0,
      newQuantity: newProduct.stockQuantity,
      unitPrice: newProduct.wholesalePrice,
      userId: 'usr_admin',
      userName: 'Ato Kassahun Worku',
      notes: 'Initial catalog stock on product creation',
      batchNumber: newProduct.batchNumber,
      timestamp: new Date().toISOString(),
    });
  }

  // Audit Log
  auditLogs.unshift({
    id: `log_${Date.now()}`,
    companyId: newProduct.companyId,
    userId: 'usr_admin',
    userName: 'Ato Kassahun Worku',
    userRole: currentActiveRole as any,
    action: 'CREATE_PRODUCT',
    entity: 'Product',
    entityId: newProduct.id,
    details: `Added new product: ${newProduct.name} (SKU: ${newProduct.sku})`,
    timestamp: new Date().toISOString(),
    ipAddress: (req.ip as string) || '127.0.0.1',
  });

  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req: Request, res: Response) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const oldProduct = products[index];
  products[index] = { ...oldProduct, ...req.body };

  // Log price change if occurred
  if (req.body.wholesalePrice && req.body.wholesalePrice !== oldProduct.wholesalePrice) {
    auditLogs.unshift({
      id: `log_${Date.now()}`,
      companyId: oldProduct.companyId,
      userId: 'usr_admin',
      userName: 'Ato Kassahun Worku',
      userRole: currentActiveRole as any,
      action: 'PRICE_UPDATE',
      entity: 'Product',
      entityId: oldProduct.id,
      details: `Wholesale price changed from ${oldProduct.wholesalePrice} ETB to ${req.body.wholesalePrice} ETB`,
      timestamp: new Date().toISOString(),
      ipAddress: (req.ip as string) || '127.0.0.1',
    });
  }

  res.json(products[index]);
});

app.delete('/api/products/:id', (req: Request, res: Response) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  product.status = 'ARCHIVED';

  auditLogs.unshift({
    id: `log_${Date.now()}`,
    companyId: product.companyId,
    userId: 'usr_admin',
    userName: 'Ato Kassahun Worku',
    userRole: currentActiveRole as any,
    action: 'ARCHIVE_PRODUCT',
    entity: 'Product',
    entityId: product.id,
    details: `Archived product: ${product.name}`,
    timestamp: new Date().toISOString(),
    ipAddress: (req.ip as string) || '127.0.0.1',
  });

  res.json({ status: 'archived', id: product.id });
});

// 4. Inventory Endpoints
app.get('/api/inventory', (req: Request, res: Response) => {
  const totalValuation = products.reduce((acc, p) => acc + p.stockQuantity * p.wholesalePrice, 0);
  res.json({
    totalValuation,
    healthyItemsCount: products.filter((p) => p.stockQuantity > p.reorderLevel).length,
    criticalItemsCount: products.filter((p) => p.stockQuantity <= p.reorderLevel).length,
    products,
    recentTransactions: inventoryTransactions.slice(0, 50),
  });
});

app.post('/api/inventory/receive', (req: Request, res: Response) => {
  const { productId, warehouseId, quantity, unitPrice, batchNumber, notes } = req.body;
  const product = products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const qty = Number(quantity);
  if (isNaN(qty) || qty <= 0) {
    res.status(400).json({ error: 'Invalid quantity' });
    return;
  }

  const previousQuantity = product.stockQuantity;
  product.stockQuantity += qty;
  if (batchNumber) product.batchNumber = batchNumber;

  const tx = {
    id: `tx_${Date.now()}`,
    companyId: product.companyId,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    warehouseId: warehouseId || product.warehouseId,
    warehouseName: product.warehouseName,
    type: 'STOCK_RECEIVED',
    quantity: qty,
    previousQuantity,
    newQuantity: product.stockQuantity,
    unitPrice: unitPrice || product.wholesalePrice,
    userId: 'usr_wh_mgr',
    userName: 'Dawit Mengistu',
    notes: notes || 'Stock received into depot via purchase/production line',
    batchNumber: batchNumber || product.batchNumber,
    timestamp: new Date().toISOString(),
  };

  inventoryTransactions.unshift(tx as any);

  auditLogs.unshift({
    id: `log_${Date.now()}`,
    companyId: product.companyId,
    userId: 'usr_wh_mgr',
    userName: 'Dawit Mengistu',
    userRole: 'WAREHOUSE_MANAGER',
    action: 'INVENTORY_RECEIVE',
    entity: 'Inventory',
    entityId: tx.id,
    details: `Received +${qty} units of ${product.name} at ${tx.warehouseName}`,
    timestamp: new Date().toISOString(),
    ipAddress: (req.ip as string) || '127.0.0.1',
  });

  res.status(201).json({ product, transaction: tx });
});

app.post('/api/inventory/adjust', (req: Request, res: Response) => {
  const { productId, quantityChange, type, reason } = req.body;
  const product = products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const delta = Number(quantityChange);
  const previousQuantity = product.stockQuantity;
  const newQty = Math.max(0, previousQuantity + delta);
  product.stockQuantity = newQty;

  const tx = {
    id: `tx_${Date.now()}`,
    companyId: product.companyId,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    warehouseId: product.warehouseId,
    warehouseName: product.warehouseName,
    type: type || (delta < 0 ? 'STOCK_DAMAGED' : 'STOCK_ADJUSTED'),
    quantity: delta,
    previousQuantity,
    newQuantity: newQty,
    unitPrice: product.wholesalePrice,
    userId: 'usr_admin',
    userName: 'Ato Kassahun Worku',
    notes: reason || 'Inventory adjustment / damage report',
    batchNumber: product.batchNumber,
    timestamp: new Date().toISOString(),
  };

  inventoryTransactions.unshift(tx as any);

  auditLogs.unshift({
    id: `log_${Date.now()}`,
    companyId: product.companyId,
    userId: 'usr_admin',
    userName: 'Ato Kassahun Worku',
    userRole: currentActiveRole as any,
    action: 'INVENTORY_ADJUST',
    entity: 'Inventory',
    entityId: tx.id,
    details: `Adjusted stock by ${delta} units (${type}): ${reason}`,
    timestamp: new Date().toISOString(),
    ipAddress: (req.ip as string) || '127.0.0.1',
  });

  res.json({ product, transaction: tx });
});

// 5. Warehouses & Transfers
app.get('/api/warehouses', (req: Request, res: Response) => {
  res.json(warehouses);
});

app.post('/api/warehouses', (req: Request, res: Response) => {
  const newWh = {
    id: `wh_${Date.now()}`,
    companyId: req.body.companyId || currentCompanyId,
    name: req.body.name,
    city: req.body.city,
    region: req.body.region,
    address: req.body.address,
    location: {
      latitude: Number(req.body.latitude) || 9.02,
      longitude: Number(req.body.longitude) || 38.74,
      city: req.body.city,
      region: req.body.region,
      country: 'Ethiopia',
    },
    managerName: req.body.managerName || 'Depot Manager',
    managerPhone: req.body.managerPhone || '+251 91 000 0000',
    capacityUnits: Number(req.body.capacityUnits) || 30000,
    currentStockUnits: 0,
    utilizationPercent: 0,
    branchesCount: Number(req.body.branchesCount) || 1,
  };
  warehouses.push(newWh as any);
  res.status(201).json(newWh);
});

app.get('/api/stock-transfers', (req: Request, res: Response) => {
  res.json(stockTransfers);
});

app.post('/api/stock-transfers', (req: Request, res: Response) => {
  const { productId, fromWarehouseId, toWarehouseId, quantity } = req.body;
  const product = products.find((p) => p.id === productId);
  const fromWh = warehouses.find((w) => w.id === fromWarehouseId);
  const toWh = warehouses.find((w) => w.id === toWarehouseId);

  if (!product || !fromWh || !toWh) {
    res.status(400).json({ error: 'Invalid product or warehouse selection' });
    return;
  }
  const qty = Number(quantity);
  if (product.stockQuantity < qty) {
    res.status(400).json({ error: 'Insufficient stock in source warehouse' });
    return;
  }

  // Deduct from source product
  product.stockQuantity -= qty;

  const newTransfer = {
    id: `trf_${Date.now()}`,
    companyId: product.companyId,
    productId: product.id,
    productName: product.name,
    fromWarehouseId: fromWh.id,
    fromWarehouseName: fromWh.name,
    toWarehouseId: toWh.id,
    toWarehouseName: toWh.name,
    quantity: qty,
    requestedBy: 'Chala Gemechu',
    status: 'IN_TRANSIT',
    approvedBy: 'Dawit Mengistu',
    trackingNumber: `TRF-ETH-${Math.floor(1000 + Math.random() * 9000)}`,
    requestedAt: new Date().toISOString(),
  };

  stockTransfers.unshift(newTransfer as any);

  // Create Transaction
  inventoryTransactions.unshift({
    id: `tx_${Date.now()}`,
    companyId: product.companyId,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    warehouseId: fromWh.id,
    warehouseName: fromWh.name,
    type: 'STOCK_TRANSFERRED',
    quantity: -qty,
    previousQuantity: product.stockQuantity + qty,
    newQuantity: product.stockQuantity,
    unitPrice: product.wholesalePrice,
    userId: 'usr_wh_mgr',
    userName: 'Dawit Mengistu',
    notes: `Transfer dispatched to ${toWh.name} (Tracking: ${newTransfer.trackingNumber})`,
    batchNumber: product.batchNumber,
    timestamp: new Date().toISOString(),
  });

  res.status(201).json(newTransfer);
});

app.post('/api/stock-transfers/:id/status', (req: Request, res: Response) => {
  const transfer = stockTransfers.find((t) => t.id === req.params.id);
  if (!transfer) {
    res.status(404).json({ error: 'Transfer not found' });
    return;
  }
  const { status } = req.body;
  transfer.status = status;

  if (status === 'RECEIVED') {
    transfer.receivedAt = new Date().toISOString();
    // Add stock to target warehouse
    const product = products.find((p) => p.id === transfer.productId);
    if (product) {
      product.stockQuantity += transfer.quantity;
      inventoryTransactions.unshift({
        id: `tx_${Date.now()}`,
        companyId: transfer.companyId,
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        warehouseId: transfer.toWarehouseId,
        warehouseName: transfer.toWarehouseName,
        type: 'STOCK_RECEIVED',
        quantity: transfer.quantity,
        previousQuantity: product.stockQuantity - transfer.quantity,
        newQuantity: product.stockQuantity,
        unitPrice: product.wholesalePrice,
        userId: 'usr_wh_rec',
        userName: 'Receiving Officer',
        notes: `Transfer received and stocked from ${transfer.fromWarehouseName}`,
        batchNumber: product.batchNumber,
        timestamp: new Date().toISOString(),
      });
    }
  }

  res.json(transfer);
});

// 6. Employees & Field Sales Visits
app.get('/api/employees', (req: Request, res: Response) => {
  res.json(employees);
});

app.post('/api/employees/check-in', (req: Request, res: Response) => {
  const { employeeId, locationName, latitude, longitude } = req.body;
  const emp = employees.find((e) => e.id === employeeId || e.employeeId === employeeId) || employees[0];
  emp.lastCheckIn = {
    time: new Date().toISOString(),
    location: locationName || 'Bole Commercial Corridor, Addis Ababa',
    latitude: latitude || 8.9954,
    longitude: longitude || 38.7889,
  };
  res.json({ status: 'success', checkIn: emp.lastCheckIn, employee: emp });
});

app.get('/api/sales-visits', (req: Request, res: Response) => {
  res.json(salesVisits);
});

app.post('/api/sales-visits', (req: Request, res: Response) => {
  const newVisit = {
    id: `vst_${Date.now()}`,
    companyId: req.body.companyId || currentCompanyId,
    employeeId: req.body.employeeId || 'emp_001',
    employeeName: req.body.employeeName || 'Yonas Tadesse',
    customerName: req.body.customerName || 'Retail Customer Shop',
    customerPhone: req.body.customerPhone || '+251 91 100 0000',
    location: req.body.location || {
      latitude: 8.9954,
      longitude: 38.7889,
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      country: 'Ethiopia',
      address: 'Piazza Central Trade Area',
    },
    purpose: req.body.purpose || 'Product presentation and catalog review',
    productsDiscussed: req.body.productsDiscussed || ['Muger OPC 42.5N Structural Cement (50kg)'],
    orderPlacedId: req.body.orderPlacedId,
    orderTotal: req.body.orderTotal || 0,
    notes: req.body.notes || 'Customer positive towards pricing schedule',
    timestamp: new Date().toISOString(),
    isGpsVerified: true,
  };

  salesVisits.unshift(newVisit as any);

  // If order total was generated, credit employee monthly achievement & commission (3%)
  const emp = employees.find((e) => e.id === newVisit.employeeId);
  if (emp && newVisit.orderTotal && newVisit.orderTotal > 0) {
    emp.monthlyAchievement += newVisit.orderTotal;
    emp.commissionEarned += Math.round(newVisit.orderTotal * 0.03);
  }

  res.status(201).json(newVisit);
});

// 7. Orders & Marketplace Checkout
app.get('/api/orders', (req: Request, res: Response) => {
  res.json(orders);
});

app.post('/api/orders', (req: Request, res: Response) => {
  const { customerName, customerPhone, deliveryAddress, city, items, paymentMethod } = req.body;

  let subtotal = 0;
  const processedItems = (items || []).map((item: any) => {
    const p = products.find((prod) => prod.id === item.productId);
    const price = p ? p.wholesalePrice : 1200;
    const itemTotal = price * (item.quantity || 1);
    subtotal += itemTotal;

    // Deduct stock immediately
    if (p) {
      const prev = p.stockQuantity;
      p.stockQuantity = Math.max(0, p.stockQuantity - (item.quantity || 1));
      inventoryTransactions.unshift({
        id: `tx_${Date.now()}`,
        companyId: p.companyId,
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        warehouseId: p.warehouseId,
        warehouseName: p.warehouseName,
        type: 'STOCK_SOLD',
        quantity: -(item.quantity || 1),
        previousQuantity: prev,
        newQuantity: p.stockQuantity,
        unitPrice: price,
        userId: 'usr_order_sys',
        userName: customerName || 'Marketplace Customer',
        notes: `Order checkout item (Payment: ${paymentMethod || 'TELEBIRR'})`,
        batchNumber: p.batchNumber,
        timestamp: new Date().toISOString(),
      });
    }

    return {
      productId: item.productId,
      productName: p ? p.name : 'Ordered Item',
      sku: p ? p.sku : 'SKU-ORD',
      unitPrice: price,
      quantity: item.quantity || 1,
      subtotal: itemTotal,
    };
  });

  const taxAmount = Math.round(subtotal * 0.15);
  const deliveryFee = 2500;
  const totalAmount = subtotal + taxAmount + deliveryFee;

  const newOrder = {
    id: `ord_${Date.now()}`,
    companyId: currentCompanyId,
    companyName: 'Muger Cement & Industrial Works',
    customerId: `cust_${Date.now().toString().slice(-4)}`,
    customerName: customerName || 'Direct Marketplace Buyer',
    customerPhone: customerPhone || '+251 91 123 4567',
    deliveryAddress: deliveryAddress || 'Bole Medhanialem Sector, Addis Ababa',
    city: city || 'Addis Ababa',
    items: processedItems,
    subtotal,
    taxAmount,
    deliveryFee,
    totalAmount,
    currency: 'ETB',
    paymentMethod: paymentMethod || 'TELEBIRR',
    paymentStatus: 'PAID', // Simulated instant clearing for Telebirr / CBE
    orderStatus: 'CONFIRMED',
    deliveryStatus: 'CONFIRMED',
    assignedDriverId: 'emp_004',
    assignedDriverName: 'Bereket Assefa',
    driverPhone: '+251 94 444 3322',
    placedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: 'Order placed via NUR Multilateral Marketplace',
  };

  orders.unshift(newOrder as any);

  // Automatically spawn Delivery task
  const newDelivery = {
    id: `deliv_${Date.now()}`,
    orderId: newOrder.id,
    companyId: newOrder.companyId,
    driverId: 'emp_004',
    driverName: 'Bereket Assefa',
    customerName: newOrder.customerName,
    customerPhone: newOrder.customerPhone,
    destinationAddress: newOrder.deliveryAddress,
    destinationCity: newOrder.city,
    status: 'CONFIRMED',
    etaMinutes: 45,
  };
  deliveries.unshift(newDelivery as any);

  res.status(201).json({ order: newOrder, delivery: newDelivery });
});

app.put('/api/orders/:id/status', (req: Request, res: Response) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const { orderStatus, deliveryStatus } = req.body;
  if (orderStatus) order.orderStatus = orderStatus;
  if (deliveryStatus) order.deliveryStatus = deliveryStatus;
  order.updatedAt = new Date().toISOString();
  res.json(order);
});

// 8. Deliveries & Driver Management
app.get('/api/deliveries', (req: Request, res: Response) => {
  res.json(deliveries);
});

app.put('/api/deliveries/:id/status', (req: Request, res: Response) => {
  const delivery = deliveries.find((d) => d.id === req.params.id);
  if (!delivery) {
    res.status(404).json({ error: 'Delivery not found' });
    return;
  }
  const { status, proofNotes } = req.body;
  delivery.status = status;
  if (proofNotes) delivery.proofNotes = proofNotes;

  if (status === 'PICKED_UP') {
    delivery.pickedUpAt = new Date().toISOString();
  } else if (status === 'DELIVERED') {
    delivery.deliveredAt = new Date().toISOString();
    delivery.proofOfDeliveryUrl = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&auto=format&fit=crop&q=80';
  }

  // Sync back to corresponding order
  const order = orders.find((o) => o.id === delivery.orderId);
  if (order) {
    order.deliveryStatus = status;
    if (status === 'DELIVERED') {
      order.orderStatus = 'DELIVERED';
    }
  }

  res.json(delivery);
});

// 9. Customer Product Requests & Supplier Matching
app.get('/api/customer-requests', (req: Request, res: Response) => {
  res.json(customerRequests);
});

app.post('/api/customer-requests', (req: Request, res: Response) => {
  const { productTitle, category, quantity, targetMaxPrice, urgency, city } = req.body;

  const matches = calculateSmartSupplierMatch({
    productTitle,
    category: category || 'Construction',
    quantity: Number(quantity) || 10,
    targetMaxPrice: Number(targetMaxPrice) || undefined,
  });

  const newRequest = {
    id: `req_${Date.now()}`,
    customerId: `cust_${Date.now().toString().slice(-4)}`,
    customerName: req.body.customerName || 'Registered Enterprise Client',
    customerPhone: req.body.customerPhone || '+251 91 222 9988',
    productTitle: productTitle || 'High Performance Building Material',
    category: category || 'Construction',
    quantity: Number(quantity) || 20,
    targetMaxPrice: Number(targetMaxPrice) || 3000,
    urgency: urgency || 'HIGH',
    city: city || 'Addis Ababa',
    location: {
      latitude: 9.01,
      longitude: 38.75,
      city: city || 'Addis Ababa',
      region: 'Addis Ababa',
      country: 'Ethiopia',
    },
    status: matches.length > 0 ? 'MATCHED' : 'PENDING',
    matchedSuppliers: matches,
    createdAt: new Date().toISOString(),
  };

  customerRequests.unshift(newRequest as any);
  res.status(201).json(newRequest);
});

app.post('/api/supplier-matching', (req: Request, res: Response) => {
  const matches = calculateSmartSupplierMatch(req.body);
  res.json({
    request: req.body,
    bestMatch: matches[0] || null,
    allMatches: matches,
    scoringCriteria: {
      availabilityWeight: '35%',
      distanceWeight: '25%',
      priceWeight: '20%',
      ratingWeight: '10%',
      deliverySpeedWeight: '10%',
    }
  });
});

// 10. AI Demand Intelligence & Heatmap
app.get('/api/demand/heatmap', (req: Request, res: Response) => {
  res.json(demandDataPoints);
});

app.get('/api/demand/forecast', async (req: Request, res: Response) => {
  const { productId, horizon } = req.query;
  const targetProduct = products.find((p) => p.id === productId) || products[0];
  const horizonDays = horizon === '30' ? 30 : horizon === '90' ? 90 : 7;

  // Baseline algorithmic projection
  const dailyRunRate = Math.max(8, Math.round(targetProduct.stockQuantity / 25));
  const predictedDemandUnits = dailyRunRate * horizonDays;
  const projectedStockoutDays = Math.max(1, Math.round(targetProduct.stockQuantity / dailyRunRate));
  const recommendedReorderQty = Math.max(100, Math.round(predictedDemandUnits * 1.3 - targetProduct.stockQuantity));

  let keyInsights = `Based on regional distribution in Addis Ababa and Adama corridors, demand for ${targetProduct.name} is accelerating ahead of seasonal infrastructure cycles.`;

  // Use Gemini AI if key is present to enrich forecasting reasoning
  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `You are the lead supply chain forecasting AI for NUR Platform in Ethiopia.
Product: "${targetProduct.name}"
Category: "${targetProduct.category}"
Current Stock: ${targetProduct.stockQuantity} units
Forecast Horizon: ${horizonDays} days
Calculated run rate: ~${dailyRunRate} units/day.

Write a 2-sentence executive forecasting insight considering Ethiopian market dynamics (e.g. regional logistics corridors, commercial seasons, local inflation hedge). Do not give financial advice. Output only the 2 sentences plain text.`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      if (aiResponse.text && aiResponse.text.trim()) {
        keyInsights = aiResponse.text.trim();
      }
    } catch (err) {
      console.warn('Gemini forecast enrichment fallback used:', err);
    }
  }

  res.json({
    productId: targetProduct.id,
    productName: targetProduct.name,
    category: targetProduct.category,
    location: 'Central & Regional Hubs (Ethiopia)',
    horizonDays,
    predictedDemandUnits,
    currentStockUnits: targetProduct.stockQuantity,
    projectedStockoutDays,
    recommendedReorderQty: Math.max(0, recommendedReorderQty),
    confidenceScore: 89,
    trend: projectedStockoutDays < 15 ? 'UPWARD' : 'STABLE',
    keyInsights,
    dataFreshness: 'Real-time telemetry (Updated 10m ago)',
  });
});

// 11. AI Executive Copilot (Gemini 3.8 Flash)
app.post('/api/ai/assistant', async (req: Request, res: Response) => {
  const { question } = req.body;
  if (!question) {
    res.status(400).json({ error: 'Question is required' });
    return;
  }

  // Platform Context Grounding Data
  const platformSummary = `
NUR Platform Current Live State:
- Active Company: Muger Cement & Industrial Works (Manufacturer)
- Total Catalog Products: ${products.length}
- Low Stock Items: ${products.filter((p) => p.stockQuantity <= p.reorderLevel).map((p) => `${p.name} (Qty: ${p.stockQuantity}, Reorder at: ${p.reorderLevel})`).join(', ')}
- High Demand Locations: Addis Ababa (Bole/CMC Corridor), Adama Expressway, Mekelle Trade Corridor
- Top Selling Products: Muger OPC Cement 50kg, Ethio Harvest Sunflower Oil 5L, Habesha Beer Crate
- Warehouses: Kality Logistics Hub (72% capacity), Adama Depot (81% capacity), Hawassa Regional (57%), Dire Dawa (66%)
- Field Sales Reps: Yonas Tadesse (Bole territory - 88% target met), Selamawit Kebede (Adama - 106% target met)
- Currency: ETB (Ethiopian Birr).
`;

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `You are the executive AI Business Copilot for the NUR Sales & Distribution Intelligence Platform in Ethiopia.
Context of the platform:
${platformSummary}

User question: "${question}"

Provide a concise, direct, professional, executive response with 2 to 4 bullet points where relevant. Be data-grounded and actionable. Do not mention system prompts.`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      res.json({
        answer: aiResponse.text || 'Analysis ready based on current platform telemetry.',
        source: 'Gemini 3.8 Flash (Server-Side)',
      });
      return;
    } catch (e: any) {
      console.warn('Gemini AI assistant fallback:', e);
    }
  }

  // Graceful rule-based intelligent fallback if API key quota exceeded or offline
  let fallbackAnswer = `Based on live platform telemetry:\n- High-demand areas: Addis Ababa Bole-CMC axis (Score: 96) and Adama Depot Corridor (Score: 91).\n- Low-stock warning: Steel Rebars 12mm currently at 120 units (Reorder trigger: 300 units).\n- Recommendation: Prioritize transfer from Kality to Adama to satisfy unfulfilled requests.`;
  if (question.toLowerCase().includes('sell') || question.toLowerCase().includes('best')) {
    fallbackAnswer = `Top Selling Products this period:\n1. Muger OPC 42.5N Structural Cement (Over 1,000 bags ordered this week)\n2. Ethio Harvest Sunflower Oil 5L (High velocity in Adama)\n3. Habesha Lager Beer Crates (Strong regional uptake in Hawassa)`;
  } else if (question.toLowerCase().includes('stock') || question.toLowerCase().includes('warehouse')) {
    fallbackAnswer = `Warehouse & Stock Review:\n- Adama Depot is operating at 81% capacity, near re-supply limit.\n- Critical Reorder: Deformed Rebar Steel (Only 120 units remaining vs 300 reorder point).\n- Recommendation: Place stock production batch within 48 hours.`;
  }

  res.json({
    answer: fallbackAnswer,
    source: 'NUR Rule-Based Grounding Engine',
  });
});

// 12. Advertising & Promotions
app.get('/api/advertisements', (req: Request, res: Response) => {
  res.json(adCampaigns);
});

app.post('/api/advertisements', (req: Request, res: Response) => {
  const newAd = {
    id: `ad_${Date.now()}`,
    companyId: currentCompanyId,
    companyName: 'Muger Cement & Industrial Works',
    productId: req.body.productId || products[0].id,
    productName: req.body.productName || products[0].name,
    type: req.body.type || 'FEATURED_PRODUCT',
    targetLocation: req.body.targetLocation || 'Addis Ababa & Central Corridor',
    budgetEtb: Number(req.body.budgetEtb) || 20000,
    spentEtb: 0,
    impressions: 0,
    clicks: 0,
    orders: 0,
    conversionRate: 0,
    status: 'ACTIVE',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
  };
  adCampaigns.unshift(newAd as any);
  res.status(201).json(newAd);
});

// 13. Audit Logs
app.get('/api/audit-logs', (req: Request, res: Response) => {
  res.json(auditLogs);
});

// 14. African Expansion Configuration (Requirement #37)
app.get('/api/country-configs', (req: Request, res: Response) => {
  res.json([
    {
      countryCode: 'ET',
      countryName: 'Ethiopia',
      currency: 'ETB',
      currencySymbol: 'Br',
      phonePrefix: '+251',
      phoneFormat: '+251 9X XXX XXXX',
      defaultTaxPercent: 15,
      primaryLanguages: ['am', 'om', 'ti', 'so', 'en'],
      paymentProviders: ['Telebirr', 'CBE Birr', 'Commercial Bank of Ethiopia', 'Dashen Bank', 'Cash on Delivery'],
      majorRegions: ['Addis Ababa', 'Oromia', 'Sidama', 'Dire Dawa', 'Amhara', 'Tigray', 'Somali Region', 'Afar'],
    },
    {
      countryCode: 'KE',
      countryName: 'Kenya',
      currency: 'KES',
      currencySymbol: 'KSh',
      phonePrefix: '+254',
      phoneFormat: '+254 7XX XXX XXX',
      defaultTaxPercent: 16,
      primaryLanguages: ['en', 'sw'],
      paymentProviders: ['M-Pesa', 'Equity Bank', 'KCB', 'Airtel Money'],
      majorRegions: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'],
    },
    {
      countryCode: 'RW',
      countryName: 'Rwanda',
      currency: 'RWF',
      currencySymbol: 'FRw',
      phonePrefix: '+250',
      phoneFormat: '+250 78X XXX XXX',
      defaultTaxPercent: 18,
      primaryLanguages: ['en', 'fr', 'rw'],
      paymentProviders: ['MTN Mobile Money', 'Airtel Money', 'BK'],
      majorRegions: ['Kigali', 'Musanze', 'Rubavu', 'Huye'],
    },
    {
      countryCode: 'NG',
      countryName: 'Nigeria',
      currency: 'NGN',
      currencySymbol: '₦',
      phonePrefix: '+234',
      phoneFormat: '+234 8XX XXX XXXX',
      defaultTaxPercent: 7.5,
      primaryLanguages: ['en', 'ha', 'yo', 'ig'],
      paymentProviders: ['Paystack', 'Flutterwave', 'Interswitch', 'NIBSS Instant'],
      majorRegions: ['Lagos', 'Abuja', 'Kano', 'Rivers', 'Oyo'],
    }
  ]);
});

// 15. Phase 2 Routes & Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', phase: 'PHASE_2_ACTIVE', timestamp: new Date().toISOString() });
});

registerPhase2Routes(app, {
  companies,
  warehouses,
  products,
  inventoryTransactions,
  stockTransfers,
  employees,
  salesVisits,
  orders,
  deliveries,
  customerRequests,
  demandDataPoints,
  adCampaigns,
  auditLogs,
  getCurrentRole: () => currentActiveRole,
  getCurrentCompanyId: () => currentCompanyId,
});

// ----------------------------------------------------
// VITE MIDDLEWARE SETUP
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NUR Platform Backend Engine running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
