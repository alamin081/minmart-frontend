'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { useCartStore } from '@/stores/cart.store';
import { useLocationStore } from '@/stores/location.store';
import { ROUTES } from '@/config/routes';
import { APP_CONFIG } from '@/config/constants';

const WhatsAppIcon = () => (
  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.37 5.028L2 22l5.13-1.346a9.921 9.921 0 004.882 1.28h.005c5.507 0 9.99-4.479 9.99-9.986C22.007 6.479 17.518 2 12.012 2zm6.09 13.985c-.25.707-1.447 1.3-2.008 1.388-.56.09-1.25.163-3.667-.798-2.906-1.155-4.78-4.088-4.925-4.282-.146-.194-1.178-1.558-1.178-2.973 0-1.415.728-2.11 1.02-2.428.29-.318.646-.397.86-.397.215 0 .43.003.62.012.196.008.46-.073.718.553.264.639.902 2.186.98 2.346.079.16.13.347.025.56-.104.212-.158.347-.312.528-.155.18-.323.402-.462.54-.155.155-.318.324-.137.63.18.307.804 1.32 1.722 2.138.749.667 1.382.915 1.722 1.056.34.14.54.118.743-.11.203-.228.874-1.015 1.107-1.362.233-.347.466-.29.789-.173.324.117 2.057 1.011 2.41 1.185.353.173.588.254.674.402.086.147.086.852-.164 1.56z" />
  </svg>
);

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();
  const { is_location_set, formatted_address, latitude, longitude, area, city, district, division } = useLocationStore();

  const handleWhatsAppOrder = () => {
    if (items.length === 0) return;

    let itemsText = '';
    items.forEach((item, index) => {
      const variantDesc = item.variantName ? ` (${item.variantName})` : '';
      itemsText += `${index + 1}. *${item.name}${variantDesc}* × ${item.quantity} — ৳${item.discount_price * item.quantity}\n`;
    });

    let locationInfo = '';
    if (is_location_set) {
      locationInfo += `\n\n*Delivery Location*:`;
      if (formatted_address) {
        locationInfo += ` ${formatted_address}`;
      } else {
        const parts = [area, city, district, division].filter(Boolean);
        if (parts.length > 0) {
          locationInfo += ` ${parts.join(', ')}`;
        } else {
          locationInfo += ` Coords (${latitude}, ${longitude})`;
        }
      }
      if (latitude && longitude) {
        locationInfo += `\n*Google Maps Link*: https://www.google.com/maps?q=${latitude},${longitude}`;
      }
    }

    const message = `Hello MinMart! I would like to place an order for the following items in my cart:\n\n${itemsText}\n*Total*: ৳${getTotal()}${locationInfo}\n\nPlease confirm my order.`;
    
    const whatsappUrl = `https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <StorefrontShell showCategoryBar={false}>
      <div className="px-3 sm:px-6 py-4 sm:py-6 max-w-4xl mx-auto pb-32 sm:pb-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <Link
            href={ROUTES.HOME}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors sm:hidden"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-3xl font-bold text-gray-800">Shopping Cart</h1>
            {items.length > 0 && (
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                {items.length} item{items.length > 1 ? 's' : ''} · ৳{getTotal().toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          /* ── Empty State ── */
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-12 text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag size={32} className="text-gray-300" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-1.5">Your cart is empty</h2>
            <p className="text-sm text-gray-400 mb-6">Browse products and add items to get started!</p>
            <Link href={ROUTES.HOME}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {/* ── Cart Items ── */}
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId || 'default'}`}
                className="bg-white rounded-xl sm:rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="p-3 sm:p-4">
                  {/* Top row: Image + Name + Delete */}
                  <div className="flex gap-3 mb-3">
                    {/* Product Image */}
                    {item.image && (
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-semibold text-gray-800 line-clamp-2 leading-snug">
                        {item.name}
                      </h3>
                      {item.variantName && (
                        <span className="inline-block mt-1 text-[10px] sm:text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                          {item.variantName}
                        </span>
                      )}
                      <p className="text-xs text-gray-400 mt-1">৳{item.discount_price} per unit</p>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="p-1.5 h-fit rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* Bottom row: Quantity controls + Subtotal */}
                  <div className="flex items-center justify-between">
                    {/* Quantity stepper */}
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1), item.variantId)}
                        className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center hover:bg-gray-50 active:bg-gray-100 transition-colors text-gray-600"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-9 sm:w-10 text-center text-sm font-bold text-gray-800 border-x border-gray-200">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                        className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center hover:bg-gray-50 active:bg-gray-100 transition-colors text-green-600"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    {/* Subtotal */}
                    <p className="text-base sm:text-lg font-bold text-gray-800">
                      ৳{(item.discount_price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* ── Clear Cart (inline link style) ── */}
            <div className="flex justify-end px-1">
              <button
                onClick={clearCart}
                className="text-xs font-semibold text-red-400 hover:text-red-600 transition-colors"
              >
                Clear entire cart
              </button>
            </div>

            {/* ── Mobile: Sticky Bottom Action Bar ── */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
              {/* Total row */}
              <div className="flex items-center justify-between px-4 pt-3 pb-2">
                <div>
                  <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Total</p>
                  <p className="text-xl font-extrabold text-gray-900">৳{getTotal().toLocaleString()}</p>
                </div>
                <p className="text-xs text-gray-400">{items.length} item{items.length > 1 ? 's' : ''}</p>
              </div>
              {/* Two full-width buttons */}
              <div className="px-4 pb-4 space-y-2">
                <button
                  onClick={handleWhatsAppOrder}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] text-white rounded-xl text-sm font-bold shadow-sm hover:bg-[#20ba5a] transition-colors"
                >
                  <WhatsAppIcon />
                  Order on WhatsApp
                </button>
                <Link
                  href={ROUTES.CHECKOUT}
                  className="flex items-center justify-center w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition-colors"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </div>


            {/* ── Desktop: Summary Card ── */}
            <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500">Order Total</p>
                  <p className="text-2xl font-bold text-gray-800">৳{getTotal().toLocaleString()}</p>
                </div>
                <p className="text-sm text-gray-400">{items.length} item{items.length > 1 ? 's' : ''}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleWhatsAppOrder}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-lg transition-colors font-semibold text-sm shadow-sm"
                >
                  <WhatsAppIcon />
                  Order on WhatsApp
                </button>
                <Link
                  href={ROUTES.CHECKOUT}
                  className="flex-1 flex items-center justify-center py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm shadow-sm"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
