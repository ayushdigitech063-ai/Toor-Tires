'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Category, PaginatedResponse, Product } from '@/lib/api/types';
import { loadFeaturedCategories, loadFeaturedProducts } from '@/lib/finderOptions';

interface TyreModel {
  name: string;
  badge?: string;
  tagline: string;
  images: string[];
  href: string;
}

interface BrandSeries {
  id: string;
  brand: string;
  title: string;
  subtitle: string;
  bannerImage: string;
  href: string;
  Tires: TyreModel[];
}

const BRAND_SERIES: BrandSeries[] = [
  {
    id: 'winter',
    brand: 'TOOR WINTER',
    title: 'i*cept Winter Series',
    subtitle: 'Engineered for deep snow, ice, and sub-zero Canadian highways.',
    bannerImage: '/images/categories/winter-tyres.jpg',
    href: '/winter-tyres',
    Tires: [
      {
        name: 'Winter i*cept evo3',
        badge: '3PMSF',
        tagline: 'Superior snow braking and wet-road stability',
        images: ['/images/categories/winter-tyres.jpg', '/images/hero-bg.jpg'],
        href: '/winter-tyres',
      },
      {
        name: 'Winter i*cept X',
        badge: 'SUV',
        tagline: 'Built for heavy SUVs in extreme winter conditions',
        images: ['/images/categories/winter-tyres.jpg', '/images/categories/truck-suv-tyres.jpg'],
        href: '/winter-tyres',
      },
      {
        name: 'Winter i*pike RS2',
        badge: 'STUDDABLE',
        tagline: 'Maximum ice grip for northern Canadian winters',
        images: ['/images/categories/winter-tyres.jpg', '/images/hero-bg.jpg'],
        href: '/winter-tyres',
      },
    ],
  },
  {
    id: 'all-weather',
    brand: 'TOOR ALL-WEATHER',
    title: 'Kinergy 4S2 Series',
    subtitle: 'One Tire for all four seasons with severe snow certification.',
    bannerImage: '/images/hero-bg.jpg',
    href: '/all-weather-tyres',
    Tires: [
      {
        name: 'Kinergy 4S2',
        badge: '4-SEASON',
        tagline: 'Balanced year-round performance without seasonal swaps',
        images: ['/images/hero-bg.jpg', '/images/categories/winter-tyres.jpg'],
        href: '/all-weather-tyres',
      },
      {
        name: 'Kinergy 4S2 X',
        badge: 'SUV',
        tagline: 'All-weather confidence for crossovers and SUVs',
        images: ['/images/hero-bg.jpg', '/images/categories/truck-suv-tyres.jpg'],
        href: '/all-weather-tyres',
      },
      {
        name: 'Kinergy PT',
        badge: 'TOURING',
        tagline: 'Long tread life and quiet highway comfort',
        images: ['/images/hero-bg.jpg', '/images/categories/winter-tyres.jpg'],
        href: '/all-season-tyres',
      },
    ],
  },
  {
    id: 'truck-suv',
    brand: 'TOOR COMMERCIAL',
    title: 'Dynapro Truck & SUV',
    subtitle: 'Heavy-duty durability and load capacity for pickups and fleets.',
    bannerImage: '/images/categories/truck-suv-tyres.jpg',
    href: '/truck-suv-tyres',
    Tires: [
      {
        name: 'Dynapro AT2 Xtreme',
        badge: 'ALL-TERRAIN',
        tagline: 'Aggressive off-road bite with quiet highway manners',
        images: ['/images/categories/truck-suv-tyres.jpg', '/images/hero-bg.jpg'],
        href: '/truck-suv-tyres',
      },
      {
        name: 'Dynapro HT',
        badge: 'HIGHWAY',
        tagline: 'High-mileage highway Tire for light trucks & vans',
        images: ['/images/categories/truck-suv-tyres.jpg', '/images/categories/winter-tyres.jpg'],
        href: '/truck-suv-tyres',
      },
      {
        name: 'SmartFlex 11R22.5',
        badge: 'COMMERCIAL',
        tagline: 'Direct factory import for commercial fleets',
        images: ['/images/categories/truck-suv-tyres.jpg', '/images/hero-bg.jpg'],
        href: '/truck-suv-tyres',
      },
    ],
  },
];

