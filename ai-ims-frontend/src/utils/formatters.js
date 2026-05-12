export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNumber(num) {
  if (num == null) return '0';
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatCurrency(num) {
  if (num == null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function getTransactionTypeBadge(type) {
  const map = {
    StockIn: { label: 'Stock In', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    IN: { label: 'Stock In', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    StockOut: { label: 'Stock Out', color: 'bg-red-500/15 text-red-400 border-red-500/20' },
    OUT: { label: 'Stock Out', color: 'bg-red-500/15 text-red-400 border-red-500/20' },
    Transfer: { label: 'Transfer', color: 'bg-blue-500/15 text-blue-400 border-blue-500/20' },
    TRANSFER: { label: 'Transfer', color: 'bg-blue-500/15 text-blue-400 border-blue-500/20' },
    Return: { label: 'Return', color: 'bg-orange-500/15 text-orange-400 border-orange-500/20' },
    RETURN: { label: 'Return', color: 'bg-orange-500/15 text-orange-400 border-orange-500/20' },
  };
  return map[type] || { label: type || 'Unknown', color: 'bg-gray-500/15 text-gray-400 border-gray-500/20' };
}

export function timeAgo(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(dateString);
}
