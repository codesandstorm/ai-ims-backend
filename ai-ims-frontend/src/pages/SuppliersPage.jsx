import { useState } from 'react';
import { Truck, Plus, Loader2, Star, ChevronDown, ChevronUp } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useFetch } from '../hooks/useFetch';
import { supplierService } from '../services/supplierService';
import { formatNumber } from '../utils/formatters';

export default function SuppliersPage() {
  const [modal, setModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({ companyName: '', contactPerson: '', email: '', phone: '', address: '', city: '' });
  const { data: suppliers, loading, error, refetch } = useFetch(() => supplierService.getAll());
  const { addToast } = useToast();

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.companyName) { addToast('Company name is required', 'error'); return; }
    try {
      setSubmitting(true);
      await supplierService.create(form);
      addToast('Supplier created', 'success');
      setModal(false);
      setForm({ companyName: '', contactPerson: '', email: '', phone: '', address: '', city: '' });
      refetch();
    } catch (err) { addToast(err.response?.data || 'Failed', 'error'); }
    finally { setSubmitting(false); }
  };

  const PerformanceBar = ({ score }) => {
    const color = score > 80 ? 'bg-emerald-500' : score > 50 ? 'bg-amber-500' : 'bg-red-500';
    return (
      <div className="flex items-center gap-2 w-24">
        <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(score, 100)}%` }} />
        </div>
        <span className="text-[11px] text-surface-200/60 w-8">{score}</span>
      </div>
    );
  };

  const columns = [
    { header: 'Company', accessor: 'companyName', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
          <Truck className="w-3.5 h-3.5 text-brand-400" />
        </div>
        <div>
          <p className="text-[13px] font-medium text-white">{row.companyName}</p>
          {row.city && <p className="text-[10px] text-surface-200/40">{row.city}</p>}
        </div>
      </div>
    )},
    { header: 'Contact', accessor: 'contactPerson', render: (row) => <span className="text-[12px] text-surface-200/60">{row.contactPerson || '—'}</span> },
    { header: 'Email', accessor: 'email', render: (row) => <span className="text-[12px] text-surface-200/50">{row.email || '—'}</span> },
    { header: 'Phone', accessor: 'phone', render: (row) => <span className="text-[12px] text-surface-200/50">{row.phone || '—'}</span> },
    { header: 'Score', accessor: 'reliabilityScore', render: (row) => <PerformanceBar score={Math.round(row.reliabilityScore || row.rating || 0)} /> },
    { header: 'POs', render: (row) => <span className="text-[12px] text-surface-200/60">{row.purchaseOrders?.length || 0}</span> },
    { header: '', render: (row) => (
      <button onClick={(e) => { e.stopPropagation(); setExpanded(expanded === row.supplierId ? null : row.supplierId); }}
        className="p-1 rounded hover:bg-white/[0.06] transition cursor-pointer">
        {expanded === row.supplierId ? <ChevronUp className="w-4 h-4 text-surface-200/40" /> : <ChevronDown className="w-4 h-4 text-surface-200/40" />}
      </button>
    )},
  ];

  const inputCls = "w-full px-4 py-2.5 bg-[#161B27] border border-white/[0.08] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all";
  const labelCls = "block text-[11px] font-medium text-surface-200/60 mb-1.5";

  return (
    <div>
      <PageHeader title="Suppliers" subtitle="Manage your supplier network"
        action={
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-medium text-white gradient-brand hover:opacity-90 transition cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Supplier
          </button>
        }
      />
      {loading ? <SkeletonLoader type="table" /> : error ? <ErrorAlert message={error} onRetry={refetch} /> : (
        <DataTable columns={columns} data={suppliers || []} searchPlaceholder="Search suppliers..." emptyMessage="No suppliers found" pageSize={10} />
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Supplier">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className={labelCls}>Company Name *</label><input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className={inputCls} placeholder="ACME Corp" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Contact Person</label><input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>City</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} /></div>
          <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : 'Create Supplier'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
