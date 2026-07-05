import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { LogOut, User as UserIcon, Shield, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const UserProfileMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const initials = user.username
    .split(/[-_ ]/)
    .map((word) => word.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'U';

  const handleLogoutClick = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-cyber-border bg-cyber-card/40 p-1.5 pr-3 hover:border-cyber-cyan/50 hover:bg-cyber-card/85 transition-all cursor-pointer focus:outline-none"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-cyber-cyan via-[#6366f1] to-cyber-violet font-sans text-xs font-bold text-white shadow-glow-cyan">
          {initials}
        </div>
        <div className="hidden text-left sm:block">
          <span className="block text-xs font-semibold text-cyber-text leading-none mb-0.5">
            {user.username}
          </span>
          <span className="flex items-center gap-0.5 font-mono text-[8px] text-cyber-mute leading-none">
            {user.role === 'admin' ? (
              <>
                <Shield size={8} className="text-cyber-violet" />
                ADMIN
              </>
            ) : (
              <>
                <UserIcon size={8} className="text-cyber-cyan" />
                USER
              </>
            )}
          </span>
        </div>
        <ChevronDown size={12} className={`text-cyber-mute transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-lg border border-cyber-border bg-cyber-card/95 py-1 z-50 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="border-b border-cyber-border px-4 py-2">
            <span className="block font-mono text-[8px] text-cyber-mute uppercase tracking-wider">
              Identity Node
            </span>
            <span className="block text-xs font-bold text-cyber-text truncate">
              {user.username}
            </span>
            <span className="mt-1 inline-flex items-center gap-0.5 rounded bg-gradient-to-r from-cyber-cyan/15 to-cyber-violet/10 border border-cyber-cyan/30 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-cyber-cyan">
              {user.role === 'admin' ? 'Administrator' : 'Operator'}
            </span>
          </div>

          <button
            onClick={handleLogoutClick}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs text-cyber-rose hover:bg-cyber-rose/5 transition-colors font-semibold"
          >
            <LogOut size={14} />
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};
