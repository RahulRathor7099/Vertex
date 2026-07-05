import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-cyber-border/40 pt-4">
      {/* Summary */}
      <div className="text-xs text-cyber-mute font-mono">
        Showing <span className="text-cyber-cyan font-bold">{totalItems === 0 ? 0 : startItem}</span> to{' '}
        <span className="text-cyber-cyan font-bold">{totalItems === 0 ? 0 : endItem}</span> of{' '}
        <span className="text-cyber-text font-bold">{totalItems}</span> catalog records
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Limits */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-cyber-mute font-mono uppercase tracking-widest">Page size:</label>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-lg border border-cyber-border bg-cyber-card px-2 py-1 text-xs text-cyber-text font-mono focus:outline-none focus:border-cyber-cyan cursor-pointer"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyber-border bg-cyber-card/40 text-cyber-mute hover:border-cyber-cyan/50 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <ChevronLeft size={15} />
          </button>

          <span className="font-mono text-xs text-cyber-text px-2">
            Page <span className="text-cyber-cyan font-bold">{currentPage}</span> of{' '}
            <span className="text-cyber-mute">{totalPages}</span>
          </span>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyber-border bg-cyber-card/40 text-cyber-mute hover:border-cyber-cyan/50 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
