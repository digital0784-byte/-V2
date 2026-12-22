import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomerProductRequest, ProductCategory } from '../../types';
import { Plus, CheckCircle2, Send, Sliders } from 'lucide-react';

export const ProductRequestSystem: React.FC = () => {
  const {
    customerRequests,
    supplierOffers,
    submitProductRequest,
    submitSupplierOffer,
    acceptSupplierOffer,
    currency,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CustomerProductRequest | null>(
    customerRequests[0] || null
  );

  // Customer Request Form (Requirement #20)
  const [productTitle, setProductTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Construction');
  const [quantity, setQuantity] = useState(100);
  const [targetMaxPrice, setTargetMaxPrice] = useState(4200);
  const [requiredDate, setRequiredDate] = useState('2026-10-15');
  const [notes, setNotes] = useState('Must comply with Ethiopian Standard ES EN 197-1; crane unloading on site.');
  const [urgency, setUrgency] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('HIGH');
  const [city, setCity] = useState('Addis Ababa');
  const [customerName, setCustomerName] = useState('Addis Industrial Trade Corp');
  const [customerPhone, setCustomerPhone] = useState('+251 91 144 5566');

  // Supplier Offer Form (Requirement #21)
  const [offerQty, setOfferQty] = useState(120);
  const [offerPrice, setOfferPrice] = useState(4100);
  const [offerDiscount, setOfferDiscount] = useState(3);
  const [offerDeliveryFee, setOfferDeliveryFee] = useState(2500);
  const [offerEta, setOfferEta] = useState('24 hours (Direct Depot Truck)');
  const [offerValidity, setOfferValidity] = useState(7);

  // Configurable Matching Weights (Requirement #22)
  const [weights, setWeights] = useState({
    availability: 30,
    distance: 25,
    price: 15,
    delivery: 10,
    rating: 10,
    reliability: 10,
  });
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitProductRequest({
      productTitle,
      category,
      quantity: Number(quantity),
      targetMaxPrice: Number(targetMaxPrice),
      requiredDate,
      notes,
      urgency,
      city,
      customerName,
      customerPhone,
    });
    setIsModalOpen(false);
    setProductTitle('');
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    await submitSupplierOffer(selectedRequest.id, {
      productName: selectedRequest.productTitle,
      availableQuantity: offerQty,
      unitPrice: offerPrice,
      discountPercent: offerDiscount,
      deliveryFee: offerDeliveryFee,
      estimatedDelivery: offerEta,
      validityDays: offerValidity,
    });
    setIsOfferModalOpen(false);
    setActionBanner('Supplier quotation submitted and broadcasted to customer for comparison.');
    setTimeout(() => setActionBanner(null), 4000);
  };

  const handleAcceptOffer = async (offerId: string) => {
    if (!selectedRequest) return;
    const ok = await acceptSupplierOffer(selectedRequest.id, offerId);
    if (ok) {
      setActionBanner('Supplier offer accepted! Request marked ACCEPTED and commercial order generated.');
      setTimeout(() => setActionBanner(null), 5000);
    }
  };

  const activeOffers = supplierOffers.filter((o) => o.requestId === selectedRequest?.id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Customer Product Requests, Supplier Offers & Transparent Smart Matching
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Submit sourcing RFQs, compare competitive supplier quotations, and inspect configurable multi-factor match scores
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsOfferModalOpen(true)}
            className="px-3.5 py-2 border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-xs rounded-lg cursor-pointer"
          >
            Submit Supplier Offer
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Customer Request</span>
          </button>
        </div>
      </div>

      {actionBanner && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-semibold">
          {actionBanner}
        </div>
      )}

      {/* Configurable Weights Bar (Requirement #22) */}
      <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-stone-900">
            Transparent Supplier Matching Weights (Configurable Heuristic — Not a Guaranteed &ldquo;Best&rdquo; Endorsement)
          </span>
          <span className="font-mono text-stone-500">
            Total Weight: {weights.availability + weights.distance + weights.price + weights.delivery + weights.rating + weights.reliability}%
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1 font-mono tabular-nums">
          <div>Availability: <strong>{weights.availability}%</strong></div>
          <div>Distance: <strong>{weights.distance}%</strong></div>
          <div>Price: <strong>{weights.price}%</strong></div>
          <div>Delivery: <strong>{weights.delivery}%</strong></div>
          <div>Supplier Rating: <strong>{weights.rating}%</strong></div>
          <div>Order Reliability: <strong>{weights.reliability}%</strong></div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Customer Requests List */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Customer Product Requests ({customerRequests.length})
          </h2>

          <div className="space-y-3">
            {customerRequests.map((req) => {
              const isSelected = selectedRequest?.id === req.id;
              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequest(req)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-emerald-600 ring-1 ring-emerald-500/20'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span>{req.category} · {req.urgency}</span>
                    <span className="font-semibold text-stone-900">{req.status}</span>
                  </div>

                  <h3 className="text-xs font-bold text-stone-900 mt-1.5">{req.productTitle}</h3>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Buyer: {req.customerName} · Location: {req.city}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-100 text-xs font-mono tabular-nums">
                    <span>Qty: <strong>{req.quantity} units</strong></span>
                    <span>Budget: <strong>{req.targetMaxPrice?.toLocaleString()} {currency}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Supplier Offers Comparison & Smart Matches */}
        <div className="lg:col-span-7 space-y-5">
          {selectedRequest ? (
            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-5">
              {/* Selected Request Header */}
              <div className="border-b border-stone-200 pb-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-mono">Request ID: {selectedRequest.id}</span>
                  <span className="font-semibold text-stone-900">Status: {selectedRequest.status}</span>
                </div>
                <h2 className="text-base font-extrabold text-stone-900 mt-1">
                  {selectedRequest.productTitle}
                </h2>
                <p className="text-xs text-stone-600 mt-1">
                  Buyer: <strong>{selectedRequest.customerName}</strong> ({selectedRequest.customerPhone}) · Preferred Location: <strong>{selectedRequest.city}</strong> · Quantity: <strong>{selectedRequest.quantity} units</strong>
                </p>
              </div>

              {/* Section 1: Supplier Offers Comparison (Requirement #21) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                    Received Supplier Offers ({activeOffers.length}) — Compare & Accept
                  </h3>
                  <button
                    onClick={() => setIsOfferModalOpen(true)}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    + Add Supplier Offer
                  </button>
                </div>

                {activeOffers.length > 0 ? (
                  <div className="space-y-3">
                    {activeOffers.map((off) => (
                      <div
                        key={off.id}
                        className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-stone-900 text-sm">{off.supplierCompanyName}</strong>
                            {off.supplierVerified && (
                              <span className="text-emerald-700 font-semibold ml-2">✓ Verified Business</span>
                            )}
                          </div>
                          <span className="font-mono font-bold text-stone-900 text-sm tabular-nums">
                            Total: {off.totalPrice.toLocaleString()} {currency}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-stone-200 font-mono tabular-nums text-[11px]">
                          <div>
                            <span className="font-sans text-stone-400 block">Available Qty</span>
                            <strong>{off.availableQuantity} units</strong>
                          </div>
                          <div>
                            <span className="font-sans text-stone-400 block">Unit Price</span>
                            <strong>{off.unitPrice.toLocaleString()} {currency}</strong>
                          </div>
                          <div>
                            <span className="font-sans text-stone-400 block">Discount / Deliv</span>
                            <strong>-{off.discountPercent}% / +{off.deliveryFee}</strong>
                          </div>
                          <div>
                            <span className="font-sans text-stone-400 block">Est. Delivery</span>
                            <strong className="font-sans">{off.estimatedDelivery}</strong>
                          </div>
                          <div>
                            <span className="font-sans text-stone-400 block">Validity</span>
                            <strong>{off.validityDays} days</strong>
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          {off.status === 'ACCEPTED' ? (
                            <span className="font-bold text-emerald-700">✓ Offer Accepted & Order Created</span>
                          ) : (
                            <button
                              onClick={() => handleAcceptOffer(off.id)}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
                            >
                              Accept Offer & Place Order
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500">
                    No direct supplier offers submitted yet for this request. Click &ldquo;Submit Supplier Offer&rdquo; to respond as a supplier.
                  </p>
                )}
              </div>

              {/* Section 2: Transparent Smart Supplier Matches (Requirement #22) */}
              <div className="space-y-3 pt-3 border-t border-stone-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Algorithmic Nearby Supplier Matches (With Transparent Match Reasons)
                </h3>

                {selectedRequest.matchedSuppliers && selectedRequest.matchedSuppliers.length > 0 ? (
                  <div className="space-y-3">
                    {selectedRequest.matchedSuppliers.map((sup) => (
                      <div
                        key={sup.supplierId}
                        className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3 text-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-stone-500">
                              {sup.supplierType} · {sup.city} ({sup.distanceKm} km away)
                            </div>
                            <h4 className="text-sm font-bold text-stone-900 mt-0.5">{sup.supplierName}</h4>
                          </div>
                          <div className="text-right font-mono tabular-nums">
                            <span className="text-base font-bold text-emerald-700">{sup.matchScore}/100</span>
                            <span className="block text-[10px] font-sans text-stone-400">Weighted Score</span>
                          </div>
                        </div>

                        {/* Explicit Match Reasons (Requirement #22) */}
                        <div className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
                          <div className="font-semibold text-stone-800">Matched because:</div>
                          <div className="grid grid-cols-2 gap-1 text-emerald-800 font-medium">
                            <span>✓ Product available ({sup.availableStock} units)</span>
                            <span>✓ {sup.distanceKm} km away ({sup.city})</span>
                            <span>✓ Delivery available (ETA {sup.estimatedDeliveryTime})</span>
                            <span>✓ Verified supplier (★ {sup.rating}/5.0)</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-stone-400">No algorithmic matches found.</p>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Modal 1: Submit Customer Product Request */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">Submit Customer Product Request</h2>
            <form onSubmit={handleSubmitRequest} className="space-y-3 mt-3 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block">Product Title</label>
                <input
                  type="text"
                  required
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  placeholder="e.g. Grade 42.5N Portland Cement 50kg"
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="Construction">Construction</option>
                    <option value="Food">Food</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Household">Household</option>
                    <option value="Cosmetics">Cosmetics</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Quantity Needed</label>
                  <input
                    type="number"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Preferred Location (City)</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Max Unit Budget ({currency}, Optional)</label>
                  <input
                    type="number"
                    value={targetMaxPrice}
                    onChange={(e) => setTargetMaxPrice(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Required Date</label>
                  <input
                    type="date"
                    value={requiredDate}
                    onChange={(e) => setRequiredDate(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Contact Phone</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-stone-700 block">Specification Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Submit Supplier Offer (Requirement #21) */}
      {isOfferModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 border border-stone-200">
            <h2 className="text-sm font-bold text-stone-900">
              Submit Supplier Offer for {selectedRequest.productTitle}
            </h2>
            <form onSubmit={handleSubmitOffer} className="space-y-3 mt-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Available Quantity</label>
                  <input
                    type="number"
                    required
                    value={offerQty}
                    onChange={(e) => setOfferQty(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Unit Price ({currency})</label>
                  <input
                    type="number"
                    required
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Discount (%)</label>
                  <input
                    type="number"
                    value={offerDiscount}
                    onChange={(e) => setOfferDiscount(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Delivery Fee ({currency})</label>
                  <input
                    type="number"
                    value={offerDeliveryFee}
                    onChange={(e) => setOfferDeliveryFee(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block">Estimated Delivery</label>
                  <input
                    type="text"
                    value={offerEta}
                    onChange={(e) => setOfferEta(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block">Validity Period (Days)</label>
                  <input
                    type="number"
                    value={offerValidity}
                    onChange={(e) => setOfferValidity(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOfferModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Send Offer to Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
