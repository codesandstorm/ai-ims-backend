import { useState } from 'react';
import { CornerDownLeft, Loader2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useFetch } from '../hooks/useFetch';
import { inventoryService } from '../services/inventoryService';
import { formatDateTime, getTransactionTypeBadge, formatNumber } from '../utils/formatters';

export default function TransactionsPage() {
  const [returnModal, setReturnModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ itemId: '', locationId: '', quantity: '', reason: 'damaged', notes: '' });
  const { addToast } = useToast();

  const { data: transactions, loading, error, refetch } = useFetch(
    () => inventoryService.getAllTransactions()
  );
  const { data: items } = useFetch(() => inventoryService.getAllItems());
  const { data: locations } = useFetch(() => inventoryService.getLocations());

  const handleReturn = async (e) => {
    e.preventDefault();
    if (!form.itemId || !form.quantity) { addToast('Fill required fields', 'error'); return; }
    try {
      setSubmitting(true);
      await inventoryService.processReturn({
        itemId: parseInt(form.itemId),
        locationId: parseInt(form.locationId),
        quantity: parseInt(form.quantity),
        reason: form.reason,
        notes: form.notes,
        userId: 1,
      });
      addToast('Return processed successfully', 'success');
      setReturnModal(false);
      setForm({ itemId: '', locationId: '', quantity: '', reason: 'damaged', notes: '' });
      refetch();
    } catch (err) {
      addToast(err.response?.data || 'Return failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'ID',
      accessor: 'transactionId',
      render: (row) => (
        <span className="text-[11px] font-mono text-surface-200/40">#{row.transactionId}</span>
      ),
    },
    {
      header: 'Type',
      accessor: 'type',
      render: (row) => {
        const badge = getTransactionTypeBadge(row.type);
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.color}`}>
            {badge.label}
          </span>
        );
      },
    },
    {
      header: 'Item',
      accessor: 'itemId',
      render: (row) => (
        <span className="text-[13px] text-white font-medium">
          {row.item?.name || `Item #${row.itemId}`}
        </span>
      ),
    },
    {
      header: 'Quantity',
      accessor: 'quantity',
      render: (row) => {
        const isOut = row.type === 'OUT' || row.type === 'StockOut';
        return (
          <span className={`text-[13px] font-semibold ${isOut ? 'text-red-400' : 'text-emerald-400'}`}>
            {isOut ? '-' : '+'}{formatNumber(row.quantity)}
          </span>
        );
      },
    },
    {
      header: 'Location',
      accessor: 'toLocationId',
      render: (row) => {
        if (row.fromLocationId && row.toLocationId) {
          return <span className="text-[11px] text-surface-200/50">Loc #{row.fromLocationId} → #{row.toLocationId}</span>;
        }
        return <span className="text-[11px] text-surface-200/50">{row.toLocationId ? `Loc #${row.toLocationId}` : row.fromLocationId ? `Loc #${row.fromLocationId}` : '—'}</span>;
      },
    },
    {
      header: 'User',
      accessor: 'userId',
      render: (row) => (
        <span className="text-[11px] text-surface-200/50">
          {row.user?.fullName || row.user?.email || `User #${row.userId}`}
        </span>
      ),
    },
    {
      header: 'Date',
      accessor: 'createdAt',
      render: (row) => (
        <span className="text-[11px] text-surface-200/50">{formatDateTime(row.createdAt)}</span>
      ),
    },
  ];

  const inputCls = "w-full px-4 py-2.5 bg-[#161B27] border border-white/[0.08] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all";
  const labelCls = "block text-[11px] font-medium text-surface-200/60 mb-1.5";

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Stock-in, stock-out, transfer, and return activity log"
        action={
          <button
            onClick={() => setReturnModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-medium text-white bg-orange-600 hover:bg-orange-500 transition cursor-pointer"
          >
            <CornerDownLeft className="w-3.5 h-3.5" /> Log Return
          </button>
        }
      />

      {loading ? (
        <SkeletonLoader type="table" />
      ) : error ? (
        <ErrorAlert message={error} onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={transactions || []}
          searchPlaceholder="Search transactions..."
          emptyMessage="No transactions found"
          pageSize={15}
        />
      )}

      {/* Return Modal */}
      <Modal isOpen={returnModal} onClose={() => setReturnModal(false)} title="Log Return">
        <form onSubmit={handleReturn} className="space-y-4">
          <div>
            <label className={labelCls}>Item *</label>
            <select value={form.itemId} onChange={(e) => setForm({ ...form, itemId: e.target.value })} className={inputCls}>
              <option value="">Select item...</option>
              {(items || []).map((item) => (
                <option key={item.itemId} value={item.itemId}>{item.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Location *</label>
            <select value={form.locationId} onChange={(e) => setForm({ ...form, locationId: e.target.value })} className={inputCls}>
              <option value="">Select location...</option>
              {(locations || []).map((loc) => (
                <option key={loc.locationId} value={loc.locationId}>
                  {loc.zone?.name || 'Zone'} — {loc.rack || `Loc #${loc.locationId}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Quantity *</label>
            <input type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Reason</label>
            <select value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputCls}>
              <option value="damaged">Damaged</option>
              <option value="wrong_item">Wrong Item</option>
              <option value="excess">Excess</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className={inputCls} />
          </div>
          <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : 'Submit Return'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
