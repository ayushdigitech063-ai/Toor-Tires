'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Brand } from '@/lib/api/types';

const CARD_BG_IMAGES = [
  '/images/hero-bg.jpg',
  '/images/categories/winter-tyres.jpg',
  '/images/categories/truck-suv-tyres.jpg',
];

export function BrandCarousel3D({ brands }: { brands: Brand[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (brands.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % brands.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [brands.length]);

  if (!brands.length) return null;

  // Ensure at least 5 items so 1 center + 2 left + 2 right always render symmetrically
  const items = brands.length < 5 ? [...brands, ...brands] : brands;
  const total = items.length;

  return (
    <div className="relative py-2 select-none">
      {/* 3D Perspective Stage */}
      <div
        className="relative h-48 sm:h-52 flex items-center justify-center overflow-hidden"
        style={{ perspective: '1200px' }}
      >
        {items.map((brand, idx) => {
          // Shortest signed distance in circular array
          let offset = idx - (active % total);
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;

          const abs = Math.abs(offset);
          const isVisible = abs <= 2;
          const translateX = offset * 210;
          const translateZ = -abs * 110;
          const rotateY = offset * -18;
          const scale = Math.max(0.74, 1 - abs * 0.13);
          const opacity = isVisible ? Math.max(0.45, 1 - abs * 0.25) : 0;
          const zIndex = 20 - abs;

          return (
            <Link
              key={`${brand._id}-${idx}`}
              href={`/brands/${brand.slug}`}
              style={{
                transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
              className={`absolute w-48 sm:w-52 h-40 sm:h-44 overflow-hidden border rounded-2xl p-5 flex flex-col items-center justify-center text-center gap-2.5 transition-all duration-700 ease-out shadow-[0_18px_38px_-12px_rgba(0,0,0,0.28)] bg-[#111111] ${
                offset === 0
                  ? 'border-[#FFC400] shadow-[0_20px_40px_-12px_rgba(255,196,0,0.45)]'
                  : 'border-white/25 hover:border-[#FFC400]'
              }`}
            >
              {/* Tyre Background Image */}
              <img
                src={CARD_BG_IMAGES[idx % CARD_BG_IMAGES.length]}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-60"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/55 to-black/35" />

              {/* Partner Logo + Brand Name */}
              <div className="relative z-10 h-12 w-24 flex items-center justify-center">
                <img
                  src={brand.logo || `/logos/brands/${brand.slug}.svg`}
                  alt={`${brand.name} logo`}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="h-full w-full object-contain drop-shadow-md"
                />
              </div>
              <span className="relative z-10 font-extrabold text-sm sm:text-base text-white tracking-tight drop-shadow-sm">
                {brand.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
