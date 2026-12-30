import React, { Suspense } from 'react';
import { CategorySlugClient } from './CategorySlugClient';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

async function CategorySlugContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CategorySlugClient slug={slug} />;
}

export default function DynamicCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <LoadingSpinner label="Loading category..." />
        </div>
      }
    >
      <CategorySlugContent params={params} />
    </Suspense>
  );
}
