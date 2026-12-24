'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

interface CityItem {
  name: string;
  province: string;
  slug: string;
  phone: string;
  exactAddress?: string;
  note: string;
}

export default function CitiesPage() {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState<CityItem[]>([]);
  const [selected, setSelected] = useState<CityItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{
      success: boolean;
      data?: { locations?: Array<{ city: string; province: string; phone?: string; exactAddress?: string; note: string; href: string }> };
    }>(API_ENDPOINTS.HOME_CONFIG)
      .then((res) => {
        const locs = res?.data?.locations || [];
        const mapped: CityItem[] = locs.map((l) => ({
          name: l.city,
          province: l.province || 'Canada',
          slug: l.city.toLowerCase().trim().replace(/\s+/g, '-'),
          phone: l.phone || '(416) 555-0142',
          exactAddress: l.exactAddress || '',
          note: l.note || 'Local delivery & fitment support',
        }));
        setCities(mapped);
        if (mapped.length > 0) setSelected(mapped[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.province.toLowerCase().includes(query.toLowerCase())
  );

  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    selected
      ? selected.exactAddress || `${selected.name}, ${selected.province}, Canada`
      : 'Canada'
  )}&z=${selected?.exactAddress ? 15 : selected ? 11 : 4}&output=embed`;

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
                  const isActive = selected?.slug === city.slug;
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
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Phone className="h-3.5 w-3.5 text-[#FFC400]" />
                          {city.phone}
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              city.exactAddress || `${city.name}, ${city.province}, Canada`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className={`px-2 py-0.5 rounded font-bold border transition-colors ${
                              isActive
                                ? 'border-white/25 text-white hover:bg-white/10'
                                : 'border-[#E5E7EB] text-[#111111] hover:border-[#FFC400]'
                            }`}
                          >
                            Google Maps
                          </a>
                          <a
                            href={`https://maps.apple.com/?q=${encodeURIComponent(
                              city.exactAddress || `${city.name}, ${city.province}, Canada`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className={`px-2 py-0.5 rounded font-bold border transition-colors ${
                              isActive
                                ? 'border-white/25 text-white hover:bg-white/10'
                                : 'border-[#E5E7EB] text-[#111111] hover:border-[#FFC400]'
                            }`}
                          >
                            Apple Maps
                          </a>
                          <Link
                            href={`/city/${city.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 font-extrabold text-[#FFC400] hover:underline"
                          >
                            View Tires <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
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
                title={`Map of ${selected?.name || 'Canada'}`}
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
