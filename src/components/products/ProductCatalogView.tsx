'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Category, PaginatedResponse, Product } from '@/lib/api/types';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ProductCard } from '@/components/products/ProductCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import Link from 'next/link';

interface ProductCatalogViewProps {
  title: string;
  description: string;
  breadcrumbLabel: string;
  initialSeason?: string;
  initialBrand?: string;
  initialCategory?: string;
  initialSearch?: string;
  initialWidth?: string;
  initialAspectRatio?: string;
  initialRimDiameter?: string;
  vehicleYear?: string;
  vehicleMake?: string;
  vehicleModel?: string;
}

export function ProductCatalogView({
  title,
  description,
  breadcrumbLabel,
  initialSeason = '',
  initialBrand = '',
  initialCategory = '',
  initialSearch = '',
  initialWidth = '',
  initialAspectRatio = '',
  initialRimDiameter = '',
  vehicleYear = '',
  vehicleMake = '',
  vehicleModel = '',
}: ProductCatalogViewProps) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('featured');
  const [season, setSeason] = useState(initialSeason);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ success: boolean; data: Category[] }>(API_ENDPOINTS.CATEGORIES),
  });
  const categories = categoriesRes?.data || [];

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      'products',
      page,
      sort,
      season,
      initialBrand,
      selectedCategory,
      search,
      initialWidth,
      initialAspectRatio,
      initialRimDiameter,
      vehicleYear,
      vehicleMake,
      vehicleModel,
    ],
    queryFn: () =>
      apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, {
        params: {
          page,
          limit: 12,
          sort,
          season: season || undefined,
          brand: initialBrand || undefined,
          category: selectedCategory || undefined,
          search: search || undefined,
          width: initialWidth || undefined,
          aspectRatio: initialAspectRatio || undefined,
          rimDiameter: initialRimDiameter || undefined,
          year: vehicleYear || undefined,
          make: vehicleMake || undefined,
          model: vehicleModel || undefined,
        },
      }),
  });

  const products = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="bg-white pb-12">
      {/* Centered Page Hero */}
      <div className="bg-[#111111] text-white pt-32 pb-12 sm:pt-36 mb-8 border-b border-neutral-800">
        <Container className="text-center">
          <div className="flex justify-center mb-4">
            <Breadcrumb items={[{ label: breadcrumbLabel }]} />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300 max-w-2xl mx-auto">
            {description}
          </p>
        </Container>
      </div>

      <Container>
        <div className="mb-8 space-y-4 border-b border-[#E5E7EB] pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-2 w-full sm:max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter by Tire name or size..."
                className="input-field"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="input-field w-full sm:w-auto text-sm"
              aria-label="Sort Tires"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {!initialSeason && !initialCategory && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('');
                  setSeason('');
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  !selectedCategory && !season
                    ? 'bg-[#111111] text-[#FFC400]'
                    : 'bg-[#F5F6F8] text-[#111111] hover:bg-gray-200'
                }`}
              >
                All Tires
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat._id);
                    setSeason('');
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategory === cat._id
                      ? 'bg-[#111111] text-[#FFC400]'
                      : 'bg-[#F5F6F8] text-[#111111] hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading Tires..." />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching Tires found"
            description="Try adjusting your filters or contact our specialists for custom fitment assistance."
            action={
              <Link href="/contact" className="btn-primary px-5 py-2.5 text-sm">
                Ask a Tire Specialist
              </Link>
            }
          />
        ) : (
          <>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 cursor-none"
              onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
              onMouseLeave={() => setCursorPos(null)}
            >
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Custom Louis Vuitton-style Tire Cursor */}
            {cursorPos && (
              <div
                className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
                style={{ left: cursorPos.x, top: cursorPos.y }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-md animate-[spin_6s_linear_infinite]"
                >
                  <circle cx="32" cy="32" r="28" stroke="#111111" strokeWidth="5" fill="white" fillOpacity="0.85" />
                  <circle cx="32" cy="32" r="19" stroke="#111111" strokeWidth="3.5" />
                  <circle cx="32" cy="32" r="8" stroke="#111111" strokeWidth="3.5" fill="#FFC400" />
                  <line x1="32" y1="13" x2="32" y2="24" stroke="#111111" strokeWidth="3" />
                  <line x1="32" y1="40" x2="32" y2="51" stroke="#111111" strokeWidth="3" />
                  <line x1="13" y1="32" x2="24" y2="32" stroke="#111111" strokeWidth="3" />
                  <line x1="40" y1="32" x2="51" y2="32" stroke="#111111" strokeWidth="3" />
                  <line x1="18.5" y1="18.5" x2="26.3" y2="26.3" stroke="#111111" strokeWidth="3" />
                  <line x1="37.7" y1="37.7" x2="45.5" y2="45.5" stroke="#111111" strokeWidth="3" />
                  <line x1="45.5" y1="18.5" x2="37.7" y2="26.3" stroke="#111111" strokeWidth="3" />
                  <line x1="26.3" y1="37.7" x2="18.5" y2="45.5" stroke="#111111" strokeWidth="3" />
                </svg>
              </div>
            )}
            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </Container>
    </div>
  );
}
