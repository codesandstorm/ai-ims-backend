import { useState } from 'react';
import {
  AlertTriangle, ArchiveX, RefreshCw, Loader2, CheckCircle2,
  TrendingUp, Percent, LineChart as LineChartIcon,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid,
  LineChart, Line, AreaChart, Area,
} from 'recharts';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import { useFetch } from '../hooks/useFetch';
import { analyticsService } from '../services/analyticsService';
import { inventoryService } from '../services/inventoryService';
import { formatNumber } from '../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E2538]/95 backdrop-blur-xl border border-white/[0.08] rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-medium text-white mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-xs text-surface-200/60">
          <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color || '#6366f1' }} />
          {entry.name}: <span className="text-white font-medium">{formatNumber(entry.value)}</span>
        </p>
      ))}
    </div>
  );
};

const tabs = [
  { id: 'overview', label: 'Overview', icon: AlertTriangle },
  { id: 'forecast', label: 'Forecast', icon: TrendingUp },
  { id: 'discount', label: 'Discounts', icon: Percent },
  { id: 'trends', label: 'Trends', icon: LineChartIcon },
];

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [deadStockDays, setDeadStockDays] = useState(90);
  const [reorderLoading, setReorderLoading] = useState(false);
  const [reorderSuccess, setReorderSuccess] = useState(false);
  const [selectedItem, setSelectedItem] = useState('');

  const { data: lowStock, loading: lowLoading, error: lowError, refetch: refetchLow } =
    useFetch(() => analyticsService.getLowStockItems());
  const { data: deadStock, loading: deadLoading, error: deadError, refetch: refetchDead } =
    useFetch(() => analyticsService.getDeadStockItems(deadStockDays), [deadStockDays]);
  const { data: items } = useFetch(() => inventoryService.getAllItems());

  const handleGenerateReorder = async () => {
    try {
      setReorderLoading(true);
      setReorderSuccess(false);
      await analyticsService.generateReorderSuggestions();
      setReorderSuccess(true);
      setTimeout(() => setReorderSuccess(false), 4000);
    } catch { /* silent */ }
    finally { setReorderLoading(false); }
  };

  const dayOptions = [30, 60, 90, 120, 180];

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Inventory health insights and predictive analytics"
        action={
          <button onClick={handleGenerateReorder} disabled={reorderLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-medium transition-all cursor-pointer ${
              reorderSuccess ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
              : 'gradient-brand text-white hover:opacity-90'
            } disabled:opacity-50`}>
            {reorderLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
              : reorderSuccess ? <><CheckCircle2 className="w-4 h-4" /> Generated</>
              : <><RefreshCw className="w-4 h-4" /> Generate Reorder</>}
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-white/[0.02] rounded-xl w-fit border border-white/[0.06]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
              activeTab === tab.id ? 'bg-brand-600 text-white' : 'text-surface-200/50 hover:text-white hover:bg-white/[0.04]'
            }`}>
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && <OverviewTab lowStock={lowStock} deadStock={deadStock} lowLoading={lowLoading} deadLoading={deadLoading} lowError={lowError} deadError={deadError} refetchLow={refetchLow} refetchDead={refetchDead} deadStockDays={deadStockDays} setDeadStockDays={setDeadStockDays} dayOptions={dayOptions} />}
      {activeTab === 'forecast' && <ForecastTab items={items} selectedItem={selectedItem} setSelectedItem={setSelectedItem} />}
      {activeTab === 'discount' && <DiscountTab deadStock={deadStock} items={items} />}
      {activeTab === 'trends' && <TrendsTab items={items} selectedItem={selectedItem} setSelectedItem={setSelectedItem} />}
    </div>
  );
}

