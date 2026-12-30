'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PaginatedResponse, Product } from '@/lib/api/types';
import { Container } from '@/components/ui/Container';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { DEFAULT_APPLICATIONS, DEFAULT_POSITIONS, loadApplications, loadPositions } from '@/lib/finderOptions';

const DEFAULT_WIDTHS = ['195', '205', '215', '225', '235', '245', '255', '265', '275', '285', '295', '315'];
const DEFAULT_RIMS = ['15', '16', '17', '18', '19', '20', '22', '22.5', '24.5'];

export function HankookTireFinder({
  initialWidth = '',
  initialRimDiameter = '',
}: {
  initialWidth?: string;
  initialRimDiameter?: string;
}) {
  const [vehicleType, setVehicleType] = useState<'' | 'passenger-suv' | 'truck-bus'>('');
  const [application, setApplication] = useState<string>('');
  const [position, setPosition] = useState<string>('');
  const [width, setWidth] = useState<string>(initialWidth);
  const [rimDiameter, setRimDiameter] = useState<string>(initialRimDiameter);
  const [applications, setApplications] = useState<string[]>(DEFAULT_APPLICATIONS);
  const [positions, setPositions] = useState<string[]>(DEFAULT_POSITIONS);

  React.useEffect(() => {
    setApplications(loadApplications());
    setPositions(loadPositions());
  }, []);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = { limit: 50 };
    if (vehicleType) params.vehicleType = vehicleType;
    if (application) params.application = application;
    if (position && position !== 'All') params.position = position;
    if (width) params.width = width;
    if (rimDiameter) params.rimDiameter = rimDiameter;
    return params;
  }, [vehicleType, application, position, width, rimDiameter]);

  const { data, isLoading } = useQuery({
    queryKey: ['hankook-finder', queryParams],
    queryFn: () =>
      apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, {
        params: queryParams,
      }),
  });

  const products = data?.data || [];
  const hasFilters = Boolean(application || position || width || rimDiameter);

  const clearFilters = () => {
    setApplication('');
    setPosition('');
    setWidth('');
    setRimDiameter('');
  };

  return (
    <section className="py-10 bg-white border-b border-[#E5E7EB]">
      <Container>
        {/* Top Vehicle Type Tabs */}
        <div className="flex items-center justify-center gap-6 sm:gap-10 pb-8 border-b border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => {
              setVehicleType('');
              clearFilters();
            }}
            className={`text-base sm:text-lg font-extrabold pb-2 border-b-2 transition-colors cursor-pointer ${
              vehicleType === ''
                ? 'text-[#111111] border-[#111111]'
                : 'text-[#9CA3AF] border-transparent hover:text-[#111111]'
            }`}
          >
            All Tyres
          </button>
          <button
            type="button"
            onClick={() => {
              setVehicleType('passenger-suv');
              clearFilters();
            }}
            className={`text-base sm:text-lg font-extrabold pb-2 border-b-2 transition-colors cursor-pointer ${
              vehicleType === 'passenger-suv'
                ? 'text-[#111111] border-[#111111]'
                : 'text-[#9CA3AF] border-transparent hover:text-[#111111]'
            }`}
          >
            Passenger Cars &amp; SUVs
          </button>
          <button
            type="button"
            onClick={() => {
              setVehicleType('truck-bus');
              clearFilters();
            }}
            className={`text-base sm:text-lg font-extrabold pb-2 border-b-2 transition-colors cursor-pointer ${
              vehicleType === 'truck-bus'
                ? 'text-[#111111] border-[#111111]'
                : 'text-[#9CA3AF] border-transparent hover:text-[#111111]'
            }`}
          >
            Truck &amp; Bus
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Panel: 3-Step Filters */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:border-r lg:border-[#E5E7EB] lg:pr-8">
            {/* Step 1: Select Application */}
            <div>
              <h3 className="text-sm font-bold text-[#111111] mb-3">
                1 Select Application
              </h3>
              <div className="space-y-2.5">
                {applications.map((app) => {
                  const active = application === app;
                  return (
                    <button
                      key={app}
                      type="button"
                      onClick={() => setApplication(active ? '' : app)}
                      className={`w-full text-left px-4 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-[#FFC400]'
                          : 'bg-[#F3F4F6] text-[#111111] hover:bg-[#E5E7EB]'
                      }`}
                    >
                      {app}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 & 3: Position + Tire Size */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-[#111111] mb-3">
                  2 Select Position <span className="text-red-500">*</span>
                </h3>
                <div className="space-y-2.5">
                  {positions.map((pos) => {
                    const active = position === pos;
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setPosition(active ? '' : pos)}
                        className={`w-full text-left px-4 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-[#FFC400]'
                            : 'bg-[#F3F4F6] text-[#111111] hover:bg-[#E5E7EB]'
                        }`}
                      >
                        {pos}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#111111] mb-3">
                  3 Select Tire Size
                </h3>
                <div className="space-y-2.5">
                  <select
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    aria-label="Width"
                    className="w-full px-4 py-2.5 rounded-full bg-[#F3F4F6] text-sm font-semibold text-[#111111] border border-transparent focus:border-[#111111] focus:outline-none cursor-pointer"
                  >
                    <option value="">Width *</option>
                    {DEFAULT_WIDTHS.map((w) => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                  <select
                    value={rimDiameter}
                    onChange={(e) => setRimDiameter(e.target.value)}
                    aria-label="Rim Size"
                    className="w-full px-4 py-2.5 rounded-full bg-[#F3F4F6] text-sm font-semibold text-[#111111] border border-transparent focus:border-[#111111] focus:outline-none cursor-pointer"
                  >
                    <option value="">Rim Size *</option>
                    {DEFAULT_RIMS.map((r) => (
                      <option key={r} value={r}>{r}&quot;</option>
                    ))}
                  </select>
                </div>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#666666] hover:text-[#111111] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Right Panel: Matching Tires */}
          <div className="lg:col-span-7">
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              <span className="text-[#9CA3AF]">Find the Right Tires</span>
              <br />
              <span className="text-[#111111]">for Your Vehicle</span>
            </h2>

            <div className="mt-6">
              {isLoading ? (
                <LoadingSpinner label="Finding matching tyres..." />
              ) : products.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-8 text-center">
                  <p className="text-sm font-bold text-[#111111]">
                    No tyres match your selected filters yet.
                  </p>
                  <p className="text-xs text-[#666666] mt-1">
                    Try clearing a filter or switching the vehicle type tab above.
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 btn-primary px-4 py-2 text-xs"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {products.map((product) => {
                    const tags = [
                      ...(product.applications || []),
                      ...(product.positions || []),
                      ...(product.badges || []),
                    ].slice(0, 4);

                    return (
                      <Link
                        key={product._id}
                        href={`/products/${product.slug}`}
                        className="group block"
                      >
                        <div className="aspect-square bg-[#F5F6F8] rounded-xl overflow-hidden flex items-center justify-center p-4 border border-[#E5E7EB] group-hover:border-[#FFC400] transition-colors">
                          <img
                            src={product.images?.[0] || '/images/categories/winter-tyres.jpg'}
                            alt={product.name}
                            className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <h3 className="mt-3 text-base font-extrabold italic text-[#111111] group-hover:text-[#D97706] transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#666666] mt-0.5 line-clamp-2">
                          {product.description || `${product.size?.formatted || ''} • ${product.season}`}
                        </p>
                        {tags.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {tags.map((tag, i) => (
                              <span
                                key={`${tag}-${i}`}
                                className="px-2.5 py-0.5 rounded-full border border-[#D1D5DB] text-[11px] font-semibold text-[#374151]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
