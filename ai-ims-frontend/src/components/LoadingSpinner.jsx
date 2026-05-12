export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizeMap = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className={`${sizeMap[size]} rounded-full border-surface-700 border-t-brand-500 animate-spin`}
      />
      {text && <p className="text-sm text-surface-200/60">{text}</p>}
    </div>
  );
}
