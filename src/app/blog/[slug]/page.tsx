'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  category?: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  faqs?: Array<{ question: string; answer: string }>;
  seo?: { metaTitle?: string; metaDescription?: string };
  createdAt: string;
}

function BlogDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => apiRequest<{ success: boolean; data: BlogPost }>(API_ENDPOINTS.BLOG_BY_SLUG(slug)),
    enabled: Boolean(slug),
  });

  const post = data?.data;

  useEffect(() => {
    if (post) {
      document.title = post.seo?.metaTitle || `${post.title} | TOOR TIRE Canada`;
    }
  }, [post]);

  if (isLoading) return <LoadingSpinner label="Loading article..." />;
  if (isError || !post) return <ErrorState title="Article not found" />;

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Blog', href: '/blog' }, { label: post.title }]} />
        <article className="mt-6 max-w-3xl">
          {post.category && (
            <span className="inline-block bg-[#FFC400] text-[#111111] text-xs font-extrabold uppercase px-2.5 py-1 rounded mb-3">
              {post.category}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111]">{post.title}</h1>
          <p className="mt-2 text-xs text-[#666666]">
            By {post.author} &middot; {new Date(post.createdAt).toLocaleDateString('en-CA')}
          </p>
          <img
            src={post.image || '/images/hero-bg.jpg'}
            alt={post.title}
            className="mt-6 w-full h-72 sm:h-80 object-cover rounded-xl border border-[#E5E7EB]"
          />

          {/* Rich HTML Content */}
          <div
            className="mt-8 space-y-4 text-base text-[#111111] leading-relaxed [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:text-[#333333] [&_img]:rounded-xl [&_img]:my-4"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* FAQ Accordion Section */}
          {post.faqs && post.faqs.length > 0 && (
            <section className="mt-12 pt-8 border-t border-[#E5E7EB] space-y-4">
              <h2 className="text-2xl font-extrabold text-[#111111]">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {post.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={idx}
                      className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <h3 className="text-base font-extrabold text-[#111111]">
                          {faq.question}
                        </h3>
                        <ChevronDown
                          className={`h-5 w-5 text-[#111111] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#FFC400]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-0">
                          <p className="text-sm text-[#666666] leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      </Container>
    </div>
  );
}

export default function BlogDetailPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading article..." />}>
      <BlogDetailContent />
    </Suspense>
  );
}
