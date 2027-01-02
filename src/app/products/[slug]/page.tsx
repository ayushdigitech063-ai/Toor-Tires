'use client';

import React, { Suspense, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart, Heart, Star, CheckCircle2, ShieldCheck, FileText } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { ApiResponse, Product } from '@/lib/api/types';
import { useStore } from '@/components/providers/Providers';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { QuotationModal } from '@/components/forms/QuotationModal';

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const initialSize = searchParams.get('size') || '';
  const slug = params?.slug || '';
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [quantity, setQuantity] = useState(4);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(initialSize);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiRequest<ApiResponse<Product>>(API_ENDPOINTS.PRODUCT_BY_SLUG(slug)),
    enabled: Boolean(slug),
  });

  if (isLoading) return <LoadingSpinner label="Loading tyre details..." />;
  if (isError || !data?.data) return <ErrorState onRetry={() => refetch()} />;

  const product = data.data;
  const brandName = typeof product.brand === 'string' ? product.brand : product.brand?.name || '';
  const wishlisted = isInWishlist(product._id);
  const variants = product.sizeVariants && product.sizeVariants.length > 0 ? product.sizeVariants : [];
  const activeSize = selectedSize || initialSize || variants[0]?.size || product.size.formatted;
  const activeVariant = variants.find((v) => v.size === activeSize) || variants[0];

  return (
    <div className="pt-28 sm:pt-32 pb-16 bg-white">
      <Container>
        <Breadcrumb
          items={[
            { label: 'Shop Tyres', href: '/shop' },
            { label: product.name },
          ]}
        />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-2xl overflow-hidden flex items-center justify-center aspect-4/3">
              <img
                src={product.images?.[activeImageIdx] || product.images?.[0] || '/images/hero-bg.jpg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {product.images.slice(0, 3).map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-4/3 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-[#FFC400]'
                        : 'border-[#E5E7EB] hover:border-[#111111]'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#111111] bg-[#FFC400] px-2.5 py-1 rounded">
                {brandName}
              </span>
              <h1 className="mt-3 text-3xl font-extrabold text-[#111111]">{product.name}</h1>
              {product.positions && product.positions.length > 0 && (
                <p className="mt-1 text-xs font-extrabold uppercase tracking-widest text-[#B91C1C]">
                  {product.positions.join(' / ')}
                </p>
              )}
              <p className="mt-1 text-sm font-mono text-[#666666]">
                Size: {activeSize} &middot; SKU: {product.sku}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variants.length > 0 ? (
                  variants.map((v) => (
                    <button
                      key={v.size}
                      type="button"
                      onClick={() => setSelectedSize(v.size)}
                      className={`px-3 py-1 rounded-md border-2 text-xs font-mono font-extrabold transition-colors cursor-pointer ${
                        activeSize === v.size
                          ? 'border-[#FFC400] bg-[#FFC400]/10 text-[#111111]'
                          : 'border-[#E5E7EB] bg-[#F5F6F8] text-[#666666] hover:border-[#111111]'
                      }`}
                    >
                      {v.size}
                    </button>
                  ))
                ) : (
                  <span className="px-3 py-1 rounded-md border-2 border-[#FFC400] bg-[#FFC400]/10 text-xs font-mono font-extrabold text-[#111111]">
                    {activeSize}
                  </span>
                )}
              </div>
              {product.intendedUse && (
                <div className="mt-3 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#7F1D1D] font-medium">
                  {product.intendedUse}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-[#FFC400] text-[#FFC400]" />
              <span className="font-bold text-[#111111]">
                {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
              </span>
              {product.reviewCount > 0 && (
                <span className="text-sm text-[#666666]">({product.reviewCount} reviews)</span>
              )}
            </div>

            <div className="pt-2">
              {product.priceCAD && product.priceCAD > 0 ? (
                <>
                  <div className="text-3xl font-extrabold text-[#111111]">
                    ${product.priceCAD.toFixed(2)}{' '}
                    <span className="text-sm font-semibold text-[#666666]">CAD / tyre</span>
                  </div>
                  {product.originalPriceCAD && product.originalPriceCAD > product.priceCAD && (
                    <div className="text-sm text-[#666666] line-through">
                      ${product.originalPriceCAD.toFixed(2)} CAD
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setQuoteOpen(true)}
                  className="text-xl font-extrabold text-[#111111] hover:text-[#D97706] underline underline-offset-4 cursor-pointer"
                >
                  Request for Price
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-[#E5E7EB]">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#B91C1C]">
                About This Tire
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-[#111111]">
                {brandName ? `${brandName} ${product.name}` : product.name}
              </h2>
              <p className="mt-2 text-sm text-[#666666] leading-relaxed">{product.description}</p>
            </div>

            {product.features && product.features.length > 0 && (
              <div className="space-y-2 pt-2">
                {product.features.map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB]"
                  >
                    <span className="font-mono text-sm font-black text-[#B91C1C]">
                      0{i + 1}
                    </span>
                    <span className="text-xs text-[#374151] leading-relaxed">{feat}</span>
                  </div>
                ))}
              </div>
            )}

            {variants.length > 0 && (
              <div className="pt-4 border-t border-[#E5E7EB] space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#B91C1C]">
                  Technical Specifications
                </p>
                <h3 className="text-base font-extrabold text-[#111111]">
                  Size &amp; Load Guide
                </h3>
                <div className="overflow-x-auto border border-[#E5E7EB] rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F6F8] text-[#666666] uppercase">
                      <tr>
                        <th className="px-3 py-2.5">Size</th>
                        <th className="px-3 py-2.5">Ply Rating</th>
                        <th className="px-3 py-2.5">Tread Depth</th>
                        <th className="px-3 py-2.5">Load Index</th>
                        <th className="px-3 py-2.5">Max Load</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {variants.map((v) => (
                        <tr
                          key={v.size}
                          onClick={() => setSelectedSize(v.size)}
                          className={`cursor-pointer transition-colors ${
                            activeVariant?.size === v.size
                              ? 'bg-[#FEF2F2] font-bold'
                              : 'hover:bg-[#F5F6F8]'
                          }`}
                        >
                          <td className="px-3 py-2.5 font-mono text-[#111111]">{v.size}</td>
                          <td className="px-3 py-2.5">{v.plyRating || '—'}</td>
                          <td className="px-3 py-2.5">{v.treadDepth || '—'}</td>
                          <td className="px-3 py-2.5">{v.loadIndex || '—'}</td>
                          <td className="px-3 py-2.5">{v.maxLoad || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Quantity & Cart */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="input-field w-24"
                aria-label="Quantity"
              >
                {[1, 2, 4, 6, 8].map((q) => (
                  <option key={q} value={q}>
                    Qty: {q}
                  </option>
                ))}
              </select>

              <Button
                size="lg"
                onClick={() => addToCart(product, quantity)}
                disabled={product.stock <= 0}
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={() => setQuoteOpen(true)}
              >
                <FileText className="h-5 w-5 text-[#FFC400]" />
                Get Quote
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle Wishlist"
              >
                <Heart
                  className={`h-5 w-5 ${wishlisted ? 'fill-[#FFC400] text-[#FFC400]' : ''}`}
                />
              </Button>
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 text-xs text-[#666666]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>{product.stock > 0 ? `In Stock (${product.stock})` : 'Check Availability'}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#FFC400]" />
                <span>Manufacturer Warranty</span>
              </div>
            </div>
          </div>
        </div>
      </Container>

      <QuotationModal
        product={quoteOpen ? product : null}
        onClose={() => setQuoteOpen(false)}
      />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading tyre details..." />}>
      <ProductDetailContent />
    </Suspense>
  );
}
