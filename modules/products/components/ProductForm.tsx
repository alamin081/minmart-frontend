/**
 * ============================================================
 * Product Form — Create/Edit product form
 * ============================================================
 * Moved from modules/admin to modules/products/components
 */

'use client';

import { useState } from 'react';
import { productApi } from '@/lib/api';
import type { CreateProductRequest } from '@/types/product.types';

const INITIAL_FORM: CreateProductRequest & { image?: string; status?: string } = {
  name: '',
  description: '',
  price: 0,
  discount_price: undefined,
  sku: '',
  category_id: 1,
  weight: undefined,
  status: 'ACTIVE',
  image: undefined,
};

export function ProductForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm(prev => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await productApi.create(form);
      alert('✅ Product created successfully');
      setForm(INITIAL_FORM);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
      {error && (
        <div className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Input label="Product Name" name="name" value={form.name} onChange={handleChange} required />
        <Input label="SKU" name="sku" value={form.sku} onChange={handleChange} required />
        <Input label="Price" name="price" type="number" value={form.price} onChange={handleChange} required />
        <Input label="Discount Price" name="discount_price" type="number" value={form.discount_price || ''} onChange={handleChange} />
        <Input label="Category ID" name="category_id" type="number" value={form.category_id} onChange={handleChange} required />
        <Input label="Weight (kg)" name="weight" type="number" value={form.weight || ''} onChange={handleChange} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Status</label>
        <select name="status" value={form.status} onChange={handleChange}
          className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400">
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} rows={4}
          className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Product Image</label>
        <input type="file" accept="image/*" onChange={handleImageChange}
          className="w-full mt-2 border border-gray-300 rounded-lg px-3 py-2" />
        {form.image && (
          <img src={form.image} alt="Preview"
            className="mt-3 w-full max-h-60 object-contain border border-gray-300 rounded-lg" />
        )}
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t">
        <button type="submit" disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition">
          {loading ? 'Adding...' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <input {...rest}
        className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
    </div>
  );
}
