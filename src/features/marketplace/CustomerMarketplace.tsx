import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, SupplierProfile, Order } from '../../types';
import {
  Search,
  ShoppingCart,
  ShieldCheck,
  Star,
  Truck,
  MapPin,
  Filter,
  Building2,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Navigation,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquare,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';

export const CustomerMarketplace: React.FC<{ onOpenCart: () => void }> = ({ onOpenCart }) => {
  const {
    supplierProfiles,
    orders,
    reviews,
    customerAddresses,
    userGpsLocation,
    requestUserGpsLocation,
    addToCart,
    cancelOrderWithRules,
    submitReview,
    addCustomerAddress,
    deleteCustomerAddress,
    currency,
  } = useApp();

  // Customer App Sub-Navigation: HOME/CATALOG | NEARBY ("Products Near You") | SUPPLIERS | ORDERS & TRACKING | SAVED ADDRESSES
  const [activeSubView, setActiveSubView] = useState<
    'DISCOVER' | 'NEARBY' | 'SUPPLIERS' | 'MY_ORDERS' | 'ADDRESSES'
  >('DISCOVER');

  // Search & Pagination State (Server-Backed Paginated Discovery)
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSupplierType, setSelectedSupplierType] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [maxDistanceKm, setMaxDistanceKm] = useState<string>('');
  const [minRating, setMinRating] = useState<string>('0');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [paginatedProducts, setPaginatedProducts] = useState<Product[]>([]);
  const [paginationMeta, setPaginationMeta] = useState({
    page: 1,
    limit: 6,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Nearby Products State
  const [nearbyItems, setNearbyItems] = useState<any[]>([]);

  // Modals: Product Details, Supplier Profile, Order Review, Order Cancel
  const [selectedProductModal, setSelectedProductModal] = useState<Product | null>(null);
  const [selectedSupplierModal, setSelectedSupplierModal] = useState<SupplierProfile | null>(null);
  const [selectedOrderForReview, setSelectedOrderForReview] = useState<Order | null>(null);
  const [reviewForm, setReviewForm] = useState({
    supplierRating: 5,
    productRating: 5,
    deliveryRating: 5,
    comment: '',
  });
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);
  const [cancelFeedback, setCancelFeedback] = useState<string | null>(null);

  // New Address Form
  const [addrLabel, setAddrLabel] = useState<'Home' | 'Office' | 'Other'>('Office');
  const [addrCity, setAddrCity] = useState('Addis Ababa');
  const [addrRegion, setAddrRegion] = useState('Addis Ababa');
  const [addrStreet, setAddrStreet] = useState('');

  const categories = ['ALL', 'Construction', 'Food', 'Beverage', 'Agriculture', 'Household', 'Cosmetics'];

  // Debounce search input (Requirement #34)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch paginated marketplace products from backend
  useEffect(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: '6',
      lat: String(userGpsLocation.latitude),
      lng: String(userGpsLocation.longitude),
    });
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (selectedCategory !== 'ALL') params.set('category', selectedCategory);
    if (selectedSupplierType !== 'ALL') params.set('supplierType', selectedSupplierType);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (maxDistanceKm) params.set('maxDistanceKm', maxDistanceKm);
    if (Number(minRating) > 0) params.set('minRating', minRating);
    if (inStockOnly) params.set('inStockOnly', 'true');

    fetch(`/api/marketplace/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setPaginatedProducts(data.items);
          setPaginationMeta(data.pagination);
        }
      })
      .catch((err) => console.error('Paginated discovery error:', err));
  }, [
    debouncedQuery,
    selectedCategory,
    selectedSupplierType,
    maxPrice,
    maxDistanceKm,
    minRating,
    inStockOnly,
    page,
    userGpsLocation,
  ]);

  // Fetch "Products Near You" using customer's GPS coordinates
  useEffect(() => {
    fetch(
      `/api/marketplace/nearby?lat=${userGpsLocation.latitude}&lng=${userGpsLocation.longitude}&radiusKm=120`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data && Array.isArray(data.nearbyProducts)) {
          setNearbyItems(data.nearbyProducts);
        }
      })
      .catch((err) => console.error('Nearby products error:', err));
  }, [userGpsLocation]);

  const verifiedSuppliers = supplierProfiles.filter((s) => s.verificationStatus === 'VERIFIED');

  const handleOpenSupplierByCompanyId = (companyId: string) => {
    const found = supplierProfiles.find((s) => s.companyId === companyId);
    if (found) setSelectedSupplierModal(found);
  };

  const handleCancelOrder = async (orderId: string) => {
    const res = await cancelOrderWithRules(orderId, 'Customer requested cancellation from Order Tracking');
    setCancelFeedback(res.message || 'Order status updated');
    setTimeout(() => setCancelFeedback(null), 5000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForReview) return;
    const res = await submitReview({
      orderId: selectedOrderForReview.id,
      customerId: selectedOrderForReview.customerId,
      customerName: selectedOrderForReview.customerName,
      ...reviewForm,
    });
    if (res.ok) {
      setReviewFeedback('Thank you! Your verified transaction rating & review has been published.');
      setTimeout(() => {
        setSelectedOrderForReview(null);
        setReviewFeedback(null);
      }, 2000);
    } else {
      setReviewFeedback(res.error || 'Could not submit review.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet.trim()) return;
    await addCustomerAddress({
      customerId: 'cust_001',
      label: addrLabel,
      city: addrCity,
      region: addrRegion,
      streetDescription: addrStreet,
      latitude: userGpsLocation.latitude,
      longitude: userGpsLocation.longitude,
      isDefault: customerAddresses.length === 0,
    });
    setAddrStreet('');
  };

  return (
    <div className="space-y-6">
      {/* Top Customer Experience Bar & GPS Location Selector */}
      <div className="bg-stone-900 text-white rounded-2xl p-6 border border-stone-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <span>Verified Multi-Company B2B & B2C Marketplace</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time GPS Proximity</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Discover Products from Verified Manufacturers, Importers & Wholesalers
            </h1>
            <p className="text-xs text-stone-300">
              Browse certified stock, compare real geographic distances, inspect verified supplier profiles, and track deliveries step-by-step.
            </p>
          </div>

          {/* Customer GPS Location Control (Requirement #5) */}
          <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="text-stone-400 block text-[10px]">Active Delivery / Search GPS</span>
                <span className="font-semibold text-white">
                  {userGpsLocation.city} ({userGpsLocation.latitude.toFixed(3)}°N, {userGpsLocation.longitude.toFixed(3)}°E)
                </span>
              </div>
            </div>
            <select
              value={userGpsLocation.city}
              onChange={(e) => requestUserGpsLocation(e.target.value)}
              aria-label="Select Customer Hub Location"
              className="px-2.5 py-1.5 bg-stone-800 border border-stone-700 rounded-lg text-xs text-white font-medium cursor-pointer"
            >
              <option value="Addis Ababa">Addis Ababa (Bole/Central)</option>
              <option value="Adama">Adama (Expressway Corridor)</option>
              <option value="Hawassa">Hawassa (Sidama Hub)</option>
              <option value="Dire Dawa">Dire Dawa (Eastern Hub)</option>
              <option value="Bishoftu">Bishoftu (Oromia)</option>
            </select>
          </div>
        </div>

        {/* Customer Flow Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 mt-5 pt-4 border-t border-stone-800">
          {[
            { id: 'DISCOVER', label: '1. Product Discovery & Search' },
            { id: 'NEARBY', label: `2. Products Near You (${nearbyItems.length})` },
            { id: 'SUPPLIERS', label: `3. Verified Suppliers (${verifiedSuppliers.length})` },
            { id: 'MY_ORDERS', label: `4. Order Tracking & Reviews (${orders.length})` },
            { id: 'ADDRESSES', label: `5. Saved Delivery Addresses (${customerAddresses.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubView(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeSubView === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-800/70 text-stone-300 hover:bg-stone-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VIEW 1: ADVANCED PAGINATED PRODUCT DISCOVERY                          */}
      {/* ===================================================================== */}
      {activeSubView === 'DISCOVER' && (
        <div className="space-y-5">
          {/* Search & Multi-Facet Filter Bar (Requirement #2) */}
          <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search by product name, SKU, brand, category, supplier, or city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-600 focus:outline-hidden"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  value={selectedSupplierType}
                  onChange={(e) => {
                    setSelectedSupplierType(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                >
                  <option value="ALL">All Supplier Tiers</option>
                  <option value="MANUFACTURER">Manufacturer</option>
                  <option value="IMPORTER">Importer</option>
                  <option value="DISTRIBUTOR">Distributor</option>
                  <option value="WHOLESALER">Wholesaler</option>
                  <option value="RETAILER">Retailer</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <input
                  type="number"
                  placeholder="Max Price (ETB)"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>

              <div className="md:col-span-2">
                <input
                  type="number"
                  placeholder="Max Distance (km)"
                  value={maxDistanceKm}
                  onChange={(e) => {
                    setMaxDistanceKm(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>

              <div className="md:col-span-1 flex items-center">
                <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="rounded border-stone-300 text-emerald-600"
                  />
                  <span>In Stock</span>
                </label>
              </div>
            </div>

            {/* Category Segmented Filter Buttons */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-stone-100">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                      selectedCategory === cat
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="text-xs text-stone-500 font-mono tabular-nums">
                Showing {paginatedProducts.length} of {paginationMeta.totalItems} verified products (Page {paginationMeta.page}/{paginationMeta.totalPages})
              </div>
            </div>
          </div>

          {/* Paginated Product Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col justify-between hover:border-stone-300 transition-colors"
              >
                <div>
                  <div className="relative h-44 bg-stone-100 overflow-hidden">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex items-center justify-between text-white text-xs">
                      <button
                        onClick={() => handleOpenSupplierByCompanyId(p.companyId)}
                        className="font-semibold hover:underline flex items-center gap-1 text-left cursor-pointer"
                      >
                        {p.supplierVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        <span className="truncate">{p.companyName}</span>
                      </button>
                      <span className="font-mono tabular-nums text-[11px] text-stone-200 shrink-0">
                        {p.distanceKm ?? 4.2} km
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    {/* Clean unboxed metadata row */}
                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <span>{p.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>SKU: {p.sku}</span>
                      <span aria-hidden="true">·</span>
                      <span>★ {p.rating} ({p.reviewCount})</span>
                    </div>

                    <h3 className="text-sm font-semibold text-stone-900 line-clamp-2">
                      {p.name}
                    </h3>

                    <p className="text-xs text-stone-600 line-clamp-2">
                      {p.description}
                    </p>

                    <div className="pt-2 border-t border-stone-100 flex items-baseline justify-between">
                      <div>
                        <span className="text-[11px] text-stone-500 block">Wholesale Unit Price</span>
                        <span className="text-base font-bold text-stone-900 font-mono tabular-nums">
                          {p.wholesalePrice.toLocaleString()} {currency}
                        </span>
                        <span className="text-[11px] text-stone-500 ml-1">/ {p.unit}</span>
                      </div>
                      <div className="text-right text-xs text-stone-600 font-mono tabular-nums">
                        <div>Stock: {p.stockQuantity.toLocaleString()}</div>
                        <div className="text-[11px] text-stone-500">MOQ: {p.moq}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-stone-50 border-t border-stone-100 flex items-center gap-2">
                  <button
                    onClick={() => setSelectedProductModal(p)}
                    className="px-3 py-2 border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 font-semibold text-xs rounded-lg cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    onClick={() => {
                      addToCart(p, p.moq);
                      onOpenCart();
                    }}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add to Cart ({p.moq})</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-stone-200 text-xs">
            <span className="text-stone-600">
              Page <strong>{paginationMeta.page}</strong> of <strong>{paginationMeta.totalPages}</strong> ({paginationMeta.totalItems} total items)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={!paginationMeta.hasPrevPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 border border-stone-300 rounded-lg font-semibold text-stone-700 disabled:opacity-40 hover:bg-stone-50 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                disabled={!paginationMeta.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 border border-stone-300 rounded-lg font-semibold text-stone-700 disabled:opacity-40 hover:bg-stone-50 cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: "PRODUCTS NEAR YOU" (Requirement #6)                          */}
      {/* ===================================================================== */}
      {activeSubView === 'NEARBY' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Products Near You — Geographic Coordinate Matching
              </h2>
              <p className="text-xs text-stone-500">
                Calculated using Haversine formula from your selected location ({userGpsLocation.city}: {userGpsLocation.latitude}°N, {userGpsLocation.longitude}°E)
              </p>
            </div>
            <div className="text-xs text-stone-600 font-mono tabular-nums">
              {nearbyItems.length} verified lots available nearby
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyItems.map((item) => (
              <div
                key={item.productId}
                className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-emerald-700">
                      ✓ Verified Business
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-stone-900">
                      Distance: {item.distanceKm} km
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-stone-900">{item.productName}</h3>

                  <div className="space-y-1 text-xs text-stone-600 pt-1 border-t border-stone-100 font-mono tabular-nums">
                    <div className="flex justify-between font-sans">
                      <span className="text-stone-500">Supplier:</span>
                      <button
                        onClick={() => handleOpenSupplierByCompanyId(item.supplierId)}
                        className="font-semibold text-stone-900 hover:underline cursor-pointer"
                      >
                        {item.supplierName}
                      </button>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 font-sans">Distance:</span>
                      <span className="font-semibold text-stone-900">{item.distanceKm} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 font-sans">Stock:</span>
                      <span className="font-semibold text-emerald-700">
                        {item.stock.toLocaleString()} {item.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 font-sans">Price:</span>
                      <span className="font-bold text-stone-900">
                        {item.price.toLocaleString()} {currency}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 font-sans">Estimated delivery:</span>
                      <span className="font-semibold text-stone-900">{item.estimatedDelivery}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    addToCart(item.product, item.moq);
                    onOpenCart();
                  }}
                  className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Order from Nearest Depot ({item.moq} {item.unit})
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 3: PUBLIC SUPPLIER PROFILES (Requirement #3 & #4)                */}
      {/* ===================================================================== */}
      {activeSubView === 'SUPPLIERS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {verifiedSuppliers.map((sup) => (
            <div
              key={sup.id}
              className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span>{sup.businessType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sup.city}, {sup.region}</span>
                    </div>
                    <h3 className="text-base font-bold text-stone-900 mt-0.5">{sup.companyName}</h3>
                  </div>
                  {sup.verificationStatus === 'VERIFIED' && (
                    <span className="text-xs font-semibold text-emerald-700 shrink-0">
                      ✓ Verified Business
                    </span>
                  )}
                </div>

                <p className="text-xs text-stone-600">{sup.description}</p>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-stone-100 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-stone-400 font-sans block text-[11px]">Rating</span>
                    <span className="font-bold text-stone-900">★ {sup.rating} / 5.0</span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-sans block text-[11px]">Completed Orders</span>
                    <span className="font-bold text-stone-900">{sup.completedOrdersCount}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-sans block text-[11px]">Delivery Fleet</span>
                    <span className="font-bold text-emerald-700 font-sans">
                      {sup.deliveryAvailable ? 'Available' : 'Pickup Only'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
                <span className="text-stone-500">
                  Contact: <strong className="text-stone-800 font-mono">{sup.contactPhone}</strong>
                </span>
                <button
                  onClick={() => setSelectedSupplierModal(sup)}
                  className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-lg cursor-pointer"
                >
                  View Public Storefront
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 4: ORDER TRACKING, TIMELINE, CANCELLATION & REVIEWS (#18,26,27,28)*/}
      {/* ===================================================================== */}
      {activeSubView === 'MY_ORDERS' && (
        <div className="space-y-4">
          {cancelFeedback && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-medium">
              {cancelFeedback}
            </div>
          )}

          {orders.map((ord) => {
            const steps = ['CONFIRMED', 'PREPARING', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED'];
            const currentIdx = Math.max(0, steps.indexOf(ord.deliveryStatus));
            const alreadyReviewed = reviews.some((r) => r.orderId === ord.id);

            return (
              <div
                key={ord.id}
                className="bg-white rounded-xl border border-stone-200 p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-mono font-bold text-stone-900">{ord.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>Seller: {ord.companyName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Placed: {new Date(ord.placedAt).toLocaleString()}</span>
                    </div>
                    <h3 className="text-sm font-bold text-stone-900 mt-1">
                      {ord.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                    </h3>
                  </div>

                  <div className="text-right font-mono tabular-nums">
                    <span className="text-sm font-bold text-stone-900 block">
                      {ord.totalAmount.toLocaleString()} {ord.currency}
                    </span>
                    <span className="text-xs text-stone-500 font-sans">
                      Order: <strong>{ord.orderStatus}</strong> · Delivery: <strong>{ord.deliveryStatus}</strong>
                    </span>
                  </div>
                </div>

                {/* Visual Delivery Progression Bar (Requirement #18) */}
                {ord.orderStatus !== 'CANCELLED' && ord.orderStatus !== 'REFUNDED' && (
                  <div className="py-2">
                    <div className="grid grid-cols-5 gap-2 text-[11px]">
                      {[
                        { key: 'CONFIRMED', label: 'Order Confirmed' },
                        { key: 'PREPARING', label: 'Preparing' },
                        { key: 'PICKED_UP', label: 'Picked Up' },
                        { key: 'ON_THE_WAY', label: 'On the Way' },
                        { key: 'DELIVERED', label: 'Delivered' },
                      ].map((st, idx) => {
                        const completed = idx <= currentIdx || ord.orderStatus === 'DELIVERED';
                        return (
                          <div
                            key={st.key}
                            className={`p-2 rounded-lg border text-center ${
                              completed
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                                : 'bg-stone-50 border-stone-200 text-stone-400'
                            }`}
                          >
                            {completed ? '✓ ' : ''}{st.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Complete Order Timeline (Requirement #26) */}
                {ord.timeline && ord.timeline.length > 0 && (
                  <div className="bg-stone-50 rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="font-semibold text-stone-700">Order Audit Timeline</div>
                    {ord.timeline.map((ev, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px] text-stone-600">
                        <span>
                          <strong className="text-stone-800">{ev.status}</strong> — {ev.note} ({ev.actor})
                        </span>
                        <span className="font-mono text-stone-400">
                          {new Date(ev.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Order Actions: Cancel with Rules or Rate & Review */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
                  <div className="text-stone-500">
                    Destination: <strong className="text-stone-700">{ord.deliveryAddress} ({ord.city})</strong>
                    {ord.assignedDriverName && (
                      <span> · Driver: <strong>{ord.assignedDriverName}</strong></span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {ord.orderStatus !== 'CANCELLED' && ord.orderStatus !== 'REFUNDED' && ord.orderStatus !== 'DELIVERED' && (
                      <button
                        onClick={() => handleCancelOrder(ord.id)}
                        className="px-3 py-1.5 border border-red-300 text-red-700 hover:bg-red-50 rounded-lg font-semibold cursor-pointer"
                      >
                        Cancel / Request Return
                      </button>
                    )}

                    {!alreadyReviewed ? (
                      <button
                        onClick={() => setSelectedOrderForReview(ord)}
                        className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-semibold cursor-pointer"
                      >
                        Rate Supplier & Product
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-semibold">✓ Transaction Reviewed</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 5: CUSTOMER SAVED ADDRESSES (Requirement #25)                    */}
      {/* ===================================================================== */}
      {activeSubView === 'ADDRESSES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-sm font-bold text-stone-900">Saved Delivery Addresses</h2>
            {customerAddresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <strong className="text-stone-900">{addr.label}</strong>
                    <span aria-hidden="true">·</span>
                    <span>{addr.city}, {addr.region}</span>
                    {addr.isDefault && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-semibold">Default Checkout Address</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-stone-700">{addr.streetDescription}</p>
                  <p className="text-[11px] font-mono text-stone-400">
                    GPS: {addr.latitude}°N, {addr.longitude}°E
                  </p>
                </div>

                <button
                  onClick={() => deleteCustomerAddress(addr.id)}
                  className="p-2 text-stone-400 hover:text-red-600 cursor-pointer"
                  title="Remove Address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleAddAddress}
              className="bg-white rounded-xl border border-stone-200 p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-stone-900">Add New Delivery Address</h3>
              <div>
                <label className="text-xs font-semibold text-stone-700">Address Label</label>
                <select
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value as any)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="Home">Home</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other / Construction Site</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-stone-700">City</label>
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700">Region</label>
                  <input
                    type="text"
                    required
                    value={addrRegion}
                    onChange={(e) => setAddrRegion(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700">Street / Landmark Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bole Atlas, Next to EU Delegation Gate"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
              >
                Save Delivery Address
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: PRODUCT DETAILS                                                */}
      {/* ===================================================================== */}
      {selectedProductModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-stone-200">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-stone-500">
                  {selectedProductModal.category} · Brand: {selectedProductModal.brand} · SKU: {selectedProductModal.sku}
                </span>
                <h3 className="text-base font-bold text-stone-900 mt-1">{selectedProductModal.name}</h3>
              </div>
              <button
                onClick={() => setSelectedProductModal(null)}
                className="text-xs text-stone-500 hover:text-stone-900 font-semibold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <p className="text-xs text-stone-600">{selectedProductModal.description}</p>

            <div className="bg-stone-50 p-3.5 rounded-xl space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Verified Supplier:</span>
                <span className="font-sans font-semibold text-stone-900">{selectedProductModal.companyName}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Wholesale Price:</span>
                <span className="font-bold text-stone-900">{selectedProductModal.wholesalePrice.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Available Stock:</span>
                <span className="font-semibold text-emerald-700">{selectedProductModal.stockQuantity.toLocaleString()} {selectedProductModal.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Minimum Order (MOQ):</span>
                <span>{selectedProductModal.moq} {selectedProductModal.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Source Depot:</span>
                <span className="font-sans">{selectedProductModal.warehouseName}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  const compId = selectedProductModal.companyId;
                  setSelectedProductModal(null);
                  handleOpenSupplierByCompanyId(compId);
                }}
                className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                View Supplier Profile
              </button>
              <button
                onClick={() => {
                  addToCart(selectedProductModal, selectedProductModal.moq);
                  setSelectedProductModal(null);
                  onOpenCart();
                }}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
              >
                Add {selectedProductModal.moq} {selectedProductModal.unit} to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: PUBLIC SUPPLIER PROFILE                                        */}
      {/* ===================================================================== */}
      {selectedSupplierModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 border border-stone-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-stone-100 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <span>{selectedSupplierModal.businessType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedSupplierModal.city}, {selectedSupplierModal.region}</span>
                  {selectedSupplierModal.verificationStatus === 'VERIFIED' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-semibold">✓ Verified Business</span>
                    </>
                  )}
                </div>
                <h3 className="text-lg font-bold text-stone-900 mt-1">{selectedSupplierModal.companyName}</h3>
              </div>
              <button
                onClick={() => setSelectedSupplierModal(null)}
                className="text-xs text-stone-500 hover:text-stone-900 font-semibold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <p className="text-xs text-stone-600">{selectedSupplierModal.description}</p>

            <div className="grid grid-cols-3 gap-3 bg-stone-50 p-3.5 rounded-xl text-xs font-mono tabular-nums">
              <div>
                <span className="font-sans text-stone-400 block">Supplier Rating</span>
                <span className="font-bold text-stone-900">★ {selectedSupplierModal.rating} / 5.0</span>
              </div>
              <div>
                <span className="font-sans text-stone-400 block">Orders Fulfilled</span>
                <span className="font-bold text-stone-900">{selectedSupplierModal.completedOrdersCount}</span>
              </div>
              <div>
                <span className="font-sans text-stone-400 block">Contact</span>
                <span className="font-bold text-stone-900">{selectedSupplierModal.contactPhone}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-700">Customer Reviews for {selectedSupplierModal.companyName}</h4>
              {reviews.filter((r) => r.companyId === selectedSupplierModal.companyId).map((rev) => (
                <div key={rev.id} className="p-3 bg-stone-50 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between">
                    <strong className="text-stone-800">{rev.customerName}</strong>
                    <span className="font-mono text-amber-600">★ {rev.supplierRating}/5</span>
                  </div>
                  <p className="text-stone-600">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: RATE & REVIEW ORDER (Requirement #28)                          */}
      {/* ===================================================================== */}
      {selectedOrderForReview && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-stone-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                Rate Supplier, Product & Delivery ({selectedOrderForReview.id})
              </h3>
              <button
                onClick={() => setSelectedOrderForReview(null)}
                className="text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {reviewFeedback ? (
              <div className="p-4 bg-emerald-50 text-emerald-900 rounded-xl text-xs font-medium">
                {reviewFeedback}
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="font-semibold text-stone-700 block">Supplier (1-5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={reviewForm.supplierRating}
                      onChange={(e) => setReviewForm({ ...reviewForm, supplierRating: Number(e.target.value) })}
                      className="mt-1 w-full px-2.5 py-1.5 border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-stone-700 block">Product (1-5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={reviewForm.productRating}
                      onChange={(e) => setReviewForm({ ...reviewForm, productRating: Number(e.target.value) })}
                      className="mt-1 w-full px-2.5 py-1.5 border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-stone-700 block">Delivery (1-5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={reviewForm.deliveryRating}
                      onChange={(e) => setReviewForm({ ...reviewForm, deliveryRating: Number(e.target.value) })}
                      className="mt-1 w-full px-2.5 py-1.5 border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block">Written Review</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Share feedback on product quality, packaging, and delivery timeliness..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Submit Verified Review
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
