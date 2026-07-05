import React, { useRef, useState, useEffect } from 'react';
import { Settings, Eye, EyeOff, GripVertical, RotateCcw } from 'lucide-react';

export interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
}

interface ColumnManagerProps {
  columns: ColumnConfig[];
  setColumns: (columns: ColumnConfig[]) => void;
}

export const ColumnManager: React.FC<ColumnManagerProps> = ({ columns, setColumns }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleVisibility = (id: string) => {
    const updated = columns.map(col => 
      col.id === id ? { ...col, visible: !col.visible } : col
    );
    setColumns(updated);
  };

  const handleReset = () => {
    const defaults = columns.map(col => ({ ...col, visible: true }));
    setColumns(defaults);
  };

  const handleDragStart = (index: number) => {
    dragItem.current = index;
  };

  const handleDragEnter = (index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      const copyListItems = [...columns];
      const dragItemContent = copyListItems[dragItem.current];
      copyListItems.splice(dragItem.current, 1);
      copyListItems.splice(dragOverItem.current, 0, dragItemContent);
      
      dragItem.current = null;
      dragOverItem.current = null;
      setColumns(copyListItems);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 rounded-lg border border-cyber-border bg-cyber-card/40 px-3.5 py-2 text-xs font-semibold text-cyber-mute hover:border-cyber-cyan/50 hover:text-white transition-all focus:outline-none cursor-pointer"
      >
        <Settings size={13} />
        <span>Columns</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-60 rounded-xl border border-cyber-border bg-cyber-card/95 py-2 z-30 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-cyber-border/40 px-4 pb-2 mb-2">
            <span className="font-mono text-[9px] text-cyber-mute uppercase tracking-wider">
              LAYOUT SETTINGS
            </span>
            <button 
              onClick={handleReset}
              className="text-[9px] font-mono text-cyber-cyan hover:underline flex items-center gap-0.5"
            >
              <RotateCcw size={10} />
              Reset
            </button>
          </div>

          <div className="max-h-60 overflow-y-auto px-2 space-y-0.5">
            {columns.map((col, index) => (
              <div
                key={col.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragEnter={() => handleDragEnter(index)}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => e.preventDefault()}
                className="flex items-center justify-between rounded-md hover:bg-cyber-bg/60 p-1.5 cursor-grab active:cursor-grabbing group border border-transparent hover:border-cyber-border/40 transition-all"
              >
                <div className="flex items-center gap-2">
                  <GripVertical size={12} className="text-cyber-mute opacity-40 group-hover:opacity-100 transition-opacity" />
                  <span className="text-xs font-medium text-cyber-text">{col.label}</span>
                </div>
                
                <button
                  onClick={() => handleToggleVisibility(col.id)}
                  className={`p-1 rounded hover:bg-cyber-bg/40 transition-colors ${
                    col.visible ? 'text-cyber-cyan' : 'text-cyber-mute opacity-40'
                  }`}
                >
                  {col.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-cyber-border/40 mt-2 pt-2 px-4">
            <span className="block text-[8px] font-mono text-cyber-mute text-center">
              * Drag rows to reorder columns
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
