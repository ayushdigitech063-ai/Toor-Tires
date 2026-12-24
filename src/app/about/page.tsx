import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Award, ShieldCheck, Truck, Users } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

const MILESTONES = [
  {
    year: '2018',
    title: 'The Foundation in Canada',
    description:
      'TOOR TIRE started with a simple mission: bring reliable, high-performance Tires built for harsh Canadian winters and highways at honest prices.',
    badge: 'Founded',
  },
  {
    year: '2020',
    title: 'Direct Factory Imports & Commercial Fleet',
    description:
      'Expanded into commercial trucking with 11R22.5 and 11R24.5 radial Tires, becoming an authorized importer serving fleets and independent owner-operators.',
    badge: 'Fleet Growth',
  },
  {
    year: '2022',
    title: 'Coast-to-Coast Distribution',
    description:
      'Launched regional dispatch hubs across Toronto, Vancouver, Calgary, Edmonton, Winnipeg, and Montreal for fast Canada-wide delivery.',
    badge: 'National Reach',
  },
  {
    year: '2024',
    title: 'Digital Fitment & Online Store',
    description:
      'Introduced our online Tire catalogue and vehicle fitment tools, making it effortless for drivers to find Winter, All-Weather, and Truck Tires.',
    badge: 'Innovation',
  },
  {
    year: '2026',
    title: 'Trusted by Thousands of Drivers',
    description:
      'Continuing to lead with quality-tested global brands, expert fitment support, and dedicated service for every Canadian road.',
    badge: 'Today',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="relative bg-[#080808] text-white overflow-hidden pt-32 pb-20 sm:pt-36 sm:pb-24">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-bg.jpg"
            alt="TOOR TIRE Our Story"
            fill
            priority
            className="object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#080808] via-[#080808]/60 to-[#080808]/80" />
        </div>

        <Container className="relative z-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center gap-3 mb-3">
            <span className="h-[2px] w-7 bg-[#FFC400]" />
            <span className="text-xs sm:text-sm font-extrabold italic uppercase tracking-[0.18em] text-[#FFC400]">
              Our Story
            </span>
            <span className="h-[2px] w-7 bg-[#FFC400]" />
          </div>
          <h1 className="font-heading italic text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white">
            <span className="text-white">Built for</span>{' '}
            <span className="text-[#FFC400]">Canadian Roads</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-200 max-w-2xl mx-auto">
            From our first warehouse to serving drivers and commercial fleets across Canada,
            every milestone is driven by safety, quality, and trust.
          </p>
        </Container>
      </section>

      {/* Year-Wise Alternating Timeline */}
      <section className="py-16 sm:py-20 bg-[#F5F6F8]">
        <Container>
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FFC400]/20 text-[#111111] text-xs font-extrabold uppercase tracking-wider mb-3">
                Our Journey
              </span>
              <h2 className="font-heading italic text-3xl sm:text-4xl font-black uppercase text-[#111111]">
                Year-by-Year Milestones
              </h2>
            </div>

            <div className="relative max-w-4xl mx-auto">
              {/* Vertical Center Line */}
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-[#111111]/15 -translate-x-1/2" />

              <div className="space-y-8 md:space-y-12">
                {MILESTONES.map((item, idx) => {
                  const isLeft = idx % 2 === 0;
                  return (
                    <div
                      key={item.year}
                      className={`relative flex flex-col md:flex-row items-center ${
                        isLeft ? 'md:justify-start' : 'md:justify-end'
                      }`}
                    >
                      {/* Center Year Dot on Desktop */}
                      <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 h-11 w-11 rounded-full bg-[#111111] text-[#FFC400] border-4 border-white shadow-md items-center justify-center text-xs font-black z-10">
                        {item.year}
                      </div>

                      {/* Timeline Card */}
                      <div
                        className={`w-full md:w-[45%] bg-white border border-[#E5E7EB] hover:border-[#FFC400] rounded-xl p-6 shadow-sm hover:shadow-md transition-all ${
                          isLeft ? 'md:mr-auto' : 'md:ml-auto'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="md:hidden inline-flex items-center px-2.5 py-1 rounded bg-[#111111] text-[#FFC400] text-xs font-black">
                            {item.year}
                          </span>
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#FFC400]/20 text-[#111111]">
                            {item.badge}
                          </span>
                        </div>
                        <h3 className="font-heading italic text-xl font-extrabold text-[#111111]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#666666] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      {/* Core Values */}
      <section className="py-16 bg-white">
        <Container>
          <ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: Award, title: 'Quality First', desc: 'Genuine, safety-certified Tires for every season.' },
                { icon: Truck, title: 'Fast Shipping', desc: 'Reliable dispatch across all Canadian provinces.' },
                { icon: ShieldCheck, title: 'Warranty Backed', desc: 'Manufacturer treadwear and workmanship coverage.' },
                { icon: Users, title: 'Expert Support', desc: 'Dedicated fitment specialists ready to help.' },
              ].map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.title}
                    className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-6 text-center"
                  >
                    <div className="h-11 w-11 rounded-lg bg-[#111111] text-[#FFC400] flex items-center justify-center mx-auto mb-3">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-[#111111]">{val.title}</h3>
                    <p className="mt-1 text-sm text-[#666666]">{val.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/shop"
                className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-sm font-extrabold"
              >
                Explore Our Tires <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </div>
  );
}
