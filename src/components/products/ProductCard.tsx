import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { Star, ShieldAlert, ShieldCheck } from 'lucide-react';
import { use3DTilt } from '../../hooks/use3DTilt';

interface ProductCardProps {
  product: Product;
  isAdmin: boolean;
  onTogglePublish: (id: number, published: boolean) => void;
}

// memoized: prevents unnecessary card grid re-renders when parent states (e.g., sidebar collapse, search input change before debounce) update
export const ProductCard: React.FC<ProductCardProps> = React.memo(({ 
  product, 
  isAdmin, 
  onTogglePublish 
}) => {
  // Premium 4-degree tilt for responsive 3D hover interaction
  const tilt = use3DTilt(4, 1.015);

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(product.price);

  const getStockStatus = () => {
    if (product.stock === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-cyber-rose uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-cyber-rose animate-pulse"></span>
          OUT OF STOCK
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
        IN STOCK
      </span>
    );
  };

  return (
    <div
      ref={tilt.ref}
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="glass-panel hover:border-cyber-cyan/50 hover:shadow-glow-cyan overflow-hidden flex flex-col justify-between h-[360px] bg-cyber-card/50 transition-all border-cyber-border"
    >
      {/* Product Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-cyber-bg/50 border-b border-cyber-border flex items-center justify-center">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
        {/* Rating Floating Badge */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-mono text-cyber-amber border border-cyber-border/45">
          <Star size={9} fill="currentColor" />
          <span>{product.rating.toFixed(1)}</span>
        </div>

        {/* Admin Publish Badge */}
        {isAdmin && (
          <div className="absolute top-2.5 left-2.5">
            {product.published ? (
              <span className="flex items-center gap-1 rounded bg-cyber-cyan/95 px-1.5 py-0.5 font-mono text-[8px] font-bold text-cyber-bg border border-cyber-cyan/40">
                <ShieldCheck size={8} />
                PUBLISHED
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded bg-cyber-rose/95 px-1.5 py-0.5 font-mono text-[8px] font-bold text-white border border-cyber-rose/40 animate-pulse">
                <ShieldAlert size={8} />
                HIDDEN
              </span>
            )}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="font-mono text-[8px] text-cyber-cyan uppercase tracking-wider block mb-1">
            {product.category}
          </span>
          <h3 className="text-sm font-bold text-white line-clamp-1 hover:text-cyber-cyan transition-colors">
            <Link to={`/products/${product.id}`}>{product.title}</Link>
          </h3>
          <p className="text-xs text-cyber-mute line-clamp-2 mt-1.5 leading-normal">
            {product.description}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-bold text-cyber-text font-mono">
            {formattedPrice}
          </span>
          {getStockStatus()}
        </div>
      </div>

      {/* Action Footer */}
      <div className="border-t border-cyber-border/60 bg-cyber-bg/25 p-3 flex items-center justify-between">
        <Link
          to={`/products/${product.id}`}
          className="text-xs text-cyber-cyan hover:underline font-semibold font-mono"
        >
          inspect_specs.sh
        </Link>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[8px] text-cyber-mute uppercase">Pub:</span>
            <button
              onClick={() => onTogglePublish(product.id, !product.published)}
              className={`relative inline-flex h-4.5 w-8 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                product.published ? 'bg-cyber-cyan shadow-glow-cyan' : 'bg-cyber-border'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-cyber-bg shadow ring-0 transition duration-200 ease-in-out ${
                  product.published ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

ProductCard.displayName = 'ProductCard';
