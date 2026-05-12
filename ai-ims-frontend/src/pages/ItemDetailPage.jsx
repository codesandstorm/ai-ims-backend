import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, MapPin, Hash, AlertTriangle, RotateCw, Loader2, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import { useToast } from '../components/Toast';
import { useFetch } from '../hooks/useFetch';
import { inventoryService } from '../services/inventoryService';
import { formatNumber, formatDate, formatDateTime, getTransactionTypeBadge, timeAgo } from '../utils/formatters';
import { useState } from 'react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E2538]/95 backdrop-blur-xl border border-white/[0.08] rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-medium text-white mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-xs text-surface-200/60">
          {entry.name}: <span className="text-white font-medium">{formatNumber(entry.value)}</span>
        </p>
      ))}
    </div>
  );
};

export default function ItemDetailPage() {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    () => inventoryService.getItemDetail(itemId),
    [itemId]
  );

  const handleRefreshBarcode = async () => {
    try {
      setRefreshing(true);
      await inventoryService.refreshBarcode(itemId);
      addToast('Barcode refreshed successfully', 'success');
      refetch();
    } catch {
      addToast('Failed to refresh barcode', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) return (
    <div>
      <div className="mb-6"><SkeletonLoader type="card" /></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SkeletonLoader type="table" />
        <SkeletonLoader type="chart" />
      </div>
    </div>
  );

  if (error) return <ErrorAlert message={error} onRetry={refetch} />;

  const item = data?.item;
  const stocks = data?.stocks || [];
  const batches = data?.batches || [];
  const transactions = data?.transactions || [];
  const barcode = item?.barcodes?.[0];

  // Barcode staleness
  const barcodeDate = barcode?.validFrom ? new Date(barcode.validFrom) : null;
  const daysSinceBarcode = barcodeDate ? Math.floor((Date.now() - barcodeDate) / (1000 * 60 * 60 * 24)) : null;
  const barcodeStale = daysSinceBarcode !== null && daysSinceBarcode > 90;

  // Stock trend sparkline from transactions
  const trendData = transactions.slice().reverse().map((tx, idx) => ({
    name: `T${idx + 1}`,
    qty: tx.quantity,
  }));

  return (
    <div>
      {/* Back button */}
      <button
        onClick={() => navigate('/inventory')}
        className="flex items-center gap-2 text-[13px] text-surface-200/50 hover:text-white transition mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Inventory
      </button>

      {/* Item Header */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20">
              <Package className="w-7 h-7 text-brand-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{item?.name || `Item #${itemId}`}</h1>
              <div className="flex items-center gap-3 mt-1">
                {item?.sku && <span className="text-[11px] text-surface-200/40 font-mono">SKU: {item.sku}</span>}
                {item?.category?.name && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[10px] text-surface-200/50">
                    {item.category.name}
                  </span>
                )}
                {item?.baseUnit?.name && (
                  <span className="text-[11px] text-surface-200/40">Unit: {item.baseUnit.name}</span>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-surface-200/40">Total Stock</p>
            <p className="text-2xl font-bold text-white">{formatNumber(item?.quantity || 0)}</p>
          </div>
        </div>
      </div>

      {/* Barcode Section */}
      <div className="glass-card p-5 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Hash className="w-4 h-4 text-surface-200/40" />
            <div>
              <p className="text-[13px] font-medium text-white">
                {barcode?.code || 'No barcode assigned'}
              </p>
              {barcodeDate && (
                <p className="text-[11px] text-surface-200/40">Last updated: {formatDate(barcode.validFrom)}</p>
              )}
            </div>
            {barcodeStale && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <AlertTriangle className="w-3 h-3" />
                Barcode refresh recommended
              </span>
            )}
          </div>
          <button
            onClick={handleRefreshBarcode}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-brand-400 hover:bg-brand-500/10 border border-brand-500/20 transition cursor-pointer disabled:opacity-50"
          >
            {refreshing ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCw className="w-3 h-3" />}
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Stock by Location */}
        <div className="glass-card p-5">
          <h3 className="text-[13px] font-semibold text-white mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-400" /> Stock by Location
          </h3>
          {stocks.length === 0 ? (
            <p className="text-[13px] text-surface-200/40 py-4 text-center">No stock records</p>
          ) : (
            <div className="space-y-2">
              {stocks.map((s) => (
                <div key={s.stockId} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.02]">
                  <span className="text-[12px] text-surface-200/60">
                    {s.location?.zone?.name || 'Zone'} — {s.location?.rack || `Loc #${s.locationId}`}
                  </span>
                  <span className="text-[13px] font-semibold text-white">{formatNumber(s.quantity)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock Trend */}
        <div className="glass-card p-5">
          <h3 className="text-[13px] font-semibold text-white mb-3">Stock Movement Trend</h3>
          {trendData.length === 0 ? (
            <p className="text-[13px] text-surface-200/40 py-4 text-center">No transaction data</p>
          ) : (
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="qty" name="Quantity" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Batches */}
      {batches.length > 0 && (
        <div className="glass-card p-5 mb-6">
          <h3 className="text-[13px] font-semibold text-white mb-3">Batches</h3>
          <div className="space-y-2">
            {batches.map((b) => (
              <div key={b.batchId} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.02]">
                <div>
                  <p className="text-[12px] font-medium text-white">{b.batchNo}</p>
                  <p className="text-[10px] text-surface-200/40">Expires: {formatDate(b.expiryDate)}</p>
                </div>
                <span className="text-[13px] font-semibold text-white">{formatNumber(b.qtyRemaining)} remaining</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="glass-card p-5">
        <h3 className="text-[13px] font-semibold text-white mb-4">Transaction History</h3>
        <div className="space-y-2">
          {transactions.length === 0 ? (
            <p className="text-[13px] text-surface-200/40 py-4 text-center">No transactions for this item</p>
          ) : (
            transactions.map((tx) => {
              const badge = getTransactionTypeBadge(tx.type);
              const isIn = tx.type === 'IN' || tx.type === 'RETURN';
              return (
                <div key={tx.transactionId} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                  <div className={`flex items-center justify-center w-7 h-7 rounded-lg ${isIn ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                    {isIn ? <ArrowDownRight className="w-3 h-3 text-emerald-400" /> : <ArrowUpRight className="w-3 h-3 text-red-400" />}
                  </div>
                  <div className="flex-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>
                  <span className={`text-[13px] font-semibold ${isIn ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isIn ? '+' : '-'}{formatNumber(tx.quantity)}
                  </span>
                  <span className="text-[11px] text-surface-200/40 w-28 text-right">{timeAgo(tx.createdAt)}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
