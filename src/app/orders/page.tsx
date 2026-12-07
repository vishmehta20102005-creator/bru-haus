"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, ShoppingBag, Clock, ArrowRight, Coffee, Sparkles } from "lucide-react";

interface RecentOrder {
  id: string;
  order_number: string;
  total: number;
  date: string;
}

export default function OrdersIndexPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [recents, setRecents] = useState<RecentOrder[]>([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("bruhaus_recent_orders") || "[]");
      setRecents(stored);
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/orders/${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="min-h-screen bg-dark-pure text-cream pt-32 pb-24 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest/30 border border-amber/30 text-amber text-xs uppercase tracking-widest mb-3">
            <Coffee size={14} /> Live Kitchen Tracking
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-cream mb-3">
            Track Your Brü Haus Order
          </h1>
          <p className="text-cream/60 text-sm max-w-md mx-auto">
            Enter your order ticket number (e.g. <code className="text-amber">BH-ORD-1211</code>) to see real-time barista craft and table delivery updates.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-12">
          <div className="relative flex items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order Number or ID..."
              className="w-full bg-dark-card border border-white/10 focus:border-amber rounded-xl py-4 pl-5 pr-28 text-cream placeholder-cream/40 text-sm focus:outline-none shadow-xl transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 px-5 py-2.5 bg-amber hover:bg-amber-dark text-dark font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Search size={14} /> Track
            </button>
          </div>
        </form>

        {/* Recent Orders on this Device */}
        {recents.length > 0 && (
          <div className="bg-dark-card border border-white/10 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <h3 className="font-serif text-base font-bold text-cream flex items-center gap-2">
                <Clock size={16} className="text-amber" /> Recent Orders on this Device
              </h3>
              <span className="text-[11px] text-cream/40 uppercase tracking-wider">
                {recents.length} active tickets
              </span>
            </div>

            <div className="divide-y divide-white/5">
              {recents.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="py-3.5 flex items-center justify-between group hover:bg-white/5 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-amber/10 border border-amber/20 flex items-center justify-center text-amber group-hover:scale-105 transition-transform">
                      <ShoppingBag size={16} />
                    </div>
                    <div>
                      <div className="font-mono text-sm font-bold text-cream group-hover:text-amber transition-colors">
                        {order.order_number}
                      </div>
                      <div className="text-[11px] text-cream/50">
                        {new Date(order.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-cream/90 font-bold">₹{order.total}</span>
                    <ArrowRight size={14} className="text-cream/40 group-hover:text-amber group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/menu"
            className="text-xs text-cream/60 hover:text-amber uppercase tracking-widest transition-colors inline-flex items-center gap-1.5"
          >
            ← Back to Menu & Ordering
          </Link>
        </div>
      </div>
    </div>
  );
}
