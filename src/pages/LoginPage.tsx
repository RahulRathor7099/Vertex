import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import type { Role } from '../types';
import { Sparkles, Shield, User as UserIcon, HelpCircle, ArrowRight } from 'lucide-react';
import { use3DTilt } from '../hooks/use3DTilt';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<Role>('admin');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Subtle 3D tilt: max 4 degrees for responsive and cool 3D animation
  const tilt = use3DTilt(4, 1.01);

  const from = location.state?.from?.pathname || '/products';

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setErrorMessage('Please enter a username');
      return;
    }
    setErrorMessage('');
    setIsAuthenticating(true);
    try {
      await login(username, role);
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMessage('Authentication failed.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleQuickLogin = async (selectedRole: Role) => {
    const defaultUsernames = {
      admin: 'AdminDeveloper',
      user: 'StandardUser',
    };
    setIsAuthenticating(true);
    try {
      await login(defaultUsernames[selectedRole], selectedRole);
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMessage('Quick login failed.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      {/* Outer 3D Tilt Wrapper */}
      <div 
        ref={tilt.ref} 
        style={tilt.style}
        onMouseMove={tilt.onMouseMove}
        onMouseLeave={tilt.onMouseLeave}
        className="w-full max-w-sm"
      >
        {/* 3D Flip Card Container */}
        <div className="preserve-3d relative w-full h-[510px] transition-transform duration-700 ease-in-out"
             style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
          
          {/* FRONT: CREDENTIAL FORM */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between p-[1px] rounded-xl bg-gradient-to-tr from-cyber-cyan via-[#6366f1] to-cyber-violet shadow-glow-cyan">
            <div className="flex h-full w-full flex-col justify-between p-7 rounded-[11px] bg-[#070a1a]/95">
              <div>
                {/* Brand */}
                <div className="flex items-center gap-2 mb-8">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-cyber-cyan via-[#6366f1] to-cyber-violet p-[1px] shadow-glow-cyan animate-pulse">
                    <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#070a1a] text-cyber-cyan">
                      <Sparkles size={16} />
                    </div>
                  </div>
                  <div>
                    <h1 className="font-sans text-sm font-extrabold tracking-wider text-white">VERTEX</h1>
                    <span className="font-mono text-[8px] bg-gradient-to-r from-cyber-cyan via-[#6366f1] to-cyber-violet bg-clip-text text-transparent uppercase tracking-widest font-bold">PORTAL TIERS</span>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-white tracking-tight mb-1">Verify authorization</h2>
                <p className="text-xs text-cyber-mute mb-6">Establish secure node link via credential checks.</p>

                {errorMessage && (
                  <div className="mb-4 rounded border border-cyber-rose/30 bg-cyber-rose/10 p-2.5 font-mono text-[10px] text-cyber-rose">
                    {errorMessage}
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block font-mono text-[9px] text-zinc-550 uppercase tracking-widest mb-1.5">
                      Operator Identifier
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={isAuthenticating}
                      placeholder="e.g. administrator"
                      className="w-full rounded-lg border border-cyber-border bg-[#030712]/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan transition-all placeholder:text-zinc-600 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9px] text-zinc-550 uppercase tracking-widest mb-1.5">
                      Access Tier
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isAuthenticating}
                        onClick={() => setRole('admin')}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          role === 'admin'
                            ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10 shadow-glow-cyan'
                            : 'border-cyber-border text-cyber-mute hover:border-cyber-cyan/30 hover:text-white'
                        }`}
                      >
                        <Shield size={12} />
                        Admin
                      </button>
                      <button
                        type="button"
                        disabled={isAuthenticating}
                        onClick={() => setRole('user')}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          role === 'user'
                            ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10 shadow-glow-cyan'
                            : 'border-cyber-border text-cyber-mute hover:border-cyber-cyan/30 hover:text-white'
                        }`}
                      >
                        <UserIcon size={12} />
                        User
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isAuthenticating}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyber-cyan via-[#6366f1] to-cyber-violet hover:brightness-110 text-white font-bold py-2 px-4 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs cursor-pointer shadow-glow-cyan"
                  >
                    {isAuthenticating ? (
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
                        <span className="font-mono text-[9px]">CONNECTING NODE...</span>
                      </div>
                    ) : (
                      <>
                        <span>Establish Session</span>
                        <ArrowRight size={12} />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Footer */}
              <div className="border-t border-cyber-border pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  className="flex items-center gap-1 text-[10px] text-cyber-cyan hover:underline font-mono"
                >
                  <HelpCircle size={12} />
                  Bypass Keys
                </button>
                
                <span className="text-[9px] text-zinc-650 font-mono tracking-widest">TLS_ACTIVE</span>
              </div>
            </div>
          </div>

          {/* BACK: DEMO ACCESS */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between p-[1px] rounded-xl bg-gradient-to-tr from-cyber-cyan via-[#6366f1] to-cyber-violet shadow-glow-cyan">
            <div className="flex h-full w-full flex-col justify-between p-7 rounded-[11px] bg-[#070a1a]/95">
              <div>
                {/* Brand */}
                <div className="flex items-center gap-2 mb-8">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-cyber-cyan via-[#6366f1] to-cyber-violet p-[1px] shadow-glow-cyan">
                    <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#070a1a] text-cyber-cyan">
                      <Shield size={16} />
                    </div>
                  </div>
                  <div>
                    <h1 className="font-sans text-sm font-extrabold tracking-wider text-white">VERTEX</h1>
                    <span className="font-mono text-[8px] text-cyber-violet uppercase tracking-widest font-bold block">BYPASS PORT</span>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-white tracking-tight mb-1">Select Preset</h2>
                <p className="text-xs text-cyber-mute mb-6">
                  Select a predefined keyset to bypass authentication.
                </p>

                <div className="space-y-3">
                  {/* Admin Quick Login */}
                  <button
                    type="button"
                    disabled={isAuthenticating}
                    onClick={() => handleQuickLogin('admin')}
                    className="w-full text-left p-3.5 rounded-lg border border-cyber-border hover:border-cyber-cyan/50 hover:bg-cyber-cyan/5 transition-all group flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-[8px] bg-gradient-to-r from-cyber-cyan via-[#6366f1] to-cyber-violet bg-clip-text text-transparent uppercase tracking-wider block mb-0.5 font-bold">
                        TIER 01 // ADMIN ACCESS
                      </span>
                      <span className="text-xs font-bold text-white block">Continue as Admin</span>
                      <span className="text-[10px] text-cyber-mute mt-1.5 block leading-normal">
                        Grant administrative editing permissions, visibility toggling, aggregates.
                      </span>
                    </div>
                    <ArrowRight size={14} className="text-cyber-mute group-hover:text-cyber-cyan transition-colors" />
                  </button>

                  {/* User Quick Login */}
                  <button
                    type="button"
                    disabled={isAuthenticating}
                    onClick={() => handleQuickLogin('user')}
                    className="w-full text-left p-3.5 rounded-lg border border-cyber-border hover:border-cyber-violet/50 hover:bg-cyber-violet/5 transition-all group flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-[8px] bg-gradient-to-r from-cyber-cyan via-[#6366f1] to-cyber-violet bg-clip-text text-transparent uppercase tracking-wider block mb-0.5 font-bold">
                        TIER 02 // STANDBY OPERATOR
                      </span>
                      <span className="text-xs font-bold text-white block">Continue as User</span>
                      <span className="text-[10px] text-cyber-mute mt-1.5 block leading-normal">
                        Grant read-only index search access for published catalog records.
                      </span>
                    </div>
                    <ArrowRight size={14} className="text-cyber-mute group-hover:text-cyber-violet transition-colors" />
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-cyber-border pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsFlipped(false)}
                  className="text-[10px] text-cyber-violet hover:underline font-mono"
                >
                  ← Credentials Form
                </button>
                <span className="text-[9px] font-mono text-zinc-650 tracking-widest font-semibold text-cyber-cyan">BYPASS_READY</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
