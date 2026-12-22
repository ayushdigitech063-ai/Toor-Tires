'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Car, Pause, Play, Truck } from 'lucide-react';
import { Container } from '@/components/ui/Container';

interface HeroSlide {
  id: string;
  eyebrow: string;
  titleTop: string;
  titleBottom: string;
  subtitle?: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'performance',
    eyebrow: 'PRECISION ENGINEERED FOR CANADA',
    titleTop: 'DRIVE WITH',
    titleBottom: 'CONFIDENCE',
    subtitle:
      'High-performance tyres built for every season, every vehicle, and every Canadian road.',
    image: '/images/hero-bg.jpg',
    ctaLabel: 'Shop All Tires',
    ctaHref: '/shop',
  },
  {
    id: 'winter',
    eyebrow: '3PMSF SEVERE SNOW RATED',
    titleTop: 'MASTER THE',
    titleBottom: 'WINTER ROADS',
    subtitle:
      'Superior ice traction, deep-snow grip, and sub-zero rubber compounds you can trust.',
    image: '/images/categories/winter-tyres.jpg',
    ctaLabel: 'Explore Winter Tires',
    ctaHref: '/winter-tyres',
  },
  {
    id: 'truck',
    eyebrow: 'HEAVY-DUTY & ALL-TERRAIN',
    titleTop: 'BUILT FOR',
    titleBottom: 'TRUCK & SUV',
    subtitle:
      'Rugged sidewalls, high load capacity, and unstoppable stability on highway or trail.',
    image: '/images/categories/truck-suv-tyres.jpg',
    ctaLabel: 'Shop Truck & SUV',
    ctaHref: '/truck-suv-tyres',
  },
];

const MARQUEE_ITEMS = [
  'WANLI AUTHORIZED IMPORTER',
  '11R22.5 IN STOCK',
  '11R24.5 IN STOCK',
  'DIRECT FACTORY IMPORT',
  'FLEET & DEALER PRICING',
  'SHIPS ACROSS CANADA',
];

