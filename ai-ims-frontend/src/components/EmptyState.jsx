import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title = 'No data found', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-4">
        <Icon className="w-7 h-7 text-surface-200/30" />
      </div>
      <p className="text-sm font-medium text-white/70 mb-1">{title}</p>
      {message && <p className="text-xs text-surface-200/40 max-w-sm text-center">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
