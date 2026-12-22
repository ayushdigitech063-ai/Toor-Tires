'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import HTMLFlipBook from 'react-pageflip';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ShoppingCart, BookOpen } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PaginatedResponse, Product } from '@/lib/api/types';
import { useStore } from '@/components/providers/Providers';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { QuotationModal } from '@/components/forms/QuotationModal';

const CATALOG_TABS = [
  { label: 'All Tyres', value: '' },
  { label: 'Winter Tyres', value: 'winter' },
  { label: 'All-Weather Tyres', value: 'all-weather' },
  { label: 'All-Season Tyres', value: 'all-season' },
  { label: 'Truck & SUV Tyres', value: 'truck-suv' },
];

const PREVIEW_TYRES_BY_CATEGORY: Array<{
  _id: string;
  name: string;
  slug: string;
  brand: string;
  season: 'winter' | 'all-weather' | 'all-season' | 'truck-suv';
  size: { width: number; aspectRatio: number; rimDiameter: number; formatted: string };
  priceCAD: number;
  images: string[];
}> = [
  {
    _id: 'prev-w1',
    name: 'Arctic Grip Ice & Snow',
    slug: 'arctic-grip-ice-snow',
    brand: 'TOOR WINTER',
    season: 'winter',
    size: { width: 225, aspectRatio: 65, rimDiameter: 17, formatted: '225/65R17' },
    priceCAD: 189.99,
    images: ['/images/categories/winter-tyres.jpg'],
  },
  {
    _id: 'prev-w2',
    name: 'Nordic Frost 3PMSF',
    slug: 'nordic-frost-3pmsf',
    brand: 'TOOR WINTER',
    season: 'winter',
    size: { width: 205, aspectRatio: 55, rimDiameter: 16, formatted: '205/55R16' },
    priceCAD: 164.99,
    images: ['/images/categories/winter-tyres.jpg'],
  },
  {
    _id: 'prev-aw1',
    name: 'All-Weather 365 Touring',
    slug: 'all-weather-365-touring',
    brand: 'TOOR ALL-WEATHER',
    season: 'all-weather',
    size: { width: 215, aspectRatio: 60, rimDiameter: 16, formatted: '215/60R16' },
    priceCAD: 174.99,
    images: ['/images/hero-bg.jpg'],
  },
  {
    _id: 'prev-as1',
    name: 'Highway Comfort AS',
    slug: 'highway-comfort-as',
    brand: 'TOOR ALL-SEASON',
    season: 'all-season',
    size: { width: 235, aspectRatio: 45, rimDiameter: 18, formatted: '235/45R18' },
    priceCAD: 179.99,
    images: ['/images/hero-bg.jpg'],
  },
  {
    _id: 'prev-t1',
    name: 'TrailMaster A/T Heavy Duty',
    slug: 'trailmaster-at-heavy-duty',
    brand: 'TOOR TRUCK & SUV',
    season: 'truck-suv',
    size: { width: 265, aspectRatio: 70, rimDiameter: 17, formatted: '265/70R17' },
    priceCAD: 249.99,
    images: ['/images/categories/truck-suv-tyres.jpg'],
  },
  {
    _id: 'prev-t2',
    name: 'Rugged Terrain SUV Pro',
    slug: 'rugged-terrain-suv-pro',
    brand: 'TOOR TRUCK & SUV',
    season: 'truck-suv',
    size: { width: 275, aspectRatio: 55, rimDiameter: 20, formatted: '275/55R20' },
    priceCAD: 279.99,
    images: ['/images/categories/truck-suv-tyres.jpg'],
  },
];

