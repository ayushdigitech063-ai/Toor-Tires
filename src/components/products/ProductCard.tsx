'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingCart, Star, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import type { Product } from '@/lib/api/types';
import { useStore } from '@/components/providers/Providers';
import { QuotationModal } from '@/components/forms/QuotationModal';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product.size?.formatted || '');
  const wishlisted = isInWishlist(product._id);
  const brandName = typeof product.brand === 'string' ? product.brand : product.brand?.name || '';
  const categoryName =
    typeof product.category === 'string' ? product.category : product.category?.name || product.season;
  const inStock = product.stock > 0;
  const detailHref = selectedSize
    ? `/products/${product.slug}?size=${encodeURIComponent(selectedSize)}`
    : `/products/${product.slug}`;
  const keyFeatures = (product.features || []).filter(Boolean).slice(0, 3);
  const hasSpecs = Boolean(
    product.specifications?.treadDepth ||
      product.specifications?.loadIndex ||
      product.specifications?.speedRating
  );

  return (
    <div className="card-surface flex flex-col overflow-hidden group">
      {/* Image */}
      <div className="relative bg-[#F5F6F8] aspect-4/3 flex items-center justify-center p-4 overflow-hidden">
        <Link href={`/products/${product.slug}`} className="w-full h-full flex items-center justify-center">
          <img
            src={product.images?.[0] || '/images/hero-bg.jpg'}
            alt={product.name}
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center shadow-sm hover:border-[#111111] transition-colors cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${wishlisted ? 'fill-[#FFC400] text-[#FFC400]' : 'text-[#666666]'}`}
          />
        </button>

        {/* Season Badge */}
        <span className="absolute top-3 left-3 bg-[#111111] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
          {categoryName}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="min-w-0">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#666666]">
              {brandName}
            </span>
            <Link
              href={detailHref}
              className="text-base font-extrabold text-[#111111] hover:text-[#666666] transition-colors line-clamp-1"
            >
              {product.name}
            </Link>
          </div>
          <Link
            href={detailHref}
            className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#B91C1C] hover:underline shrink-0 pt-1"
          >
            <span>Full Details</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {product.description && (
          <p className="text-xs text-[#666666] line-clamp-2 mt-0.5">{product.description}</p>
        )}

        {/* Key Features */}
        {keyFeatures.length > 0 && (
          <ul className="mt-2.5 space-y-1">
            {keyFeatures.map((feat, i) => (
              <li key={i} className="flex items-start gap-1.5 text-[11px] text-[#374151] leading-snug">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#B91C1C] shrink-0 mt-0.5" />
                <span className="line-clamp-2">{feat}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Selectable Size Pill */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {product.size?.formatted && (
            <button
              type="button"
              onClick={() => setSelectedSize(product.size.formatted)}
              className={`px-2.5 py-1 rounded border text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                selectedSize === product.size.formatted
                  ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                  : 'border-[#E5E7EB] bg-[#F5F6F8] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {product.size.formatted}
            </button>
          )}
        </div>

        {/* Mini Specs Row */}
        {hasSpecs && (
          <div className="mt-3 pt-2.5 border-t border-[#E5E7EB] grid grid-cols-3 gap-2 text-center">
            <div>
              <span className="block text-[9px] font-bold uppercase text-[#666666]">Tread</span>
              <span className="text-[11px] font-extrabold text-[#111111]">
                {product.specifications?.treadDepth || '—'}
              </span>
            </div>
            <div>
              <span className="block text-[9px] font-bold uppercase text-[#666666]">Load Index</span>
              <span className="text-[11px] font-extrabold text-[#111111]">
                {product.specifications?.loadIndex || '—'}
              </span>
            </div>
            <div>
              <span className="block text-[9px] font-bold uppercase text-[#666666]">Rating</span>
              <span className="text-[11px] font-extrabold text-[#111111]">
                {product.specifications?.speedRating || '—'}
              </span>
            </div>
          </div>
        )}

        {/* Rating & Stock */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-[#FFC400] text-[#FFC400]" />
            <span className="font-semibold text-[#111111]">
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            </span>
            {product.reviewCount > 0 && (
              <span className="text-[#666666]">({product.reviewCount})</span>
            )}
          </div>
          <div className="flex items-center gap-1 font-medium">
            {inStock ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                <span className="text-green-700">In Stock ({product.stock})</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                <span className="text-amber-700">Check Stock</span>
              </>
            )}
          </div>
        </div>

        {/* Price + Actions */}
        <div className="mt-auto pt-4 border-t border-[#E5E7EB] flex items-end justify-between gap-2">
          <div>
            {product.priceCAD && product.priceCAD > 0 ? (
              <>
                <div className="text-xl font-extrabold text-[#111111]">
                  ${product.priceCAD.toFixed(2)} <span className="text-xs font-semibold text-[#666666]">CAD</span>
                </div>
                {product.originalPriceCAD && product.originalPriceCAD > product.priceCAD && (
                  <div className="text-xs text-[#666666] line-through">
                    ${product.originalPriceCAD.toFixed(2)} CAD
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="text-sm font-extrabold text-[#111111] hover:text-[#D97706] underline underline-offset-2 cursor-pointer"
              >
                Request for Price
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setQuoteOpen(true)}
              className="px-3 py-2 text-xs font-semibold border border-[#E5E7EB] rounded-md hover:border-[#111111] transition-colors cursor-pointer"
            >
              Get Quote
            </button>
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              disabled={!inStock}
              className="btn-primary px-3 py-2 text-xs"
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>

      <QuotationModal
        product={quoteOpen ? product : null}
        onClose={() => setQuoteOpen(false)}
      />
    </div>
  );
}
