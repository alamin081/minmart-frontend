/**
 * ============================================================
 * CustomerStatCards — the five figures on the customer header
 * ============================================================
 *
 * While the statistics are loading, or if the request failed, every
 * value renders as "—". A zero is a real answer here (a customer who
 * has ordered nothing has spent nothing), so showing one before the
 * figures arrive would be indistinguishable from the truth.
 */
'use client';

import { StatCard } from '@/components/shared/StatCard';
import type { CustomerStats } from '../types';

interface CustomerStatCardsProps {
  stats?: CustomerStats;
  isPending: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry?: () => void;
}

/** Placeholder used wherever a figure is not known yet. */
const UNKNOWN = '—';

function formatAmount(value: number): string {
  return `৳ ${value.toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDhakaDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function CustomerStatCards({
  stats,
  isPending,
  isError,
  errorMessage,
  onRetry,
}: CustomerStatCardsProps) {
  // `stats` is only trusted once the query has actually resolved.
  const ready = !isPending && !isError && stats !== undefined;

  const value = (fn: (s: CustomerStats) => string): string =>
    ready ? fn(stats as CustomerStats) : UNKNOWN;

  const trend = (fn: (s: CustomerStats) => string): string | undefined =>
    ready ? fn(stats as CustomerStats) : undefined;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Orders"
          icon="🧾"
          color="blue"
          value={value((s) => String(s.total_orders))}
          // Cancelled orders are counted in the total and broken out
          // here, rather than quietly dropped from it.
          trend={trend((s) => `${s.cancelled_orders} cancelled`)}
        />
        <StatCard
          title="Total Spent"
          icon="💰"
          color="green"
          value={value((s) => formatAmount(s.total_spent))}
          trend={trend(() => 'Delivered orders only')}
        />
        <StatCard
          title="Avg. Order Value"
          icon="📊"
          color="purple"
          value={value((s) => formatAmount(s.average_order_value))}
          trend={trend(() => 'Per delivered order')}
        />
        <StatCard
          title="Pending Amount"
          icon="⏳"
          color="orange"
          value={value((s) => formatAmount(s.pending_amount))}
          trend={trend(() => 'Orders still in flight')}
        />
        <StatCard
          title="Last Order"
          icon="🕒"
          color="blue"
          value={value((s) => (s.last_order_at ? formatDhakaDate(s.last_order_at) : 'Never'))}
          trend={trend((s) =>
            s.first_order_at ? `First: ${formatDhakaDate(s.first_order_at)}` : 'No orders yet',
          )}
        />
      </div>

      {isError && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">
            {errorMessage || 'Could not load these statistics.'}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="text-sm font-semibold text-red-700 underline underline-offset-2 hover:text-red-800"
            >
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
