'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  type AboutConfig,
  DEFAULT_ABOUT_CONFIG,
  loadAboutConfig,
  saveAboutConfig,
} from '@/lib/aboutConfig';
import { Button } from '@/components/ui/Button';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

export function AboutCmsEditor({ token }: { token: string }) {
  const [config, setConfig] = useState<AboutConfig>(DEFAULT_ABOUT_CONFIG);

  useEffect(() => {
    setConfig(loadAboutConfig());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAboutConfig(config);
    toast.success('Our Story page updated!');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* 1. Hero Section */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[#111111]">1. Hero Banner Section</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#666666] mb-1">Eyebrow</label>
            <input
              type="text"
              value={config.heroEyebrow}
              onChange={(e) => setConfig({ ...config, heroEyebrow: e.target.value })}
              className="input-field text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#666666] mb-1">Title (White)</label>
            <input
              type="text"
              value={config.heroTitleWhite}
              onChange={(e) => setConfig({ ...config, heroTitleWhite: e.target.value })}
              className="input-field text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#666666] mb-1">Title (Yellow)</label>
            <input
              type="text"
              value={config.heroTitleYellow}
              onChange={(e) => setConfig({ ...config, heroTitleYellow: e.target.value })}
              className="input-field text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#666666] mb-1">Subtitle</label>
          <textarea
            rows={2}
            value={config.heroSubtitle}
            onChange={(e) => setConfig({ ...config, heroSubtitle: e.target.value })}
            className="input-field text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#666666] mb-1">Hero Background Image URL</label>
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={config.heroImage}
              onChange={(e) => setConfig({ ...config, heroImage: e.target.value })}
              className="input-field text-sm flex-1"
            />
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = async () => {
                    try {
                      const res = await apiRequest<{ success: boolean; url: string }>(
                        API_ENDPOINTS.UPLOAD,
                        {
                          method: 'POST',
                          headers: { Authorization: `Bearer ${token || ''}` },
                          body: JSON.stringify({ image: reader.result }),
                        }
                      );
                      if (res.url) {
                        setConfig((prev) => ({ ...prev, heroImage: res.url }));
                        toast.success('Hero image uploaded to Cloudinary!');
                      }
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : 'Upload failed');
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* 2. Journey / Milestones Section */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#111111]">2. Year-by-Year Milestones</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setConfig({
                ...config,
                milestones: [
                  ...config.milestones,
                  { year: '2027', title: 'New Milestone', description: '', badge: 'Update' },
                ],
              })
            }
          >
            <Plus className="h-4 w-4" />
            Add Milestone
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#666666] mb-1">Section Badge</label>
            <input
              type="text"
              value={config.journeyBadge}
              onChange={(e) => setConfig({ ...config, journeyBadge: e.target.value })}
              className="input-field text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#666666] mb-1">Section Heading</label>
            <input
              type="text"
              value={config.journeyHeading}
              onChange={(e) => setConfig({ ...config, journeyHeading: e.target.value })}
              className="input-field text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          {config.milestones.map((m, idx) => (
            <div key={idx} className="p-4 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase text-[#111111]">
                  Milestone #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      milestones: config.milestones.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  aria-label="Remove milestone"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Year (e.g. 2018)"
                  value={m.year}
                  onChange={(e) => {
                    const next = [...config.milestones];
                    next[idx] = { ...next[idx], year: e.target.value };
                    setConfig({ ...config, milestones: next });
                  }}
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  placeholder="Badge (e.g. Founded)"
                  value={m.badge}
                  onChange={(e) => {
                    const next = [...config.milestones];
                    next[idx] = { ...next[idx], badge: e.target.value };
                    setConfig({ ...config, milestones: next });
                  }}
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  placeholder="Title"
                  value={m.title}
                  onChange={(e) => {
                    const next = [...config.milestones];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setConfig({ ...config, milestones: next });
                  }}
                  className="input-field text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Description..."
                value={m.description}
                onChange={(e) => {
                  const next = [...config.milestones];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setConfig({ ...config, milestones: next });
                }}
                className="input-field text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full sm:w-auto px-8">
        <Save className="h-4 w-4" />
        Save Our Story Page
      </Button>
    </form>
  );
}
