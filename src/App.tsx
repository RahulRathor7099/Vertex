import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { RoleGate } from './auth/RoleGate';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProductsPage } from './pages/ProductsPage';

// Lazy loading route splitting optimization: separates bundles to improve initial load speed
const DashboardHome = React.lazy(() =>
  import('./pages/DashboardHome').then((m) => ({ default: m.DashboardHome }))
);
const ProductDetailPage = React.lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const AnalyticsPage = React.lazy(() => import('./pages/AnalyticsPage'));

// Create TanStack Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevents re-fetches when toggling active developer windows
      retry: 1,
    },
  },
});

// Redirects users dynamically based on role tier
const DashboardIndexRedirect: React.FC = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/dashboard" replace />;
  return <Navigate to="/products" replace />;
};

const LoadingBoundary: React.FC = () => (
  <div className="flex h-64 items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-border border-t-cyber-cyan"></div>
      <span className="font-mono text-[10px] text-cyber-cyan animate-pulse">LOADING SUBMODULE...</span>
    </div>
  </div>
);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Authenticated Dashboard Shell */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Dynamic Redirect on Root */}
              <Route index element={<DashboardIndexRedirect />} />

              {/* Private Admin-Only Routes */}
              <Route
                path="dashboard"
                element={
                  <RoleGate allowedRoles={['admin']}>
                    <Suspense fallback={<LoadingBoundary />}>
                      <DashboardHome />
                    </Suspense>
                  </RoleGate>
                }
              />

              {/* Private Shared Routes */}
              <Route path="products" element={<ProductsPage />} />
              <Route
                path="products/:id"
                element={
                  <Suspense fallback={<LoadingBoundary />}>
                    <ProductDetailPage />
                  </Suspense>
                }
              />

              {/* Private Admin-Only Analytics Route */}
              <Route
                path="analytics"
                element={
                  <RoleGate allowedRoles={['admin']}>
                    <Suspense fallback={<LoadingBoundary />}>
                      <AnalyticsPage />
                    </Suspense>
                  </RoleGate>
                }
              />

              {/* Catch All Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
