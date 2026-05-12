import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Plus, Minus, ArrowLeftRight, Loader2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useFetch } from '../hooks/useFetch';
import { inventoryService } from '../services/inventoryService';
import { formatNumber } from '../utils/formatters';

function StockForm({ type, items, locations, onSubmit, loading }) {
  const [form, setForm] = useState({ itemId: '', locationId: '', fromLocationId: '', toLocationId: '', quantity: '', notes: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.itemId || !form.quantity) { setError('Please fill required fields'); return; }
    if (type === 'transfer' && form.fromLocationId === form.toLocationId) { setError('Locations must be different'); return; }
    onSubmit(form);
  };

  const inputCls = "w-full px-4 py-2.5 bg-[#161B27] border border-white/[0.08] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all";
  const labelCls = "block text-[11px] font-medium text-surface-200/60 mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <p className="text-xs text-red-400 font-medium">{error}</p>
        </div>
      )}
      <div>
        <label className={labelCls}>Item *</label>
        <select value={form.itemId} onChange={(e) => setForm({ ...form, itemId: e.target.value })} className={inputCls}>
          <option value="">Select item...</option>
          {(items || []).map((item) => (
            <option key={item.itemId} value={item.itemId}>{item.name} ({item.sku || `#${item.itemId}`})</option>
          ))}
        </select>
      </div>
      {type === 'transfer' ? (
        <>
          <div>
            <label className={labelCls}>From Location *</label>
            <select value={form.fromLocationId} onChange={(e) => setForm({ ...form, fromLocationId: e.target.value })} className={inputCls}>
              <option value="">Select location...</option>
              {(locations || []).map((loc) => (
                <option key={loc.locationId} value={loc.locationId}>
                  {loc.zone?.name || 'Zone'} — {loc.rack || `Loc #${loc.locationId}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>To Location *</label>
            <select value={form.toLocationId} onChange={(e) => setForm({ ...form, toLocationId: e.target.value })} className={inputCls}>
              <option value="">Select location...</option>
              {(locations || []).map((loc) => (
                <option key={loc.locationId} value={loc.locationId}>
                  {loc.zone?.name || 'Zone'} — {loc.rack || `Loc #${loc.locationId}`}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : (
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
      )}
      <div>
        <label className={labelCls}>Quantity *</label>
        <input type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="0" className={inputCls} />
      </div>
      {type !== 'transfer' && (
        <div>
          <label className={labelCls}>Notes</label>
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Optional notes..." className={inputCls} />
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
      >
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : 'Submit'}
      </button>
    </form>
  );
}

export default function InventoryPage() {
  const [modal, setModal] = useState(null); // 'stock-in' | 'stock-out' | 'transfer'
  const [submitting, setSubmitting] = useState(false);
  const { data: items, loading, error, refetch } = useFetch(() => inventoryService.getAllItems());
  const { data: locations } = useFetch(() => inventoryService.getLocations());
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (form) => {
    try {
      setSubmitting(true);
      const payload = { ...form, itemId: parseInt(form.itemId), quantity: parseInt(form.quantity), userId: 1 };
      if (modal === 'stock-in') {
        payload.locationId = parseInt(form.locationId);
        await inventoryService.stockIn(payload);
        addToast('Stock added successfully', 'success');
      } else if (modal === 'stock-out') {
        payload.locationId = parseInt(form.locationId);
        await inventoryService.stockOut(payload);
        addToast('Stock removed successfully', 'success');
      } else {
        payload.fromLocationId = parseInt(form.fromLocationId);
        payload.toLocationId = parseInt(form.toLocationId);
        await inventoryService.transfer(payload);
        addToast('Stock transferred successfully', 'success');
      }
      setModal(null);
      refetch();
    } catch (err) {
      addToast(err.response?.data || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Item',
      accessor: 'name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 shrink-0">
            <Package className="w-3.5 h-3.5 text-brand-400" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-white">{row.name || `Item #${row.itemId}`}</p>
            {row.sku && <p className="text-[10px] text-surface-200/40">SKU: {row.sku}</p>}
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'categoryId',
      render: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] text-surface-200/60">
          {row.category?.name || (row.categoryId ? `Cat ${row.categoryId}` : '—')}
        </span>
      ),
    },
    {
      header: 'Stock',
      accessor: 'quantity',
      render: (row) => (
        <span className={`text-[13px] font-semibold ${row.quantity > 0 ? 'text-white' : 'text-red-400'}`}>
          {formatNumber(row.quantity || 0)}
        </span>
      ),
    },
    {
      header: 'Price',
      accessor: 'basePrice',
      render: (row) => (
        <span className="text-[13px] text-surface-200/60">₹{formatNumber(row.basePrice || 0)}</span>
      ),
    },
    {
      header: 'Status',
      accessor: 'isActive',
      render: (row) => {
        const active = row.isActive !== false;
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
            active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {active ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle={`${items?.length || 0} items in your inventory`}
        action={
          <div className="flex items-center gap-2">
            <button onClick={() => setModal('stock-in')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-medium text-white bg-emerald-600 hover:bg-emerald-500 transition cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Stock In
            </button>
            <button onClick={() => setModal('stock-out')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-medium text-white bg-red-600 hover:bg-red-500 transition cursor-pointer">
              <Minus className="w-3.5 h-3.5" /> Stock Out
            </button>
            <button onClick={() => setModal('transfer')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-medium text-white bg-blue-600 hover:bg-blue-500 transition cursor-pointer">
              <ArrowLeftRight className="w-3.5 h-3.5" /> Transfer
            </button>
          </div>
        }
      />

      {loading ? (
        <SkeletonLoader type="table" />
      ) : error ? (
        <ErrorAlert message={error} onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={items || []}
          searchPlaceholder="Search items by name, SKU..."
          emptyMessage="No inventory items found"
          pageSize={12}
          onRowClick={(row) => navigate(`/inventory/${row.itemId}`)}
        />
      )}

      {/* Modals */}
      <Modal
        isOpen={modal === 'stock-in'}
        onClose={() => setModal(null)}
        title="Stock In"
      >
        <StockForm type="stock-in" items={items} locations={locations} onSubmit={handleSubmit} loading={submitting} />
      </Modal>

      <Modal
        isOpen={modal === 'stock-out'}
        onClose={() => setModal(null)}
        title="Stock Out"
      >
        <StockForm type="stock-out" items={items} locations={locations} onSubmit={handleSubmit} loading={submitting} />
      </Modal>

      <Modal
        isOpen={modal === 'transfer'}
        onClose={() => setModal(null)}
        title="Transfer Stock"
      >
        <StockForm type="transfer" items={items} locations={locations} onSubmit={handleSubmit} loading={submitting} />
      </Modal>
    </div>
  );
}
