import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ThreeDCanvasBg } from '../ui/ThreeDCanvasBg';

export const DashboardLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('vertex_sidebar_collapsed');
    return saved ? JSON.parse(saved) : false;
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('vertex_sidebar_collapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  return (
    <div className="relative flex min-h-screen">
      {/* 3D Interactive Canvas Background */}
      <ThreeDCanvasBg />

      {/* Sidebar navigation */}
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main View Container */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Top Header */}
        <Topbar setMobileOpen={setMobileOpen} />

        {/* Content Viewport */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 animate-in fade-in duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
