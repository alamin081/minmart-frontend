/**
 * SearchInput — Debounced search input
 */
'use client';

import { Search, X } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';

interface SearchInputProps {
  value?: string;
  placeholder?: string;
  onSearch: (value: string) => void;
  debounceMs?: number;
}

export function SearchInput({ value = '', placeholder = 'Search...', onSearch, debounceMs = 300 }: SearchInputProps) {
  const [internal, setInternal] = useState(value);

  useEffect(() => { setInternal(value); }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => { onSearch(internal); }, debounceMs);
    return () => clearTimeout(timer);
  }, [internal, debounceMs, onSearch]);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input
        type="text"
        value={internal}
        onChange={(e) => setInternal(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
      />
      {internal && (
        <button onClick={() => setInternal('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
