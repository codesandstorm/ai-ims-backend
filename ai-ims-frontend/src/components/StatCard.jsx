import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ title, value, icon: Icon, trend, trendValue, color = 'brand', delay = 0 }) {
  const colorMap = {
    brand: {
      iconBg: 'bg-brand-500/10 border-brand-500/20',
      iconColor: 'text-brand-400',
      glow: 'shadow-brand-500/5',
    },
    success: {
      iconBg: 'bg-emerald-500/10 border-emerald-500/20',
      iconColor: 'text-emerald-400',
      glow: 'shadow-emerald-500/5',
    },
    warning: {
      iconBg: 'bg-amber-500/10 border-amber-500/20',
      iconColor: 'text-amber-400',
      glow: 'shadow-amber-500/5',
    },
    danger: {
      iconBg: 'bg-red-500/10 border-red-500/20',
      iconColor: 'text-red-400',
      glow: 'shadow-red-500/5',
    },
    info: {
      iconBg: 'bg-blue-500/10 border-blue-500/20',
      iconColor: 'text-blue-400',
      glow: 'shadow-blue-500/5',
    },
  };

  const c = colorMap[color] || colorMap.brand;

  const trendIcon = trend === 'up'
    ? <TrendingUp className="w-3.5 h-3.5" />
    : trend === 'down'
      ? <TrendingDown className="w-3.5 h-3.5" />
      : <Minus className="w-3.5 h-3.5" />;

  const trendColor = trend === 'up'
    ? 'text-emerald-400'
    : trend === 'down'
      ? 'text-red-400'
      : 'text-surface-200/50';

  return (
    <div
      className={`glass-card p-5 hover:border-white/[0.1] transition-all duration-300 hover:shadow-xl ${c.glow} animate-slide-up group`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-wider text-surface-200/50 uppercase">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
          {trendValue && (
            <div className={`flex items-center gap-1.5 text-xs font-medium ${trendColor}`}>
              {trendIcon}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <div className={`flex items-center justify-center w-11 h-11 rounded-xl border ${c.iconBg} group-hover:scale-110 transition-transform duration-300`}>
          {Icon && <Icon className={`w-5 h-5 ${c.iconColor}`} />}
        </div>
      </div>
    </div>
  );
}
