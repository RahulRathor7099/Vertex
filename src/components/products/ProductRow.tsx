import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { Star, ShieldCheck, ShieldAlert, ArrowUpRight } from 'lucide-react';
import type { ColumnConfig } from './ColumnManager';

interface ProductRowProps {
  product: Product;
  isAdmin: boolean;
  onTogglePublish: (id: number, published: boolean) => void;
  columns: ColumnConfig[];
  updatedFields?: { stock: boolean; rating: boolean };
}

// memoized: prevents unnecessary table row updates on keystroke filtering and layout reflows in other parts of the dashboard
export const ProductRow: React.FC<ProductRowProps> = React.memo(({
  product,
  isAdmin,
  onTogglePublish,
  columns,
  updatedFields,
}) => {
  const [flashStock, setFlashStock] = useState(false);
  const [flashRating, setFlashRating] = useState(false);

  useEffect(() => {
    if (updatedFields?.stock) {
      setFlashStock(true);
      const t = setTimeout(() => setFlashStock(false), 1200);
      return () => clearTimeout(t);
    }
  }, [product.stock, updatedFields?.stock]);

  useEffect(() => {
    if (updatedFields?.rating) {
      setFlashRating(true);
      const t = setTimeout(() => setFlashRating(false), 1200);
      return () => clearTimeout(t);
    }
  }, [product.rating, updatedFields?.rating]);

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(product.price);

  const getStockStatus = () => {
    if (product.stock === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-cyber-rose uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-cyber-rose animate-pulse"></span>
          OUT
        </span>
      );
    }
    if (product.stock < 10) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-cyber-amber uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-cyber-amber"></span>
          LOW ({product.stock})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-cyber-emerald uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-cyber-emerald"></span>
        IN ({product.stock})
      </span>
    );
  };

  return (
    <tr className="border-b border-cyber-border/40 hover:bg-cyber-card/30 transition-colors group">
      {columns.map((col) => {
        if (!col.visible) return null;

        switch (col.id) {
          case 'thumbnail':
            return (
              <td key={col.id} className="py-3 px-4 first:rounded-l-xl">
                <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded bg-cyber-bg border border-cyber-border flex items-center justify-center">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-110"
                  />
                </div>
              </td>
            );

          case 'title':
            return (
              <td key={col.id} className="py-3 px-4 font-bold text-cyber-text text-sm">
                <div className="flex flex-col">
                  <Link
                    to={`/products/${product.id}`}
                    className="hover:text-cyber-cyan transition-colors"
                  >
                    {product.title}
                  </Link>
                  <span className="text-[9px] text-cyber-mute font-normal font-mono md:hidden">
                    {product.category}
                  </span>
                </div>
              </td>
            );

          case 'category':
            return (
              <td key={col.id} className="py-3 px-4 text-[10px] font-mono text-cyber-cyan uppercase tracking-wider">
                {product.category}
              </td>
            );

          case 'price':
            return (
              <td key={col.id} className="py-3 px-4 text-sm text-cyber-text font-bold font-mono">
                {formattedPrice}
              </td>
            );

          case 'stock':
            return (
              <td
                key={col.id}
                className={`py-3 px-4 text-sm transition-all duration-300 ${
                  flashStock ? 'bg-cyber-cyan/15 text-cyber-cyan font-bold scale-105 shadow-glow-cyan' : ''
                }`}
              >
                {getStockStatus()}
              </td>
            );

          case 'rating':
            return (
              <td
                key={col.id}
                className={`py-3 px-4 text-sm transition-all duration-300 ${
                  flashRating ? 'bg-cyber-violet/15 text-cyber-violet font-bold scale-105 shadow-glow-violet' : ''
                }`}
              >
                <div className="flex items-center gap-1">
                  <Star size={11} className="text-cyber-amber" fill="currentColor" />
                  <span className="text-[10px] text-cyber-text font-mono">
                    {product.rating.toFixed(2)}
                  </span>
                </div>
              </td>
            );

          case 'actions':
            return (
              <td key={col.id} className="py-3 px-4 text-right last:rounded-r-xl">
                <div className="flex items-center justify-end gap-3.5">
                  {/* Admin toggle */}
                  {isAdmin && (
                    <div className="flex items-center gap-1.5">
                      {product.published ? (
                        <span title="Published">
                          <ShieldCheck size={14} className="text-cyber-cyan" />
                        </span>
                      ) : (
                        <span title="Hidden">
                          <ShieldAlert size={14} className="text-cyber-rose animate-pulse" />
                        </span>
                      )}
                      <button
                        onClick={() => onTogglePublish(product.id, !product.published)}
                        className={`relative inline-flex h-4 w-7 flex-shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          product.published ? 'bg-cyber-cyan shadow-glow-cyan' : 'bg-cyber-border'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-cyber-bg transition duration-200 ease-in-out ${
                            product.published ? 'translate-x-3' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  )}

                  <Link
                    to={`/products/${product.id}`}
                    className="p-1 rounded text-cyber-mute hover:text-cyber-cyan hover:bg-cyber-card transition-all"
                    title="View details"
                  >
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </td>
            );

          default:
            return null;
        }
      })}
    </tr>
  );
});

ProductRow.displayName = 'ProductRow';
