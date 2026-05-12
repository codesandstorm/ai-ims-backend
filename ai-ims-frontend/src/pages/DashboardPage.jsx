import { Package, AlertTriangle, ArchiveX, DollarSign, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import {
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import { useFetch } from '../hooks/useFetch';
import { inventoryService } from '../services/inventoryService';
import { analyticsService } from '../services/analyticsService';
import { formatNumber, formatCurrency, getTransactionTypeBadge, timeAgo } from '../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E2538]/95 backdrop-blur-xl border border-white/[0.08] rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-medium text-white mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-xs text-surface-200/60">
          <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color }} />
          {entry.name}: <span className="text-white font-medium">{formatNumber(entry.value)}</span>
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const { data: summary, loading: summaryLoading, error: summaryError, refetch: refetchSummary } =
    useFetch(() => analyticsService.getDashboardSummary());
  const { data: items, loading: itemsLoading } =
    useFetch(() => inventoryService.getAllItems());
  const { data: transactions, loading: txLoading } =
    useFetch(() => inventoryService.getAllTransactions());

  const isLoading = summaryLoading || itemsLoading || txLoading;

  if (summaryError) {
    return (
      <div>
        <PageHeader title="Dashboard Overview" subtitle="Real-time insights into your inventory health" />
        <ErrorAlert message={summaryError} onRetry={refetchSummary} />
      </div>
    );
  }

  const totalItems = summary?.totalItems || items?.length || 0;
  const totalValue = summary?.totalStockValue || 0;
  const lowStockCount = summary?.lowStockCount || 0;
  const deadStockCount = summary?.deadStockCount || 0;
  const dailyMovement = summary?.dailyMovement || [];
  const recentTx = (transactions || []).slice(0, 8);

  // Pie chart
  const healthyCount = Math.max(0, totalItems - lowStockCount - deadStockCount);
  const healthData = [
    { name: 'Healthy', value: healthyCount, color: '#10b981' },
    { name: 'Low Stock', value: lowStockCount, color: '#f59e0b' },
    { name: 'Dead Stock', value: deadStockCount, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time insights into your inventory health"
      />

      {/* Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <SkeletonLoader type="card" count={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total SKUs"
            value={formatNumber(totalItems)}
            icon={Package}
            color="brand"
            trend="up"
            trendValue="Active inventory"
            delay={0}
          />
          <StatCard
            title="Stock Value"
            value={formatCurrency(totalValue)}
            icon={DollarSign}
            color="success"
            trend="up"
            trendValue="Total valuation"
            delay={100}
          />
          <StatCard
            title="Low Stock"
            value={formatNumber(lowStockCount)}
            icon={AlertTriangle}
            color="warning"
            trend={lowStockCount > 0 ? 'down' : 'up'}
            trendValue={lowStockCount > 0 ? 'Needs attention' : 'All good'}
            delay={200}
          />
          <StatCard
            title="Dead Stock"
            value={formatNumber(deadStockCount)}
            icon={ArchiveX}
            color="danger"
            trend={deadStockCount > 0 ? 'down' : 'up'}
            trendValue="90 days inactive"
            delay={300}
          />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Stock Movement Chart */}
        {isLoading ? (
          <div className="lg:col-span-2"><SkeletonLoader type="chart" /></div>
        ) : (
          <div className="lg:col-span-2 glass-card p-6">
            <h3 className="text-[13px] font-semibold text-white mb-1">Stock Movement</h3>
            <p className="text-[11px] text-surface-200/40 mb-5">Last 30 days — stock in vs stock out</p>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyMovement}>
                  <defs>
                    <linearGradient id="gradIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="stockIn" name="Stock In" stroke="#10b981" strokeWidth={2} fill="url(#gradIn)" />
                  <Area type="monotone" dataKey="stockOut" name="Stock Out" stroke="#ef4444" strokeWidth={2} fill="url(#gradOut)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Health Pie */}
        {isLoading ? (
          <SkeletonLoader type="chart" />
        ) : (
          <div className="glass-card p-6">
            <h3 className="text-[13px] font-semibold text-white mb-1">Inventory Health</h3>
            <p className="text-[11px] text-surface-200/40 mb-5">Stock status distribution</p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {healthData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {healthData.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-[11px] text-surface-200/50">{entry.name}</span>
                  <span className="text-[11px] font-semibold text-white">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="glass-card p-6">
        <h3 className="text-[13px] font-semibold text-white mb-1">Recent Transactions</h3>
        <p className="text-[11px] text-surface-200/40 mb-4">Latest stock movements</p>
        <div className="space-y-2">
          {recentTx.length === 0 ? (
            <p className="text-center text-sm text-surface-200/40 py-8">No recent transactions</p>
          ) : (
            recentTx.map((tx, idx) => {
              const badge = getTransactionTypeBadge(tx.type);
              const isIn = tx.type === 'IN' || tx.type === 'StockIn' || tx.type === 'RETURN';
              return (
                <div
                  key={tx.transactionId || idx}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                >
                  <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${isIn ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                    {isIn ? (
                      <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-white truncate">
                      {tx.item?.name || `Item #${tx.itemId}`}
                    </p>
                    <p className="text-[11px] text-surface-200/40">
                      {tx.user?.email || `User #${tx.userId}`} · {timeAgo(tx.createdAt)}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.color}`}>
                    {badge.label}
                  </span>
                  <span className={`text-sm font-semibold ${isIn ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isIn ? '+' : '-'}{formatNumber(tx.quantity)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
