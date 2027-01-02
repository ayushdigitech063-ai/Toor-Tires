'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Snowflake,
  CloudSun,
  Sun,
  Truck,
  Wrench,
  ShieldCheck,
  Headphones,
  PackageCheck,
  Award,
  Star,
  Mail,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Brand, Category, PaginatedResponse, Product, Review, ServiceItem } from '@/lib/api/types';
import { loadFeaturedProducts } from '@/lib/finderOptions';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/products/ProductCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { HeroBanner } from '@/components/home/HeroBanner';
import { BrandCatalogueShowcase } from '@/components/home/BrandCatalogueShowcase';
import { BrandCarousel3D } from '@/components/home/BrandCarousel3D';
import { ServiceBookingModal } from '@/components/forms/ServiceBookingModal';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import type { HomeConfigData } from '@/components/admin/HomeCmsEditor';
import { Button } from '@/components/ui/Button';

const CATEGORY_CARDS = [
  {
    name: 'Winter Tires',
    href: '/winter-tyres',
    description: 'Engineered for deep snow, ice, and sub-zero Canadian winter roads.',
    icon: Snowflake,
    badge: '3PMSF Rated',
    image: '/images/categories/winter-tyres.jpg',
  },
  {
    name: 'All-Weather Tires',
    href: '/all-weather-tyres',
    description: 'Year-round versatility with severe snow certification for all seasons.',
    icon: CloudSun,
    badge: '4-Season',
    image: '/images/hero-bg.jpg',
  },
  {
    name: 'All-Season Tires',
    href: '/all-season-tyres',
    description: 'Quiet highway comfort, wet traction, and long tread life.',
    icon: Sun,
    badge: 'Touring',
    image: '/images/hero-bg.jpg',
  },
  {
    name: 'Truck & SUV Tires',
    href: '/truck-suv-tyres',
    description: 'Heavy-duty durability and load capacity for pickups and SUVs.',
    icon: Truck,
    badge: 'All-Terrain',
    image: '/images/categories/truck-suv-tyres.jpg',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Quality Products',
    description: 'Genuine Tires from trusted global manufacturers built for Canadian conditions.',
    icon: Award,
  },
  {
    title: 'Expert Support',
    description: 'Knowledgeable Tire specialists ready to help with fitment and sizing.',
    icon: Headphones,
  },
  {
    title: 'Reliable Shipping',
    description: 'Fast, tracked delivery across Canadian provinces straight to your door or installer.',
    icon: PackageCheck,
  },
  {
    title: 'Warranty Support',
    description: 'Manufacturer treadwear and workmanship warranties on eligible Tires.',
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [bookingService, setBookingService] = useState<string | null>(null);
  const [activeReel, setActiveReel] = useState<{ src: string; caption: string; link: string; isVideo: boolean; isInstagram: boolean } | null>(null);
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });

  const { data: productsRes, isLoading: productsLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () =>
      apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, {
        params: { featured: true, limit: 8 },
      }),
  });

  const { data: brandsRes } = useQuery({
    queryKey: ['brands'],
    queryFn: () => apiRequest<{ success: boolean; data: Brand[] }>(API_ENDPOINTS.BRANDS),
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ success: boolean; data: Category[] }>(API_ENDPOINTS.CATEGORIES),
  });

  const { data: servicesRes } = useQuery({
    queryKey: ['services'],
    queryFn: () => apiRequest<{ success: boolean; data: ServiceItem[] }>(API_ENDPOINTS.SERVICES),
  });

  const { data: reviewsRes } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => apiRequest<{ success: boolean; data: Review[] }>(API_ENDPOINTS.REVIEWS),
  });

  const { data: homeConfigRes } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest<{ success: boolean; data: HomeConfigData }>(API_ENDPOINTS.HOME_CONFIG),
  });
  const homeConfig = homeConfigRes?.data;

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus({ type: 'loading' });
    try {
      await apiRequest(API_ENDPOINTS.NEWSLETTER_SUBSCRIBE, {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      setNewsletterStatus({
        type: 'success',
        message: 'Subscribed! Thank you for joining TOOR TIRE Canada updates.',
      });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Subscription failed. Please try again.',
      });
    }
  };

  const featuredProducts = productsRes?.data || [];
  const brands = brandsRes?.data || [];
  const categories = categoriesRes?.data || [];
  const tickedProdIds = typeof window !== 'undefined' ? loadFeaturedProducts() : [];
  const bentoItems =
    tickedProdIds.length > 0
      ? featuredProducts
          .filter((p) => tickedProdIds.includes(p._id))
          .slice(0, 7)
          .map((p) => ({
            id: p._id,
            name: p.name,
            description: p.description || `${p.size?.formatted || ''} • ${p.season}`,
            image: p.images?.[0] || '/images/hero-bg.jpg',
            href: `/products/${p.slug}`,
          }))
      : categories
          .filter((c) => c.showInFrontend)
          .slice(0, 7)
          .map((c) => ({
            id: c._id,
            name: c.name,
            description: c.description || '',
            image: c.image || '/images/hero-bg.jpg',
            href: `/${c.slug}`,
          }));
  const services = servicesRes?.data || [];
  const reviews = reviewsRes?.data || [];

  return (
    <div>
      {/* C. Hero Banner */}
      <HeroBanner slides={homeConfig?.heroSlides} marquee={homeConfig?.marqueeItems} />

      {/* E2. Bento Showcase Grid ("Drive with confidence, no matter the condition.") */}
      <section className="py-10 bg-white">
        <ScrollReveal><Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 overflow-hidden">
            {/* Top-Left Black Statement Tile */}
            <ScrollReveal direction="left" delayMs={50} className="bg-[#080808] text-white p-7 sm:p-8 flex flex-col justify-between min-h-[220px] relative overflow-hidden group">
              <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[200%] transition-transform duration-1000 bg-linear-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg]" />
              <h2 className="font-heading text-2xl sm:text-3xl font-black leading-tight tracking-tight text-white">
                {homeConfig?.bentoStatement || (
                  <>
                    Drive with confidence, no matter the{' '}
                    <span className="text-[#FFC400]">condition.</span>
                  </>
                )}
              </h2>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FFC400] mt-4">
                TOOR TIRE Canada
              </span>
            </ScrollReveal>

            {bentoItems.map((cat, idx) => {
              const spanClass =
                idx === 1
                  ? 'min-h-[260px] lg:col-span-2 lg:row-span-2'
                  : idx === 2
                    ? 'min-h-[220px] sm:col-span-2'
                    : 'min-h-[210px]';
              return (
                <ScrollReveal
                  key={cat.id}
                  direction={idx === 1 ? 'right' : idx % 2 === 0 ? 'up' : 'left'}
                  delayMs={80 + idx * 50}
                  className={spanClass}
                >
                  <Link
                    href={cat.href}
                    className="relative h-full min-h-[210px] overflow-hidden group bg-[#111111] block"
                  >
                    <Image
                      src={cat.image || '/images/hero-bg.jpg'}
                      alt={cat.name}
                      fill
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[200%] transition-transform duration-1000 bg-linear-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg] z-10" />
                    <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute inset-x-5 bottom-5 text-white">
                      <h3 className={`font-heading italic font-black text-white ${idx === 1 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-xs text-gray-200 mt-0.5 line-clamp-2">{cat.description}</p>
                      )}
                      <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#FFC400] transition-colors">
                        Learn More
                        <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-white text-[#111111] group-hover:bg-[#FFC400]">
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </Container></ScrollReveal>
      </section>

      {/* F. Popular Tire Brands */}
      {brands.length > 0 && (
        <section className="py-14 bg-[#F5F6F8] border-y border-[#E5E7EB]">
          <ScrollReveal><Container>
            <SectionHeading
              title="Popular Tire Brands"
              align="center"
              className="mb-4"
            />
            <BrandCarousel3D brands={brands} />
          </Container></ScrollReveal>
        </section>
      )}

      {/* G. Featured Products */}
      <section className="relative overflow-hidden py-16 bg-[#F1F5F9]">
        <div className="pointer-events-none absolute -top-16 right-1/4 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
        <ScrollReveal><Container className="relative z-10">
          <div className="flex flex-col items-center text-center gap-3 mb-10">
            <SectionHeading
              eyebrow="Top Rated Inventory"
              title="Featured Tires"
              subtitle="Explore our top-selling tyres built for Canadian roads."
            />
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111111] hover:text-[#666666]"
            >
              Browse Full Catalogue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Interactive 3D Tire Catalogue Book */}
          <div>
            <BrandCatalogueShowcase />
          </div>
        </Container></ScrollReveal>
      </section>

      {/* H. Services Section */}
      <section className="relative overflow-hidden py-16 bg-[#F1F5F9] border-y border-[#E5E7EB]">
        {/* Ambient cool blue glow behind frosted glass cards */}
        <div className="pointer-events-none absolute -top-16 left-1/4 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -left-16 h-64 w-64 rounded-full bg-slate-300/35 blur-3xl" />
        <ScrollReveal><Container className="relative z-10">
          <div className="flex flex-col items-center text-center gap-3 mb-10">
            <SectionHeading
              eyebrow="Professional Care"
              title="Tire & Wheel Services"
              subtitle="Complete installation, balancing, alignment, and inspection services."
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111111] hover:text-[#666666]"
            >
              All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(services.length > 0
              ? services
              : [
                  {
                    _id: '1',
                    name: 'Tire Installation',
                    slug: 'Tire-installation',
                    shortDescription: 'Precision mounting, valve stem check, and torque-checked installation.',
                  },
                  {
                    _id: '2',
                    name: 'Wheel Balancing',
                    slug: 'wheel-balancing',
                    shortDescription: 'Computerized road-force balancing to eliminate vibration and extend tread life.',
                  },
                  {
                    _id: '3',
                    name: 'Wheel Alignment',
                    slug: 'wheel-alignment',
                    shortDescription: 'Four-wheel laser alignment for straight tracking and even Tire wear.',
                  },
                  {
                    _id: '4',
                    name: 'Tire Inspection',
                    slug: 'Tire-inspection',
                    shortDescription: 'Detailed tread depth, sidewall, and air pressure safety checks.',
                  },
                  {
                    _id: '5',
                    name: 'Tire Maintenance',
                    slug: 'Tire-maintenance',
                    shortDescription: 'Seasonal rotations, flat repairs, and TPMS sensor service.',
                  },
                ]
            ).map((service, index) => (
              <button
                key={service._id}
                type="button"
                onClick={() => setBookingService(service.name)}
                className="relative text-left bg-slate-900/55 backdrop-blur-xl border border-white/25 shadow-[0_18px_40px_-15px_rgba(15,23,42,0.35)] rounded-xl p-7 flex flex-col justify-between group hover:bg-slate-900/70 hover:border-[#FFC400]/60 hover:shadow-[0_22px_45px_-15px_rgba(15,23,42,0.5)] transition-all duration-200 overflow-hidden cursor-pointer"
              >
                <div className="absolute top-0 left-0 h-1 w-0 bg-[#FFC400] group-hover:w-full transition-all duration-300" />
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="h-12 w-12 rounded-xl bg-white/10 border border-white/15 text-[#FFC400] flex items-center justify-center group-hover:bg-[#FFC400] group-hover:text-[#111111] transition-colors">
                      <Wrench className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-extrabold text-white/50 group-hover:text-[#FFC400] transition-colors">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white">{service.name}</h3>
                  <p className="mt-2 text-sm text-gray-300 leading-relaxed">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/15 inline-flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-white">
                  <span>Book Service</span>
                  <ArrowRight className="h-4 w-4 text-[#FFC400] group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}

            {/* 6th Grid Slot: Direct Service Booking CTA */}
            <div className="bg-[#111111] text-white rounded-xl p-7 flex flex-col justify-between border border-[#111111]">
              <div>
                <span className="inline-block bg-[#FFC400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded mb-4">
                  Expert Technicians
                </span>
                <h3 className="text-xl font-extrabold text-white">
                  Need a Custom Service Appointment?
                </h3>
                <p className="mt-2 text-sm text-gray-300 leading-relaxed">
                  Schedule your seasonal changeover, alignment, or inspection with our team.
                </p>
              </div>
              <Link
                href="/services"
                className="btn-primary mt-6 w-full py-3 text-sm font-extrabold"
              >
                Explore All Services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Container></ScrollReveal>
      </section>

      {/* I. Why Choose TOOR TIRE */}
      <section className="relative overflow-hidden py-16 bg-[#F1F5F9]">
        <div className="pointer-events-none absolute -top-16 right-1/4 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
        <ScrollReveal><Container className="relative z-10">
          <SectionHeading
            eyebrow="The TOOR TIRE Advantage"
            title="Why Choose TOOR TIRE"
            subtitle="Built around quality, transparency, and reliable Canadian customer support."
            align="center"
            className="mb-12"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 rounded-xl bg-[#F5F6F8] border border-[#E5E7EB]">
                  <div className="h-11 w-11 rounded-lg bg-[#111111] text-[#FFC400] flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#111111]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#666666] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </Container></ScrollReveal>
      </section>

      {/* J. Customer Reviews */}
      {reviews.length > 0 && (
        <section className="py-16 bg-[#F5F6F8] border-y border-[#E5E7EB]">
          <ScrollReveal><Container>
            <SectionHeading
              eyebrow="Verified Feedback"
              title="What Canadian Drivers Say"
              align="center"
              className="mb-10"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((review) => (
                <div key={review._id} className="card-surface p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 mb-3">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < review.rating
                              ? 'fill-[#FFC400] text-[#FFC400]'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#111111] leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#666666]">
                    <span className="font-bold text-[#111111]">{review.customerName}</span>
                    <span>{new Date(review.createdAt).toLocaleDateString('en-CA')}</span>
                  </div>
                </div>
              ))}
            </div>
          </Container></ScrollReveal>
        </section>
      )}

      {/* K. Our Locations */}
      <section className="relative overflow-hidden py-16 bg-[#F1F5F9]">
        <div className="pointer-events-none absolute -top-16 right-1/4 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
        <ScrollReveal><Container className="relative z-10">
          <div className="flex flex-col items-center text-center gap-3 mb-10">
            <SectionHeading
              eyebrow="Canada-Wide Service"
              title="Our Locations"
              subtitle="Find TOOR TIRE hubs, local fitment support, and fast delivery across major Canadian cities."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { city: 'Toronto', province: 'Ontario', href: '/city/toronto', note: 'Same-day dispatch & GTA fitment partners' },
              { city: 'Vancouver', province: 'British Columbia', href: '/city/vancouver', note: 'All-weather & coastal winter Tire specialists' },
              { city: 'Calgary', province: 'Alberta', href: '/city/calgary', note: 'Heavy-duty truck, SUV & severe snow stock' },
              { city: 'Edmonton', province: 'Alberta', href: '/city/edmonton', note: 'Sub-zero winter & commercial fleet hub' },
              { city: 'Winnipeg', province: 'Manitoba', href: '/city/winnipeg', note: 'Studdable winter & prairie highway Tires' },
              { city: 'Montreal', province: 'Quebec', href: '/city/montreal', note: 'Law-compliant 3PMSF winter Tire selection' },
            ].map((loc) => (
              <Link
                key={loc.href}
                href={loc.href}
                className="group bg-slate-900/55 backdrop-blur-xl border border-white/25 hover:bg-slate-900/70 hover:border-[#FFC400]/60 shadow-[0_18px_40px_-15px_rgba(15,23,42,0.35)] rounded-xl p-6 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-10 w-10 rounded-lg bg-white/10 border border-white/15 text-[#FFC400] flex items-center justify-center group-hover:bg-[#FFC400] group-hover:text-[#111111] transition-colors">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-white/60">
                      {loc.province}
                    </span>
                  </div>
                  <h3 className="font-heading italic text-xl font-extrabold text-white group-hover:text-[#FFC400] transition-colors">
                    {loc.city}
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-200">{loc.note}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:translate-x-1 transition-transform">
                  Explore {loc.city} <ArrowRight className="h-3.5 w-3.5 text-[#FFC400]" />
                </span>
              </Link>
            ))}
          </div>
        </Container></ScrollReveal>
      </section>

      {/* K2. #ToorTires in Social Media */}
      <section className="pt-12 pb-0 bg-white">
        <ScrollReveal><Container className="mb-6">
          <h2 className="text-2xl sm:text-3xl tracking-tight">
            <span className="text-[#666666] font-normal">#ToorTires</span>{' '}
            <span className="text-[#111111] font-extrabold">in Social Media</span>
          </h2>
        </Container></ScrollReveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0">
          {(homeConfig?.socialPosts?.length
            ? homeConfig.socialPosts
            : [
                {
                  image: '/images/categories/winter-tyres.jpg',
                  caption: 'Control on both wet and snowy Canadian roads.',
                  platform: 'Instagram',
                  link: 'https://instagram.com',
                },
                {
                  image: '/images/hero-bg.jpg',
                  caption: 'All-Weather performance built for every season.',
                  platform: 'Instagram',
                  link: 'https://instagram.com',
                },
                {
                  image: '/images/categories/truck-suv-tyres.jpg',
                  caption: 'Commercial & Fleet 11R22.5 ready for dispatch.',
                  platform: 'LinkedIn',
                  link: 'https://linkedin.com',
                },
                {
                  image: '/images/categories/winter-tyres.jpg',
                  caption: '3PMSF Certified Winter Grip across Canada.',
                  platform: 'Instagram',
                  link: 'https://instagram.com',
                },
              ]
          ).map((post, idx) => {
            const isVideo =
              /\.(mp4|webm|mov)(\?|$)/i.test(post.image) || post.image.includes('/video/upload/');
            const igMatch = (post.link || post.image || '').match(/instagram\.com\/(reel|p)\/([^/?#]+)/i);
            const isInstagram = Boolean(igMatch);
            const modalSrc = isVideo
              ? post.image
              : igMatch
                ? `https://www.instagram.com/${igMatch[1]}/${igMatch[2]}/embed`
                : post.link || post.image;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isVideo || isInstagram) {
                    setActiveReel({
                      src: modalSrc,
                      caption: post.caption,
                      link: post.link || 'https://instagram.com',
                      isVideo,
                      isInstagram,
                    });
                  } else {
                    window.open(post.link || 'https://instagram.com', '_blank', 'noopener,noreferrer');
                  }
                }}
                className="relative aspect-square overflow-hidden group bg-[#111111] block w-full text-left cursor-pointer"
              >
                {isVideo ? (
                  <video
                    src={post.image}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <img
                    src={post.image || '/images/hero-bg.jpg'}
                    alt={post.caption}
                    onError={(e) => {
                      e.currentTarget.src = '/images/hero-bg.jpg';
                    }}
                    className="h-full w-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                  />
                )}
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="absolute top-3.5 right-3.5 p-2 rounded-full bg-black/45 backdrop-blur-xs text-white/95 group-hover:text-[#FFC400] transition-colors">
                {post.platform === 'LinkedIn' ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                ) : post.platform === 'Facebook' ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                ) : post.platform === 'TikTok' ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                )}
              </span>
              <div className="absolute inset-x-4 bottom-4 text-white translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-xs sm:text-sm font-semibold leading-snug drop-shadow-sm">
                  {post.caption}
                </p>
              </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* L. Newsletter Section */}
      <section className="py-14 bg-[#111111] text-white">
        <ScrollReveal><Container>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-[#FFC400] text-xs font-bold uppercase tracking-wider mb-2">
                <Mail className="h-4 w-4" />
                <span>Seasonal Tire Alerts</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Stay Ready for Every Canadian Season
              </h2>
              <p className="mt-1.5 text-sm text-gray-300">
                Get seasonal Tire change reminders and product updates delivered to your inbox.
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 min-w-[320px]"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="input-field bg-white text-[#111111] sm:w-72"
              />
              <Button
                type="submit"
                size="lg"
                isLoading={newsletterStatus.type === 'loading'}
              >
                Subscribe
              </Button>
            </form>
          </div>
          {newsletterStatus.message && (
            <p
              className={`mt-3 text-sm ${
                newsletterStatus.type === 'success' ? 'text-[#FFC400]' : 'text-red-400'
              }`}
            >
              {newsletterStatus.message}
            </p>
          )}
        </Container></ScrollReveal>
      </section>

      <ServiceBookingModal
        serviceName={bookingService}
        onClose={() => setBookingService(null)}
      />

      {/* Video / Instagram Reel Modal */}
      {activeReel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setActiveReel(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-[#111111] rounded-2xl overflow-hidden shadow-2xl border border-white/15">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <p className="text-xs font-bold text-white truncate pr-3">{activeReel.caption || 'Social Reel'}</p>
              <button
                type="button"
                onClick={() => setActiveReel(null)}
                className="text-white/70 hover:text-[#FFC400] text-sm font-bold cursor-pointer"
                aria-label="Close reel"
              >
                ✕
              </button>
            </div>
            <div className="bg-black flex items-center justify-center">
              {activeReel.isVideo ? (
                <video
                  src={activeReel.src}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[70vh] object-contain"
                />
              ) : (
                <iframe
                  src={activeReel.src}
                  title={activeReel.caption || 'Instagram Reel'}
                  className="w-full h-[520px] bg-white"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
            <div className="px-4 py-3 flex justify-end border-t border-white/10">
              <a
                href={activeReel.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#FFC400] hover:underline"
              >
                Open on Instagram →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
