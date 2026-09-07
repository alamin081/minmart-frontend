'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { productApi } from '@/lib/api/product.api';
import { inventoryApi } from '@/lib/api/inventory.api';
import { getProductImageSrc } from '@/modules/catalog/hooks';
import type { Product, Inventory, ProductVariant } from '@/types/product.types';
import { getStockStatus, getAvailableStock, calculateDiscountPercent } from '@/types/product.types';
import { Star, ShoppingCart, ShoppingBag, Phone, Heart, ChevronRight, Minus, Plus, Share2, Shield, Truck, RotateCcw, Package } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { useLocationStore } from '@/stores/location.store';
import toast from 'react-hot-toast';
import { CartToast } from '@/components/feedback/CartToast';
import { APP_CONFIG } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { useCategoryBreadcrumb } from '@/hooks/useCategoryBreadcrumb';
import { useProductDisplayConfig } from '@/modules/product-display/hooks';
import { DynamicSectionRenderer } from '@/modules/product-display/components/storefront/DynamicSectionRenderer';

const WhatsAppIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.37 5.028L2 22l5.13-1.346a9.921 9.921 0 004.882 1.28h.005c5.507 0 9.99-4.479 9.99-9.986C22.007 6.479 17.518 2 12.012 2zm6.09 13.985c-.25.707-1.447 1.3-2.008 1.388-.56.09-1.25.163-3.667-.798-2.906-1.155-4.78-4.088-4.925-4.282-.146-.194-1.178-1.558-1.178-2.973 0-1.415.728-2.11 1.02-2.428.29-.318.646-.397.86-.397.215 0 .43.003.62.012.196.008.46-.073.718.553.264.639.902 2.186.98 2.346.079.16.13.347.025.56-.104.212-.158.347-.312.528-.155.18-.323.402-.462.54-.155.155-.318.324-.137.63.18.307.804 1.32 1.722 2.138.749.667 1.382.915 1.722 1.056.34.14.54.118.743-.11.203-.228.874-1.015 1.107-1.362.233-.347.466-.29.789-.173.324.117 2.057 1.011 2.41 1.185.353.173.588.254.674.402.086.147.086.852-.164 1.56z" />
  </svg>
);

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [showStickyActions, setShowStickyActions] = useState(false);
  const mainActionsRef = useRef<HTMLDivElement>(null);

  const { data: categoryBreadcrumbs, isLoading: breadcrumbLoading } = useCategoryBreadcrumb(product?.category?.id);

  const addItem = useCartStore((s) => s.addItem);
  const { is_location_set, formatted_address, latitude, longitude, area, city, district, division } = useLocationStore();

  useEffect(() => {
    const handleScroll = () => {
      if (!mainActionsRef.current) return;
      const rect = mainActionsRef.current.getBoundingClientRect();
      if (rect.top < 100) {
        setShowStickyActions(true);
      } else {
        setShowStickyActions(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const [prod, inv] = await Promise.all([
          productApi.getById(id),
          inventoryApi.getByProduct(id).catch(() => []),
        ]);
        setProduct(prod);
        setInventory(Array.isArray(inv) ? inv : [inv]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (product) {
      const firstVar = product.variants?.[0];
      setSelectedVariant(firstVar || null);
    }
  }, [product]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
        <div className="flex gap-10">
          <div className="w-1/2 aspect-square bg-gray-100 rounded-2xl" />
          <div className="w-1/2 space-y-4">
            <div className="h-4 bg-gray-100 rounded w-32" />
            <div className="h-8 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-48" />
            <div className="h-10 bg-gray-100 rounded w-40" />
            <div className="h-20 bg-gray-100 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-32">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-xl font-semibold text-gray-700">Product Not Found</h2>
        <Link href="/products" className="mt-4 inline-block px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm">Back to Products</Link>
      </div>
    );
  }

  const activeVariant = selectedVariant || product.variants?.[0];

  // Stock filtered by selected variant
  const variantInventory = activeVariant 
    ? inventory.filter((inv) => {
        const vId = inv.variant_id || inv.variant?.id;
        return !vId || vId === activeVariant.id;
      })
    : inventory;

  const stock = getStockStatus(variantInventory);
  const available = getAvailableStock(variantInventory);

  const price = activeVariant ? Number(activeVariant.compare_at_price || activeVariant.price || 0) : Number(product.price || 0);
  const effectivePrice = activeVariant ? Number(activeVariant.price || 0) : Number(product.price || 0);
  
  const discount = calculateDiscountPercent(
    activeVariant?.compare_at_price,
    activeVariant?.price ?? product.price,
  );

  const rating = Number(product.average_rating || 0);

  const handleAddToCart = () => {
    if (stock === 'OUT_OF_STOCK') return;
    
    const variantLabel = activeVariant?.quantity && activeVariant?.unit
      ? `${activeVariant.quantity} ${activeVariant.unit}`
      : product.weight
        ? Number(product.weight) < 1 ? `${Number(product.weight) * 1000}g` : `${product.weight} kg`
        : '1 pack';

    const imageUrl = getProductImageSrc(product.images?.[0]) || '/placeholder.png';

    addItem({
      productId: product.id,
      variantId: activeVariant?.id,
      variantName: variantLabel,
      quantity: quantity,
      name: product.name,
      price: effectivePrice,
      compareAtPrice: discount > 0 ? price : undefined,
      image: imageUrl,
    });

    toast.custom((t) => <CartToast t={t} />, {
      id: 'cart-toast',
      duration: 3000,
    });
  };

  const handleBuyNow = () => {
    if (stock === 'OUT_OF_STOCK') return;
    
    const variantLabel = activeVariant?.quantity && activeVariant?.unit
      ? `${activeVariant.quantity} ${activeVariant.unit}`
      : product.weight
        ? Number(product.weight) < 1 ? `${Number(product.weight) * 1000}g` : `${product.weight} kg`
        : '1 pack';

    const imageUrl = getProductImageSrc(product.images?.[0]) || '/placeholder.png';

    addItem({
      productId: product.id,
      variantId: activeVariant?.id,
      variantName: variantLabel,
      quantity: quantity,
      name: product.name,
      price: effectivePrice,
      compareAtPrice: discount > 0 ? price : undefined,
      image: imageUrl,
    });

    router.push(ROUTES.CHECKOUT);
  };

  const handleWhatsAppOrder = () => {
    const variantLabel = activeVariant?.quantity && activeVariant?.unit
      ? `${activeVariant.quantity} ${activeVariant.unit}`
      : product.weight
        ? Number(product.weight) < 1 ? `${Number(product.weight) * 1000}g` : `${product.weight} kg`
        : '1 pack';

    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    
    let locationInfo = '';
    if (is_location_set) {
      locationInfo += `\n- *Delivery Location*:`;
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
        locationInfo += `\n- *Google Maps*: https://www.google.com/maps?q=${latitude},${longitude}`;
      }
    }

    const message = `Hello MinMart! I would like to order:
- *Product*: ${product.name}
- *Variant*: ${variantLabel}
- *Quantity*: ${quantity}
- *Price*: ৳${effectivePrice}
- *Total*: ৳${effectivePrice * quantity}
- *Link*: ${currentUrl}${locationInfo}`;

    const whatsappUrl = `https://wa.me/${APP_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCallOrder = () => {
    toast.success(`Please call us at ${APP_CONFIG.ORDER_CALL_NUMBER} to place your order!`, {
      duration: 5000,
    });
    window.location.href = `tel:${APP_CONFIG.ORDER_CALL_NUMBER}`;
  };

  // Get current image
  const images = product.images || [];
  const currentImage = images[selectedImageIdx];
  const imageUrl = getProductImageSrc(currentImage);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Fixed/Sticky Breadcrumb Trail (100% Seamless, No Divider Lines) */}
      <div 
        className="sticky top-[94px] md:top-[112px] z-30 bg-white/95 backdrop-blur-md transition-all"
        style={{ position: 'sticky', top: '112px' }}
      >
        <div className="max-w-7xl mx-auto px-4 py-2">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 flex-wrap">
            <Link href="/" className="hover:text-emerald-600 transition-colors font-medium">Home</Link>
            {categoryBreadcrumbs && categoryBreadcrumbs.length > 0 ? (
              categoryBreadcrumbs
                .filter((cat) => cat.name?.toLowerCase() !== 'home')
                .map((cat, idx, arr) => {
                  const isRoot = idx === 0;
                  const rootSlug = arr[0].slug;
                  const href = isRoot
                    ? `/categories/${cat.slug}`
                    : `/categories/${rootSlug}?sub=${cat.id}`;

                  return (
                    <span key={cat.id} className="flex items-center gap-1.5">
                      <ChevronRight size={12} className="text-gray-300" />
                      <Link
                        href={href}
                        className="hover:text-emerald-600 transition-colors"
                      >
                        {cat.name}
                      </Link>
                    </span>
                  );
                })
            ) : product.category && product.category.name?.toLowerCase() !== 'home' ? (
              <span className="flex items-center gap-1.5">
                <ChevronRight size={12} className="text-gray-300" />
                <Link
                  href={`/categories/${product.category.slug || product.category.id}`}
                  className="hover:text-emerald-600 transition-colors"
                >
                  {product.category.name}
                </Link>
              </span>
            ) : null}
            <ChevronRight size={12} className="text-gray-300" />
            <span className="text-gray-800 font-semibold truncate max-w-[240px]">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 pb-24">
        <div className="flex flex-col md:flex-row gap-8 md:items-start items-start">

          {/* ═══ LEFT COLUMN — Sticky Image Gallery with Animated Buy Box on scroll ═══ */}
          <div 
            className="w-full md:w-[46%] lg:w-[48%] md:sticky z-10 transition-all duration-300"
            style={{ position: 'sticky', top: '156px' }}
          >
            {/* Image Gallery — Exactly matching reference UI */}
            <div className="flex flex-col-reverse lg:flex-row gap-4 items-start w-full">
              {/* Vertical Thumbnails — Left column on desktop */}
              {images.length > 1 && (
                <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto lg:max-h-[480px] pb-2 lg:pb-0 scrollbar-thin flex-shrink-0">
                  {images.map((img, i) => (
                    <button 
                      key={img.id} 
                      onClick={() => setSelectedImageIdx(i)}
                      className={`w-14 h-16 rounded-2xl overflow-hidden flex-shrink-0 transition-all duration-200 bg-white p-1 flex items-center justify-center cursor-pointer
                        ${i === selectedImageIdx 
                          ? 'border-2 border-black shadow-sm' 
                          : 'border border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100'}`}
                    >
                      <img 
                        src={getProductImageSrc(img)} 
                        alt="" 
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main Image Card — Big, clean, perfectly aligned product */}
              <div className="flex-1 w-full bg-white rounded-[28px] border border-gray-200/70 shadow-sm flex items-center justify-center h-[380px] sm:h-[440px] lg:h-[480px] p-4 sm:p-6 lg:p-8 relative overflow-hidden">
                {imageUrl ? (
                  <img 
                    src={imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-contain mix-blend-multiply transition-all duration-300 select-none" 
                  />
                ) : (
                  <div className="text-8xl text-gray-200">📦</div>
                )}

                {/* Next Image Arrow Button (as seen in reference) */}
                {images.length > 1 && (
                  <button
                    onClick={() => setSelectedImageIdx((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                    className="absolute bottom-4 right-4 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-gray-200 shadow-md hover:bg-gray-50 hover:shadow-lg transition-all flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                    title="Next image"
                  >
                    <ChevronRight size={18} />
                  </button>
                )}
              </div>
            </div>

            {/* Animated Sticky Action Box under picture — ultra-smooth business standard slide & fade */}
            <div
              className={`hidden lg:block overflow-hidden transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
                showStickyActions
                  ? 'max-h-[260px] opacity-100 translate-y-0 scale-100 blur-0 mt-3'
                  : 'max-h-0 opacity-0 -translate-y-3 scale-[0.98] blur-[2px] pointer-events-none mt-0'
              }`}
            >
              <div className="p-3.5 bg-white/95 backdrop-blur-md rounded-2xl border border-gray-100 shadow-xl ring-1 ring-black/5 transition-all duration-300">
                {/* Mini context bar: Price + Variant / Title + Quantity */}
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100 mb-2.5">
                  <div className="flex flex-col min-w-0 pr-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-emerald-600">
                        ৳{Number(effectivePrice * quantity).toLocaleString()}
                      </span>
                      {quantity > 1 && (
                        <span className="text-[11px] text-gray-400">
                          (৳{Number(effectivePrice).toLocaleString()}/ea)
                        </span>
                      )}
                      {discount > 0 && (
                        <span className="text-[10px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full">
                          {discount}% OFF
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 font-medium truncate max-w-[180px]">
                      {activeVariant?.name || activeVariant?.unit ? `${activeVariant.quantity || ''} ${activeVariant.unit || ''}` : product.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {/* Compact Quantity Stepper */}
                    <div className="flex items-center bg-gray-100 rounded-lg p-0.5 shadow-inner">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                        className="w-6 h-6 flex items-center justify-center rounded-md text-gray-600 hover:bg-white hover:text-gray-900 active:scale-95 transition-all cursor-pointer"
                        title="Decrease quantity"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-gray-800 select-none">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(Math.min(available, quantity + 1))} 
                        className="w-6 h-6 flex items-center justify-center rounded-md text-gray-600 hover:bg-white hover:text-gray-900 active:scale-95 transition-all cursor-pointer"
                        title="Increase quantity"
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    {/* Wishlist & Share */}
                    <button className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50/50 transition-all cursor-pointer" title="Add to Wishlist">
                      <Heart size={13} />
                    </button>
                    <button className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer" title="Share Product">
                      <Share2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Action Buttons Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={handleAddToCart}
                    disabled={stock === 'OUT_OF_STOCK'}
                    className="flex items-center justify-center gap-1.5 h-9 bg-[#FF8A00] hover:bg-[#e07a00] active:scale-[0.98] text-white rounded-xl font-bold text-xs transition-all duration-150 cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm hover:shadow-orange-200"
                  >
                    <ShoppingBag size={14} className="stroke-[2.5]" />
                    ADD TO CART
                  </button>

                  <button 
                    onClick={handleBuyNow}
                    disabled={stock === 'OUT_OF_STOCK'}
                    className="flex items-center justify-center gap-1.5 h-9 bg-[#0B1E1C] hover:bg-[#163330] active:scale-[0.98] text-white rounded-xl font-bold text-xs transition-all duration-150 cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm hover:shadow-emerald-950/20"
                  >
                    <ShoppingBag size={14} className="stroke-[2.5]" />
                    BUY NOW
                  </button>

                  <button 
                    onClick={handleWhatsAppOrder}
                    disabled={stock === 'OUT_OF_STOCK'}
                    className="flex items-center justify-center gap-1.5 h-9 bg-[#25D366] hover:bg-[#20ba5a] active:scale-[0.98] text-white rounded-xl font-bold text-xs transition-all duration-150 cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm hover:shadow-green-200"
                  >
                    <WhatsAppIcon />
                    WhatsApp
                  </button>

                  <button 
                    onClick={handleCallOrder}
                    className="flex items-center justify-center gap-1.5 h-9 bg-[#1A365D] hover:bg-[#102a50] active:scale-[0.98] text-white rounded-xl font-bold text-xs transition-all duration-150 cursor-pointer shadow-sm hover:shadow-blue-900/20"
                  >
                    <Phone size={14} className="stroke-[2.5]" />
                    Call Order
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ═══ RIGHT COLUMN — Scrollable Product Info ═══ */}
          <div className="lg:w-1/2">
            {/* Brand + Category */}
            <div className="flex items-center gap-3 mb-3">
              {product.brand && (
                <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">{product.brand.name}</span>
              )}
              {product.category && (
                <Link
                  href={
                    categoryBreadcrumbs && categoryBreadcrumbs.filter(c => c.name?.toLowerCase() !== 'home').length > 1
                      ? `/categories/${categoryBreadcrumbs.filter(c => c.name?.toLowerCase() !== 'home')[0]?.slug}?sub=${product.category.id}`
                      : `/categories/${product.category.slug || product.category.id}`
                  }
                  className="text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-700 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                >
                  {product.category.name}
                </Link>
              )}
            </div>

            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={18} className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{rating.toFixed(1)} ({product.total_reviews} reviews)</span>
              <span className="text-xs text-gray-300">|</span>
              <span className="text-sm text-gray-500 font-mono uppercase">SKU: {activeVariant?.sku || product.sku}</span>
            </div>

            {/* Price */}
            <div className="mt-6 p-5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-emerald-600">৳{Number(effectivePrice).toLocaleString()}</span>
                {discount > 0 && (
                  <>
                    <span className="text-lg text-gray-400 line-through">৳{Number(price).toLocaleString()}</span>
                    <span className="text-sm font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">{discount}% OFF</span>
                  </>
                )}
              </div>
            </div>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 1 && (
              <div className="mt-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">Select Option</h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const label = v.quantity && v.unit
                      ? `${v.quantity} ${v.unit}`
                      : v.name || '1 pack';
                    const isSelected = v.id === activeVariant?.id;
                    const vPrice = Number(v.price || 0);
                    return (
                      <button
                        key={v.id}
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity(1);
                        }}
                        className={`px-3 py-1.5 border text-xs font-bold rounded-xl transition-all cursor-pointer flex flex-col items-center min-w-[70px] active:scale-95 ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500'
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <span>{label}</span>
                        <span className="text-[9px] text-gray-400 font-normal mt-0.5">৳{vPrice.toLocaleString()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock Status */}
            <div className="mt-4 flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full ${stock === 'IN_STOCK' ? 'bg-emerald-500' : stock === 'LOW_STOCK' ? 'bg-amber-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-medium ${stock === 'IN_STOCK' ? 'text-emerald-600' : stock === 'LOW_STOCK' ? 'text-amber-600' : 'text-red-600'}`}>
                {stock === 'IN_STOCK' ? `In Stock (${available} available)` : stock === 'LOW_STOCK' ? `Low Stock (${available} left)` : 'Out of Stock'}
              </span>
            </div>

            {/* ═══ Main Quantity Selector & 2x2 Order Action Buttons ═══ */}
            <div ref={mainActionsRef} className="mt-8">
              {/* Quantity Selector + Share & Wishlist */}
              <div className="flex items-center justify-between border-t border-b border-gray-100 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-500">Quantity:</span>
                  <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 transition-colors">
                      <Minus size={14} />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                    <button onClick={() => setQuantity(Math.min(available, quantity + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 transition-colors">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 hover:border-rose-300 hover:text-rose-500 transition-colors cursor-pointer" title="Add to Wishlist">
                    <Heart size={16} />
                  </button>
                  <button className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors cursor-pointer" title="Share Product">
                    <Share2 size={16} />
                  </button>
                </div>
              </div>

              {/* 2x2 Grid of Order Options */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Add to Cart (Orange) */}
                <button 
                  onClick={handleAddToCart}
                  disabled={stock === 'OUT_OF_STOCK'}
                  className="flex items-center justify-center gap-2.5 h-12 bg-[#FF8A00] hover:bg-[#e07a00] active:scale-[0.98] text-white rounded-xl font-bold text-sm transition-all cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                >
                  <ShoppingBag size={18} className="stroke-[2.5]" />
                  ADD TO CART
                </button>

                {/* Buy Now (Dark Steel / Black) */}
                <button 
                  onClick={handleBuyNow}
                  disabled={stock === 'OUT_OF_STOCK'}
                  className="flex items-center justify-center gap-2.5 h-12 bg-[#0B1E1C] hover:bg-[#163330] active:scale-[0.98] text-white rounded-xl font-bold text-sm transition-all cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                >
                  <ShoppingBag size={18} className="stroke-[2.5]" />
                  BUY NOW
                </button>

                {/* Order On WhatsApp (Green) */}
                <button 
                  onClick={handleWhatsAppOrder}
                  disabled={stock === 'OUT_OF_STOCK'}
                  className="flex items-center justify-center gap-2.5 h-12 bg-[#25D366] hover:bg-[#20ba5a] active:scale-[0.98] text-white rounded-xl font-bold text-sm transition-all cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                >
                  <WhatsAppIcon />
                  Order On WhatsApp
                </button>

                {/* Call For Order (Blue) */}
                <button 
                  onClick={handleCallOrder}
                  className="flex items-center justify-center gap-2.5 h-12 bg-[#1A365D] hover:bg-[#102a50] active:scale-[0.98] text-white rounded-xl font-bold text-sm transition-all cursor-pointer shadow-sm"
                >
                  <Phone size={18} className="stroke-[2.5]" />
                  Call For Order
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                { icon: Truck, label: 'Free Delivery', desc: 'Orders over ৳500' },
                { icon: Shield, label: 'Quality Guarantee', desc: '100% authentic' },
                { icon: RotateCcw, label: 'Easy Returns', desc: '7-day return policy' },
                { icon: Package, label: 'Secure Packaging', desc: 'Safe delivery' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <Icon size={20} className="text-emerald-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{label}</p>
                    <p className="text-[10px] text-gray-400">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* ─── Dynamic Display Sections (from Product Display Manager) ─── */}
            <DynamicDisplaySections productId={id} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * DynamicDisplaySections — Renders resolved sections from the display config.
 * Shows below the trust badges. Falls back gracefully if no config exists.
 */
function DynamicDisplaySections({ productId }: { productId: number }) {
  const { data: displayConfig, isLoading } = useProductDisplayConfig(productId);

  if (isLoading || !displayConfig) return null;

  return (
    <DynamicSectionRenderer
      displayConfig={displayConfig}
      productId={productId}
    />
  );
}
