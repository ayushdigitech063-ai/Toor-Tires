'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/components/providers/Providers';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ProductCard } from '@/components/products/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Wishlist' }]} />
        <h1 className="mt-5 text-3xl font-extrabold text-[#111111]">Saved Tyres (Wishlist)</h1>

        <div className="mt-8">
          {wishlist.length === 0 ? (
            <EmptyState
              title="Your wishlist is empty"
              description="Save tyres you are comparing so you can easily find them later."
              action={
                <Link href="/shop" className="btn-primary px-6 py-3 text-sm">
                  Browse Tyres
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