function OverviewTab({ lowStock, deadStock, lowLoading, deadLoading, lowError, deadError, refetchLow, refetchDead, deadStockDays, setDeadStockDays, dayOptions }) {
  const lowStockChartData = (lowStock || []).slice(0, 8).map((item) => ({
    name: item.item?.name || `#${item.itemId}`,
    quantity: item.quantity || 0,
  }));

  const lowStockColumns = [
    { header: 'Item', accessor: 'itemId', render: (row) => <div className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center"><AlertTriangle className="w-3 h-3 text-amber-400" /></div><span className="text-[13px] font-medium text-white">{row.item?.name || `#${row.itemId}`}</span></div> },
    { header: 'Qty', accessor: 'quantity', render: (row) => <span className="text-[13px] font-semibold text-amber-400">{formatNumber(row.quantity)}</span> },
    { header: 'Location', accessor: 'locationId', render: (row) => <span className="text-[11px] text-surface-200/50">{row.location?.rack || `Loc #${row.locationId}`}</span> },
  ];

  const deadStockColumns = [
    { header: 'Item', accessor: 'itemId', render: (row) => <div className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center"><ArchiveX className="w-3 h-3 text-red-400" /></div><span className="text-[13px] font-medium text-white">{row.name || `#${row.itemId}`}</span></div> },
    { header: 'SKU', accessor: 'sku', render: (row) => <span className="text-[11px] font-mono text-surface-200/40">{row.sku || '—'}</span> },
    { header: 'Status', render: () => <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/10 text-red-400 border border-red-500/20"><span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse-slow" />No Movement</span> },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-surface-200/50 uppercase tracking-wider">Low Stock</p>
              <p className="text-2xl font-bold text-white">{lowLoading ? '...' : formatNumber(lowStock?.length || 0)}</p>
            </div>
          </div>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <ArchiveX className="w-4 h-4 text-red-400" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-surface-200/50 uppercase tracking-wider">Dead Stock</p>
              <p className="text-2xl font-bold text-white">{deadLoading ? '...' : formatNumber(deadStock?.length || 0)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 mt-2">
            {dayOptions.map((d) => (
              <button key={d} onClick={() => setDeadStockDays(d)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-all cursor-pointer ${
                  deadStockDays === d ? 'bg-brand-600 text-white' : 'bg-white/[0.04] text-surface-200/40 hover:text-white'
                }`}>{d}d</button>
            ))}
          </div>
        </div>
      </div>

      {lowStockChartData.length > 0 && (
        <div className="glass-card p-5 mb-6">
          <h3 className="text-[13px] font-semibold text-white mb-4">Low Stock Levels</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lowStockChartData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="quantity" name="Quantity" radius={[6, 6, 0, 0]}>
                  {lowStockChartData.map((_, idx) => (<Cell key={idx} fill={idx % 2 === 0 ? '#f59e0b' : '#fbbf24'} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div>
          <h3 className="text-[13px] font-semibold text-white mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400" />Low Stock</h3>
          {lowLoading ? <SkeletonLoader type="table" /> : lowError ? <ErrorAlert message={lowError} onRetry={refetchLow} /> : <DataTable columns={lowStockColumns} data={lowStock || []} searchable={false} pageSize={8} emptyMessage="No low stock items — all good!" />}
        </div>
        <div>
          <h3 className="text-[13px] font-semibold text-white mb-3 flex items-center gap-2"><ArchiveX className="w-4 h-4 text-red-400" />Dead Stock ({deadStockDays}d)</h3>
          {deadLoading ? <SkeletonLoader type="table" /> : deadError ? <ErrorAlert message={deadError} onRetry={refetchDead} /> : <DataTable columns={deadStockColumns} data={deadStock || []} searchable={false} pageSize={8} emptyMessage="No dead stock found" />}
        </div>
      </div>
    </>
  );
}

function ForecastTab({ items, selectedItem, setSelectedItem }) {
  const { data: forecast, loading } = useFetch(
    () => selectedItem ? analyticsService.getForecast(selectedItem) : Promise.resolve([]),
    [selectedItem]
  );

  const forecastData = (forecast || []).map((f) => ({
    date: new Date(f.forecastDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    predicted: f.predictedQty,
    upper: Math.round(f.predictedQty * 1.15),
    lower: Math.round(f.predictedQty * 0.85),
  }));

  return (
    <div>
      <div className="mb-4">
        <select value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)}
          className="px-4 py-2 bg-[#161B27] border border-white/[0.06] rounded-xl text-[13px] text-white focus:outline-none focus:border-brand-500/50 cursor-pointer">
          <option value="">Select an item to forecast...</option>
          {(items || []).map((item) => <option key={item.itemId} value={item.itemId}>{item.name}</option>)}
        </select>
      </div>
      {loading ? <SkeletonLoader type="chart" /> : forecastData.length > 0 ? (
        <div className="glass-card p-5">
          <h3 className="text-[13px] font-semibold text-white mb-4">Demand Forecast</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="upper" name="Upper Band" stroke="none" fill="url(#bandGrad)" />
                <Area type="monotone" dataKey="lower" name="Lower Band" stroke="none" fill="url(#bandGrad)" />
                <Line type="monotone" dataKey="predicted" name="Predicted Qty" stroke="#6366f1" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <TrendingUp className="w-8 h-8 text-surface-200/20 mx-auto mb-3" />
          <p className="text-[13px] text-surface-200/50">{selectedItem ? 'No forecast data available for this item' : 'Select an item to view demand forecast'}</p>
        </div>
      )}
    </div>
  );
}

function DiscountTab({ deadStock, items }) {
  const [discounted, setDiscounted] = useState(new Set());

  const suggestions = (deadStock || []).map((item) => {
    const daysSince = 90; // Since deadstock API uses days threshold
    let suggestedDiscount = 15;
    let status = 'Deadstock';
    if (daysSince > 90) suggestedDiscount = 30;
    else if (daysSince >= 60) suggestedDiscount = 15;
    return { ...item, daysSince, suggestedDiscount, status };
  });

  const columns = [
    { header: 'Item', accessor: 'name', render: (row) => <span className="text-[13px] font-medium text-white">{row.name || `#${row.itemId}`}</span> },
    { header: 'Status', render: (row) => <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/10 text-red-400 border border-red-500/20">{row.status}</span> },
    { header: 'Days Inactive', render: (row) => <span className="text-[13px] text-surface-200/60">{row.daysSince}+</span> },
    { header: 'Suggested Discount', render: (row) => <span className="text-[13px] font-semibold text-amber-400">{row.suggestedDiscount}%</span> },
    {
      header: 'Action', render: (row) => (
        <button
          onClick={() => setDiscounted((prev) => { const n = new Set(prev); n.has(row.itemId) ? n.delete(row.itemId) : n.add(row.itemId); return n; })}
          className={`px-3 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            discounted.has(row.itemId) ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-white/[0.04] text-surface-200/60 border border-white/[0.06] hover:bg-brand-500/10 hover:text-brand-400'
          }`}>
          {discounted.has(row.itemId) ? '✓ Discounted' : 'Mark Discounted'}
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="glass-card p-5 mb-4">
        <h3 className="text-[13px] font-semibold text-white mb-1">Discount Suggestions</h3>
        <p className="text-[11px] text-surface-200/40">Items with no movement that may benefit from discounting</p>
      </div>
      <DataTable columns={columns} data={suggestions} searchable={false} pageSize={10} emptyMessage="No discount suggestions" />
    </div>
  );
}

function TrendsTab({ items, selectedItem, setSelectedItem }) {
  const { data: trends, loading } = useFetch(
    () => selectedItem ? analyticsService.getTrends(selectedItem) : Promise.resolve(null),
    [selectedItem]
  );

  const monthlyTx = trends?.monthlyTransactions || [];
  const seasonalData = monthlyTx.map((m) => {
    const avg = monthlyTx.reduce((sum, x) => sum + x.total, 0) / (monthlyTx.length || 1);
    return { ...m, index: avg > 0 ? +(m.total / avg).toFixed(2) : 0 };
  });

  return (
    <div>
      <div className="mb-4">
        <select value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)}
          className="px-4 py-2 bg-[#161B27] border border-white/[0.06] rounded-xl text-[13px] text-white focus:outline-none focus:border-brand-500/50 cursor-pointer">
          <option value="">Select an item for trends...</option>
          {(items || []).map((item) => <option key={item.itemId} value={item.itemId}>{item.name}</option>)}
        </select>
      </div>
      {loading ? <SkeletonLoader type="chart" /> : monthlyTx.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card p-5">
            <h3 className="text-[13px] font-semibold text-white mb-4">Monthly Movement</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTx}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="stockIn" name="Stock In" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="stockOut" name="Stock Out" stroke="#ef4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="glass-card p-5">
            <h3 className="text-[13px] font-semibold text-white mb-4">Seasonality Index</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={seasonalData} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="index" name="Seasonality Index" radius={[4, 4, 0, 0]}>
                    {seasonalData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.index >= 1 ? '#10b981' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <LineChartIcon className="w-8 h-8 text-surface-200/20 mx-auto mb-3" />
          <p className="text-[13px] text-surface-200/50">{selectedItem ? 'No trend data available' : 'Select an item to view trends'}</p>
        </div>
      )}
    </div>
  );
}
