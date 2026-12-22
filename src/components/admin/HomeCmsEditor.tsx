'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown, Plus, Save, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

export interface HomeConfigData {
  heroSlides: Array<{
    id: string;
    eyebrow: string;
    titleTop: string;
    titleBottom: string;
    image: string;
    ctaLabel: string;
    ctaHref: string;
  }>;
  marqueeItems: string[];
  bentoStatement: string;
  bentoItems: Array<{
    name: string;
    desc: string;
    image: string;
    href: string;
  }>;
  brandSeries: Array<{
    id: string;
    brand: string;
    title: string;
    subtitle: string;
    bannerImage: string;
    href: string;
    tyres: Array<{
      name: string;
      badge?: string;
      tagline: string;
      images: string[];
      href: string;
    }>;
  }>;
  locations: Array<{
    city: string;
    province: string;
    href: string;
    note: string;
  }>;
  socialPosts: Array<{
    image: string;
    caption: string;
    platform: string;
  }>;
}

function ImageUploadField({
  label,
  value,
  onChange,
  token,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await apiRequest<{ success: boolean; url: string }>(API_ENDPOINTS.UPLOAD, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify({ image: reader.result }),
          });
          if (res.url) onChange(res.url);
        } catch (err) {
          alert(err instanceof Error ? err.message : 'Cloudinary upload failed');
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-bold uppercase text-[#666666]">{label}</label>
      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-field text-xs flex-1"
          placeholder="Image URL or upload to Cloudinary..."
        />
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'Uploading...' : 'Cloudinary'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>
    </div>
  );
}