export function CatalogFlipBook() {
  const [selectedSeason, setSelectedSeason] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookRef = useRef<any>(null);
  const { addToCart } = useStore();

  const { data, isLoading } = useQuery({
    queryKey: ['catalog-flipbook', selectedSeason],
    queryFn: () =>
      apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, {
        params: {
          season: selectedSeason || undefined,
          limit: 10,
        },
      }),
  });

  const apiProducts = data?.data || [];
  const products =
    apiProducts.length > 0
      ? apiProducts
      : (PREVIEW_TYRES_BY_CATEGORY.filter(
          (p) => !selectedSeason || p.season === selectedSeason
        ) as unknown as Product[]);
  const activeTabLabel =
    CATALOG_TABS.find((t) => t.value === selectedSeason)?.label || 'All Tyres';

  return (
    <div className="space-y-8">
      {/* Category Selector Tabs above the book */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CATALOG_TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => {
              setSelectedSeason(tab.value);
              setCurrentPage(0);
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              selectedSeason === tab.value
                ? 'bg-[#FFC400] text-[#111111] shadow-sm'
                : 'bg-[#F5F6F8] text-[#666666] hover:text-[#111111] border border-[#E5E7EB]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner label="Opening tyre catalogue..." />
      ) : (
        <div key={selectedSeason || 'all'} className="flex flex-col items-center">
          <div
            className={`transition-all duration-300 overflow-hidden py-2 ${
              currentPage === 0 ? 'w-[360px]' : 'w-full max-w-[720px]'
            }`}
          >
            <div
              className={`transition-transform duration-300 ${
                currentPage === 0 ? '-translate-x-[360px]' : 'translate-x-0'
              }`}
            >
              <HTMLFlipBook
                ref={bookRef}
                width={360}
                height={460}
                size="fixed"
                minWidth={280}
                maxWidth={400}
                minHeight={380}
                maxHeight={480}
                showCover={true}
                mobileScrollSupport={true}
                className="shadow-2xl"
                style={{}}
                startPage={0}
                drawShadow={true}
                flippingTime={700}
                usePortrait={false}
                startZIndex={0}
                autoSize={false}
                maxShadowOpacity={0.35}
                clickEventForward={true}
                useMouseEvents={true}
                swipeDistance={30}
                showPageCorners={true}
                disableFlipByClick={false}
                onFlip={(e: { data: number }) => setCurrentPage(e.data)}
              >
              {/* Front Cover with TOOR TIRE Logo */}
              <div className="h-full bg-[#111111] text-white p-8 flex flex-col items-center justify-between border-4 border-[#FFC400] rounded-r-lg">
                <div className="w-full text-center pt-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFC400]">
                    Canada Tyre Catalogue
                  </span>
                </div>

                <div className="flex flex-col items-center text-center my-auto space-y-5">
                  <Image
                    src="/logos/toor-tire-logo.svg"
                    alt="TOOR TIRE"
                    width={220}
                    height={40}
                    className="h-10 w-auto"
                  />
                  <div className="h-0.5 w-16 bg-[#FFC400]" />
                  <h3 className="text-2xl font-extrabold tracking-tight text-white">
                    {activeTabLabel}
                  </h3>
                  <p className="text-xs text-gray-300 max-w-[220px]">
                    Flip through our {activeTabLabel.toLowerCase()} collection priced in CAD.
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFC400] pb-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Open Catalogue</span>
                </div>
              </div>

              {/* Product Pages */}
              {products.length > 0 ? (
                products.map((product) => {
                  const brandName =
                    typeof product.brand === 'string'
                      ? product.brand
                      : product.brand?.name || '';
                  return (
                    <div
                      key={product._id}
                      className="bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-[#666666] mb-2">
                          <span className="font-extrabold uppercase text-[#111111]">
                            {brandName}
                          </span>
                          <span className="font-mono bg-[#F5F6F8] px-2 py-0.5 rounded border border-[#E5E7EB]">
                            {product.size.formatted}
                          </span>
                        </div>

                        <div className="h-40 bg-[#F5F6F8] rounded-lg flex items-center justify-center p-3 mb-4">
                          <img
                            src={product.images?.[0] || '/images/hero-bg.jpg'}
                            alt={product.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>

                        <h4 className="text-base font-extrabold text-[#111111] line-clamp-2">
                          {product.name}
                        </h4>
                        <p className="mt-1 text-xl font-black text-[#111111]">
                          ${product.priceCAD.toFixed(2)}{' '}
                          <span className="text-xs font-semibold text-[#666666]">CAD</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-[#E5E7EB]">
                        <button
                          type="button"
                          onClick={() => setQuoteProduct(product)}
                          className="flex-1 text-center py-2 text-xs font-bold border border-[#E5E7EB] rounded-md hover:border-[#111111] cursor-pointer"
                        >
                          Get Quote
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          className="btn-primary flex-1 py-2 text-xs"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Add
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] p-8 flex flex-col items-center justify-center text-center">
                  <Image
                    src="/logos/toor-tire-logo.svg"
                    alt="TOOR TIRE"
                    width={160}
                    height={30}
                    className="h-7 w-auto mb-4"
                  />
                  <h4 className="text-base font-extrabold text-[#111111]">
                    {activeTabLabel} Catalogue
                  </h4>
                  <p className="mt-2 text-xs text-[#666666]">
                    No tyres loaded in this category yet. Contact our team for live stock &amp; pricing.
                  </p>
                  <Link href="/contact" className="btn-primary px-4 py-2 text-xs mt-4">
                    Request Quote
                  </Link>
                </div>
              )}

              {/* Back Cover */}
              <div className="bg-[#080808] text-white p-8 flex flex-col items-center justify-center text-center border-4 border-[#FFC400] rounded-l-lg">
                <Image
                  src="/logos/toor-tire-logo.svg"
                  alt="TOOR TIRE"
                  width={180}
                  height={32}
                  className="h-8 w-auto mb-4"
                />
                <p className="text-sm font-bold text-[#FFC400]">Need Custom Fitment?</p>
                <p className="mt-1 text-xs text-gray-300 max-w-[200px]">
                  Browse our full online shop or speak with a Canadian tyre specialist.
                </p>
                <Link href="/shop" className="btn-primary px-5 py-2.5 text-xs mt-5">
                  Open Full Shop
                </Link>
              </div>
              </HTMLFlipBook>
            </div>
          </div>
        </div>
      )}

      <QuotationModal
        product={quoteProduct}
        onClose={() => setQuoteProduct(null)}
      />
    </div>
  );
}
