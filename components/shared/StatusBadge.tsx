/**
 * StatusBadge — Reusable status/role badge
 */

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  /**
   * Display text, when it differs from the raw status. Used where the
   * stored value and the business wording diverge — DELIVERED reads as
   * "Completed", an absent payment reads as "No payment". Defaults to
   * the status with underscores replaced by spaces.
   */
  label?: string;
}

const VARIANT_CLASSES: Record<string, string> = {
  default: 'bg-gray-100 text-gray-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
};

const AUTO_VARIANT: Record<string, string> = {
  ACTIVE: 'success', INACTIVE: 'default', SUSPENDED: 'danger',
  PENDING: 'warning', CONFIRMED: 'info', PROCESSING: 'purple',
  OUT_FOR_DELIVERY: 'info', DELIVERED: 'success', CANCELLED: 'danger',
  SUCCESS: 'success', FAILED: 'danger', REFUNDED: 'warning',
  ASSIGNED: 'info', ACCEPTED: 'purple', PICKED_UP: 'info', IN_TRANSIT: 'purple', IN_STOCK: 'success', OUT_OF_STOCK: 'danger', LOW_STOCK: 'warning',
  SUPER_ADMIN: 'danger', ADMIN: 'purple', MANAGER: 'info', DELIVERY_AGENT: 'warning', USER: 'default',
  PERCENTAGE: 'info', FIXED: 'success',
};

export function StatusBadge({ status, variant, label }: StatusBadgeProps) {
  const v = variant || AUTO_VARIANT[status] || 'default';
  const text = label ?? status.replace(/_/g, ' ');
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${VARIANT_CLASSES[v]}`}>
      {text}
    </span>
  );
}