export function HomeCmsEditor({ token }: { token: string }) {
  const [config, setConfig] = useState<HomeConfigData | null>(null);
  const [openSection, setOpenSection] = useState<string>('hero');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    apiRequest<{ success: boolean; data: HomeConfigData }>(API_ENDPOINTS.HOME_CONFIG)
      .then((res) => setConfig(res.data))
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    setStatusMsg('');
    try {
      await apiRequest(API_ENDPOINTS.HOME_CONFIG, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(config),
      });
      setStatusMsg('Home Page updated & published!');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (!config) {
    return <p className="text-sm text-[#666666]">Loading Home Page configuration...</p>;
  }

  const toggle = (key: string) => setOpenSection((prev) => (prev === key ? '' : key));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#E5E7EB] rounded-xl p-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#111111]">Home Page Sections (CMS)</h2>
          <p className="text-xs text-[#666666]">
            Select any section dropdown below to edit text, links, or upload images via Cloudinary.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {statusMsg && <span className="text-xs font-bold text-green-700">{statusMsg}</span>}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {/* 1. Hero Banner Slides */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('hero')}
          className="w-full px-5 py-4 flex items-center justify-between text-left font-extrabold text-[#111111] hover:bg-[#F5F6F8] cursor-pointer"
        >
          <span>1. Hero Banner Slides ({config.heroSlides.length})</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'hero' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'hero' && (
          <div className="p-5 border-t border-[#E5E7EB] space-y-5">
            {config.heroSlides.map((slide, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#111111]">Slide {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({ ...config, heroSlides: config.heroSlides.filter((_, i) => i !== idx) })
                    }
                    className="text-red-600 hover:text-red-800 text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={slide.eyebrow}
                    onChange={(e) => {
                      const next = [...config.heroSlides];
                      next[idx].eyebrow = e.target.value;
                      setConfig({ ...config, heroSlides: next });
                    }}
                    placeholder="Eyebrow"
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    value={slide.titleTop}
                    onChange={(e) => {
                      const next = [...config.heroSlides];
                      next[idx].titleTop = e.target.value;
                      setConfig({ ...config, heroSlides: next });
                    }}
                    placeholder="Title Top"
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    value={slide.titleBottom}
                    onChange={(e) => {
                      const next = [...config.heroSlides];
                      next[idx].titleBottom = e.target.value;
                      setConfig({ ...config, heroSlides: next });
                    }}
                    placeholder="Title Bottom (Yellow)"
                    className="input-field text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={slide.ctaLabel}
                    onChange={(e) => {
                      const next = [...config.heroSlides];
                      next[idx].ctaLabel = e.target.value;
                      setConfig({ ...config, heroSlides: next });
                    }}
                    placeholder="CTA Button Label"
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    value={slide.ctaHref}
                    onChange={(e) => {
                      const next = [...config.heroSlides];
                      next[idx].ctaHref = e.target.value;
                      setConfig({ ...config, heroSlides: next });
                    }}
                    placeholder="CTA Link (/shop)"
                    className="input-field text-xs"
                  />
                </div>
                <ImageUploadField
                  label="Slide Background Image"
                  value={slide.image}
                  token={token}
                  onChange={(url) => {
                    const next = [...config.heroSlides];
                    next[idx].image = url;
                    setConfig({ ...config, heroSlides: next });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setConfig({
                  ...config,
                  heroSlides: [
                    ...config.heroSlides,
                    {
                      id: `slide-${Date.now()}`,
                      eyebrow: 'NEW ARRIVAL',
                      titleTop: 'DRIVE',
                      titleBottom: 'CONFIDENTLY',
                      image: '/images/hero-bg.jpg',
                      ctaLabel: 'Shop Now',
                      ctaHref: '/shop',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-[#FFC400] cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Hero Slide
            </button>
          </div>
        )}
      </div>

      {/* 2. Marquee Ticker */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('marquee')}
          className="w-full px-5 py-4 flex items-center justify-between text-left font-extrabold text-[#111111] hover:bg-[#F5F6F8] cursor-pointer"
        >
          <span>2. Scrolling Marquee Ticker ({config.marqueeItems.length})</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'marquee' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'marquee' && (
          <div className="p-5 border-t border-[#E5E7EB] space-y-2.5">
            {config.marqueeItems.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const next = [...config.marqueeItems];
                    next[idx] = e.target.value;
                    setConfig({ ...config, marqueeItems: next });
                  }}
                  className="input-field text-xs flex-1"
                />
                <button
                  type="button"
                  onClick={() =>
                    setConfig({ ...config, marqueeItems: config.marqueeItems.filter((_, i) => i !== idx) })
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setConfig({ ...config, marqueeItems: [...config.marqueeItems, 'NEW PROMOTION'] })}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-[#FFC400] cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Ticker Item
            </button>
          </div>
        )}
      </div>

      {/* 3. Bento Showcase Grid */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('bento')}
          className="w-full px-5 py-4 flex items-center justify-between text-left font-extrabold text-[#111111] hover:bg-[#F5F6F8] cursor-pointer"
        >
          <span>3. Bento Showcase Grid ({config.bentoItems.length} Cards)</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'bento' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'bento' && (
          <div className="p-5 border-t border-[#E5E7EB] space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1">
                Black Statement Tile Text
              </label>
              <input
                type="text"
                value={config.bentoStatement}
                onChange={(e) => setConfig({ ...config, bentoStatement: e.target.value })}
                className="input-field text-xs"
              />
            </div>
            {config.bentoItems.map((item, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const next = [...config.bentoItems];
                      next[idx].name = e.target.value;
                      setConfig({ ...config, bentoItems: next });
                    }}
                    placeholder="Title"
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    value={item.desc}
                    onChange={(e) => {
                      const next = [...config.bentoItems];
                      next[idx].desc = e.target.value;
                      setConfig({ ...config, bentoItems: next });
                    }}
                    placeholder="Description"
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => {
                      const next = [...config.bentoItems];
                      next[idx].href = e.target.value;
                      setConfig({ ...config, bentoItems: next });
                    }}
                    placeholder="Link (/winter-tyres)"
                    className="input-field text-xs"
                  />
                </div>
                <ImageUploadField
                  label={`Card ${idx + 1} Image`}
                  value={item.image}
                  token={token}
                  onChange={(url) => {
                    const next = [...config.bentoItems];
                    next[idx].image = url;
                    setConfig({ ...config, bentoItems: next });
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Our Locations */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('locations')}
          className="w-full px-5 py-4 flex items-center justify-between text-left font-extrabold text-[#111111] hover:bg-[#F5F6F8] cursor-pointer"
        >
          <span>4. Our Locations ({config.locations.length})</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'locations' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'locations' && (
          <div className="p-5 border-t border-[#E5E7EB] space-y-3">
            {config.locations.map((loc, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 bg-[#F8F9FB] rounded-lg border border-[#E5E7EB]">
                <input
                  type="text"
                  value={loc.city}
                  onChange={(e) => {
                    const next = [...config.locations];
                    next[idx].city = e.target.value;
                    setConfig({ ...config, locations: next });
                  }}
                  placeholder="City"
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  value={loc.province}
                  onChange={(e) => {
                    const next = [...config.locations];
                    next[idx].province = e.target.value;
                    setConfig({ ...config, locations: next });
                  }}
                  placeholder="Province"
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  value={loc.note}
                  onChange={(e) => {
                    const next = [...config.locations];
                    next[idx].note = e.target.value;
                    setConfig({ ...config, locations: next });
                  }}
                  placeholder="Note"
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  value={loc.href}
                  onChange={(e) => {
                    const next = [...config.locations];
                    next[idx].href = e.target.value;
                    setConfig({ ...config, locations: next });
                  }}
                  placeholder="/city/toronto"
                  className="input-field text-xs"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Social Media Grid */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('social')}
          className="w-full px-5 py-4 flex items-center justify-between text-left font-extrabold text-[#111111] hover:bg-[#F5F6F8] cursor-pointer"
        >
          <span>5. #ToorTires in Social Media ({config.socialPosts.length})</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'social' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'social' && (
          <div className="p-5 border-t border-[#E5E7EB] space-y-4">
            {config.socialPosts.map((post, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={post.caption}
                    onChange={(e) => {
                      const next = [...config.socialPosts];
                      next[idx].caption = e.target.value;
                      setConfig({ ...config, socialPosts: next });
                    }}
                    placeholder="Caption"
                    className="input-field text-xs"
                  />
                  <select
                    value={post.platform}
                    onChange={(e) => {
                      const next = [...config.socialPosts];
                      next[idx].platform = e.target.value;
                      setConfig({ ...config, socialPosts: next });
                    }}
                    className="input-field text-xs"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="LinkedIn">LinkedIn</option>
                  </select>
                </div>
                <ImageUploadField
                  label={`Post ${idx + 1} Image`}
                  value={post.image}
                  token={token}
                  onChange={(url) => {
                    const next = [...config.socialPosts];
                    next[idx].image = url;
                    setConfig({ ...config, socialPosts: next });
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
