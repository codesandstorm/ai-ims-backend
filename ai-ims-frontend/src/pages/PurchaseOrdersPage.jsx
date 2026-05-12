import { useState } from 'react';
import { FileText, Plus, Loader2, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useFetch } from '../hooks/useFetch';
import { purchaseOrderService } from '../services/purchaseOrderService';
import { supplierService } from '../services/supplierService';
import { inventoryService } from '../services/inventoryService';
import { formatDate, formatCurrency } from '../utils/formatters';

const statusColors = {
  Draft: 'bg-gray-500/15 text-gray-400 border-gray-500/20',
  Submitted: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  Received: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
};

export default function PurchaseOrdersPage() {
  const [modal, setModal] = useState(false);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    supplierId: '', expectedDate: '',
    items: [{ itemId: '', qtyOrdered: '', unitPrice: '' }],
  });

  const { data: orders, loading, error, refetch } = useFetch(() => purchaseOrderService.getAll());
  const { data: suppliers } = useFetch(() => supplierService.getAll());
  const { data: items } = useFetch(() => inventoryService.getAllItems());
  const { addToast } = useToast();

  const addLine = () => setForm({ ...form, items: [...form.items, { itemId: '', qtyOrdered: '', unitPrice: '' }] });
  const updateLine = (idx, f, v) => {
    const u = [...form.items]; u[idx] = { ...u[idx], [f]: v }; setForm({ ...form, items: u });
  };
  const removeLine = (idx) => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });

  const handleCreate = async () => {
    try {
      setSubmitting(true);
      await purchaseOrderService.create({
        supplierId: parseInt(form.supplierId),
        expectedDate: form.expectedDate || new Date().toISOString(),
        items: form.items.filter(i => i.itemId).map(i => ({
          itemId: parseInt(i.itemId), qtyOrdered: parseInt(i.qtyOrdered) || 0, unitPrice: parseFloat(i.unitPrice) || 0,
        })),
      });
      addToast('Purchase order created', 'success');
      setModal(false); setStep(1);
      setForm({ supplierId: '', expectedDate: '', items: [{ itemId: '', qtyOrdered: '', unitPrice: '' }] });
      refetch();
    } catch (err) { addToast(err.response?.data || 'Failed', 'error'); }
    finally { setSubmitting(false); }
  };

  const handleReceive = async (poId) => {
    try { await purchaseOrderService.markReceived(poId, 1); addToast('PO received', 'success'); refetch(); }
    catch (err) { addToast(err.response?.data || 'Failed', 'error'); }
  };

  const total = form.items.reduce((s, i) => s + (parseFloat(i.qtyOrdered) || 0) * (parseFloat(i.unitPrice) || 0), 0);
  const ic = "w-full px-4 py-2.5 bg-[#161B27] border border-white/[0.08] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 transition-all";
  const lc = "block text-[11px] font-medium text-surface-200/60 mb-1.5";

  const columns = [
    { header: 'PO #', accessor: 'poId', render: (r) => <span className="text-[12px] font-mono text-surface-200/50">PO-{String(r.poId).padStart(4,'0')}</span> },
    { header: 'Supplier', render: (r) => <span className="text-[13px] text-white font-medium">{r.supplier?.companyName || '—'}</span> },
    { header: 'Date', render: (r) => <span className="text-[12px] text-surface-200/50">{formatDate(r.orderDate)}</span> },
    { header: 'Status', render: (r) => <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusColors[r.status]||statusColors.Draft}`}>{r.status}</span> },
    { header: 'Items', render: (r) => <span className="text-[12px] text-surface-200/60">{r.items?.length||0}</span> },
    { header: 'Total', render: (r) => <span className="text-[13px] font-semibold text-white">{formatCurrency(r.totalAmount)}</span> },
    { header: 'Action', render: (r) => r.status !== 'Received' ? (
      <button onClick={(e)=>{e.stopPropagation();handleReceive(r.poId)}} className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/20 transition cursor-pointer">
        <CheckCircle2 className="w-3 h-3" /> Receive
      </button>) : <span className="text-[10px] text-emerald-400">✓</span> },
  ];

  return (
    <div>
      <PageHeader title="Purchase Orders" subtitle="Track and manage purchase orders"
        action={<button onClick={()=>{setModal(true);setStep(1)}} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-medium text-white gradient-brand hover:opacity-90 transition cursor-pointer"><Plus className="w-3.5 h-3.5" /> Create PO</button>}
      />
      {loading ? <SkeletonLoader type="table" /> : error ? <ErrorAlert message={error} onRetry={refetch} /> :
        <DataTable columns={columns} data={orders||[]} searchPlaceholder="Search orders..." emptyMessage="No purchase orders" pageSize={10} />
      }

      <Modal isOpen={modal} onClose={()=>setModal(false)} title={`Create PO — Step ${step}/3`} size="lg">
        {step === 1 && (
          <div className="space-y-4">
            <div><label className={lc}>Supplier *</label>
              <select value={form.supplierId} onChange={e=>setForm({...form,supplierId:e.target.value})} className={ic}>
                <option value="">Select supplier...</option>
                {(suppliers||[]).map(s=><option key={s.supplierId} value={s.supplierId}>{s.companyName}</option>)}
              </select></div>
            <div><label className={lc}>Expected Date</label>
              <input type="date" value={form.expectedDate} onChange={e=>setForm({...form,expectedDate:e.target.value})} className={ic} /></div>
            <button onClick={()=>setStep(2)} disabled={!form.supplierId} className="w-full py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">Next — Add Items</button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            {form.items.map((item,idx)=>(
              <div key={idx} className="flex gap-2 items-end">
                <div className="flex-1">{idx===0&&<label className={lc}>Item</label>}
                  <select value={item.itemId} onChange={e=>updateLine(idx,'itemId',e.target.value)} className={ic}>
                    <option value="">Select...</option>
                    {(items||[]).map(i=><option key={i.itemId} value={i.itemId}>{i.name}</option>)}
                  </select></div>
                <div className="w-20">{idx===0&&<label className={lc}>Qty</label>}
                  <input type="number" min="1" value={item.qtyOrdered} onChange={e=>updateLine(idx,'qtyOrdered',e.target.value)} className={ic} /></div>
                <div className="w-24">{idx===0&&<label className={lc}>Price</label>}
                  <input type="number" min="0" step="0.01" value={item.unitPrice} onChange={e=>updateLine(idx,'unitPrice',e.target.value)} className={ic} /></div>
                {form.items.length>1&&<button onClick={()=>removeLine(idx)} className="px-2 py-2.5 text-red-400 hover:bg-red-500/10 rounded-xl transition cursor-pointer text-sm">✕</button>}
              </div>))}
            <button onClick={addLine} className="text-[12px] text-brand-400 hover:text-brand-300 cursor-pointer">+ Add item</button>
            <div className="flex gap-2">
              <button onClick={()=>setStep(1)} className="flex-1 py-2.5 rounded-xl font-medium text-sm text-surface-200/60 border border-white/[0.08] hover:bg-white/[0.04] transition cursor-pointer">Back</button>
              <button onClick={()=>setStep(3)} className="flex-1 py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 transition cursor-pointer">Review</button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <div className="glass-card p-4">
              <p className="text-[11px] text-surface-200/40 mb-1">Supplier</p>
              <p className="text-[13px] text-white font-medium">{suppliers?.find(s=>s.supplierId==form.supplierId)?.companyName}</p>
            </div>
            <div className="glass-card p-4">
              <p className="text-[11px] text-surface-200/40 mb-2">Line Items</p>
              {form.items.filter(i=>i.itemId).map((item,idx)=>{
                const it=items?.find(i=>i.itemId==item.itemId);
                return <div key={idx} className="flex justify-between py-1 text-[12px]"><span className="text-white">{it?.name||`#${item.itemId}`} × {item.qtyOrdered}</span><span className="text-surface-200/60">{formatCurrency((item.qtyOrdered||0)*(item.unitPrice||0))}</span></div>;
              })}
              <div className="border-t border-white/[0.06] mt-2 pt-2 flex justify-between text-[13px] font-semibold">
                <span className="text-white">Total</span><span className="text-brand-400">{formatCurrency(total)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={()=>setStep(2)} className="flex-1 py-2.5 rounded-xl font-medium text-sm text-surface-200/60 border border-white/[0.08] hover:bg-white/[0.04] transition cursor-pointer">Back</button>
              <button onClick={handleCreate} disabled={submitting} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">
                {submitting?<><Loader2 className="w-4 h-4 animate-spin"/> Creating...</>:'Confirm & Create'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
