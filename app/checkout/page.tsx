'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { AuthGuard } from '@/lib/auth/auth-guard';
import { addressApi, couponApi, orderApi } from '@/lib/api';
import { generateIdempotencyKey, type CreateOrderPayload } from '@/lib/api/order.api';
import { useAddresses } from '@/hooks/use-addresses';
import {
  checkoutAddressSchema,
  formatSavedAddressLine,
  isValidBdPhone,
} from '@/lib/validations/address.schema';
import { ROUTES } from '@/config/routes';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import { Check, MapPin, Plus, Ticket, X } from 'lucide-react';

type AddressFieldKey = 'fullName' | 'phone' | 'addressLine' | 'area' | 'city' | 'email' | 'savedPhone';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const {
    data: savedAddresses = [],
    isLoading: loadingAddresses,
    isError: addressesError,
  } = useAddresses(isAuthenticated);

  // Explicit user override; when null, auto-selects 'saved' if the user has saved addresses, else 'new'
  const [modeOverride, setModeOverride] = useState<'saved' | 'new' | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);

  // New / manual delivery address fields — always empty by default (no hardcoded/demo values)
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [saveForFuture, setSaveForFuture] = useState(false);

  // Fallback phone input only when a selected saved address does not have a valid phone
  const [savedAddressPhone, setSavedAddressPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<AddressFieldKey, string>>>({});

  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const idempotencyRef = useRef<{ fingerprint: string; key: string } | null>(null);

  const hasSavedAddresses = savedAddresses.length > 0;
  const activeMode: 'saved' | 'new' =
    modeOverride === 'new'
      ? 'new'
      : modeOverride === 'saved' && hasSavedAddresses
        ? 'saved'
        : hasSavedAddresses
          ? 'saved'
          : 'new';

  const activeSavedAddress =
    savedAddresses.find((a) => a.id === selectedAddressId) ??
    savedAddresses.find((a) => a.is_default) ??
    savedAddresses[0] ??
    null;

  const savedAddressHasValidPhone = Boolean(
    activeSavedAddress?.phone && isValidBdPhone(activeSavedAddress.phone),
  );

  const clearFieldError = (key: AddressFieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleApplyCoupon = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      showToast.error('Please enter a coupon code');
      return;
    }

    setValidatingCoupon(true);
    try {
      const res = await couponApi.validate({
        code: couponCode.trim(),
        order_amount: getTotal(),
      });

      if (res.valid) {
        setAppliedCoupon(couponCode.trim());
        setCouponDiscount(res.discount_amount);
        showToast.success(`Coupon "${couponCode.trim()}" applied! Discount: ৳${res.discount_amount}`);
      } else {
        showToast.error('Invalid coupon code');
      }
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
      setAppliedCoupon(null);
      setCouponDiscount(0);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = (e: React.MouseEvent) => {
    e.preventDefault();
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponCode('');
    showToast.success('Coupon removed');
  };

  const handlePlaceOrder = async () => {
    setFieldErrors({});

    const orderItems = items.map((item) => ({
      product_id: item.productId,
      variant_id: item.variantId || 0,
      quantity: item.quantity,
    }));

    let payload: CreateOrderPayload;

    if (activeMode === 'saved') {
      if (!activeSavedAddress) {
        showToast.error('Please select a saved delivery address or enter a new address');
        return;
      }

      const resolvedPhone = savedAddressHasValidPhone
        ? activeSavedAddress.phone!.trim()
        : savedAddressPhone.trim();

      if (!resolvedPhone || !isValidBdPhone(resolvedPhone)) {
        setFieldErrors({
          savedPhone: 'Enter a valid Bangladeshi phone number (e.g. 017XXXXXXXX)',
        });
        showToast.error('Please enter a valid Bangladeshi contact phone number');
        return;
      }

      const emailTrimmed = email.trim();
      if (emailTrimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
        setFieldErrors({ email: 'Enter a valid email address' });
        showToast.error('Please enter a valid email address');
        return;
      }

      payload = {
        items: orderItems,
        address_id: activeSavedAddress.id,
        shipping_phone: resolvedPhone,
        shipping_email: emailTrimmed || undefined,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon || undefined,
        notes: notes.trim() || undefined,
      };
    } else {
      const parsed = checkoutAddressSchema.safeParse({
        fullName,
        phone,
        addressLine,
        area,
        city,
        email,
      });

      if (!parsed.success) {
        const nextErrors: Partial<Record<AddressFieldKey, string>> = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path[0] as AddressFieldKey | undefined;
          if (key && !nextErrors[key]) {
            nextErrors[key] = issue.message;
          }
        }
        setFieldErrors(nextErrors);
        const firstMessage = parsed.error.issues[0]?.message || 'Please complete all required delivery details';
        showToast.error(firstMessage);
        return;
      }

      const v = parsed.data;
      payload = {
        items: orderItems,
        shipping_name: v.fullName,
        shipping_address: v.addressLine,
        shipping_area: v.area,
        shipping_city: v.city,
        shipping_phone: v.phone,
        shipping_email: v.email || undefined,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon || undefined,
        notes: notes.trim() || undefined,
      };
    }

    setSubmittingOrder(true);
    try {
      if (activeMode === 'new' && saveForFuture) {
        await addressApi
          .create({
            label: 'Home',
            full_name: payload.shipping_name,
            phone: payload.shipping_phone,
            address_line1: payload.shipping_address || '',
            area: payload.shipping_area,
            city: payload.shipping_city,
            is_default: !hasSavedAddresses,
          })
          .catch(() => undefined);
      }

      const fingerprint = JSON.stringify(payload);
      if (!idempotencyRef.current || idempotencyRef.current.fingerprint !== fingerprint) {
        idempotencyRef.current = { fingerprint, key: generateIdempotencyKey() };
      }

      const createdOrder = await orderApi.create(payload, {
        idempotencyKey: idempotencyRef.current.key,
      });
      idempotencyRef.current = null;

      showToast.success('Order placed successfully!');
      clearCart();

      if (createdOrder?.id) {
        router.push(ROUTES.CHECKOUT_CONFIRMATION(createdOrder.id));
      } else {
        router.push(ROUTES.PROFILE_ORDERS);
      }
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingOrder(false);
    }
  };

  const subtotal = getTotal();
  const deliveryCharge = 0; // Free delivery
  const finalTotal = subtotal - couponDiscount + deliveryCharge;

  return (
    <StorefrontShell showCategoryBar={false}>
      <AuthGuard>
        <div className="p-6 max-w-5xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>

          {items.length === 0 ? (
            <div className="bg-white rounded-xl border p-12 text-center shadow-sm">
              <span className="text-6xl mb-4 block">🛒</span>
              <h2 className="text-lg font-semibold text-gray-700 mb-1">Your Cart is Empty</h2>
              <p className="text-gray-500 mb-4">Add products to your cart before proceeding to checkout.</p>
              <button
                onClick={() => router.push('/')}
                className="px-6 py-2.5 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-all"
              >
                Shop Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form elements */}
              <div className="lg:col-span-2 space-y-4">
                {/* Shipping Details */}
                <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                    <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <MapPin size={18} className="text-emerald-600" />
                      Delivery Address
                    </h2>
                    <div className="flex items-center gap-2">
                      {hasSavedAddresses && (
                        <div className="flex rounded-lg border border-gray-200 p-0.5 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setModeOverride('saved');
                              setFieldErrors({});
                            }}
                            className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                              activeMode === 'saved'
                                ? 'bg-emerald-600 text-white'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            Saved Addresses ({savedAddresses.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setModeOverride('new');
                              setFieldErrors({});
                            }}
                            className={`px-3 py-1 rounded-md font-semibold transition-colors flex items-center gap-1 ${
                              activeMode === 'new'
                                ? 'bg-emerald-600 text-white'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            <Plus size={12} />
                            New Address
                          </button>
                        </div>
                      )}
                      <Link
                        href={ROUTES.PROFILE_ADDRESSES}
                        className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>

                  {loadingAddresses && (
                    <p className="text-xs text-gray-500">Loading your saved addresses...</p>
                  )}

                  {addressesError && (
                    <p className="text-xs text-amber-600">
                      Could not load saved addresses. Please enter your delivery address below.
                    </p>
                  )}

                  {/* Saved address selector */}
                  {activeMode === 'saved' && hasSavedAddresses ? (
                    <div className="space-y-3" data-testid="saved-addresses-list">
                      {savedAddresses.map((addr) => {
                        const isSelected = activeSavedAddress?.id === addr.id;
                        return (
                          <label
                            key={addr.id}
                            className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-all ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500/30'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="selectedAddress"
                              checked={isSelected}
                              onChange={() => {
                                setSelectedAddressId(addr.id);
                                setSavedAddressPhone('');
                                clearFieldError('savedPhone');
                              }}
                              className="mt-1 w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                            />
                            <div className="flex-1 min-w-0 text-sm">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-gray-900">
                                  {addr.label || 'Address'}
                                </span>
                                {addr.is_default && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wide bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                    Default
                                  </span>
                                )}
                                {addr.full_name && (
                                  <span className="text-gray-600">· {addr.full_name}</span>
                                )}
                              </div>
                              <p className="text-gray-700 mt-0.5">{formatSavedAddressLine(addr)}</p>
                              {addr.phone && (
                                <p className="text-xs text-gray-500 mt-0.5">Phone: {addr.phone}</p>
                              )}
                            </div>
                          </label>
                        );
                      })}

                      {activeSavedAddress && !savedAddressHasValidPhone && (
                        <div className="pt-1">
                          <label
                            htmlFor="checkout-saved-phone"
                            className="block text-xs font-semibold text-gray-600 mb-1"
                          >
                            Contact Phone *
                          </label>
                          <input
                            id="checkout-saved-phone"
                            type="tel"
                            placeholder="01XXXXXXXXX"
                            value={savedAddressPhone}
                            onChange={(e) => {
                              setSavedAddressPhone(e.target.value);
                              clearFieldError('savedPhone');
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 ${
                              fieldErrors.savedPhone
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                            }`}
                            required
                          />
                          {fieldErrors.savedPhone && (
                            <p className="text-xs text-red-600 mt-1">{fieldErrors.savedPhone}</p>
                          )}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="checkout-email"
                          className="block text-xs font-semibold text-gray-600 mb-1"
                        >
                          Email Address (Optional)
                        </label>
                        <input
                          id="checkout-email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFieldError('email');
                          }}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                        />
                        {fieldErrors.email && (
                          <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* New / Manual Address Form */
                    <div className="space-y-3" data-testid="new-address-form">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="checkout-full-name"
                            className="block text-xs font-semibold text-gray-600 mb-1"
                          >
                            Full Name *
                          </label>
                          <input
                            id="checkout-full-name"
                            type="text"
                            placeholder="Recipient full name"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              clearFieldError('fullName');
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                              fieldErrors.fullName
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                            }`}
                            required
                          />
                          {fieldErrors.fullName && (
                            <p className="text-xs text-red-600 mt-1">{fieldErrors.fullName}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-phone"
                            className="block text-xs font-semibold text-gray-600 mb-1"
                          >
                            Contact Phone *
                          </label>
                          <input
                            id="checkout-phone"
                            type="tel"
                            placeholder="01XXXXXXXXX"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              clearFieldError('phone');
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                              fieldErrors.phone
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                            }`}
                            required
                          />
                          {fieldErrors.phone && (
                            <p className="text-xs text-red-600 mt-1">{fieldErrors.phone}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-address"
                          className="block text-xs font-semibold text-gray-600 mb-1"
                        >
                          Full Delivery Address *
                        </label>
                        <textarea
                          id="checkout-address"
                          placeholder="House, Road, Flat / Floor, Landmark"
                          value={addressLine}
                          onChange={(e) => {
                            setAddressLine(e.target.value);
                            clearFieldError('addressLine');
                          }}
                          rows={2}
                          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                            fieldErrors.addressLine
                              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                              : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                          }`}
                          required
                        />
                        {fieldErrors.addressLine && (
                          <p className="text-xs text-red-600 mt-1">{fieldErrors.addressLine}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="checkout-area"
                            className="block text-xs font-semibold text-gray-600 mb-1"
                          >
                            Area *
                          </label>
                          <input
                            id="checkout-area"
                            type="text"
                            placeholder="e.g. Dhanmondi, Mirpur-10"
                            value={area}
                            onChange={(e) => {
                              setArea(e.target.value);
                              clearFieldError('area');
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                              fieldErrors.area
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                            }`}
                            required
                          />
                          {fieldErrors.area && (
                            <p className="text-xs text-red-600 mt-1">{fieldErrors.area}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-city"
                            className="block text-xs font-semibold text-gray-600 mb-1"
                          >
                            City *
                          </label>
                          <input
                            id="checkout-city"
                            type="text"
                            placeholder="e.g. Dhaka"
                            value={city}
                            onChange={(e) => {
                              setCity(e.target.value);
                              clearFieldError('city');
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                              fieldErrors.city
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                            }`}
                            required
                          />
                          {fieldErrors.city && (
                            <p className="text-xs text-red-600 mt-1">{fieldErrors.city}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-email"
                          className="block text-xs font-semibold text-gray-600 mb-1"
                        >
                          Email Address (Optional)
                        </label>
                        <input
                          id="checkout-email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFieldError('email');
                          }}
                          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                            fieldErrors.email
                              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                              : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500/30'
                          }`}
                        />
                        {fieldErrors.email && (
                          <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
                        )}
                      </div>

                      <label className="flex items-center gap-2 text-xs text-gray-600 pt-1 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={saveForFuture}
                          onChange={(e) => setSaveForFuture(e.target.checked)}
                          className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        Save this address to my address book for future orders
                      </label>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-semibold text-gray-600 mb-1"
                    >
                      Additional Notes
                    </label>
                    <input
                      id="checkout-notes"
                      type="text"
                      placeholder="Directions, flat number, etc."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                    />
                  </div>
                </div>

                {/* Payment Option */}
                <div className="bg-white rounded-xl shadow-sm border p-6 space-y-3">
                  <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Payment Method</h2>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 px-4 py-3 rounded-lg border border-emerald-200 bg-emerald-50/50 cursor-pointer flex-1">
                      <input
                        type="radio"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="text-sm font-bold text-emerald-800 block">Cash on Delivery (COD)</span>
                        <span className="text-[10px] text-emerald-600 block">Pay with cash when items arrive.</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Order Summary & Pricing */}
              <div className="space-y-4">
                {/* Coupon Code panel */}
                <div className="bg-white rounded-xl shadow-sm border p-6 space-y-3">
                  <h2 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                    <Ticket size={16} className="text-gray-500" />
                    Promo Coupon Code
                  </h2>

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs">
                      <div className="flex items-center gap-1.5 font-bold">
                        <Check size={14} className="text-emerald-600" strokeWidth={3} />
                        <span>Code Applied: {appliedCoupon}</span>
                      </div>
                      <button
                        onClick={handleRemoveCoupon}
                        className="p-1 hover:bg-emerald-100 rounded text-emerald-700 transition-colors"
                      >
                        <X size={14} strokeWidth={2.5} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-all uppercase"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={validatingCoupon}
                        className="px-4 py-1.5 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                      >
                        {validatingCoupon ? 'Wait..' : 'Apply'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Summary panel */}
                <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4 h-fit">
                  <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Order Summary</h2>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div key={`${item.productId}-${item.variantId || 'default'}`} className="flex justify-between text-xs">
                        <span className="text-gray-500 truncate max-w-[180px]">
                          {item.name} {item.variantName && `(${item.variantName})`}
                        </span>
                        <span className="font-semibold text-gray-700">
                          ৳{item.price} × {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3 space-y-2 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span className="font-semibold">৳{subtotal.toLocaleString()}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-red-600 font-medium">
                        <span>Coupon Discount</span>
                        <span>-৳{couponDiscount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-500">
                      <span>Delivery Charge</span>
                      <span className="text-emerald-600 font-bold">Free</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold text-base text-gray-900">
                      <span>Total</span>
                      <span>৳{finalTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={handlePlaceOrder}
                    disabled={submittingOrder}
                    className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow-sm transition-all active:scale-95 disabled:opacity-50"
                  >
                    {submittingOrder ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </AuthGuard>
    </StorefrontShell>
  );
}
