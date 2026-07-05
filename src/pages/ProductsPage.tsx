import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchAllProducts, fetchCategories } from '../api/productsApi';
import { useAuth } from '../auth/AuthContext';
import { setPublishedState } from '../utils/publishSim';
import { useDebounce } from '../hooks/useDebounce';
import { SearchBar } from '../components/products/SearchBar';
import { Filters } from '../components/products/Filters';
import { Pagination } from '../components/products/Pagination';
import { ProductCard } from '../components/products/ProductCard';
import { ProductRow } from '../components/products/ProductRow';
import { ColumnManager, type ColumnConfig } from '../components/products/ColumnManager';
import { realtimeSocket, type RealtimeUpdatePayload } from '../utils/realtimeUpdate';
import { LayoutGrid, List, AlertCircle, RefreshCw } from 'lucide-react';

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { id: 'thumbnail', label: 'Image', visible: true },
  { id: 'title', label: 'Name', visible: true },
  { id: 'category', label: 'Category', visible: true },
  { id: 'price', label: 'Price', visible: true },
  { id: 'stock', label: 'Stock', visible: true },
  { id: 'rating', label: 'Rating', visible: true },
  { id: 'actions', label: 'Actions', visible: true },
];

export const ProductsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. Get States from URL Parameters
  const searchParam = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const sortParam = searchParams.get('sort') || 'title';
  const orderParam = (searchParams.get('order') as 'asc' | 'desc') || 'asc';
  const pageParam = Number(searchParams.get('page')) || 1;
  const pageSizeParam = Number(searchParams.get('pageSize')) || 10;
  const viewParam = (searchParams.get('view') as 'table' | 'grid') || 'table';

  // 2. Local Search State (to allow responsive typing and debouncing)
  const [localSearch, setLocalSearch] = useState(searchParam);
  useEffect(() => {
    setLocalSearch(searchParam);
  }, [searchParam]);

  const debouncedSearch = useDebounce(localSearch, 350);

  // 3. Columns Config state
  const [columns, setColumns] = useState<ColumnConfig[]>(() => {
    const saved = localStorage.getItem('vertex_columns_layout');
    return saved ? JSON.parse(saved) : DEFAULT_COLUMNS;
  });

  useEffect(() => {
    localStorage.setItem('vertex_columns_layout', JSON.stringify(columns));
  }, [columns]);

  // 4. Live Updates and Publish Overrides state
  const [publishOverrides, setPublishOverrides] = useState<Record<number, boolean>>({});
  const [realtimeUpdates, setRealtimeUpdates] = useState<Record<number, { stock: number; rating: number }>>({});
  const [updatedFields, setUpdatedFields] = useState<Record<number, { stock: boolean; rating: boolean }>>({});

  // Sync publish state adjustments
  useEffect(() => {
    const handlePublishChange = (e: any) => {
      const { productId, published } = e.detail;
      setPublishOverrides((prev) => ({ ...prev, [productId]: published }));
    };
    window.addEventListener('vertex_publish_state_changed', handlePublishChange);
    return () => window.removeEventListener('vertex_publish_state_changed', handlePublishChange);
  }, []);

  // Listen to WebSocket mock
  useEffect(() => {
    const unsubscribe = realtimeSocket.subscribe((payload: RealtimeUpdatePayload) => {
      setRealtimeUpdates((prev) => ({
        ...prev,
        [payload.id]: { stock: payload.stock, rating: payload.rating }
      }));
      setUpdatedFields((prev) => ({
        ...prev,
        [payload.id]: { stock: true, rating: true }
      }));
      
      // Reset flash highlight after 1.2s
      setTimeout(() => {
        setUpdatedFields((prev) => ({
          ...prev,
          [payload.id]: { stock: false, rating: false }
        }));
      }, 1200);
    });

    return () => unsubscribe();
  }, []);

  // 5. Fetch Data using React Query
  const { data: rawProducts, isLoading: isProductsLoading, error: productsError, refetch: refetchProducts } = useQuery({
    queryKey: ['products'],
    queryFn: fetchAllProducts,
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });

  const { data: categories = [], isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  // 6. URL Param modifier helper
  const updateUrlParams = useCallback((newParams: Record<string, string | number | null>, options?: { push?: boolean }) => {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === '') {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(val));
      }
    });
    setSearchParams(nextParams, { replace: !options?.push });
  }, [searchParams, setSearchParams]);

  // Trigger search update in URL on debounce completion
  useEffect(() => {
    if (debouncedSearch !== searchParam) {
      updateUrlParams({ search: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch, searchParam, updateUrlParams]);

  const selectedCategories = useMemo(() => {
    return categoryParam ? categoryParam.split(',') : [];
  }, [categoryParam]);

  const handleCategoryChange = useCallback((cats: string[]) => {
    updateUrlParams({ category: cats.join(','), page: 1 });
  }, [updateUrlParams]);

  const handleSortChange = useCallback((field: string) => {
    const isCurrentField = sortParam === field;
    const newOrder = isCurrentField && orderParam === 'asc' ? 'desc' : 'asc';
    updateUrlParams({ sort: field, order: newOrder });
  }, [sortParam, orderParam, updateUrlParams]);

  const handlePageChange = useCallback((newPage: number) => {
    // page changes push history entries to allow normal browser Back navigation
    updateUrlParams({ page: newPage }, { push: true });
  }, [updateUrlParams]);

  const handlePageSizeChange = useCallback((newSize: number) => {
    updateUrlParams({ pageSize: newSize, page: 1 });
  }, [updateUrlParams]);

  const toggleView = useCallback((selectedView: 'table' | 'grid') => {
    updateUrlParams({ view: selectedView });
  }, [updateUrlParams]);

  const handleTogglePublish = useCallback((productId: number, published: boolean) => {
    setPublishedState(productId, published);
  }, []);

  // 7. Memoized sorting, filtering, and role checks
  // memoized: prevents re-filtering and sorting 100+ items on unrelated layout updates
  const processedProducts = useMemo(() => {
    if (!rawProducts) return [];

    let items = rawProducts.map((p) => {
      const override = publishOverrides[p.id];
      const rt = realtimeUpdates[p.id];
      return {
        ...p,
        published: override !== undefined ? override : p.published,
        stock: rt !== undefined ? rt.stock : p.stock,
        rating: rt !== undefined ? rt.rating : p.rating,
      };
    });

    // Role-based visibility check: User role can only see published products
    if (!isAdmin) {
      items = items.filter((p) => p.published);
    }

    // Apply Search filter
    if (searchParam) {
      const query = searchParam.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Apply Category filter (OR logic)
    if (selectedCategories.length > 0) {
      items = items.filter((p) => selectedCategories.includes(p.category));
    }

    // Apply Sorting
    items.sort((a, b) => {
      let comparison = 0;
      if (sortParam === 'price') {
        comparison = a.price - b.price;
      } else if (sortParam === 'rating') {
        comparison = a.rating - b.rating;
      } else {
        comparison = a.title.localeCompare(b.title);
      }
      return orderParam === 'asc' ? comparison : -comparison;
    });

    return items;
  }, [rawProducts, publishOverrides, realtimeUpdates, isAdmin, searchParam, selectedCategories, sortParam, orderParam]);

  // Paginate items
  const paginatedProducts = useMemo(() => {
    const startIndex = (pageParam - 1) * pageSizeParam;
    return processedProducts.slice(startIndex, startIndex + pageSizeParam);
  }, [processedProducts, pageParam, pageSizeParam]);

  return (
    <div className="space-y-6">
      {/* Header controls toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <SearchBar value={localSearch} onChange={setLocalSearch} />
          
          <Filters
            categories={categories}
            selectedCategories={selectedCategories}
            onChange={handleCategoryChange}
            isLoading={isCategoriesLoading}
          />

          {viewParam === 'table' && (
            <ColumnManager columns={columns} setColumns={setColumns} />
          )}
        </div>

        {/* View mode toggle & Refresh */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => refetchProducts()}
            disabled={isProductsLoading}
            className="p-2 border border-cyber-border rounded-lg text-cyber-mute hover:text-cyber-cyan hover:border-cyber-cyan/35 bg-cyber-card/40 transition-colors disabled:opacity-50 cursor-pointer"
            title="Refetch Catalogue"
          >
            <RefreshCw size={15} className={isProductsLoading ? 'animate-spin' : ''} />
          </button>

          <div className="flex rounded-lg border border-cyber-border bg-cyber-card/40 p-1">
            <button
              onClick={() => toggleView('table')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewParam === 'table' ? 'bg-cyber-cyan text-cyber-bg font-bold shadow-glow-cyan' : 'text-cyber-mute hover:text-white'
              }`}
              title="Table Layout"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => toggleView('grid')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewParam === 'grid' ? 'bg-cyber-cyan text-cyber-bg font-bold shadow-glow-cyan' : 'text-cyber-mute hover:text-white'
              }`}
              title="Grid Layout"
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main product view area */}
      {isProductsLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: pageSizeParam }).map((_, i) => (
            <div key={i} className="glass-panel border-cyber-border/40 h-[360px] p-4 flex flex-col justify-between animate-pulse">
              <div className="aspect-video w-full rounded bg-cyber-border/30 mb-4 animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-1/4 rounded bg-cyber-border/20" />
                <div className="h-5 w-3/4 rounded bg-cyber-border/20" />
                <div className="h-3 w-full rounded bg-cyber-border/20" />
                <div className="h-3 w-5/6 rounded bg-cyber-border/20" />
              </div>
              <div className="h-8 w-full rounded bg-cyber-border/20 mt-4" />
            </div>
          ))}
        </div>
      ) : productsError ? (
        <div className="flex flex-col items-center justify-center p-12 border border-cyber-rose/20 bg-cyber-rose/5 rounded-xl text-center">
          <AlertCircle size={40} className="text-cyber-rose mb-3 animate-bounce" />
          <h3 className="font-mono text-sm font-bold text-cyber-rose uppercase tracking-wider mb-1">
            Fetch Error
          </h3>
          <p className="text-xs text-cyber-mute">
            Could not communicate with dummyjson.com. Check network connectivity.
          </p>
        </div>
      ) : processedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 border border-cyber-border bg-cyber-card/10 rounded-xl text-center">
          <AlertCircle size={32} className="text-cyber-mute mb-2" />
          <h3 className="font-mono text-sm font-bold text-cyber-mute uppercase tracking-wider mb-1">
            No Products Found
          </h3>
          <p className="text-xs text-cyber-mute">
            Try adjusting search terms or category filter parameters.
          </p>
        </div>
      ) : viewParam === 'grid' ? (
        // Grid View
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginatedProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              isAdmin={isAdmin}
              onTogglePublish={handleTogglePublish}
            />
          ))}
        </div>
      ) : (
        // Table View
        <div className="glass-panel overflow-x-auto border-cyber-border bg-cyber-card/25 p-2 shadow-glow-cyan/5">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-cyber-border/60 font-mono text-[10px] uppercase text-cyber-mute tracking-wider">
                {columns.map((col) => {
                  if (!col.visible) return null;
                  
                  const isSortable = ['title', 'price', 'rating'].includes(col.id);
                  const isSorted = sortParam === col.id;

                  return (
                    <th key={col.id} className="py-3 px-4 font-bold select-none">
                      {isSortable ? (
                        <button
                          onClick={() => handleSortChange(col.id)}
                          className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                        >
                          <span>{col.label}</span>
                          {isSorted && (
                            <span className="text-cyber-cyan font-bold">
                              {orderParam === 'asc' ? ' ↑' : ' ↓'}
                            </span>
                          )}
                        </button>
                      ) : (
                        <span>{col.label}</span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((p) => (
                <ProductRow
                  key={p.id}
                  product={p}
                  isAdmin={isAdmin}
                  onTogglePublish={handleTogglePublish}
                  columns={columns}
                  updatedFields={updatedFields[p.id]}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination controls footer */}
      {processedProducts.length > 0 && (
        <Pagination
          currentPage={pageParam}
          pageSize={pageSizeParam}
          totalItems={processedProducts.length}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
};
