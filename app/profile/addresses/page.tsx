'use client';

import { useState } from 'react';
import { MapPin, Plus, Star, Trash2, Pencil } from 'lucide-react';
import {
  useAddresses,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
  useSetDefaultAddress,
} from '@/hooks/use-addresses';
import { savedAddressSchema, formatSavedAddressLine } from '@/lib/validations/address.schema';
import type { UserAddress } from '@/types/address.types';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';

const EMPTY_FORM = {
  label: 'Home',
  full_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  area: '',
  city: '',
  postal_code: '',
  is_default: false,
};

export default function AddressesPage() {
  const { data: addresses = [], isLoading, isError, error } = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const setDefaultAddress = useSetDefaultAddress();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, is_default: addresses.length === 0 });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (addr: UserAddress) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      full_name: addr.full_name || '',
      phone: addr.phone || '',
      address_line1: addr.address_line1 || '',
      address_line2: addr.address_line2 || '',
      area: addr.area || '',
      city: addr.city || '',
      postal_code: addr.postal_code || '',
      is_default: addr.is_default,
    });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = savedAddressSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      showToast.error(parsed.error.issues[0]?.message || 'Please check the address fields');
      return;
    }

    const payload = {
      ...parsed.data,
      address_line2: parsed.data.address_line2 || undefined,
      postal_code: parsed.data.postal_code || undefined,
    };

    try {
      if (editingId) {
        await updateAddress.mutateAsync({ id: editingId, data: payload });
        showToast.success('Address updated');
      } else {
        await createAddress.mutateAsync(payload);
        showToast.success('Address saved');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAddress.mutateAsync(id);
      showToast.success('Address deleted');
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await setDefaultAddress.mutateAsync(id);
      showToast.success('Default address updated');
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    }
  };

  const saving = createAddress.isPending || updateAddress.isPending;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">My Addresses</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage your saved delivery addresses for faster checkout.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <Plus size={16} />
            Add Address
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-gray-50/50 p-5 space-y-4">
          <h3 className="text-sm font-bold text-gray-800">
            {editingId ? 'Edit Saved Address' : 'Add New Delivery Address'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Label *</label>
              <input
                type="text"
                placeholder="Home / Office"
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
              />
              {errors.label && <p className="text-xs text-red-600 mt-1">{errors.label}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="Recipient full name"
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
              />
              {errors.full_name && <p className="text-xs text-red-600 mt-1">{errors.full_name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number *</label>
              <input
                type="tel"
                placeholder="01XXXXXXXXX"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Full Delivery Address *
            </label>
            <input
              type="text"
              placeholder="House, Road, Flat / Floor, Landmark"
              value={form.address_line1}
              onChange={(e) => setForm((f) => ({ ...f, address_line1: e.target.value }))}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
            />
            {errors.address_line1 && (
              <p className="text-xs text-red-600 mt-1">{errors.address_line1}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Area *</label>
              <input
                type="text"
                placeholder="e.g. Dhanmondi"
                value={form.area}
                onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
              />
              {errors.area && <p className="text-xs text-red-600 mt-1">{errors.area}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">City *</label>
              <input
                type="text"
                placeholder="e.g. Dhaka"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
              />
              {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Postal Code (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 1209"
                value={form.postal_code}
                onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_default}
              onChange={(e) => setForm((f) => ({ ...f, is_default: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 text-emerald-600"
            />
            Set as default delivery address
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading saved addresses...</p>
      ) : isError ? (
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
      ) : addresses.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
          <MapPin size={32} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-700">No saved addresses yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Add your home or office address for faster checkout.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex items-start justify-between gap-4 p-4 rounded-xl border border-gray-200"
            >
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">{addr.label || 'Address'}</span>
                  {addr.is_default && (
                    <span className="text-[10px] font-semibold uppercase bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      Default
                    </span>
                  )}
                </div>
                {addr.full_name && <p className="text-gray-700 font-medium">{addr.full_name}</p>}
                <p className="text-gray-600">{formatSavedAddressLine(addr)}</p>
                {addr.phone && <p className="text-xs text-gray-500">Phone: {addr.phone}</p>}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!addr.is_default && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200"
                    title="Set as default"
                  >
                    <Star size={12} />
                    Set Default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                  aria-label="Edit address"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  aria-label="Delete address"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
