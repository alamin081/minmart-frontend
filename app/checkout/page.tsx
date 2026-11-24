'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { useCartStore } from '@/stores/cart.store';
import { AuthGuard } from '@/lib/auth/auth-guard';
import { couponApi, orderApi } from '@/lib/api';
import { generateIdempotencyKey } from '@/lib/api/order.api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import { Check, Ticket, X } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();

  const [address, setAddress] = useState('123 Tejgaon Industrial Area, Dhaka 1208');
  const [phone, setPhone] = useState('01712345678');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  
  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const idempotencyRef = useRef<{ fingerprint: string; key: string } | null>(null);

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
    if (!address.trim()) {
      showToast.error('Please enter delivery address');
      return;
    }
    if (!phone.trim()) {
      showToast.error('Please enter a contact phone number');
      return;
    }

    setSubmittingOrder(true);
    try {
      const orderItems = items.map((item) => ({
        product_id: item.productId,
        variant_id: item.variantId || 0,
        quantity: item.quantity,
      }));

      const payload = {
        items: orderItems,
        shipping_address: address.trim(),
        shipping_phone: phone.trim(),
        shipping_email: email.trim() || undefined,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon || undefined,
        notes: notes.trim() || undefined,
      };
      const fingerprint = JSON.stringify(payload);
      if (!idempotencyRef.current || idempotencyRef.current.fingerprint !== fingerprint) {
        idempotencyRef.current = { fingerprint, key: generateIdempotencyKey() };
      }

      await orderApi.create(payload, { idempotencyKey: idempotencyRef.current.key });
      idempotencyRef.current = null;

      showToast.success('Order placed successfully!');
      clearCart();
      
      // Redirect to home page or general page
      router.push('/');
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
              <button onClick={() => router.push('/')} className="px-6 py-2.5 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-all">
                Shop Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form elements */}
              <div className="lg:col-span-2 space-y-4">
                
                {/* Shipping Details */}
                <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
                  <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Delivery Details</h2>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Delivery Address *</label>
                      <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Phone *</label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address (Optional)</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Additional Notes</label>
                      <input
                        type="text"
                        placeholder="Directions, flat number, etc."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                      />
                    </div>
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
