'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Category } from '@/lib/api/types';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';

export function CategorySlugClient({ slug }: { slug: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ success: boolean; data: Category[] }>(API_ENDPOINTS.CATEGORIES),
  });

  if (isLoading) {
    return (
      <div className="py-16">
        <LoadingSpinner label="Loading category..." />
      </div>
    );
  }

  const category = (data?.data || []).find((c) => c.slug === slug);

  if (!category) {
    return (
      <div className="py-16 bg-white">
        <Container>
          <EmptyState
            title="No products found"
            description="No products are available in this category right now. Explore our full tyre catalogue instead."
            action={
              <Link href="/shop" className="btn-primary px-5 py-2.5 text-sm">
                Shop All Tyres
              </Link>
            }
          />
        </Container>
      </div>
    );
  }

  return (
    <ProductCatalogView
      title={category.name}
      description={category.description || `Browse genuine ${category.name} available at TOOR TIRE Canada.`}
      breadcrumbLabel={category.name}
      initialCategory={category._id}
    />
  );
}
