import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import EmptyState from './EmptyState';

export default function DataTable({
  columns,
  data,
  searchable = true,
  searchPlaceholder = 'Search...',
  pageSize = 10,
  emptyMessage = 'No data available',
  onRowClick,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSizeOption, setPageSizeOption] = useState(pageSize);

  const filteredData = searchable && searchQuery
    ? data.filter((row) =>
        columns.some((col) => {
          const value = col.accessor ? row[col.accessor] : '';
          return String(value).toLowerCase().includes(searchQuery.toLowerCase());
        })
      )
    : data;

  const totalPages = Math.ceil(filteredData.length / pageSizeOption);
  const startIdx = (currentPage - 1) * pageSizeOption;
  const paginatedData = filteredData.slice(startIdx, startIdx + pageSizeOption);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="glass-card overflow-hidden">
      {/* Search & Controls */}
      {searchable && (
        <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-200/40" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2 bg-[#161B27] border border-white/[0.06] rounded-lg text-[13px] text-white placeholder-surface-200/30 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
            />
          </div>
          <select
            value={pageSizeOption}
            onChange={(e) => { setPageSizeOption(Number(e.target.value)); setCurrentPage(1); }}
            className="px-2 py-1.5 bg-[#161B27] border border-white/[0.06] rounded-lg text-[11px] text-surface-200/60 focus:outline-none cursor-pointer"
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>{n} rows</option>
            ))}
          </select>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/[0.06]">
              {columns.map((col) => (
                <th
                  key={col.header}
                  className="px-5 py-3 text-[11px] font-semibold tracking-wider text-surface-200/40 uppercase sticky top-0 bg-[#1E2538]"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.03]">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id || row.itemId || row.transactionId || idx}
                  onClick={() => onRowClick?.(row)}
                  className={`transition-colors ${
                    idx % 2 === 1 ? 'bg-white/[0.01]' : ''
                  } ${onRowClick ? 'cursor-pointer hover:bg-brand-500/[0.04]' : 'hover:bg-white/[0.02]'}`}
                >
                  {columns.map((col) => (
                    <td key={col.header} className="px-5 py-3 text-[13px] text-surface-200/80">
                      {col.render ? col.render(row) : row[col.accessor] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState title={emptyMessage} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06]">
          <p className="text-[11px] text-surface-200/40">
            Showing {startIdx + 1}–{Math.min(startIdx + pageSizeOption, filteredData.length)} of {filteredData.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-surface-200/60" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
              .map((page, idx, arr) => (
                <span key={page}>
                  {idx > 0 && arr[idx - 1] !== page - 1 && (
                    <span className="px-1 text-[11px] text-surface-200/30">...</span>
                  )}
                  <button
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[28px] h-7 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                      page === currentPage
                        ? 'bg-brand-600 text-white'
                        : 'text-surface-200/60 hover:bg-white/[0.06]'
                    }`}
                  >
                    {page}
                  </button>
                </span>
              ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-surface-200/60" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