export function HeroBanner({
  slides,
  marquee,
}: {
  slides?: HeroSlide[];
  marquee?: string[];
} = {}) {
  const activeSlides = slides && slides.length > 0 ? slides : HERO_SLIDES;
  const activeMarquee = marquee && marquee.length > 0 ? marquee : MARQUEE_ITEMS;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [vehicleMode, setVehicleMode] = useState<'passenger' | 'truck'>('passenger');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPlaying, activeSlides.length]);

  return (
    <>
    <section className="relative bg-[#080808] text-white overflow-hidden min-h-[540px] sm:min-h-[580px] lg:min-h-[620px] flex flex-col justify-between">
      {/* Animated Video-Style Background Slides */}
      <div className="absolute inset-0">
        {activeSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10'
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.titleBottom}
                fill
                priority={idx === 0}
                className={`object-cover object-center transition-transform duration-[7000ms] ease-out ${
                  isActive && isPlaying ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-linear-to-r from-[#080808]/85 via-[#080808]/45 to-[#080808]/25 z-10" />
        <div className="absolute inset-0 bg-linear-to-t from-[#080808]/80 via-transparent to-[#080808]/30 z-10" />
      </div>

      {/* Hero Copy */}
      <Container className="relative z-20 pt-28 pb-8 sm:pt-32 sm:pb-10 lg:pt-36 lg:pb-12 my-auto">
        <div
          key={activeSlides[activeIndex]?.id || activeIndex}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="inline-flex items-center justify-center gap-3 mb-3 animate-[heroFadeUp_0.55s_ease-out_both]">
            <span className="h-[2px] w-6 bg-[#FFC400]" />
            <span className="text-[11px] sm:text-xs font-extrabold italic uppercase tracking-[0.16em] text-white">
              {activeSlides[activeIndex]?.eyebrow}
            </span>
            <span className="h-[2px] w-6 bg-[#FFC400]" />
          </div>

          <h1 className="font-heading italic text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[1.02] drop-shadow-md animate-[heroFadeUp_0.65s_ease-out_0.1s_both]">
            <span className="block text-white">{activeSlides[activeIndex]?.titleTop}</span>
            <span className="block text-[#FFC400]">{activeSlides[activeIndex]?.titleBottom}</span>
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 animate-[heroFadeUp_0.75s_ease-out_0.2s_both]">
            <Link
              href={activeSlides[activeIndex]?.ctaHref || '/shop'}
              className="btn-primary px-6 py-3 text-sm sm:text-base font-extrabold tracking-wide shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200"
            >
              {activeSlides[activeIndex]?.ctaLabel || 'Shop All Tires'}
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-bold rounded-md border border-white/35 bg-white/10 backdrop-blur-xs text-white hover:bg-white/20 hover:-translate-y-0.5 transition-all duration-200"
            >
              Our Story
            </Link>
          </div>
        </div>
      </Container>

      <style jsx>{`
        @keyframes heroFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes marqueeScroll {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>

      {/* Bottom Controls: Slide Indicators + Play/Pause + Floating Find Tires Pill */}
      <div className="relative z-20 pb-6 sm:pb-8">
        <Container className="flex flex-col items-center gap-4">
          {/* Carousel Dots & Play/Pause */}
          <div className="flex items-center gap-2.5">
            {activeSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex
                    ? 'w-7 bg-white'
                    : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause hero animation' : 'Play hero animation'}
              className="ml-1 p-1.5 rounded-full text-white/90 hover:text-[#FFC400] hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>
        </Container>
      </div>

      {/* Floating Sticky "Find Tires" Pill (scrolls with page) */}
      <div className="fixed bottom-5 left-4 sm:left-1/2 sm:-translate-x-1/2 z-40 w-auto bg-white text-[#111111] rounded-full p-1.5 pr-4 shadow-2xl border border-black/10 flex items-center gap-2.5 sm:gap-3 whitespace-nowrap">
        {/* Vehicle Type Toggle */}
        <div className="flex items-center bg-[#111111] rounded-full p-1 shrink-0">
          <button
            type="button"
            onClick={() => setVehicleMode('passenger')}
            aria-label="Passenger & SUV Tires"
            className={`p-2.5 sm:px-3.5 sm:py-2.5 rounded-full transition-colors cursor-pointer ${
              vehicleMode === 'passenger'
                ? 'bg-white/15 text-[#FFC400]'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <Car className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setVehicleMode('truck')}
            aria-label="Truck & Bus Tires"
            className={`p-2.5 sm:px-3.5 sm:py-2.5 rounded-full transition-colors cursor-pointer ${
              vehicleMode === 'truck'
                ? 'bg-white/15 text-[#FFC400]'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <Truck className="h-5 w-5" />
          </button>
        </div>

        {vehicleMode === 'passenger' ? (
          <Link
            href="/fitment"
            className="flex-1 flex items-center justify-between px-4 sm:px-5 py-1.5 text-left group"
          >
            <div>
              <span className="block text-[11px] text-gray-500 font-medium">Find Tires</span>
              <span className="block text-sm sm:text-base font-extrabold text-[#111111] group-hover:text-[#FFC400] transition-colors">
                By Tire Size
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-[#111111] group-hover:translate-x-1 transition-transform shrink-0" />
          </Link>
        ) : (
          <Link
            href="/truck-suv-tyres"
            className="flex-1 flex items-center justify-between px-4 sm:px-5 py-1.5 text-left group"
          >
            <div>
              <span className="block text-[11px] text-gray-500 font-medium">Find Tires</span>
              <span className="block text-sm sm:text-base font-extrabold text-[#111111] group-hover:text-[#FFC400] transition-colors">
                Truck &amp; SUV
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-[#111111] group-hover:translate-x-1 transition-transform shrink-0" />
          </Link>
        )}
      </div>
    </section>

    {/* Scrolling Marquee Ticker Bar */}
    <div className="bg-[#111111] text-white overflow-hidden border-y border-[#FFC400]/25 py-2.5 select-none">
      <div className="flex w-max animate-[marqueeScroll_28s_linear_infinite] hover:[animation-play-state:paused]">
        {[...activeMarquee, ...activeMarquee, ...activeMarquee, ...activeMarquee].map(
          (item, index) => (
            <div key={index} className="flex items-center shrink-0">
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] px-6 sm:px-8 whitespace-nowrap text-[#FFC400]">
                {item}
              </span>
              <span className="text-white/45 text-xs font-bold">//</span>
            </div>
          )
        )}
      </div>
    </div>
    </>
  );
}
