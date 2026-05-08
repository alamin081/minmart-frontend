/**
 * ============================================================
 * Stat Card — Reusable dashboard statistic card
 * ============================================================
 */

interface StatCardProps {
  title: string;
  value: string;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  icon?: string;
  trend?: string;
}

const COLOR_MAP: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  green: 'bg-green-50 text-green-700 border-green-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
  red: 'bg-red-50 text-red-700 border-red-200',
};

export function StatCard({ title, value, color, icon, trend }: StatCardProps) {
  return (
    <div className={`p-6 rounded-xl border ${COLOR_MAP[color] || COLOR_MAP.blue}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium opacity-80">{title}</p>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {trend && (
        <p className="text-xs mt-2 opacity-70">{trend}</p>
      )}
    </div>
  );
}
