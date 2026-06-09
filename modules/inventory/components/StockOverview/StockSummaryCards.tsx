/**
 * StockSummaryCards — 4 independent stat cards with skeleton loading
 * Each clickable to filter the main stock table.
 */
'use client';

import { Package, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { useStockSummary } from '../../hooks/useStockSummary';
import { formatStockDisplay, formatPercent } from '../../utils/inventory.utils';
import { StockStatus } from '../../types/inventory.types';

interface StockSummaryCardsProps {
  onStatusFilter: (status: StockStatus | undefined) => void;
  activeStatus: StockStatus | undefined;
}

interface CardConfig {
  key: string;
  label: string;
  icon: React.ReactNode;
  getValue: (s: { totalSkus: number; inStockCount: number; lowStockCount: number; outOfStockCount: number; percentInStock: number }) => number;
  getSubtext: (s: { totalSkus: number; inStockCount: number; lowStockCount: number; outOfStockCount: number; percentInStock: number }) => string;
  colors: { bg: string; iconBg: string; text: string; border: string; ring: string };
  status: StockStatus | undefined;
}

const CARDS: CardConfig[] = [
  {
    key: 'total',
    label: 'Total SKUs',
    icon: <Package size={20} />,
    getValue: (s) => s.totalSkus,
    getSubtext: () => 'All tracked variants',
    colors: { bg: 'bg-gray-50', iconBg: 'bg-gray-100 text-gray-500', text: 'text-gray-900', border: 'border-gray-200', ring: 'ring-gray-300' },
    status: undefined,
  },
  {
    key: 'in-stock',
    label: 'In Stock',
    icon: <CheckCircle size={20} />,
    getValue: (s) => s.inStockCount,
    getSubtext: (s) => `${formatPercent(s.percentInStock)} of catalog`,
    colors: { bg: 'bg-emerald-50', iconBg: 'bg-emerald-100 text-emerald-600', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-300' },
    status: StockStatus.IN_STOCK,
  },
  {
    key: 'low-stock',
    label: 'Low Stock',
    icon: <AlertTriangle size={20} />,
    getValue: (s) => s.lowStockCount,
    getSubtext: () => 'Need restocking',
    colors: { bg: 'bg-amber-50', iconBg: 'bg-amber-100 text-amber-600', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-300' },
    status: StockStatus.LOW_STOCK,
  },
  {
    key: 'out-of-stock',
    label: 'Out of Stock',
    icon: <XCircle size={20} />,
    getValue: (s) => s.outOfStockCount,
    getSubtext: () => 'Immediate action',
    colors: { bg: 'bg-red-50', iconBg: 'bg-red-100 text-red-600', text: 'text-red-700', border: 'border-red-200', ring: 'ring-red-300' },
    status: StockStatus.OUT_OF_STOCK,
  },
];

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2.5">
          <div className="h-3 w-20 bg-gray-100 rounded" />
          <div className="h-8 w-16 bg-gray-100 rounded" />
          <div className="h-3 w-28 bg-gray-100 rounded" />
        </div>
        <div className="w-10 h-10 bg-gray-100 rounded-xl" />
      </div>
    </div>
  );
}

export function StockSummaryCards({ onStatusFilter, activeStatus }: StockSummaryCardsProps) {
  const { data: summary, isLoading } = useStockSummary();

  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map((card) => {
        const value = card.getValue(summary);
        const subtext = card.getSubtext(summary);
        const isActive = activeStatus === card.status;

        return (
          <button
            key={card.key}
            onClick={() => onStatusFilter(isActive ? undefined : card.status)}
            className={`text-left rounded-2xl border p-5 transition-all hover:shadow-md ${
              isActive
                ? `${card.colors.bg} ${card.colors.border} ring-2 ${card.colors.ring}`
                : 'bg-white border-gray-100 hover:border-gray-200'
            }`}
            aria-pressed={isActive}
            aria-label={`${card.label}: ${formatStockDisplay(value)}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {card.label}
                </p>
                <p className={`text-3xl font-bold mt-1 ${isActive ? card.colors.text : 'text-gray-900'}`}>
                  {formatStockDisplay(value)}
                </p>
                <p className="text-xs text-gray-400 mt-1">{subtext}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.colors.iconBg}`}>
                {card.icon}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
