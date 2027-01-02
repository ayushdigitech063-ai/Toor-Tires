'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  Heart,
  ChevronDown,
  Menu,
  X,
  Phone,
  Truck,
  Globe,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/components/providers/Providers';
import { LeadCaptureForm } from '@/components/forms/LeadCaptureForm';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

const SHOP_DROPDOWN = [
  { label: 'Shop All Tyres', href: '/shop' },
  { label: 'Winter Tyres', href: '/winter-tyres' },
  { label: 'All-Weather Tyres', href: '/all-weather-tyres' },
  { label: 'All-Season Tyres', href: '/all-season-tyres' },
  { label: 'Truck & SUV Tyres', href: '/truck-suv-tyres' },
  { label: 'Shop by Brand', href: '/brands' },
];

const SERVICES_DROPDOWN = [
  { label: 'All Tire Services', href: '/services' },
  { label: 'Tyre Installation', href: '/services/tyre-installation' },
  { label: 'Wheel Balancing', href: '/services/wheel-balancing' },
  { label: 'Wheel Alignment', href: '/services/wheel-alignment' },
  { label: 'Tyre Inspection', href: '/services/tyre-inspection' },
  { label: 'Tyre Maintenance', href: '/services/tyre-maintenance' },
];

const CITY_DROPDOWN = [
  { label: 'Toronto', href: '/city/toronto', phone: '(416) 555-0142', tel: '+14165550142' },
  { label: 'Vancouver', href: '/city/vancouver', phone: '(604) 555-0188', tel: '+16045550188' },
  { label: 'Calgary', href: '/city/calgary', phone: '(403) 555-0165', tel: '+14035550165' },
  { label: 'Edmonton', href: '/city/edmonton', phone: '(780) 555-0133', tel: '+17805550133' },
  { label: 'Winnipeg', href: '/city/winnipeg', phone: '(204) 555-0174', tel: '+12045550174' },
  { label: 'Montreal', href: '/city/montreal', phone: '(514) 555-0191', tel: '+15145550191' },
  { label: 'Ottawa', href: '/city/ottawa', phone: '(613) 555-0129', tel: '+16135550129' },
];

