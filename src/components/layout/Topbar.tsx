import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import { UserProfileMenu } from './UserProfileMenu';

interface TopbarProps {
  setMobileOpen: (open: boolean) => void;
}

export const Topbar: React.FC<TopbarProps> = ({ setMobileOpen }) => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'System Console';
    if (path === '/analytics') return 'Analytics Aggregates';
    if (path.startsWith('/products/')) return 'Specification Detail';
    if (path === '/products') return 'Products Index';
    return 'Vertex Platform';
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-cyber-border bg-cyber-bg/85 backdrop-blur-md px-5">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-cyber-border bg-cyber-card/45 p-1.5 text-cyber-mute hover:bg-cyber-card hover:text-white focus:outline-none md:hidden"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="text-xs font-bold text-white tracking-widest uppercase font-mono bg-gradient-to-r from-cyber-cyan via-white to-cyber-violet bg-clip-text text-transparent">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <button className="relative rounded-lg border border-cyber-border bg-cyber-card/30 p-1.5 text-cyber-mute hover:border-cyber-cyan/50 hover:text-white transition-all focus:outline-none hidden sm:block cursor-pointer">
          <Bell size={14} />
          <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-cyber-cyan animate-pulse"></span>
        </button>

        <UserProfileMenu />
      </div>
    </header>
  );
};
