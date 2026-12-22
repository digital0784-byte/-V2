import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CreditCard,
  CheckCircle2,
  MapPin,
  Wallet,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string; desc: string }[] = [
  { value: 'TELEBIRR', label: 'Telebirr SuperApp', desc: 'Instant Ethio Telecom mobile money' },
  { value: 'CBE_BIRR', label: 'CBE Birr / Commercial Bank', desc: 'Direct bank transfer & USSD' },
  { value: 'CARD', label: 'Card / Chapa Gateway', desc: 'Cards, Amole, Awash & Coopay' },
  { value: 'BANK_TRANSFER', label: 'RTGS / Corporate Wire', desc: 'For high-volume B2B trade' },
  { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery (COD)', desc: 'Pay upon verified truck arrival' },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    placeOrder,
    customerAddresses,
    currency,
    t,
  } = useApp();

  const defaultAddr = customerAddresses.find((a) => a.isDefault) || customerAddresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddr?.id || 'CUSTOM');
  const [deliveryAddress, setDeliveryAddress] = useState(
    defaultAddr
      ? `${defaultAddr.label}: ${defaultAddr.streetDescription}, ${defaultAddr.city}`
      : 'Bole Sub-City, Woreda 03, Warehouse Gate 4, Addis Ababa'
  );
  const [selectedCity, setSelectedCity] = useState(defaultAddr?.city || 'Addis Ababa');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TELEBIRR');
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + (item.isB2B ? item.product.wholesalePrice : item.product.retailPrice) * item.quantity,
    0
  );
  const taxAmount = Math.round(subtotal * 0.15); // 15% VAT
  const deliveryFee = cart.length > 0 ? 1500 : 0;
  const totalAmount = subtotal + taxAmount + deliveryFee;

  const handleSelectAddress = (addrId: string) => {
    setSelectedAddressId(addrId);
    if (addrId !== 'CUSTOM') {
      const found = customerAddresses.find((a) => a.id === addrId);
      if (found) {
        setDeliveryAddress(`${found.label}: ${found.streetDescription}, ${found.city}, ${found.region}`);
        setSelectedCity(found.city);
      }
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    await placeOrder({
      customerName: currentUser?.name || 'Verified Marketplace Buyer',
      customerPhone: currentUser?.phone || '+251 911 234 567',
      deliveryAddress,
      city: selectedCity,
      paymentMethod,
    });
    setOrderPlacedSuccess(true);
    setTimeout(() => {
      setOrderPlacedSuccess(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-sm">Marketplace Order Cart</h2>
              <p className="text-[11px] text-stone-400">
                {cart.length} line item(s) • Direct B2B & Retail Settlement
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {orderPlacedSuccess ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-bold text-stone-900">Order Confirmed & Dispatched!</h3>
              <p className="text-xs text-stone-600 max-w-xs mx-auto">
                Your order has been routed to the supplier warehouse. Stock quantities and logistics waybills have been updated automatically.
              </p>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-20 text-center space-y-2">
              <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-stone-700">Your cart is empty</p>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                Browse the Marketplace to add wholesale or retail products from verified Ethiopian suppliers.
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Selected Commodities
                  </span>
                  <button
                    onClick={clearCart}
                    className="text-xs text-red-600 hover:underline font-medium cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                {cart.map((item) => {
                  const unitPrice = item.isB2B
                    ? item.product.wholesalePrice
                    : item.product.retailPrice;
                  return (
                    <div
                      key={item.product.id}
                      className="p-3 rounded-xl border border-stone-200 bg-stone-50 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-stone-900 truncate">
                          {item.product.name}
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          {item.product.companyName} •{' '}
                          <span className="font-semibold text-emerald-700">
                            {unitPrice.toLocaleString()} {currency}
                          </span>
                          /{item.product.unit}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="p-1 rounded bg-white border border-stone-300 hover:bg-stone-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3 text-stone-700" />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) =>
                            updateCartQuantity(item.product.id, parseInt(e.target.value, 10) || 1)
                          }
                          className="w-12 text-center text-xs font-bold border border-stone-300 rounded py-1 bg-white"
                        />
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="p-1 rounded bg-white border border-stone-300 hover:bg-stone-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-stone-700" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1 text-stone-400 hover:text-red-600 ml-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Saved Customer Addresses Selector (Requirement #25) */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Select Delivery Address</span>
                </label>

                {customerAddresses.length > 0 && (
                  <div className="grid grid-cols-1 gap-1.5">
                    {customerAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => handleSelectAddress(addr.id)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                          selectedAddressId === addr.id
                            ? 'border-emerald-600 bg-emerald-50/70 font-bold text-emerald-950'
                            : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <div>
                          <span className="px-1.5 py-0.5 text-[10px] rounded bg-stone-900 text-white font-bold mr-1.5">
                            {addr.label}
                          </span>
                          <span>{addr.streetDescription}, {addr.city}</span>
                        </div>
                        {selectedAddressId === addr.id && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setSelectedAddressId('CUSTOM');
                    setDeliveryAddress(e.target.value);
                  }}
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
                  placeholder="Enter delivery city, sub-city, woreda, or warehouse gate..."
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('common.payment')}</span>
                </label>
                <div className="space-y-1.5">
                  {PAYMENT_METHODS.map((pm) => (
                    <label
                      key={pm.value}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        paymentMethod === pm.value
                          ? 'border-emerald-600 bg-emerald-50/60 font-semibold'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={pm.value}
                          checked={paymentMethod === pm.value}
                          onChange={() => setPaymentMethod(pm.value)}
                          className="accent-emerald-600"
                        />
                        <div>
                          <div className="text-stone-900 font-semibold">{pm.label}</div>
                          <div className="text-[10px] text-stone-500">{pm.desc}</div>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Totals & Submit */}
        {cart.length > 0 && !orderPlacedSuccess && (
          <div className="p-4 bg-stone-50 border-t border-stone-200 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>
                  {subtotal.toLocaleString()} {currency}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>VAT (15%)</span>
                <span>
                  {taxAmount.toLocaleString()} {currency}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Logistics & Freight</span>
                <span>
                  {deliveryFee.toLocaleString()} {currency}
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-stone-900 pt-1.5 border-t border-stone-200">
                <span>{t('common.total')}</span>
                <span className="text-emerald-700">
                  {totalAmount.toLocaleString()} {currency}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>{t('common.checkout')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
