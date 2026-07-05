import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchProductById } from '../api/productsApi';
import { useAuth } from '../auth/AuthContext';
import { getPublishedState, setPublishedState } from '../utils/publishSim';
import { 
  ArrowLeft, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  ShieldAlert, 
  Tag, 
  Package, 
  Clock, 
  RefreshCcw, 
  User as UserIcon 
} from 'lucide-react';
import { use3DTilt } from '../hooks/use3DTilt';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const productId = Number(id);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId),
    enabled: !isNaN(productId),
  });

  const [localPublished, setLocalPublished] = useState<boolean>(true);
  
  useEffect(() => {
    if (product) {
      setLocalPublished(getPublishedState(product.id));
    }
  }, [product]);

  useEffect(() => {
    const handlePublishChange = (e: any) => {
      const { productId: updatedId, published } = e.detail;
      if (updatedId === productId) {
        setLocalPublished(published);
      }
    };
    window.addEventListener('vertex_publish_state_changed', handlePublishChange);
    return () => window.removeEventListener('vertex_publish_state_changed', handlePublishChange);
  }, [productId]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Gemini 4-degree tilt
  const imgTilt = use3DTilt(4, 1.015);

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyber-border border-t-cyber-cyan"></div>
          <span className="font-mono text-xs text-cyber-cyan tracking-wider animate-pulse font-semibold">RETRIEVING DATA...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-cyber-rose/25 bg-cyber-rose/5 rounded-xl max-w-lg mx-auto text-center mt-12">
        <ShieldAlert size={48} className="text-cyber-rose mb-4 animate-pulse" />
        <h2 className="font-mono text-base font-bold text-cyber-rose uppercase tracking-wider mb-2">Item Resolution Failed</h2>
        <p className="text-sm text-cyber-mute mb-6">
          The requested product ID does not exist in our database index.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="rounded-lg bg-cyber-border border border-cyber-border hover:border-cyber-cyan/40 px-4 py-2 text-xs font-semibold text-cyber-text transition-all cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  if (!isAdmin && !localPublished) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-cyber-rose/25 bg-cyber-rose/5 rounded-xl max-w-lg mx-auto text-center mt-12">
        <ShieldAlert size={48} className="text-cyber-rose mb-4 animate-bounce" />
        <h2 className="font-mono text-base font-bold text-cyber-rose uppercase tracking-wider mb-2">Access Denied [Code 403]</h2>
        <p className="text-sm text-cyber-mute mb-6">
          This record has been flagged as UNPUBLISHED and is restricted to administrators.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="rounded-lg bg-cyber-border border border-cyber-border hover:border-cyber-cyan/40 px-4 py-2 text-xs font-semibold text-cyber-text transition-all cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const handleTogglePublish = () => {
    const nextState = !localPublished;
    setLocalPublished(nextState);
    setPublishedState(product.id, nextState);
  };

  const handleNextImage = () => {
    if (product.images.length > 0) {
      setActiveImageIdx((prev) => (prev + 1) % product.images.length);
    }
  };

  const handlePrevImage = () => {
    if (product.images.length > 0) {
      setActiveImageIdx((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(product.price);

  const discountAmount = product.discountPercentage > 0
    ? (product.price * (product.discountPercentage / 100)).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Navigation header row */}
      <div className="flex items-center justify-between pb-4 border-b border-cyber-border/40">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-cyber-mute hover:text-cyber-cyan transition-colors font-mono"
        >
          <ArrowLeft size={14} />
          <span>inspect_catalog.sh</span>
        </button>

        {isAdmin && (
          <div className="flex items-center gap-3 bg-cyber-card/40 border border-cyber-border px-3 py-1.5 rounded-lg">
            <span className="font-mono text-[10px] text-cyber-mute uppercase tracking-wider">
              Simulation controls:
            </span>
            <div className="flex items-center gap-2">
              <span className={`font-mono text-[9px] font-bold ${localPublished ? 'text-cyber-cyan font-semibold' : 'text-cyber-rose animate-pulse'}`}>
                {localPublished ? 'PUBLISHED' : 'HIDDEN'}
              </span>
              <button
                onClick={handleTogglePublish}
                className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  localPublished ? 'bg-cyber-cyan shadow-glow-cyan' : 'bg-cyber-border'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-cyber-bg shadow ring-0 transition duration-200 ease-in-out ${
                    localPublished ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main product specs grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* Left column: 3D-tilting image carousel */}
        <div className="space-y-4">
          <div 
            ref={imgTilt.ref}
            style={imgTilt.style}
            onMouseMove={imgTilt.onMouseMove}
            onMouseLeave={imgTilt.onMouseLeave}
            className="glass-panel hover:shadow-glow-cyan border-cyber-border/60 relative aspect-square w-full overflow-hidden bg-cyber-bg/25 flex items-center justify-center p-6 group transition-all"
          >
            {product.images.length > 0 ? (
              <img
                src={product.images[activeImageIdx]}
                alt={`${product.title} image`}
                className="max-h-full max-w-full object-contain rounded-md select-none transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <span className="font-mono text-xs text-cyber-mute">NO IMAGE AVAILABLE</span>
            )}

            {/* Left/Right buttons */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-full border border-cyber-border bg-[#030712]/75 text-cyber-mute hover:text-white hover:border-cyber-cyan/50 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-full border border-cyber-border bg-[#030712]/75 text-cyber-mute hover:text-white hover:border-cyber-cyan/50 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails row */}
          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 max-w-full">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-16 w-16 flex-shrink-0 rounded-lg border bg-cyber-card/30 overflow-hidden p-1 transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? 'border-cyber-cyan shadow-glow-cyan scale-95'
                      : 'border-cyber-border hover:border-cyber-cyan/35'
                  }`}
                >
                  <img src={img} alt="thumbnail" className="h-full w-full object-contain rounded-md" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Spec sheet details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Link
                to={`/products?category=${product.category}`}
                className="inline-flex items-center gap-1 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyber-cyan hover:bg-cyber-cyan/20 transition-all"
              >
                <Tag size={10} />
                {product.category.toUpperCase()}
              </Link>

              {product.brand && (
                <span className="inline-flex items-center rounded-full bg-cyber-border px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyber-mute">
                  {product.brand}
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {product.title}
            </h1>
            
            {/* Star ratings */}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center text-cyber-amber">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                    className={i < Math.round(product.rating) ? 'text-cyber-amber' : 'text-cyber-border'}
                  />
                ))}
              </div>
              <span className="font-mono text-xs text-cyber-text font-bold">
                {product.rating.toFixed(2)}
              </span>
              <span className="text-xs text-cyber-mute">
                ({product.reviews.length} system reports)
              </span>
            </div>
          </div>

          {/* Pricing information */}
          <div className="glass-panel border-cyber-border bg-cyber-card/30 p-5 space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-white font-mono">{formattedPrice}</span>
              {product.discountPercentage > 0 && (
                <span className="text-sm text-cyber-rose font-mono font-semibold">
                  -{product.discountPercentage}% OFF
                </span>
              )}
            </div>
            
            {product.discountPercentage > 0 && (
              <span className="block text-xs font-mono text-cyber-mute">
                Est. discount savings: <span className="text-cyber-emerald font-semibold">${discountAmount}</span>
              </span>
            )}

            <div className="border-t border-cyber-border/40 pt-3 flex items-center justify-between">
              <span className="text-xs text-cyber-mute uppercase font-mono">Stock level:</span>
              <span className={`font-mono text-xs font-bold ${
                product.stock === 0 ? 'text-cyber-rose' : product.stock < 10 ? 'text-cyber-amber' : 'text-cyber-emerald'
              }`}>
                {product.stock === 0 ? 'UNAVAILABLE' : `${product.stock} UNITS REGISTERED`}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-mono text-[10px] text-cyber-mute uppercase tracking-widest">Item Description</h3>
            <p className="text-sm text-cyber-text leading-relaxed">{product.description}</p>
          </div>

          {/* Detailed specifications */}
          <div className="grid grid-cols-2 gap-4 border-t border-cyber-border/40 pt-4">
            <div className="flex items-start gap-2">
              <Package size={16} className="text-cyber-cyan mt-0.5" />
              <div>
                <span className="block text-[10px] text-cyber-mute font-mono uppercase">Dimensions (W×H×D)</span>
                <span className="text-xs text-cyber-text font-medium">
                  {product.dimensions.width} × {product.dimensions.height} × {product.dimensions.depth} cm
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock size={16} className="text-cyber-cyan mt-0.5" />
              <div>
                <span className="block text-[10px] text-cyber-mute font-mono uppercase">Warranty Period</span>
                <span className="text-xs text-cyber-text font-medium">{product.warrantyInformation}</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <RefreshCcw size={16} className="text-cyber-cyan mt-0.5" />
              <div>
                <span className="block text-[10px] text-cyber-mute font-mono uppercase">Return Policy</span>
                <span className="text-xs text-cyber-text font-medium">{product.returnPolicy}</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Package size={16} className="text-cyber-cyan mt-0.5" />
              <div>
                <span className="block text-[10px] text-cyber-mute font-mono uppercase">SKU Reference</span>
                <span className="text-xs text-cyber-text font-mono font-medium">{product.sku}</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Reviews list section */}
      <div className="border-t border-cyber-border/40 pt-6 space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight">System Operator Reviews</h2>
        
        {product.reviews.length === 0 ? (
          <p className="text-xs text-cyber-mute font-mono">No review telemetries filed for this item.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {product.reviews.map((rev, idx) => (
              <div key={idx} className="glass-panel border-cyber-border bg-cyber-card/20 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-xs text-cyber-text font-semibold">
                      <UserIcon size={12} className="text-cyber-cyan" />
                      {rev.reviewerName}
                    </span>
                    <span className="font-mono text-[9px] text-cyber-mute">
                      {new Date(rev.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-cyber-mute italic leading-normal">"{rev.comment}"</p>
                </div>
                
                <div className="flex items-center gap-0.5 text-cyber-amber mt-3.5 pt-2 border-t border-cyber-border/30">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      fill={i < rev.rating ? 'currentColor' : 'none'}
                      className={i < rev.rating ? 'text-cyber-amber' : 'text-cyber-border'}
                    />
                  ))}
                  <span className="text-[10px] font-mono font-bold text-white ml-1">{rev.rating}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
