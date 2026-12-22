import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  CheckCircle2,
  Package,
  Plus,
  ShoppingCart,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

export const DistributorNetworkView: React.FC = () => {
  const {
    businessRelationships,
    products,
    orders,
    currency,
    createBusinessRelationship,
    placeB2BOrder,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'NETWORK_HIERARCHY' | 'B2B_BULK_ORDER' | 'INVITE_PARTNER'>(
    'NETWORK_HIERARCHY'
  );

  // Invite Partner Form
  const [partnerName, setPartnerName] = useState('');
  const [partnerType, setPartnerType] = useState<'DISTRIBUTOR' | 'WHOLESALER' | 'RETAILER'>('DISTRIBUTOR');
  const [territory, setTerritory] = useState('Bahir Dar & Amhara Corridor');
  const [discountPercent, setDiscountPercent] = useState(6);
  const [creditLimit, setCreditLimit] = useState(2000000);

  // B2B Bulk Order Form (Requirement #14)
  const [buyerCompanyName, setBuyerCompanyName] = useState('Blue Nile National Beverage & Materials Distributors');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 'prod_001');
  const [requestedQty, setRequestedQty] = useState(250);
  const [deliveryAddress, setDeliveryAddress] = useState('Hawassa Industrial Park Depot 4');
  const [city, setCity] = useState('Hawassa');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [b2bResult, setB2bResult] = useState<{ ok: boolean; message: string } | null>(null);

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];
  const moq = selectedProduct?.moq || 50;
  const isMoqSatisfied = requestedQty >= moq;
  const rawSubtotal = (selectedProduct?.wholesalePrice || 1150) * requestedQty;
  const discountAmt = Math.round(rawSubtotal * ((selectedProduct?.discountPercent || 4) / 100));
  const netSubtotal = rawSubtotal - discountAmt;
  const taxAmt = Math.round(netSubtotal * ((selectedProduct?.taxPercent || 15) / 100));
  const deliveryFee = 3500;
  const grandTotal = netSubtotal + taxAmt + deliveryFee;

  const handleInvitePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    await createBusinessRelationship({
      partnerCompanyName: partnerName,
      partnerType,
      assignedTerritory: territory,
      assignedProducts: [products[0]?.id || 'prod_001'],
      specialWholesaleDiscountPercent: discountPercent,
      creditLimitEtb: creditLimit,
    });
    setPartnerName('');
    setActiveTab('NETWORK_HIERARCHY');
  };

  const handlePlaceB2BOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await placeB2BOrder({
      buyerCompanyName,
      buyerType: 'B2B_DISTRIBUTOR',
      productId: selectedProduct?.id,
      quantity: requestedQty,
      deliveryAddress,
      city,
      paymentMethod,
    });

    if (res.ok) {
      setB2bResult({
        ok: true,
        message: `Minimum order: ${moq} units · Requested: ${requestedQty} units → Order accepted (${res.order?.id}).`,
      });
    } else {
      setB2bResult({
        ok: false,
        message: res.error || 'Order rejected due to MOQ or stock constraints.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Distributor & Retailer Network + B2B Bulk Ordering
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Supply chain tier governance: Manufacturer → Distributor → Wholesaler → Retailer → Customer
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'NETWORK_HIERARCHY', label: '1. Partner Network & Tiers' },
            { id: 'B2B_BULK_ORDER', label: '2. Place B2B Bulk Order (MOQ)' },
            { id: 'INVITE_PARTNER', label: '3. Invite & Approve Partner' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === t.id
                  ? 'bg-stone-900 text-white'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: PARTNER NETWORK HIERARCHY                                      */}
      {/* ===================================================================== */}
      {activeTab === 'NETWORK_HIERARCHY' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-700">
            <span className="font-semibold">Active Supply Chain Flow:</span>
            <div className="flex items-center gap-2 font-semibold text-emerald-800">
              <span>Manufacturer</span>
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Distributor</span>
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Wholesaler</span>
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Retailer</span>
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Customer</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {businessRelationships.map((rel) => (
              <div
                key={rel.id}
                className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between space-y-4 text-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-stone-500">
                    <span>{rel.parentType} → {rel.partnerType}</span>
                    <span className="font-semibold text-emerald-700">✓ {rel.status}</span>
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">{rel.partnerCompanyName}</h3>
                  <p className="text-stone-500">Supplier: {rel.parentCompanyName}</p>
                  <p className="text-stone-600">Assigned Territory: <strong>{rel.assignedTerritory}</strong></p>
                </div>

                <div className="pt-3 border-t border-stone-100 space-y-1 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="font-sans text-stone-500">Special Tier Discount:</span>
                    <strong className="text-emerald-700">-{rel.specialWholesaleDiscountPercent}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-stone-500">B2B Credit Line:</span>
                    <strong className="text-stone-900">{rel.creditLimitEtb.toLocaleString()} {currency}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-stone-500">Cumulative B2B Volume:</span>
                    <strong className="text-stone-900">{rel.totalOrdersValueEtb.toLocaleString()} {currency}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: B2B BULK ORDERING WITH MOQ VALIDATION (Requirement #14)        */}
      {/* ===================================================================== */}
      {activeTab === 'B2B_BULK_ORDER' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200 p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold text-stone-900">
              Create Business-to-Business (B2B) Bulk Purchase Order
            </h2>

            {b2bResult && (
              <div
                className={`p-3.5 rounded-xl border font-semibold ${
                  b2bResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {b2bResult.message}
              </div>
            )}

            <form onSubmit={handlePlaceB2BOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Buyer Organization</label>
                  <input
                    type="text"
                    required
                    value={buyerCompanyName}
                    onChange={(e) => setBuyerCompanyName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Seller Organization</label>
                  <input
                    type="text"
                    readOnly
                    value={selectedProduct?.companyName || ''}
                    className="mt-1 w-full px-3 py-2 border border-stone-200 bg-stone-50 rounded-lg text-stone-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Select Wholesale Product</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (MOQ: {p.moq} {p.unit})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">
                    Requested Quantity (Min Order MOQ: {moq} units)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={requestedQty}
                    onChange={(e) => setRequestedQty(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              {/* MOQ Live Verification Box */}
              <div
                className={`p-3.5 rounded-xl border font-mono ${
                  isMoqSatisfied
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <div>Minimum order: {moq} units</div>
                <div>Requested: {requestedQty} units</div>
                <div className="font-bold mt-1 font-sans">
                  {isMoqSatisfied
                    ? '✓ Minimum Order Quantity (MOQ) satisfied — Order eligible for acceptance.'
                    : `⚠ Below Minimum Order Quantity (Need at least ${moq} units).`}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Destination Depot Address</label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Settlement Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="BANK_TRANSFER">CBE Corporate Wire Transfer</option>
                    <option value="TELEBIRR">Telebirr B2B Merchant Escrow</option>
                    <option value="CBE_BIRR">CBE Birr Commercial</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
              >
                Submit B2B Purchase Order ({grandTotal.toLocaleString()} {currency})
              </button>
            </form>
          </div>

          {/* B2B Invoice Breakdown */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200 p-6 space-y-3 text-xs font-mono tabular-nums">
            <h3 className="text-sm font-bold text-stone-900 font-sans">B2B Commercial Pro-Forma Breakdown</h3>
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Unit Wholesale Price:</span>
                <span>{selectedProduct?.wholesalePrice.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Gross Subtotal ({requestedQty} units):</span>
                <span>{rawSubtotal.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span className="font-sans">Tier Volume Discount (-{selectedProduct?.discountPercent || 4}%):</span>
                <span>-{discountAmt.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">VAT / Tax ({selectedProduct?.taxPercent || 15}%):</span>
                <span>+{taxAmt.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-500">Heavy Freight Logistics:</span>
                <span>+{deliveryFee.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 text-sm font-bold text-stone-900">
                <span className="font-sans">Total Payable:</span>
                <span>{grandTotal.toLocaleString()} {currency}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: INVITE & APPROVE PARTNER                                       */}
      {/* ===================================================================== */}
      {activeTab === 'INVITE_PARTNER' && (
        <form
          onSubmit={handleInvitePartner}
          className="max-w-lg bg-white rounded-xl border border-stone-200 p-6 space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold text-stone-900">
            Invite & Approve Distributor, Wholesaler, or Retailer Partner
          </h2>
          <div>
            <label className="font-semibold text-stone-700 block">Partner Company Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Mekelle Northern Trade & Distribution PLC"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block">Partner Tier</label>
            <select
              value={partnerType}
              onChange={(e) => setPartnerType(e.target.value as any)}
              className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
            >
              <option value="DISTRIBUTOR">Regional Distributor</option>
              <option value="WHOLESALER">Bulk Wholesaler</option>
              <option value="RETAILER">Authorized Retailer</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-stone-700 block">Assigned Distribution Territory</label>
            <input
              type="text"
              required
              value={territory}
              onChange={(e) => setTerritory(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-stone-700 block">Wholesale Discount (%)</label>
              <input
                type="number"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block">Credit Limit ({currency})</label>
              <input
                type="number"
                value={creditLimit}
                onChange={(e) => setCreditLimit(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
          >
            Approve Partner & Assign Catalog
          </button>
        </form>
      )}
    </div>
  );
};