function TyreCardImageSlider({ images, alt }: { images: string[]; alt: string }) {
  const [imgIdx, setImgIdx] = useState(0);

  const prev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((p) => (p - 1 + images.length) % images.length);
  };

  const next = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((p) => (p + 1) % images.length);
  };

  return (
    <div className="relative h-48 bg-white overflow-hidden group/slider">
      <Image
        key={images[imgIdx]}
        src={images[imgIdx]}
        alt={alt}
        fill
        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
      />
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous Tire image"
            className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/55 text-white opacity-0 group-hover/slider:opacity-100 hover:bg-[#FFC400] hover:text-[#111111] transition-all cursor-pointer z-10"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next Tire image"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/55 text-white opacity-0 group-hover/slider:opacity-100 hover:bg-[#FFC400] hover:text-[#111111] transition-all cursor-pointer z-10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setImgIdx(i);
                }}
                aria-label={`Image ${i + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === imgIdx ? 'w-4 bg-[#FFC400]' : 'w-1.5 bg-white/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function BrandCatalogueShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [seriesList, setSeriesList] = useState<BrandSeries[]>(BRAND_SERIES);

  useEffect(() => {
    Promise.all([
      apiRequest<{ success: boolean; data: Category[] }>(API_ENDPOINTS.CATEGORIES),
      apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, { params: { limit: 50 } }),
    ])
      .then(([catsRes, prodsRes]) => {
        const cats = catsRes?.data || [];
        const prods = prodsRes?.data || [];
        const featuredCatIds = loadFeaturedCategories();
        const featuredProdIds = loadFeaturedProducts();

        const selectedCats =
          featuredCatIds.length > 0
            ? cats.filter((c) => featuredCatIds.includes(c._id))
            : cats;

        const dynamic: BrandSeries[] = selectedCats
          .map((cat) => {
            const catProds = prods.filter((p) => {
              const cid = typeof p.category === 'string' ? p.category : p.category?._id;
              const sid = typeof p.subcategory === 'string' ? p.subcategory : p.subcategory?._id;
              return cid === cat._id || sid === cat._id;
            });
            const featuredInCat =
              featuredProdIds.length > 0
                ? catProds.filter((p) => featuredProdIds.includes(p._id))
                : catProds;
            const matching = featuredInCat.length > 0 ? featuredInCat : catProds;
            return {
              id: cat._id,
              brand: cat.name.toUpperCase(),
              title: cat.name,
              subtitle: cat.description || `Explore our ${cat.name} range built for Canadian roads.`,
              bannerImage: cat.image || matching[0]?.images?.[0] || '/images/hero-bg.jpg',
              href: `/${cat.slug}`,
              Tires: matching.slice(0, 3).map((p) => ({
                name: p.name,
                badge: p.badges?.[0] || p.size?.formatted || p.season.toUpperCase(),
                tagline: p.description || `${p.size?.formatted || ''} • ${p.season}`,
                images: p.images?.length ? p.images : ['/images/hero-bg.jpg'],
                href: `/products/${p.slug}`,
              })),
            };
          })
          .slice(0, 4);

        if (dynamic.length > 0) {
          setSeriesList(dynamic);
          setActiveIndex(0);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (seriesList.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % seriesList.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [seriesList.length]);

  const current = seriesList[activeIndex % seriesList.length];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + seriesList.length) % seriesList.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % seriesList.length);
  };

  return (
    <div className="space-y-8">
      {/* Top Series Selector Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {seriesList.map((series, idx) => (
          <button
            key={series.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              idx === activeIndex
                ? 'bg-[#111111] text-[#FFC400] shadow-sm'
                : 'bg-[#F5F6F8] text-[#111111] hover:bg-gray-200'
            }`}
          >
            {series.brand}
          </button>
        ))}
      </div>

      {/* Featured Brand Banner (Full Width Image Only, No Text Overlay) */}
      <div className="relative h-64 sm:h-80 lg:h-[420px] w-full rounded-2xl overflow-hidden bg-[#111111] shadow-lg group">
        <Image
          key={current.id}
          src={current.bannerImage}
          alt={current.title}
          fill
          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />

        {/* Left / Right Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous brand series"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-[#FFC400] hover:text-[#111111] transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next brand series"
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-[#FFC400] hover:text-[#111111] transition-colors cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Matching 3 Tires Grid Below Banner */}
      <div
        key={`Tires-${current.id}`}
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 animate-[fadeIn_0.45s_ease-out]"
      >
        {current.Tires.map((Tire) => (
          <Link
            key={Tire.name}
            href={Tire.href}
            className="group bg-[#F5F6F8] rounded-xl overflow-hidden border border-[#E5E7EB] hover:border-[#FFC400] hover:shadow-md transition-all flex flex-col"
          >
            <TyreCardImageSlider images={Tire.images} alt={Tire.name} />
            <div className="p-5 bg-white flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-heading italic text-lg font-extrabold text-[#111111] group-hover:text-[#FFC400] transition-colors">
                    {Tire.name}
                  </h4>
                  {Tire.badge && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#111111] text-[#FFC400]">
                      {Tire.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-[#666666]">{Tire.tagline}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#111111] group-hover:translate-x-1 transition-transform">
                View Details <ArrowRight className="h-3.5 w-3.5 text-[#FFC400]" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
