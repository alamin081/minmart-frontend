/**
 * BrandCombobox — Searchable brand selector + collapsible inline create card
 * Matches Product Highlights / Bangladesh Info CollapsibleSection design exactly
 */
'use client';

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  Search, X, Loader2, Package, Plus, Check,
  ChevronDown, Globe, Store, Sparkles,
} from 'lucide-react';
import { useBrands, useCreateBrand } from '@/modules/catalog/hooks/useBrands';
import type { Brand } from '@/types/product.types';
import toast from 'react-hot-toast';

// ── Popular Brand Suggestions (autofill shortcuts only) ───

const POPULAR_BRANDS = [
  'Pran', 'ACI', 'Square', 'Unilever Bangladesh', 'Nestlé Bangladesh',
  'Akij', 'Bashundhara', 'Meghna Group', 'Partex', 'Danish',
  'Bombay Sweets', 'BRAC Dairy', 'Ispahani', 'Kazi Farms', 'Golden Harvest',
];

// ── Brand Combobox Props ──────────────────────────────────

interface BrandComboboxProps {
  value: number | undefined;
  onChange: (id: number | undefined) => void;
}

export function BrandCombobox({ value, onChange }: BrandComboboxProps) {
  const { data: brands, isLoading, isError, refetch } = useBrands();
  const createMut = useCreateBrand();

  // Dropdown state
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Create card state
  const [createOpen, setCreateOpen] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandWebsite, setBrandWebsite] = useState('');
  const [brandDescription, setBrandDescription] = useState('');
  const [brandLogoUrl, setBrandLogoUrl] = useState('');
  const [nameError, setNameError] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  const activeBrands = useMemo(() => brands?.filter((b) => b.is_active) || [], [brands]);
  const selected = useMemo(() => activeBrands.find((b) => b.id === value), [activeBrands, value]);

  const filtered = useMemo(() => {
    if (!search.trim()) return activeBrands;
    const q = search.toLowerCase();
    return activeBrands.filter((b) => b.name.toLowerCase().includes(q));
  }, [activeBrands, search]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Auto-focus search on open
  useEffect(() => {
    if (isOpen) setTimeout(() => searchRef.current?.focus(), 80);
  }, [isOpen]);

  // Auto-focus name input when create card opens
  useEffect(() => {
    if (createOpen) setTimeout(() => nameInputRef.current?.focus(), 200);
  }, [createOpen]);

  const selectBrand = useCallback((id: number | undefined) => {
    onChange(id);
    setIsOpen(false);
    setSearch('');
  }, [onChange]);

  const openCreateCard = useCallback((prefill?: string) => {
    setIsOpen(false);
    setBrandName(prefill || '');
    setBrandWebsite('');
    setBrandDescription('');
    setBrandLogoUrl('');
    setNameError('');
    setCreateOpen(true);
  }, []);

  const cancelCreate = useCallback(() => {
    setCreateOpen(false);
    setBrandName('');
    setBrandWebsite('');
    setBrandDescription('');
    setBrandLogoUrl('');
    setNameError('');
  }, []);

  const handleSaveBrand = async () => {
    if (!brandName.trim()) {
      setNameError('Brand name is required');
      return;
    }
    if (brandName.trim().length < 2) {
      setNameError('Must be at least 2 characters');
      return;
    }
    setNameError('');
    try {
      const brand = await createMut.mutateAsync({
        name: brandName.trim(),
        description: brandDescription.trim() || undefined,
        website: brandWebsite.trim() || undefined,
        logo_url: brandLogoUrl.trim() || undefined,
      });
      toast.success(`Brand "${brand.name}" created & selected`);
      onChange(brand.id);
      cancelCreate();
    } catch {
      // Error toast handled by mutation hook
    }
  };

  // ── Styles ──────────────────────────────────────────────
  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;
  const inputErr = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30`;

  return (
    <div className="space-y-3">
      {/* ─── Brand Selector Dropdown ─────────────────────── */}
      <div ref={dropdownRef} className="relative">
        {/* Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100 flex items-center justify-between gap-2 cursor-pointer text-left`}
        >
          {isLoading ? (
            <span className="flex items-center gap-2 text-gray-400">
              <Loader2 size={14} className="animate-spin" /> Loading brands...
            </span>
          ) : selected ? (
            <span className="flex items-center gap-2 truncate">
              {selected.logo_url ? (
                <img src={selected.logo_url} alt="" className="w-6 h-6 rounded object-contain" />
              ) : (
                <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-100 to-violet-200 flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-violet-600">{selected.name.charAt(0)}</span>
                </span>
              )}
              <span className="text-gray-900 font-medium">{selected.name}</span>
            </span>
          ) : (
            <span className="text-gray-400">Search or select a brand...</span>
          )}
          <div className="flex items-center gap-1 shrink-0">
            {value != null && (
              <span
                role="button"
                onClick={(e) => { e.stopPropagation(); selectBrand(undefined); }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={14} className="text-gray-400" />
              </span>
            )}
            <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {/* Dropdown panel */}
        {isOpen && (
          <div className="absolute z-[60] mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-80 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-1 duration-150">
            {/* Search */}
            <div className="p-2.5 border-b border-gray-100">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search brands..."
                  className="w-full pl-8 pr-3 py-2 text-sm border border-gray-100 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-violet-200 focus:border-violet-300 placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1 py-1">
              {/* No brand option */}
              <button
                type="button"
                onClick={() => selectBrand(undefined)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${!value ? 'bg-violet-50/60 text-violet-700 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <span className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                  <X size={10} className="text-gray-400" />
                </span>
                No Brand
                {!value && <Check size={14} className="ml-auto text-violet-500" />}
              </button>

              {isLoading ? (
                <div className="px-4 py-8 text-center">
                  <div className="space-y-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="flex items-center gap-2.5 px-4 py-2 animate-pulse">
                        <div className="w-6 h-6 rounded-lg bg-gray-200" />
                        <div className="h-3 bg-gray-200 rounded w-24" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : isError ? (
                <div className="px-4 py-6 text-center">
                  <Package size={24} className="text-red-300 mx-auto mb-2" />
                  <p className="text-sm text-red-500 font-medium">Unable to load brands</p>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-2 text-xs font-semibold text-violet-600 hover:text-violet-700 px-3 py-1.5 border border-violet-200 rounded-lg hover:bg-violet-50 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : activeBrands.length === 0 && !search.trim() ? (
                <div className="px-4 py-6 text-center">
                  <Store size={28} className="text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 font-semibold">No brands yet</p>
                  <p className="text-xs text-gray-400 mt-1">Create your first brand</p>
                  <button
                    type="button"
                    onClick={() => openCreateCard()}
                    className="mt-3 flex items-center gap-1 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 px-4 py-2 rounded-lg transition-colors mx-auto"
                  >
                    <Plus size={12} /> Create Brand
                  </button>
                </div>
              ) : filtered.length === 0 ? (
                <div className="px-4 py-5 text-center">
                  <p className="text-sm text-gray-400">No brands found for &ldquo;{search}&rdquo;</p>
                  <button
                    type="button"
                    onClick={() => openCreateCard(search.trim())}
                    className="mt-2 flex items-center gap-1 text-xs font-semibold text-violet-600 mx-auto hover:text-violet-700"
                  >
                    <Plus size={12} /> Create &ldquo;{search.trim()}&rdquo; as brand
                  </button>
                </div>
              ) : (
                filtered.map((brand) => {
                  const isSel = value === brand.id;
                  return (
                    <button
                      key={brand.id}
                      type="button"
                      onClick={() => selectBrand(brand.id)}
                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${isSel ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                    >
                      {brand.logo_url ? (
                        <img src={brand.logo_url} alt="" className="w-6 h-6 rounded-lg object-contain shrink-0" />
                      ) : (
                        <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-gray-500">{brand.name.charAt(0)}</span>
                        </span>
                      )}
                      <div className="flex-1 text-left truncate">
                        <span>{brand.name}</span>
                        {brand.website && (
                          <span className="ml-1.5 text-[10px] text-gray-400">{brand.website.replace(/https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
                        )}
                      </div>
                      {isSel && <Check size={14} className="text-violet-500 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            {/* Create new brand footer — always visible */}
            <div className="border-t border-gray-100 p-2">
              <button
                type="button"
                onClick={() => openCreateCard()}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-violet-600 hover:bg-violet-50 rounded-lg transition-colors font-semibold"
              >
                <span className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                  <Plus size={12} className="text-violet-600" />
                </span>
                Create New Brand
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ─── Create Brand Card (CollapsibleSection style) ── */}
      <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-200 ${createOpen ? 'border-violet-200' : 'border-gray-100'}`}>
        <button
          type="button"
          onClick={() => createOpen ? cancelCreate() : openCreateCard()}
          className={`w-full px-6 py-4 border-b border-gray-100 bg-gradient-to-r ${createOpen ? 'from-violet-50' : 'from-gray-50'} to-white flex items-center justify-between group hover:bg-opacity-80 transition-colors`}
        >
          <div className="flex items-center gap-2">
            <Store size={16} className={createOpen ? 'text-violet-500' : 'text-gray-400'} />
            <div className="text-left">
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Create New Brand</h3>
              <p className="text-xs text-gray-400 mt-0.5">Add a new brand to your catalog</p>
            </div>
          </div>
          <ChevronDown
            size={18}
            className={`text-gray-400 transition-transform duration-200 ${createOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Animated content */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            createOpen ? 'grid grid-rows-[1fr] opacity-100' : 'grid grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="p-6 space-y-5">

              {/* Popular Suggestions */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Sparkles size={12} className="text-amber-500" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Popular Brands in Bangladesh</span>
                </div>
                <p className="text-xs text-gray-400 mb-3">Click any to autofill — you can edit before saving</p>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_BRANDS.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => { setBrandName(name); setNameError(''); }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all duration-150 ${
                        brandName === name
                          ? 'bg-violet-50 text-violet-700 border-violet-300 shadow-sm'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Brand Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  value={brandName}
                  onChange={(e) => { setBrandName(e.target.value); setNameError(''); }}
                  placeholder="e.g., Pran, ACI, My Brand"
                  className={nameError ? inputErr : inputOk}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSaveBrand(); } }}
                />
                {nameError && <p className="text-xs text-red-500 mt-1">{nameError}</p>}
                <p className="text-xs text-gray-400 mt-1">Slug auto-generated from name</p>
              </div>

              {/* Website */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-1">
                    <Globe size={12} className="text-gray-400" />
                    Website
                    <span className="text-xs text-gray-400 font-normal">(optional)</span>
                  </span>
                </label>
                <input
                  value={brandWebsite}
                  onChange={(e) => setBrandWebsite(e.target.value)}
                  placeholder="https://www.example.com"
                  className={inputOk}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Description
                  <span className="text-xs text-gray-400 font-normal ml-1">(optional)</span>
                </label>
                <textarea
                  value={brandDescription}
                  onChange={(e) => setBrandDescription(e.target.value)}
                  rows={2}
                  placeholder="Brief description of the brand..."
                  className={`${inputOk} resize-none`}
                />
              </div>

              {/* Logo URL */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Logo URL
                  <span className="text-xs text-gray-400 font-normal ml-1">(optional)</span>
                </label>
                <div className="flex items-start gap-3">
                  <input
                    value={brandLogoUrl}
                    onChange={(e) => setBrandLogoUrl(e.target.value)}
                    placeholder="https://..."
                    className={`${inputOk} flex-1`}
                  />
                  {brandLogoUrl.trim() && /^https?:\/\/.+/.test(brandLogoUrl.trim()) && (
                    <div className="w-10 h-10 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={brandLogoUrl.trim()}
                        alt="preview"
                        className="w-full h-full object-contain"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={cancelCreate}
                  disabled={createMut.isPending}
                  className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveBrand}
                  disabled={createMut.isPending}
                  className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold text-white bg-violet-600 rounded-xl hover:bg-violet-700 transition-colors shadow-sm disabled:opacity-60"
                >
                  {createMut.isPending ? (
                    <><Loader2 size={14} className="animate-spin" /> Saving...</>
                  ) : (
                    <><Check size={14} /> Save Brand</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
