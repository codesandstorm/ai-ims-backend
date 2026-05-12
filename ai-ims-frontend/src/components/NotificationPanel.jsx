import { useState, useEffect } from 'react';
import { X, Bell, CheckCircle2, AlertTriangle, ArchiveX, RotateCw, Info } from 'lucide-react';
import { alertService } from '../services/alertService';
import { timeAgo } from '../utils/formatters';

const alertIcons = {
  LowStock: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  Deadstock: { icon: ArchiveX, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  BarcodeRefresh: { icon: RotateCw, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  Reorder: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
};

export default function NotificationPanel({ isOpen, onClose }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAlerts();
    }
  }, [isOpen]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await alertService.getAlerts();
      setAlerts(data || []);
    } catch {
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await alertService.markAsRead(id);
      setAlerts((prev) => prev.map((a) => (a.alertId === id ? { ...a, isResolved: true } : a)));
    } catch { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await alertService.markAllAsRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, isResolved: true })));
    } catch { /* silent */ }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 bottom-0 z-[95] w-[400px] max-w-full bg-[#161B27] border-l border-white/[0.06] shadow-2xl animate-slide-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-brand-400" />
            <h3 className="text-sm font-semibold text-white">Notifications</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="text-[11px] text-brand-400 hover:text-brand-300 font-medium transition cursor-pointer"
            >
              Mark all read
            </button>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/[0.06] transition cursor-pointer">
              <X className="w-4 h-4 text-surface-200/60" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 border-2 rounded-full border-surface-700 border-t-brand-500 animate-spin" />
            </div>
          ) : alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Bell className="w-8 h-8 text-surface-200/20 mb-3" />
              <p className="text-sm text-surface-200/50">No notifications</p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {alerts.map((alert) => {
                const config = alertIcons[alert.alertType] || alertIcons.Reorder;
                const Icon = config.icon;
                return (
                  <div
                    key={alert.alertId}
                    className={`px-5 py-3.5 transition-colors ${alert.isResolved ? 'opacity-50' : 'hover:bg-white/[0.02]'}`}
                  >
                    <div className="flex gap-3">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 ${config.bg}`}>
                        <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white truncate">{alert.message}</p>
                        <p className="text-[10px] text-surface-200/40 mt-0.5">
                          {alert.item?.name && <span>{alert.item.name} · </span>}
                          {timeAgo(alert.createdAt)}
                        </p>
                      </div>
                      {!alert.isResolved && (
                        <button
                          onClick={() => handleMarkRead(alert.alertId)}
                          className="p-1 rounded hover:bg-white/[0.06] transition shrink-0 cursor-pointer"
                          title="Mark as read"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-surface-200/40" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