const SEARCH_SUGGESTIONS = [
  { text: 'Winter Tyres', icon: '❄️' },
  { text: 'All-Weather Tyres', icon: '🌧️' },
  { text: 'Michelin Defender 2', icon: '🛞' },
  { text: '225/65R17', icon: '📏' },
  { text: 'Truck & SUV Tyres', icon: '🚙' },
  { text: 'Wheel Alignment', icon: '🔧' },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const isCitiesPage = pathname === '/cities';
  const { cartCount, wishlist, openCart } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [cities, setCities] = useState(CITY_DROPDOWN);
  const [selectedCity, setSelectedCity] = useState(CITY_DROPDOWN[0]);
  const [shopDropdown, setShopDropdown] = useState<
    Array<{ label: string; href: string; children?: Array<{ label: string; href: string }> }>
  >(SHOP_DROPDOWN);
  const [hoveredShopItem, setHoveredShopItem] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestionIdx, setSuggestionIdx] = useState(0);
  const [language, setLanguage] = useState<'EN' | 'FR'>('EN');
  const [mounted, setMounted] = useState(false);
  const [offerText, setOfferText] = useState('Canada-Wide Shipping Available');
  const [offerEnabled, setOfferEnabled] = useState(true);
  const [shippingText, setShippingText] = useState('Canada-Wide Shipping Available');
  const [supportText, setSupportText] = useState('Customer Support: Mon–Sat');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    apiRequest<{
      success: boolean;
      data?: {
        offerText?: string;
        offerEnabled?: boolean;
        shippingText?: string;
        supportText?: string;
        locations?: Array<{ city: string; href: string; phone?: string }>;
      };
    }>(
      API_ENDPOINTS.HOME_CONFIG
    )
      .then((res) => {
        if (typeof res?.data?.offerText === 'string') {
          setOfferText(res.data.offerText);
          try {
            localStorage.setItem('toortire_offer_text', res.data.offerText);
          } catch {}
        }
        if (typeof res?.data?.offerEnabled === 'boolean') {
          setOfferEnabled(res.data.offerEnabled);
          try {
            localStorage.setItem('toortire_offer_enabled', String(res.data.offerEnabled));
          } catch {}
        }
        if (typeof res?.data?.shippingText === 'string' && res.data.shippingText.trim()) {
          setShippingText(res.data.shippingText);
        }
        if (typeof res?.data?.supportText === 'string' && res.data.supportText.trim()) {
          setSupportText(res.data.supportText);
        }
        const locs = res?.data?.locations;
        if (Array.isArray(locs) && locs.length > 0) {
          const mapped = locs.map((l) => ({
            label: l.city,
            href: l.href || `/city/${l.city.toLowerCase().replace(/\s+/g, '-')}`,
            phone: l.phone || '(416) 555-0142',
            tel: (l.phone || '+14165550142').replace(/[^\d+]/g, ''),
          }));
          setCities(mapped);
          setSelectedCity(mapped[0]);
        }
      })
      .catch(() => {});
    apiRequest<{
      success: boolean;
      data?: Array<{ _id: string; name: string; slug: string; parentCategory?: string | { _id: string } | null }>;
    }>(API_ENDPOINTS.CATEGORIES)
      .then((res) => {
        const cats = res?.data;
        if (Array.isArray(cats) && cats.length > 0) {
          const getParentId = (p: string | { _id: string } | null | undefined) =>
            typeof p === 'string' ? p : p?._id || '';
          const parents = cats.filter((c) => !getParentId(c.parentCategory));
          const ordered: Array<{ label: string; href: string; children?: Array<{ label: string; href: string }> }> = [
            { label: 'Shop All Tyres', href: '/shop' },
          ];
          parents.forEach((parent) => {
            const subs = cats
              .filter((c) => getParentId(c.parentCategory) === parent._id)
              .map((sub) => ({ label: sub.name, href: `/${sub.slug}` }));
            ordered.push({
              label: parent.name,
              href: `/${parent.slug}`,
              children: subs.length > 0 ? subs : undefined,
            });
          });
          ordered.push({ label: 'Shop by Brand', href: '/brands' });
          setShopDropdown(ordered);
        }
      })
      .catch(() => {});
    try {
      const savedText = localStorage.getItem('toortire_offer_text');
      const savedEnabled = localStorage.getItem('toortire_offer_enabled');
      if (savedText) setOfferText(savedText);
      if (savedEnabled !== null) setOfferEnabled(savedEnabled === 'true');
    } catch {
      // Ignore storage errors
    }
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSuggestionIdx((prev) => (prev + 1) % SEARCH_SUGGESTIONS.length);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const isHomePage = pathname === '/';
  const isWhiteNav = !isHomePage || scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isWhiteNav
          ? 'bg-[#111111] text-white border-b border-white/10 shadow-lg'
          : 'bg-transparent text-white'
      }`}
    >
      {/* Announcement Bar */}
      {offerEnabled && (
        <div className="bg-[#111111] text-white text-xs">
          <div className="container-app flex items-center justify-between py-2 gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1 overflow-hidden">
              <span className="inline-flex items-center gap-1.5 font-medium shrink-0">
                <Truck className="h-3.5 w-3.5 text-[#FFC400] shrink-0" />
                <span>{shippingText}</span>
              </span>
              {offerText && offerText.trim() !== shippingText.trim() && (
                <div className="overflow-hidden whitespace-nowrap flex-1 min-w-0">
                  <span className="inline-block animate-marquee-ltr text-[#FFC400] font-semibold">
                    {offerText} &nbsp;&nbsp;&bull;&nbsp;&nbsp; {offerText} &nbsp;&nbsp;&bull;&nbsp;&nbsp; {offerText}
                  </span>
                </div>
              )}
              <span className="hidden md:inline-flex items-center gap-1.5 text-gray-300 shrink-0">
                <Phone className="h-3.5 w-3.5 text-[#FFC400] shrink-0" />
                <span>{supportText}</span>
              </span>
            </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-semibold text-[#FFC400]">CAD $</span>
            <span className="text-gray-600">|</span>
            <button
              type="button"
              onClick={() => setLanguage((prev) => (prev === 'EN' ? 'FR' : 'EN'))}
              className="inline-flex items-center gap-1 hover:text-[#FFC400] transition-colors cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{language}</span>
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Main Navigation */}
      <div className="container-app flex items-center justify-between h-18 py-3 gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0" aria-label="TOOR TIRE Home">
          <Image
            src="/logos/toor-tiress.png"
            alt="TOOR TIRE"
            width={400}
            height={70}
            priority
            className="h-9 sm:h-12 lg:h-14 w-auto max-w-[190px] sm:max-w-none object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-white">
          <Link href="/" className="hover:text-[#FFC400] transition-colors">
            Home
          </Link>

          {/* Shop Tires Dropdown */}
          <div
            className="relative group"
            onMouseLeave={() => setHoveredShopItem(null)}
          >
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 py-2 hover:text-[#FFC400] transition-colors"
            >
              <span>Shop Tires</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </Link>
            <div className="absolute left-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
              <div className="flex items-start">
                <div className="w-60 max-h-[70vh] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-white border border-[#E5E7EB] rounded-lg shadow-lg py-2">
                  {shopDropdown.map((item) => {
                    const hasSubs = Boolean(item.children && item.children.length > 0);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => setHoveredShopItem(hasSubs ? item.href : null)}
                        className={`flex items-center justify-between px-4 py-2 text-sm font-medium text-[#111111] hover:bg-[#F5F6F8] ${
                          hoveredShopItem === item.href ? 'bg-[#F5F6F8]' : ''
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        {hasSubs && <ChevronRight className="h-3.5 w-3.5 text-[#666666] shrink-0" />}
                      </Link>
                    );
                  })}
                </div>
                {(() => {
                  const activeParent = shopDropdown.find((i) => i.href === hoveredShopItem);
                  if (!activeParent?.children?.length) return null;
                  return (
                    <div className="ml-1 w-56 max-h-[70vh] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-white border border-[#E5E7EB] rounded-lg shadow-lg py-2">
                      {activeParent.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block px-4 py-2 text-sm font-medium text-[#111111] hover:bg-[#F5F6F8]"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          <Link href="/find-a-tire" className="hover:text-[#FFC400] transition-colors">
            Find a Tire
          </Link>

          <Link href="/about" className="hover:text-[#FFC400] transition-colors">
            Our Story
          </Link>
          <Link href="/cities" className="hover:text-[#FFC400] transition-colors">
            Cities
          </Link>
          <Link href="/blog" className="hover:text-[#FFC400] transition-colors">
            Blog
          </Link>
          <Link href="/contact" className="hover:text-[#FFC400] transition-colors">
            Contact
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={`tel:${selectedCity.tel}`}
            className="hidden xl:inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#FFC400] transition-colors px-2 py-2"
            aria-label={`Call TOOR TIRE ${selectedCity.label}`}
          >
            <Phone className="h-4 w-4 text-[#FFC400]" />
            <span>{selectedCity.phone}</span>
          </a>

          <a
            href={`tel:${selectedCity.tel}`}
            className="xl:hidden p-2 rounded-md hover:bg-white/10 text-[#FFC400] transition-colors"
            aria-label={`Call TOOR TIRE ${selectedCity.label}`}
            title={`Call ${selectedCity.phone}`}
          >
            <Phone className="h-5 w-5" />
          </a>

          <button
            type="button"
            onClick={() => setQuoteModalOpen(true)}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-md text-sm font-bold border border-white/35 text-white hover:bg-[#FFC400] hover:text-[#111111] hover:border-[#FFC400] transition-colors cursor-pointer"
          >
            Get Quote
          </button>

          {/* City Icon Button */}
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="p-2 rounded-md text-white hover:text-[#FFC400] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Select City"
            title="Select City"
          >
            <MapPin className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center justify-center bg-[#FFC400] text-[#111111] p-2.5 rounded-md hover:bg-[#e6b000] transition-colors cursor-pointer"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="h-5 w-5 text-[#111111]" />
            <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center h-5 min-w-5 px-1 rounded-full bg-[#111111] text-[#FFC400] text-[11px] font-bold border border-[#FFC400]/40">
              {mounted ? cartCount : 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden p-2 rounded-md cursor-pointer ${
              isWhiteNav ? 'text-[#111111] hover:bg-[#F5F6F8]' : 'text-white hover:bg-white/10'
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5E7EB] bg-[#F5F6F8] py-3">
          <div className="container-app">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#666666]" />
                {!searchQuery && (
                  <div className="pointer-events-none absolute left-10 right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-sm text-[#666666] truncate">
                    <span>Search for</span>
                    <span
                      key={suggestionIdx}
                      className="inline-flex items-center gap-1 font-semibold text-[#111111] transition-opacity duration-300"
                    >
                      <span>{SEARCH_SUGGESTIONS[suggestionIdx].icon}</span>
                      <span>{SEARCH_SUGGESTIONS[suggestionIdx].text}</span>
                    </span>
                  </div>
                )}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search tyres"
                  className="input-field w-full pl-10"
                  autoFocus
                />
              </div>
              <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
                Search
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white">
          <div className="container-app py-4 space-y-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-semibold text-[#111111]"
            >
              Home
            </Link>
            <div>
              <p className="py-1 text-xs font-bold uppercase tracking-wider text-[#666666]">
                Shop Tires
              </p>
              <div className="pl-3 space-y-1.5 border-l-2 border-[#FFC400]">
                {shopDropdown.map((item) => (
                  <div key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-1 text-sm text-[#111111]"
                    >
                      {item.label}
                    </Link>
                    {item.children?.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1 pl-4 text-xs text-[#555555]"
                      >
                        ↳ {sub.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <Link
              href="/find-a-tire"
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-semibold text-[#111111]"
            >
              Find a Tire
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-semibold text-[#111111]"
            >
              Our Story
            </Link>
            <Link
              href="/cities"
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-semibold text-[#111111]"
            >
              Cities
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-semibold text-[#111111]"
            >
              Blog
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-semibold text-[#111111]"
            >
              Contact
            </Link>
          </div>
        </div>
      )}
      {/* City Selection Modal */}
      {cityModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCityModalOpen(false)}
        >
          <div
            className="bg-white text-[#111111] rounded-xl shadow-2xl border border-[#E5E7EB] w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#FFC400]" />
                <h2 className="text-lg font-extrabold text-[#111111]">Select Your City</h2>
              </div>
              <button
                type="button"
                onClick={() => setCityModalOpen(false)}
                className="p-1.5 rounded-md hover:bg-[#F5F6F8] text-[#666666] cursor-pointer"
                aria-label="Close city modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {cities.map((city) => (
                <Link
                  key={city.href}
                  href={city.href}
                  onClick={() => {
                    setSelectedCity(city);
                    setCityModalOpen(false);
                  }}
                  className={`flex items-center justify-between gap-2 px-4 py-3 rounded-lg border font-semibold text-sm transition-colors ${
                    selectedCity.href === city.href
                      ? 'border-[#FFC400] bg-[#FFC400]/15 text-[#111111]'
                      : 'border-[#E5E7EB] hover:border-[#FFC400] hover:bg-[#FFC400]/10 text-[#111111]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#FFC400] shrink-0" />
                    <span>{city.label}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Get Quote Modal */}
      {quoteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQuoteModalOpen(false)}
        >
          <div
            className="bg-white text-[#111111] rounded-xl shadow-2xl border border-[#E5E7EB] w-full max-w-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#111111] text-white rounded-t-xl">
              <div>
                <h2 className="text-base font-extrabold text-white">Request a Free Quote</h2>
                <p className="text-xs text-gray-300">
                  Tell us your tyre size or vehicle and our team will respond promptly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                className="p-1.5 rounded-md text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close quote modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <LeadCaptureForm source="contact" />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
