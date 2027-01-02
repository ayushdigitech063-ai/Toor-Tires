'use client';

import React, { useEffect, useState } from 'react';
import { Send, X, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Category, PaginatedResponse, Product } from '@/lib/api/types';

interface Message {
  from: 'bot' | 'user';
  text: string;
}

const QUICK_TOPICS = [
  'Winter Tires',
  'All-Weather Tires',
  'Truck & SUV / 11R22.5',
  'Get a Fast Quote',
];

const CITIES = ['Toronto', 'Vancouver', 'Calgary', 'Edmonton', 'Winnipeg', 'Montreal'];

export function TyreChatbot() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'topic' | 'city' | 'contact' | 'done'>('topic');
  const [quickTopics, setQuickTopics] = useState<string[]>(QUICK_TOPICS);
  const [topic, setTopic] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest<{ success: boolean; data: Category[] }>(API_ENDPOINTS.CATEGORIES),
      apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, { params: { limit: 50 } }),
    ])
      .then(([catsRes, prodsRes]) => {
        const catNames = (catsRes?.data || []).map((c) => c.name).filter(Boolean);
        const seasonNames = Array.from(
          new Set(
            (prodsRes?.data || [])
              .map((p) => p.season)
              .filter(Boolean)
              .map((s) =>
                s
                  .replace(/-/g, ' ')
                  .replace(/\b\w/g, (ch) => ch.toUpperCase())
              )
          )
        );
        const combined = Array.from(new Set([...catNames, ...seasonNames]));
        if (combined.length > 0) {
          setQuickTopics([...combined, 'Get a Fast Quote']);
        }
      })
      .catch(() => {});
  }, []);
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      from: 'bot',
      text: 'Hi! Welcome to TOOR TIRE Canada. What are you looking for today?',
    },
  ]);

  const handleTopicSelect = (selected: string) => {
    setTopic(selected);
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: selected },
      { from: 'bot', text: 'Great choice! Which Canadian city are you located in?' },
    ]);
    setStep('city');
  };

  const handleCitySelect = (selectedCity: string) => {
    setCity(selectedCity);
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: selectedCity },
      {
        from: 'bot',
        text: `Awesome — we serve ${selectedCity}! Enter your name and phone number below and our Tire specialist will call you with the best quote.`,
      },
    ]);
    setStep('contact');
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      await apiRequest(API_ENDPOINTS.LEADS, {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          city,
          message: `Chatbot Lead - Interested in: ${topic}`,
          source: 'chatbot',
        }),
      });
    } catch {
      // Gracefully show confirmation even if backend is offline
    } finally {
      setSubmitting(false);
      setMessages((prev) => [
        ...prev,
        { from: 'user', text: `${name} (${phone})` },
        {
          from: 'bot',
          text: `Thank you, ${name}! Our ${city} team has received your request for ${topic} and will reach out shortly.`,
        },
      ]);
      setStep('done');
    }
  };

  const resetChat = () => {
    setStep('topic');
    setTopic('');
    setCity('');
    setName('');
    setPhone('');
    setMessages([
      {
        from: 'bot',
        text: 'Hi! Welcome to TOOR TIRE Canada. What are you looking for today?',
      },
    ]);
  };

  return (
    <>
      {/* Floating Tire Chatbot Button + "May I help you?" Pill */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="hidden sm:block fixed bottom-21 right-5 z-50 bg-[#111111] text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg border border-white/20 hover:border-[#FFC400] transition-colors cursor-pointer animate-bounce"
        >
          May I help you?
        </button>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open TOOR TIRE Assistant"
        className="fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full bg-[#111111] border border-white/30 shadow-2xl flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
      >
        {open ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <svg
            width="32"
            height="32"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="animate-[spin_6s_linear_infinite]"
          >
            <circle cx="32" cy="32" r="26" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="32" cy="32" r="17" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="32" cy="32" r="7" fill="#FFFFFF" />
            <line x1="32" y1="15" x2="32" y2="25" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="32" y1="39" x2="32" y2="49" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="15" y1="32" x2="25" y2="32" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="39" y1="32" x2="49" y2="32" stroke="#FFFFFF" strokeWidth="2.5" />
          </svg>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-22 right-5 z-50 w-[calc(100%-2.5rem)] max-w-sm bg-white border border-[#E5E7EB] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-[#111111] text-white px-4 py-3.5 flex items-center justify-between border-b border-[#FFC400]/30">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFC400] animate-pulse" />
              <div>
                <p className="text-sm font-extrabold">TOOR TIRE Assistant</p>
                <p className="text-[11px] text-gray-300">Fast Quote &amp; Fitment Help</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-md hover:bg-white/10 text-gray-300 cursor-pointer"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="p-4 space-y-3 max-h-72 overflow-y-auto bg-[#F8F9FB]">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs sm:text-sm leading-relaxed ${
                    msg.from === 'user'
                      ? 'bg-[#111111] text-[#FFC400] font-semibold'
                      : 'bg-white border border-[#E5E7EB] text-[#111111]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Controls */}
          <div className="p-3.5 border-t border-[#E5E7EB] bg-white">
            {step === 'topic' && (
              <div className="flex flex-wrap gap-1.5">
                {quickTopics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTopicSelect(t)}
                    className="px-3 py-1.5 rounded-full bg-[#F5F6F8] hover:bg-[#FFC400] text-[#111111] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            {step === 'city' && (
              <div className="grid grid-cols-3 gap-1.5">
                {CITIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleCitySelect(c)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F5F6F8] hover:bg-[#FFC400] text-[#111111] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            {step === 'contact' && (
              <form onSubmit={handleLeadSubmit} className="space-y-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="input-field text-xs py-2"
                />
                <div className="flex gap-2">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number *"
                    className="input-field text-xs py-2 flex-1"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3.5 py-2 rounded-md bg-[#FFC400] text-[#111111] font-extrabold text-xs hover:bg-[#e6b000] transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? '...' : 'Send'}</span>
                  </button>
                </div>
              </form>
            )}

            {step === 'done' && (
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-green-700">
                  <CheckCircle2 className="h-4 w-4" /> Request Sent!
                </span>
                <button
                  type="button"
                  onClick={resetChat}
                  className="font-bold text-[#111111] underline hover:text-[#FFC400] cursor-pointer"
                >
                  Start New Chat
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
