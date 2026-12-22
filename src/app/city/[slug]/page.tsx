import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function formatCityName(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const city = formatCityName(slug);
  return {
    title: `Tyres in ${city}, Canada | Winter, All-Weather & SUV Tyres`,
    description: `Shop premium winter, all-weather, all-season, and truck & SUV tyres in ${city}, Canada. Fast delivery, expert fitment, and CAD pricing at TOOR TIRE.`,
    openGraph: {
      title: `TOOR TIRE ${city} | Premium Tyres in ${city}, Canada`,
      description: `Find the right tyres for your vehicle in ${city} with TOOR TIRE Canada.`,
    },
  };
}

async function CityContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const city = formatCityName(slug);

  return (
    <ProductCatalogView
      title={`Tyres in ${city}, Canada`}
      description={`Browse winter, all-weather, all-season, and truck & SUV tyres available for drivers in ${city}.`}
      breadcrumbLabel={city}
    />
  );
}

export default function CityTyresPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading city tyres..." />}>
      <CityContent params={params} />
    </Suspense>
  );
}
