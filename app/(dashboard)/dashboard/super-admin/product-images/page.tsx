/**
 * Product Images — Upload, view, delete images by product
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { productImageApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';

interface ImageRecord {
  id: number;
  product_id: number;
  image_url?: string;
  mime_type: string;
  created_at: string;
}

export default function ProductImagesPage() {
  const [productId, setProductId] = useState('');
  const [images, setImages] = useState<ImageRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ImageRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadImages = async () => {
    if (!productId) return;
    setLoading(true); setSearched(true);
    try {
      const data = await productImageApi.getByProduct(Number(productId));
      setImages(Array.isArray(data) ? data : []);
    } catch { setImages([]); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !productId) return;
    setUploading(true);
    try {
      await productImageApi.upload(Number(productId), file);
      showToast.success('Image uploaded');
      loadImages();
    } catch (err) { showToast.error(getApiErrorMessage(err)); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await productImageApi.delete(deleteTarget.id);
      showToast.success('Image deleted');
      setDeleteTarget(null);
      loadImages();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Product Images" description="Upload and manage product images"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Product Images' }]} />

      <div className="flex flex-col sm:flex-row gap-3 max-w-lg">
        <input type="number" value={productId} onChange={(e) => setProductId(e.target.value)}
          placeholder="Product ID" className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button onClick={loadImages} disabled={loading || !productId}
          className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {loading ? 'Loading...' : 'Load Images'}
        </button>
      </div>

      {searched && (
        <>
          {/* Upload */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Upload New Image</h3>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors">
              <span className="text-3xl mb-2">{uploading ? '⏳' : '📷'}</span>
              <span className="text-sm text-gray-500">{uploading ? 'Uploading...' : 'Click to upload an image'}</span>
              <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="hidden" />
            </label>
          </div>

          {/* Image Grid */}
          {images.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border p-12 text-center text-gray-500">
              No images for this product
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((img) => (
                <div key={img.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group relative">
                  <div className="aspect-square bg-gray-100 flex items-center justify-center">
                    {img.id ? (
                      <img src={productImageApi.getImageUrl(img.id)} alt={`Product ${img.product_id}`} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl">🖼️</span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-gray-500">ID: {img.id}</p>
                    <p className="text-xs text-gray-400">{img.mime_type}</p>
                    <p className="text-xs text-gray-400">{new Date(img.created_at).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => setDeleteTarget(img)}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-600 text-white rounded-full text-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog open={!!deleteTarget} title="Delete Image"
        message="Are you sure you want to delete this image?"
        confirmText="Delete" variant="danger" loading={actionLoading}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
