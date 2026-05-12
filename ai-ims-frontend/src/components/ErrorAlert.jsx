import { AlertTriangle } from 'lucide-react';

export default function ErrorAlert({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 animate-fade-in">
      <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-danger/10 border border-danger/20">
        <AlertTriangle className="w-7 h-7 text-danger" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-white/80">Something went wrong</p>
        <p className="text-xs text-surface-200/50 mt-1 max-w-sm">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-5 py-2 text-sm font-medium rounded-xl bg-surface-800 border border-white/[0.08] text-white/80 hover:bg-surface-700 hover:text-white transition-all cursor-pointer"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
