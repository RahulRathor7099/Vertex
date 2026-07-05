import React from 'react';
import { use3DTilt } from '../../hooks/use3DTilt';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  colorClass: string;
}

// memoized: prevents unnecessary aggregates card re-renders when parent states (like page width change or sidebar collapses) update
export const StatCard: React.FC<StatCardProps> = React.memo(({
  label,
  value,
  description,
  icon: Icon,
  colorClass,
}) => {
  // Premium 3D tilt hover (3 degrees)
  const tilt = use3DTilt(3, 1.01);

  return (
    <div
      ref={tilt.ref}
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="glass-panel bg-cyber-card/45 border-cyber-border hover:border-cyber-cyan/50 hover:shadow-glow-cyan p-6 flex items-center justify-between transition-all"
    >
      <div className="space-y-1">
        <span className="font-mono text-[9px] text-cyber-mute uppercase tracking-widest block">
          {label}
        </span>
        <h3 className="text-3xl font-bold font-mono text-cyber-text tracking-tight">
          {value}
        </h3>
        <p className="text-xs text-cyber-mute">
          {description}
        </p>
      </div>

      <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-opacity-15 border border-opacity-20 ${colorClass} shadow-glow-cyan`}>
        <Icon size={22} />
      </div>
    </div>
  );
});

StatCard.displayName = 'StatCard';
