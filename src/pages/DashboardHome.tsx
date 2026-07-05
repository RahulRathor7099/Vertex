import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { fetchAllProducts } from '../api/productsApi';
import { use3DTilt } from '../hooks/use3DTilt';
import { Link } from 'react-router-dom';
import { Terminal, Shield, ArrowRight, ShieldCheck, Cpu, HardDrive, Wifi, Sparkles } from 'lucide-react';

export const DashboardHome: React.FC = () => {
  const { user } = useAuth();

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: fetchAllProducts,
  });

  const unpublishedCount = products ? products.filter(p => !p.published).length : 0;

  // Premium 4-degree 3D tilt
  const heroTilt = use3DTilt(3, 1.01);
  const sysTilt = use3DTilt(4, 1.015);

  const [logs, setLogs] = useState<string[]>([
    'Initializing Vertex Kernel Core...',
    'Establishing encrypted pipe connection to DummyJSON endpoints...',
    'Local simulated db layer loaded. Overrides loaded from localStorage.',
  ]);

  useEffect(() => {
    const logPool = [
      'WebSocket simulation loop started. Emulating socket connections.',
      'Checking column config in localStorage... custom layouts ready.',
      'Garbage collector: cleared 25.4 MB memory chunks.',
      'Core telemetry node status: ACTIVE.',
      'Admin session active. Role permissions verified: ACCESS_ALL_PRIVILEGES.',
      'Query Cache initialized. Stale time: 300000 ms.',
      'Connection status: STABLE. Ping: 12ms.',
    ];

    const interval = setInterval(() => {
      const randomLog = logPool[Math.floor(Math.random() * logPool.length)];
      const timestamp = new Date().toLocaleTimeString();
      setLogs(prev => [...prev.slice(-8), `[${timestamp}] ${randomLog}`]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Greetings Block */}
      <div 
        ref={heroTilt.ref}
        style={heroTilt.style}
        onMouseMove={heroTilt.onMouseMove}
        onMouseLeave={heroTilt.onMouseLeave}
        className="glass-panel border-cyber-border bg-cyber-card/65 shadow-glow-violet/10 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:border-cyber-cyan/35"
      >
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1 bg-gradient-to-r from-cyber-cyan/15 to-cyber-violet/10 border border-cyber-cyan/30 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold text-cyber-cyan">
            <Shield size={10} className="animate-pulse" />
            ROOT SECURITY ACCESS LAYER ACTIVE
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Welcome,</span>
            <span className="bg-gradient-to-r from-cyber-cyan via-[#6366f1] to-cyber-violet bg-clip-text text-transparent">{user?.username}</span>
            <Sparkles size={20} className="text-cyber-cyan animate-pulse" />
          </h1>
          <p className="text-sm text-cyber-mute max-w-xl">
            You are authenticated under the <span className="text-cyber-violet font-bold font-mono">ADMINISTRATOR</span> tier.
            You have full authorization to modify product publishing states, customize table layouts, and view aggregates.
          </p>
          <div className="flex gap-4 pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyber-cyan to-cyber-violet text-white hover:brightness-110 px-4 py-2 text-xs font-bold transition-all shadow-glow-cyan cursor-pointer"
            >
              <span>Manage Products</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyber-border bg-cyber-card/45 hover:border-cyber-cyan/40 px-4 py-2 text-xs font-semibold text-cyber-text transition-all cursor-pointer"
            >
              <span>View Analytics</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Console stats widgets */}
        <div className="grid grid-cols-2 gap-4 w-full md:w-auto flex-shrink-0">
          <div className="glass-panel bg-cyber-bg/40 border-cyber-border p-4 flex flex-col justify-center min-w-32">
            <span className="font-mono text-[9px] text-cyber-mute uppercase">System Status</span>
            <span className="text-cyber-emerald font-mono text-sm font-bold flex items-center gap-1 mt-1">
              <span className="h-2 w-2 rounded-full bg-cyber-emerald animate-pulse"></span>
              NOMINAL
            </span>
          </div>
          <div className="glass-panel bg-cyber-bg/40 border-cyber-border p-4 flex flex-col justify-center min-w-32">
            <span className="font-mono text-[9px] text-cyber-mute uppercase">Hidden Items</span>
            <span className="text-white font-mono text-sm font-bold flex items-center gap-1 mt-1">
              <ShieldCheck size={14} className="text-cyber-cyan" />
              {unpublishedCount} RECORDS
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mock Live Console Logs */}
        <div className="md:col-span-2 glass-panel border-cyber-border bg-[#02040a]/90 p-5 font-mono text-xs shadow-glow-cyan/5">
          <div className="flex items-center justify-between border-b border-cyber-border/60 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-cyber-cyan animate-pulse" />
              <span className="font-bold text-cyber-text tracking-wider text-[10px]">VERTEX_SYSTEM_LOGS.EXE</span>
            </div>
            <div className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyber-border"></span>
              <span className="h-2 w-2 rounded-full bg-cyber-border"></span>
              <span className="h-2 w-2 rounded-full bg-cyber-border"></span>
            </div>
          </div>

          <div className="space-y-1.5 min-h-[180px] text-[11px] text-cyber-cyan/90">
            {logs.map((log, idx) => (
              <div key={idx} className="flex gap-2">
                <span className="text-cyber-mute select-none font-bold">{`>`}</span>
                <span className="break-all">{log}</span>
              </div>
            ))}
            <div className="flex gap-2 animate-pulse">
              <span className="text-cyber-cyan select-none font-bold">{`>`}</span>
              <span className="h-3 w-1.5 bg-cyber-cyan"></span>
            </div>
          </div>
        </div>

        {/* Server status monitor card */}
        <div 
          ref={sysTilt.ref}
          style={sysTilt.style}
          onMouseMove={sysTilt.onMouseMove}
          onMouseLeave={sysTilt.onMouseLeave}
          className="glass-panel border-cyber-border bg-cyber-card/40 p-5 space-y-4 transition-all hover:border-cyber-cyan/50 hover:shadow-glow-cyan/10"
        >
          <h3 className="font-mono text-[10px] font-bold text-cyber-mute uppercase tracking-widest border-b border-cyber-border/60 pb-2">
            SERVER TELEMETRY
          </h3>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-cyber-mute">
                <Cpu size={12} className="text-cyber-cyan" />
                Kernel Load:
              </span>
              <span className="text-cyber-text font-bold">14.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-cyber-mute">
                <HardDrive size={12} className="text-cyber-cyan" />
                Data Buffer:
              </span>
              <span className="text-cyber-text font-bold">4.8 GB / 16 GB</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-cyber-mute">
                <Wifi size={12} className="text-cyber-cyan" />
                Query Socket:
              </span>
              <span className="text-cyber-emerald font-bold animate-pulse">CONNECTED</span>
            </div>
          </div>

          <div className="border-t border-cyber-border/40 pt-3">
            <span className="block text-[9px] font-mono text-cyber-mute uppercase mb-1">Active Gateway IP</span>
            <span className="block text-xs font-mono font-bold text-cyber-text">192.168.100.41:8080</span>
          </div>
        </div>
      </div>
    </div>
  );
};
