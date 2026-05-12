import { useState } from 'react';
import { Users, Plus, Loader2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useFetch } from '../hooks/useFetch';
import { userService } from '../services/userService';
import { formatDateTime } from '../utils/formatters';

const roleColors = { Admin: 'bg-purple-500/15 text-purple-400 border-purple-500/20', Manager: 'bg-blue-500/15 text-blue-400 border-blue-500/20', Staff: 'bg-gray-500/15 text-gray-400 border-gray-500/20' };

export default function UsersPage() {
  const [modal, setModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', roleId: '', phone: '' });
  const { data: users, loading, error, refetch } = useFetch(() => userService.getAll());
  const { data: roles } = useFetch(() => userService.getRoles());
  const { addToast } = useToast();

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.password) { addToast('Fill required fields', 'error'); return; }
    try {
      setSubmitting(true);
      await userService.create({ ...form, roleId: parseInt(form.roleId) || 1 });
      addToast('User created', 'success');
      setModal(false);
      setForm({ fullName: '', email: '', password: '', roleId: '', phone: '' });
      refetch();
    } catch (err) { addToast(err.response?.data || 'Failed', 'error'); }
    finally { setSubmitting(false); }
  };

  const handleToggle = async (userId, currentStatus) => {
    try {
      await userService.setStatus(userId, !currentStatus);
      addToast(`User ${!currentStatus ? 'activated' : 'deactivated'}`, 'success');
      refetch();
    } catch (err) { addToast('Failed to update status', 'error'); }
  };

  const columns = [
    { header: 'Name', accessor: 'fullName', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
          <span className="text-[11px] font-bold text-brand-400">{(row.fullName || 'U')[0].toUpperCase()}</span>
        </div>
        <div>
          <p className="text-[13px] font-medium text-white">{row.fullName}</p>
          <p className="text-[10px] text-surface-200/40">{row.email}</p>
        </div>
      </div>
    )},
    { header: 'Role', render: (row) => {
      const roleName = row.role?.roleName || 'Staff';
      const cls = roleColors[roleName] || roleColors.Staff;
      return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cls}`}>{roleName}</span>;
    }},
    { header: 'Status', render: (row) => (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${row.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${row.isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
        {row.isActive ? 'Active' : 'Inactive'}
      </span>
    )},
    { header: 'Last Login', accessor: 'lastLogin', render: (row) => <span className="text-[11px] text-surface-200/50">{row.lastLogin ? formatDateTime(row.lastLogin) : 'Never'}</span> },
    { header: 'Action', render: (row) => (
      <button onClick={(e) => { e.stopPropagation(); handleToggle(row.userId, row.isActive); }}
        className={`px-3 py-1 rounded-lg text-[10px] font-medium transition cursor-pointer border ${row.isActive ? 'text-red-400 hover:bg-red-500/10 border-red-500/20' : 'text-emerald-400 hover:bg-emerald-500/10 border-emerald-500/20'}`}>
        {row.isActive ? 'Deactivate' : 'Activate'}
      </button>
    )},
  ];

  const inputCls = "w-full px-4 py-2.5 bg-[#161B27] border border-white/[0.08] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all";
  const labelCls = "block text-[11px] font-medium text-surface-200/60 mb-1.5";

  return (
    <div>
      <PageHeader title="Users" subtitle="Manage users and roles"
        action={<button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-medium text-white gradient-brand hover:opacity-90 transition cursor-pointer"><Plus className="w-3.5 h-3.5" /> Invite User</button>}
      />
      {loading ? <SkeletonLoader type="table" /> : error ? <ErrorAlert message={error} onRetry={refetch} /> : (
        <DataTable columns={columns} data={users || []} searchPlaceholder="Search users..." emptyMessage="No users found" pageSize={10} />
      )}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Invite User">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className={labelCls}>Full Name *</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Password *</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Role</label>
            <select value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })} className={inputCls}>
              <option value="">Select role...</option>
              {(roles || []).map((r) => <option key={r.roleId} value={r.roleId}>{r.roleName}</option>)}
            </select>
          </div>
          <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : 'Create User'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
