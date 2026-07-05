import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { 
  Sparkles, 
  ShoppingBag, 
  BarChart3, 
  LayoutDashboard, 
  ChevronLeft, 
  ChevronRight,
  X 
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const { user } = useAuth();
  if (!user) return null;

  const isAdmin = user.role === 'admin';

  const navItems = [
    ...(isAdmin 
      ? [{ path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] 
      : []),
    { path: '/products', label: 'Products', icon: ShoppingBag },
    ...(isAdmin 
      ? [{ path: '/analytics', label: 'Analytics', icon: BarChart3 }] 
      : []),
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#060815] border-r border-cyber-border py-4">
      {/* Top section */}
      <div>
        {/* Header */}
        <div className={`flex items-center justify-between px-4 pb-6 border-b border-cyber-border ${isCollapsed ? 'md:justify-center' : ''}`}>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-cyber-cyan via-[#6366f1] to-cyber-violet p-[1px] shadow-glow-cyan">
              <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#060815] text-cyber-cyan">
                <Sparkles size={16} className="animate-pulse" />
              </div>
            </div>
            {!isCollapsed && (
              <div>
                <h2 className="font-sans text-sm font-bold tracking-wider text-white">VERTEX</h2>
                <span className="font-mono text-[9px] bg-gradient-to-r from-cyber-cyan via-[#6366f1] to-cyber-violet bg-clip-text text-transparent tracking-widest font-semibold leading-none">GEMINI NODE</span>
              </div>
            )}
          </div>
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded p-1.5 text-cyber-mute hover:bg-cyber-card hover:text-white md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Links */}
        <nav className="mt-6 space-y-1.5 px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg py-2.5 px-3.5 text-sm font-semibold transition-all group relative border-l-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyber-cyan/10 to-cyber-violet/5 text-white border-cyber-cyan shadow-glow-cyan'
                    : 'text-cyber-mute hover:bg-cyber-card/45 hover:text-white border-transparent'
                } ${isCollapsed ? 'md:justify-center md:border-l-0 md:px-0' : ''}`
              }
            >
              {() => (
                <>
                  <item.icon size={18} className="flex-shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2.5 hidden rounded-md bg-cyber-card border border-cyber-border px-2.5 py-1 text-xs text-white shadow-glow-cyan group-hover:block z-50 font-mono">
                      {item.label}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Collapse controls */}
      <div className="p-2">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex w-full items-center justify-center rounded-lg border border-cyber-border bg-cyber-bg/40 py-2 text-cyber-mute hover:border-cyber-cyan/35 hover:text-white transition-all cursor-pointer"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside
        className={`hidden md:block h-screen sticky top-0 flex-shrink-0 transition-all duration-300 z-30 ${
          isCollapsed ? 'w-16' : 'w-56'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <aside className="relative flex w-56 h-full flex-col bg-[#060815] animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
