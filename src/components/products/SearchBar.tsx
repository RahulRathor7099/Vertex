import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => {
  return (
    <div className="relative flex-1">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-cyber-mute">
        <Search size={15} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search catalogue nodes..."
        className="w-full pl-10 pr-10 py-2 bg-cyber-card/30 border border-cyber-border rounded-lg text-sm text-cyber-text placeholder-cyber-mute/50 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan transition-all"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-cyber-mute hover:text-white"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
};
