'use client';

import Link from 'next/link';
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
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <span className="text-6xl mb-4 block">🛒</span>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add some products to get started!</p>
            <Link href={ROUTES.HOME}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantId || 'default'}`} className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-1.5">
                    {item.name}
                    {item.variantName && (
                      <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-medium">
                        {item.variantName}
                      </span>
                    )}
                  </h3>
                  <p className="text-green-600 font-medium">৳{item.discount_price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1), item.variantId)}
                    className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100">-</button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                    className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100">+</button>
                </div>
                <p className="font-semibold text-gray-700 w-24 text-right">৳{item.discount_price * item.quantity}</p>
                <button onClick={() => removeItem(item.productId, item.variantId)} className="text-red-500 hover:text-red-700">✕</button>
              </div>
            ))}

            <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total</p>
                <p className="text-2xl font-bold text-gray-800">৳{getTotal()}</p>
              </div>
              <div className="flex gap-3 items-center">
                <button onClick={clearCart}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer text-sm font-semibold">
                  Clear Cart
                </button>
                <button onClick={handleWhatsAppOrder}
                  className="flex items-center gap-2 px-5 py-2 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-lg transition-colors font-semibold cursor-pointer text-sm shadow-sm">
                  <WhatsAppIcon />
                  Order on WhatsApp
                </button>
                <Link href={ROUTES.CHECKOUT}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm shadow-sm">
                  Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
