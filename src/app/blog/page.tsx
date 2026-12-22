'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ArrowRight, Search } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  category?: string;
  excerpt: string;
  image: string;
  author: string;
  createdAt: string;
}

export default function BlogPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { data, isLoading } = useQuery({
    queryKey: ['blogs'],
    queryFn: () => apiRequest<{ success: boolean; data: BlogPost[] }>(API_ENDPOINTS.BLOGS),
  });

  const blogs = data?.data || [];
  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category || 'Tyre Guide')))];
  const filtered = blogs.filter((b) => {
    const matchesCat = category === 'All' || (b.category || 'Tyre Guide') === category;
    const matchesSearch =
      !search.trim() ||
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="bg-white pb-14">
      <div className="bg-[#111111] text-white pt-32 pb-12 sm:pt-36 mb-8 border-b border-neutral-800">
        <Container>
          <Breadcrumb items={[{ label: 'Blog' }]} />
          <div className="mt-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
                TOOR TIRE Canada Blog
              </h1>
              <p className="mt-2 text-base text-gray-300 max-w-2xl">
                Seasonal tyre guides, Canadian winter driving tips, and maintenance advice.
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                className="w-full rounded-md bg-white/10 border border-white/20 text-white placeholder:text-gray-400 pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#FFC400]"
              />
            </div>
          </div>
        </Container>
      </div>
      <Container>

        {categories.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  category === cat
                    ? 'bg-[#FFC400] text-[#111111]'
                    : 'bg-[#F5F6F8] text-[#666666] border border-[#E5E7EB]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8">
          {isLoading ? (
            <LoadingSpinner label="Loading articles..." />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching articles found"
              description="Try a different search term or check back soon for new Canadian tyre guides."
              action={
                <Link href="/shop" className="btn-primary px-5 py-2.5 text-sm">
                  Shop Tyres
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filtered.map((post) => (
                <Link
                  key={post._id}
                  href={`/blog/${post.slug}`}
                  className="card-surface overflow-hidden flex flex-col group hover:border-[#FFC400]"
                >
                  <div className="h-48 bg-[#F5F6F8] overflow-hidden relative">
                    <img
                      src={post.image || '/images/hero-bg.jpg'}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {post.category && (
                      <span className="absolute top-3 left-3 bg-[#111111] text-[#FFC400] text-[10px] font-extrabold uppercase px-2.5 py-1 rounded">
                        {post.category}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#666666] mb-2">
                        <Calendar className="h-3.5 w-3.5 text-[#FFC400]" />
                        <span>{new Date(post.createdAt).toLocaleDateString('en-CA')}</span>
                      </div>
                      <h2 className="text-lg font-extrabold text-[#111111] line-clamp-2">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#666666] line-clamp-3">{post.excerpt}</p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#111111]">
                      Read Article <ArrowRight className="h-3.5 w-3.5 text-[#FFC400]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
