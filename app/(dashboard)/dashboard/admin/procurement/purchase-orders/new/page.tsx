/**
 * Create Purchase Order — Multi-item PO form with Enterprise UX
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useSuppliers } from '@/modules/procurement/hooks';
import { useWarehouses } from '@/modules/inventory/hooks';
import { useCreatePO, usePurchaseOrders } from '@/modules/procurement/hooks';
import { productApi } from '@/lib/api/product.api';
import { inventoryApi } from '@/modules/inventory/api/inventory.api';

// Components
import { SmartProcurementDashboard } from './components/SmartProcurementDashboard';
import { ProductSearchAutocomplete } from './components/ProductSearchAutocomplete';
import { LineItemsTable } from './components/LineItemsTable';
import { SummaryPanel } from './components/SummaryPanel';

import { ArrowLeft, FileText, Calendar, Clock, Landmark } from 'lucide-react';

interface POFormItem {
  key: number;
  variant_id: number;
  name: string;
  sku: string;
  suggested_cost: number;
  quantity: number;
  unit_cost: number;
  brandName?: string;
  categoryName?: string;
  stock?: number;
  reserved?: number;
  available?: number;
  supplierMeta?: {
    lastCost: number;
    lastDate: string;
    supplierName: string;
  };
}

export default function CreatePOPage() {
  const router = useRouter();
  const { data: suppliers } = useSuppliers();
  const { data: warehouses } = useWarehouses();
  const { data: purchaseOrders = [] } = usePurchaseOrders();
  const createMut = useCreatePO();

  const [supplierId, setSupplierId] = useState(0);
  const [warehouseId, setWarehouseId] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<POFormItem[]>([]);
  const [expectedDate, setExpectedDate] = useState('');
  const [reference, setReference] = useState('');

  // Products for the derived segments and the product picker.
  //
  // TODO: paginate or search server-side. The limit was 1000, which the
  // backend now rejects: PaginationQueryDto caps `limit` at 100
  // (@Max(100)), so GET /products returned 400 and this list came back
  // empty. 100 keeps the request valid, but a catalogue with more than
  // 100 products will be INCOMPLETE here — the picker silently omits
  // the rest. Fix by fetching on demand through the existing search
  // endpoint rather than pulling the whole catalogue up front.
  const { data: allProductsData } = useQuery({
    queryKey: ['products', { page: 1, limit: 100 }],
    queryFn: () => productApi.getAll({ page: 1, limit: 100 }),
    staleTime: 60_000,
  });

  // Stock items for stock-status calculations.
  //
  // TODO: still 1000, deliberately. GET /inventory/stock takes a raw
  // @Query('limit') with no DTO, so it is not capped and this call does
  // not fail today. Left alone on purpose: it should be lowered at the
  // same time as @Max is added to the inventory endpoint, so the cap
  // and the caller change together rather than breaking this page.
  const { data: allStockData } = useQuery({
    queryKey: ['inventory', 'stock', { page: 1, limit: 1000 }],
    queryFn: () => inventoryApi.getStock({ page: 1, limit: 1000 }),
    staleTime: 60_000,
  });

  const productsList = allProductsData?.data || [];
  const stocksList = allStockData?.data || [];

  const inp = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-300";

  const handleAddVariant = (variant: any) => {
    const isAdded = items.some((i) => i.variant_id === variant.id);
    if (isAdded) return;

    setItems((p) => [
      ...p,
      {
        key: Date.now() + Math.random(),
        variant_id: variant.id,
        name: variant.name,
        sku: variant.sku,
        suggested_cost: variant.cost_price,
        quantity: 1,
        unit_cost: variant.cost_price,
        brandName: variant.brandName,
        categoryName: variant.categoryName,
        stock: variant.stock,
        reserved: variant.reserved,
        available: variant.available,
        supplierMeta: variant.supplierMeta,
      },
    ]);
  };

  const handleRemoveItem = (key: number) => setItems((p) => p.filter((i) => i.key !== key));
  const handleUpdateQty = (key: number, qty: number) => 
    setItems((p) => p.map((i) => i.key === key ? { ...i, quantity: qty } : i));
  const handleUpdateCost = (key: number, cost: number) => 
    setItems((p) => p.map((i) => i.key === key ? { ...i, unit_cost: cost } : i));

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_cost, 0);
  const isValid = supplierId > 0 && warehouseId > 0 && items.length > 0 && items.every((i) => i.variant_id > 0 && i.quantity > 0 && i.unit_cost >= 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    createMut.mutate({
      supplier_id: supplierId,
      warehouse_id: warehouseId,
      notes: notes.trim() || undefined,
      items: items.map(({ variant_id, quantity, unit_cost }) => ({ variant_id, quantity, unit_cost })),
    }, { onSuccess: () => router.push('/dashboard/admin/procurement/purchase-orders') });
  };

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin/procurement/purchase-orders" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200"><FileText className="text-white" size={22} /></div>
            Create Purchase Order
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">Select supplier, warehouse, and utilize smart indicators to purchase inventory</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header Details Panel */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-3">
            <Landmark className="text-blue-500" size={16} />
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Procurement Parameters</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Supplier <span className="text-red-500">*</span></label>
              <select value={supplierId} onChange={(e) => setSupplierId(Number(e.target.value))} className={inp + (supplierId === 0 ? " border-red-200 bg-red-50/10 focus:ring-red-100" : "")}>
                <option value={0}>Select supplier...</option>
                {suppliers?.filter((s) => s.is_active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Warehouse <span className="text-red-500">*</span></label>
              <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className={inp + (warehouseId === 0 ? " border-red-200 bg-red-50/10 focus:ring-red-100" : "")}>
                <option value={0}>Select warehouse...</option>
                {warehouses?.filter((w) => w.is_active).map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Expected Delivery Date</label>
              <div className="relative">
                <input 
                  type="date" 
                  value={expectedDate} 
                  onChange={(e) => setExpectedDate(e.target.value)} 
                  className={inp} 
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">External Reference #</label>
              <input 
                type="text" 
                value={reference} 
                onChange={(e) => setReference(e.target.value)} 
                placeholder="e.g. PO-SUP-982"
                className={inp} 
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Internal Memo / Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inp + ' resize-none'} placeholder="Internal notes for validation" />
          </div>
        </div>

        {/* Smart Dashboard Row */}
        <SmartProcurementDashboard
          supplierId={supplierId}
          warehouseId={warehouseId}
          products={productsList}
          stocks={stocksList}
          purchaseOrders={purchaseOrders}
          items={items}
          onAddVariant={handleAddVariant}
        />

        {/* Search Autocomplete Row */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <ProductSearchAutocomplete
            supplierId={supplierId}
            warehouseId={warehouseId}
            stocks={stocksList}
            purchaseOrders={purchaseOrders}
            items={items}
            onAddVariant={handleAddVariant}
          />
        </div>

        {/* Line Items Table */}
        <LineItemsTable
          items={items}
          onRemoveItem={handleRemoveItem}
          onUpdateQty={handleUpdateQty}
          onUpdateCost={handleUpdateCost}
        />

        {/* Sticky Summary footer */}
        <SummaryPanel
          itemsCount={items.length}
          totalQty={totalQty}
          subtotal={subtotal}
          isValid={isValid}
          isPending={createMut.isPending}
        />
      </form>
    </div>
  );
}
