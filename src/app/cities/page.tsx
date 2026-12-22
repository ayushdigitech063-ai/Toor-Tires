'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Phone, Search } from 'lucide-react';
import { Container } from '@/components/ui/Container';

interface CityItem {
  name: string;
  province: string;
  slug: string;
  phone: string;
  note: string;
  lat: number;
  lng: number;
}

const CANADIAN_CITIES: CityItem[] = [
  {
    name: 'Toronto',
    province: 'Ontario',
    slug: 'toronto',
    phone: '(416) 555-0142',
    note: 'Same-day dispatch & GTA fitment partners',
    lat: 43.6532,
    lng: -79.3832,
  },
  {
    name: 'Vancouver',
    province: 'British Columbia',
    slug: 'vancouver',
    phone: '(604) 555-0188',
    note: 'All-weather & coastal winter tyre specialists',
    lat: 49.2827,
    lng: -123.1207,
  },
  {
    name: 'Calgary',
    province: 'Alberta',
    slug: 'calgary',
    phone: '(403) 555-0165',
    note: 'Heavy-duty truck, SUV & severe snow stock',
    lat: 51.0447,
    lng: -114.0719,
  },
  {
    name: 'Edmonton',
    province: 'Alberta',
    slug: 'edmonton',
    phone: '(780) 555-0133',
    note: 'Sub-zero winter & commercial fleet hub',
    lat: 53.5461,
    lng: -113.4938,
  },
  {
    name: 'Winnipeg',
    province: 'Manitoba',
    slug: 'winnipeg',
    phone: '(204) 555-0174',
    note: 'Studdable winter & prairie highway tyres',
    lat: 49.8951,
    lng: -97.1384,
  },
  {
    name: 'Montreal',
    province: 'Quebec',
    slug: 'montreal',
    phone: '(514) 555-0191',
    note: 'Law-compliant 3PMSF winter tyre selection',
    lat: 45.5017,
    lng: -73.5673,
  },
  {
    name: 'Ottawa',
    province: 'Ontario',
    slug: 'ottawa',
    phone: '(613) 555-0129',
    note: 'Fast Ottawa Valley delivery & installation',
    lat: 45.4215,
    lng: -75.6972,
  },
];

export default function CitiesPage() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CityItem>(CANADIAN_CITIES[0]);

  const filtered = CANADIAN_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.province.toLowerCase().includes(query.toLowerCase())
  );

  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${selected.name}, ${selected.province}, Canada`
  )}&z=11&output=embed`;

  return (
    <div className="bg-white pt-28 sm:pt-32 pb-16">
      {/* Left Search + City List | Right Canada Map */}
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Search & Cities */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or province (e.g. Toronto, Alberta)..."
                className="input-field"
              />
            </div>

            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {filtered.length === 0 ? (
                <p className="text-sm text-[#666666] py-6 text-center bg-[#F5F6F8] rounded-xl">
                  No cities matched &ldquo;{query}&rdquo;.
                </p>
              ) : (
                filtered.map((city) => {
                  const isActive = selected.slug === city.slug;
                  return (
                    <div
                      key={city.slug}
                      onClick={() => setSelected(city)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#111111] text-white border-[#FFC400] shadow-md'
                          : 'bg-[#F5F6F8] text-[#111111] border-[#E5E7EB] hover:border-[#FFC400]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#FFC400] shrink-0" />
                          <h2 className="font-extrabold text-base">{city.name}</h2>
                        </div>
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider ${
                            isActive ? 'text-[#FFC400]' : 'text-[#666666]'
                          }`}
                        >
                          {city.province}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs ${
                          isActive ? 'text-gray-300' : 'text-[#666666]'
                        }`}
                      >
                        {city.note}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Phone className="h-3.5 w-3.5 text-[#FFC400]" />
                          {city.phone}
                        </span>
                        <Link
                          href={`/city/${city.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-extrabold text-[#FFC400] hover:underline"
                        >
                          View Tyres <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Side: Canada Map */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-lg bg-[#F5F6F8] h-[420px] sm:h-[580px] relative">
              <iframe
                title={`Map of ${selected.name}, Canada`}
                src={mapSrc}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
