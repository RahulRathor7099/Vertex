import React, { useState, useRef, useEffect } from 'react';
import { Filter, Check, ChevronDown, RotateCcw } from 'lucide-react';
import type { Category } from '../../api/productsApi';

interface FiltersProps {
  categories: Category[];
  selectedCategories: string[];
  onChange: (categories: string[]) => void;
  isLoading: boolean;
}

export const Filters: React.FC<FiltersProps> = ({
  categories,
  selectedCategories,
  onChange,
  isLoading,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCategoryToggle = (slug: string) => {
    if (selectedCategories.includes(slug)) {
      onChange(selectedCategories.filter((cat) => cat !== slug));
    } else {
      onChange([...selectedCategories, slug]);
    }
  };

  const handleClear = () => {
    onChange([]);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`flex items-center gap-1.5 rounded-lg border border-cyber-border bg-cyber-card/40 px-3.5 py-2 text-xs font-semibold text-cyber-mute hover:border-cyber-cyan/50 hover:text-white transition-all focus:outline-none disabled:opacity-50 cursor-pointer ${
          selectedCategories.length > 0 ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/5 shadow-glow-cyan' : ''
        }`}
      >
        <Filter size={13} />
        <span>Categories</span>
        {selectedCategories.length > 0 && (
          <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-tr from-cyber-cyan to-cyber-violet px-1 text-[8px] font-bold text-white shadow-glow-cyan">
            {selectedCategories.length}
          </span>
        )}
        <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-60 rounded-xl border border-cyber-border bg-cyber-card/95 py-2 z-30 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-cyber-border/40 px-4 pb-2 mb-2">
            <span className="font-mono text-[9px] text-cyber-mute uppercase tracking-wider">
              Filter by Category
            </span>
            {selectedCategories.length > 0 && (
              <button
                onClick={handleClear}
                className="text-[9px] font-mono text-cyber-rose hover:underline flex items-center gap-0.5"
              >
                <RotateCcw size={10} />
                Clear
              </button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto px-2 space-y-0.5">
            {categories.length === 0 ? (
              <span className="block text-xs text-cyber-mute px-4 py-2 font-mono">Loading categories...</span>
            ) : (
              categories.map((cat) => {
                const isSelected = selectedCategories.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    onClick={() => handleCategoryToggle(cat.slug)}
                    className={`flex w-full items-center justify-between rounded-md p-2 text-left text-xs transition-colors hover:bg-cyber-bg/40 ${
                      isSelected ? 'text-cyber-cyan bg-cyber-cyan/10 font-semibold' : 'text-cyber-mute'
                    } cursor-pointer`}
                  >
                    <span className="truncate">{cat.name}</span>
                    {isSelected && <Check size={12} className="text-cyber-cyan flex-shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
