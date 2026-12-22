'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Brand } from '@/lib/api/types';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

export default function BrandsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['brands'],
    queryFn: () => apiRequest<{ success: boolean; data: Brand[] }>(API_ENDPOINTS.BRANDS),
  });

  const brands = data?.data || [];

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Brands' }]} />
        <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold text-[#111111]">
          Popular Tyre Brands
        </h1>
        <p className="mt-2 text-base text-[#666666] max-w-2xl">
          Explore tyres from trusted global manufacturers available at TOOR TIRE Canada.
        </p>

        <div className="mt-8">
          {isLoading ? (
            <LoadingSpinner label="Loading brands..." />
          ) : brands.length === 0 ? (
            <EmptyState
              title="No brands loaded yet"
              description="Browse our full tyre catalogue or contact us for specific brand availability."
              action={
                <Link href="/shop" className="btn-primary px-5 py-2.5 text-sm">
                  Shop All Tyres
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brands.map((brand) => (
                <Link
                  key={brand._id}
                  href={`/brands/${brand.slug}`}
                  className="card-surface p-6 hover:border-[#FFC400]"
                >
                  <h2 className="text-xl font-extrabold text-[#111111]">{brand.name}</h2>
                  <p className="mt-2 text-sm text-[#666666]">{brand.description}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
