"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Coffee,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Utensils,
  Receipt,
  Download,
  AlertCircle,
  RefreshCw,
  Award
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  item_price: number;
  quantity: number;
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  table_number: string;
  taste_preferences: string | null;
  total_amount: number;
  status: "pending" | "preparing" | "ready" | "delivered" | "cancelled";
  created_at: string;
  order_items?: OrderItem[];
}

const TIMELINE_STEPS = [
  {
    key: "pending",
    title: "Order Confirmed",
    subtitle: "Ticket received & queued at the brew bar",
    icon: Receipt,
  },
  {
    key: "preparing",
    title: "Barista Crafting",
    subtitle: "Precision grinding & single-origin extraction",
    icon: Coffee,
  },
  {
    key: "ready",
    title: "Plated & Ready",
    subtitle: "Freshly prepared & on its way to your table",
    icon: Sparkles,
  },
  {
    key: "delivered",
    title: "Served & Enjoyed",
    subtitle: "Delivered to table. Savor the experience",
    icon: CheckCircle2,
  },
];

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const { showToast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [estimatedMinutesLeft, setEstimatedMinutesLeft] = useState<number | null>(null);

  const supabase = createClient();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);

  const fetchOrder = async (showLoadingState = false) => {
    if (showLoadingState) setIsRefreshing(true);
    try {
      const query = supabase.from("orders").select("*, order_items(*)");
      const { data, error } = await (isUuid ? query.eq("id", orderId) : query.eq("order_number", orderId)).single();

      if (error) throw error;
      setOrder(data);

      // Save to recent orders in localStorage
      if (typeof window !== "undefined" && data) {
        try {
          const recents = JSON.parse(localStorage.getItem("bruhaus_recent_orders") || "[]");
          const updated = [
            { id: data.id, order_number: data.order_number, total: data.total_amount, date: data.created_at },
            ...recents.filter((r: any) => r.id !== data.id && r.order_number !== data.order_number)
          ].slice(0, 5);
          localStorage.setItem("bruhaus_recent_orders", JSON.stringify(updated));
        } catch (e) {
          console.warn("Storage sync failed:", e);
        }
      }
    } catch (err: any) {
      console.error("Failed to load order:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder();

    // 1. Setup Supabase Realtime Subscription for instant status updates
    const filterCondition = isUuid ? `id=eq.${orderId}` : `order_number=eq.${orderId}`;
    const channel = supabase
      .channel(`order-live-${orderId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: filterCondition,
        },
        (payload: { new: Order }) => {
          setOrder((prev) => (prev ? { ...prev, ...payload.new } : payload.new));
          showToast(`Order status updated: ${payload.new.status.toUpperCase()}`, "info");
        }
      )
      .subscribe();

    // 2. Fallback polling every 4 seconds to guarantee sync
    const interval = setInterval(() => {
      fetchOrder(false);
    }, 4000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [orderId]);

  // Calculate estimated countdown
  useEffect(() => {
    if (!order) return;
    const createdAt = new Date(order.created_at).getTime();
    const now = Date.now();
    const elapsedMinutes = Math.floor((now - createdAt) / (1000 * 60));

    if (order.status === "pending") {
      setEstimatedMinutesLeft(Math.max(1, 10 - elapsedMinutes));
    } else if (order.status === "preparing") {
      setEstimatedMinutesLeft(Math.max(1, 6 - Math.floor(elapsedMinutes / 2)));
    } else if (order.status === "ready" || order.status === "delivered") {
      setEstimatedMinutesLeft(0);
    }
  }, [order]);

  const getStepIndex = (status: string) => {
    switch (status) {
      case "pending":
        return 0;
      case "preparing":
        return 1;
      case "ready":
        return 2;
      case "delivered":
        return 3;
      default:
        return 0;
    }
  };

  const handleDownloadReceipt = async () => {
    const el = document.getElementById("order-receipt-card");
    if (!el || !order) return;

    setIsDownloading(true);
    try {
      const canvas = await html2canvas(el, {
        scale: 2,
        backgroundColor: "#0d0c0a",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 20, pdfWidth, pdfHeight);
      pdf.save(`BruHaus-Receipt-${order.order_number}.pdf`);
      showToast("Receipt downloaded successfully.", "success");
    } catch (e) {
      console.error(e);
      showToast("Could not download receipt. You can take a screenshot.", "error");
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-pure pt-36 pb-20 px-6 flex flex-col items-center justify-center text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="w-12 h-12 rounded-full border-2 border-amber/20 border-t-amber mb-6"
        />
        <h2 className="font-serif text-2xl text-cream font-bold mb-2">Connecting to Brew Bar...</h2>
        <p className="text-cream/50 text-sm">Pulling real-time ticket for #{orderId}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-dark-pure pt-36 pb-20 px-6 flex flex-col items-center justify-center text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-red-900/20 border border-red-500/30 flex items-center justify-center mb-6 text-red-400">
          <AlertCircle size={32} />
        </div>
        <h2 className="font-serif text-2xl text-cream font-bold mb-2">Order Not Found</h2>
        <p className="text-cream/60 text-sm mb-6">
          We could not locate an active order ticket with ID or Number: <code className="text-amber">{orderId}</code>
        </p>
        <div className="flex gap-4">
          <Link
            href="/menu"
            className="px-6 py-2.5 bg-amber hover:bg-amber-dark text-dark font-bold text-xs uppercase tracking-widest rounded transition-colors"
          >
            Explore Menu
          </Link>
          <Link
            href="/orders"
            className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-cream text-xs uppercase tracking-widest rounded transition-colors"
          >
            Look Up Orders
          </Link>
        </div>
      </div>
    );
  }

  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <div className="min-h-screen bg-dark-pure text-cream pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-cream/60 hover:text-amber transition-colors"
          >
            <ArrowLeft size={16} /> Back to Menu
          </Link>
          <button
            onClick={() => fetchOrder(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[11px] uppercase tracking-wider text-cream/70 hover:text-cream transition-colors"
          >
            <RefreshCw size={13} className={isRefreshing ? "animate-spin text-amber" : ""} />
            Sync Status
          </button>
        </div>

        {/* Live Status Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-dark-card border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden mb-8"
        >
          {/* Glowing Status Accent Bar */}
          <div
            className={`absolute top-0 left-0 right-0 h-1.5 ${
              isCancelled
                ? "bg-red-500"
                : order.status === "delivered"
                ? "bg-emerald-500"
                : order.status === "ready"
                ? "bg-amber"
                : "bg-gradient-to-r from-amber to-forest"
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs text-amber font-bold tracking-wider uppercase">
                  {order.order_number}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-cream/30" />
                <span className="text-xs text-cream/60">
                  {new Date(order.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-cream">
                {isCancelled
                  ? "Order Cancelled"
                  : order.status === "delivered"
                  ? "Delivered & Savoring"
                  : order.status === "ready"
                  ? "Your Order is Ready!"
                  : order.status === "preparing"
                  ? "Barista Crafting Your Brew..."
                  : "Order Confirmed & Queued"}
              </h1>
            </div>

            {/* Status Badge */}
            <div className="flex flex-col items-end">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  isCancelled
                    ? "bg-red-500/10 text-red-400 border border-red-500/20"
                    : order.status === "delivered"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : order.status === "ready"
                    ? "bg-amber/20 text-amber border border-amber/40 animate-pulse"
                    : "bg-forest/40 text-amber border border-white/10"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current animate-ping" />
                {order.status}
              </span>

              {/* Table assignment */}
              <div className="flex items-center gap-1.5 mt-2 text-xs text-cream/60">
                <Utensils size={13} className="text-amber" /> Table #{order.table_number || "Counter"}
              </div>
            </div>
          </div>

          {/* Realtime Countdown Pill */}
          {!isCancelled && order.status !== "delivered" && estimatedMinutesLeft !== null && (
            <div className="mb-8 p-4 rounded-xl bg-forest/20 border border-amber/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber/10 border border-amber/30 flex items-center justify-center text-amber">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-cream/60">Estimated Serving Time</p>
                  <p className="font-serif text-lg font-bold text-cream">
                    {estimatedMinutesLeft > 0 ? `~${estimatedMinutesLeft} minutes` : "Arriving right now"}
                  </p>
                </div>
              </div>

              {/* Coffee Steam Micro-pulse */}
              <div className="relative flex items-center justify-center">
                <Coffee size={28} className="text-amber animate-bounce" />
              </div>
            </div>
          )}

          {/* Progress Timeline */}
          {!isCancelled && (
            <div className="relative pt-4 pb-2">
              {/* Timeline Connector Line */}
              <div className="absolute top-8 left-4 right-4 h-0.5 bg-white/10 -z-0 hidden sm:block">
                <motion.div
                  className="h-full bg-amber"
                  initial={{ width: "0%" }}
                  animate={{ width: `${(currentStep / (TIMELINE_STEPS.length - 1)) * 100}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>

              {/* Steps */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative z-10">
                {TIMELINE_STEPS.map((step, idx) => {
                  const isDone = idx < currentStep;
                  const isCurrent = idx === currentStep;
                  const Icon = step.icon;

                  return (
                    <div key={step.key} className="flex sm:flex-col items-center sm:text-center gap-4 sm:gap-2">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 shrink-0 ${
                          isDone
                            ? "bg-amber text-dark border-amber"
                            : isCurrent
                            ? "bg-dark-pure text-amber border-amber shadow-[0_0_15px_rgba(201,125,46,0.5)] scale-110"
                            : "bg-dark-pure text-cream/30 border-white/10"
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <h4
                          className={`text-xs font-bold tracking-wider uppercase ${
                            isCurrent ? "text-amber" : isDone ? "text-cream" : "text-cream/40"
                          }`}
                        >
                          {step.title}
                        </h4>
                        <p className="text-[11px] text-cream/50 mt-0.5 leading-snug hidden sm:block">
                          {step.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>

        {/* Brü Club Loyalty Stamp Notification */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8 p-4 rounded-xl bg-gradient-to-r from-amber/15 via-forest/20 to-dark-card border border-amber/30 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber flex items-center justify-center text-dark shadow-md shrink-0">
              <Award size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase font-bold tracking-wider text-amber">Brü Club Stamp Recorded</h4>
              <p className="text-xs text-cream/70">
                This order has added a gold wax seal to your Passport. 8 stamps unlocks a pour on the house!
              </p>
            </div>
          </div>
          <Link
            href="/menu"
            className="text-[11px] uppercase tracking-wider text-cream/80 hover:text-amber font-bold underline shrink-0"
          >
            View Passport
          </Link>
        </motion.div>

        {/* Itemized Order Ticket / Receipt */}
        <motion.div
          id="order-receipt-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-dark-card border border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl relative"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-forest flex items-center justify-center border border-amber/30">
                <span className="font-serif font-bold text-cream text-base">B</span>
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-cream">Brü Haus Coffee Roasters</h3>
                <p className="text-[11px] text-cream/50">308 IWC Surana, VIP Road, Surat</p>
              </div>
            </div>
            <button
              onClick={handleDownloadReceipt}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs text-cream/80 hover:text-amber transition-colors"
            >
              <Download size={14} />
              {isDownloading ? "Generating..." : "Save PDF"}
            </button>
          </div>

          {/* Customer Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 px-4 bg-white/5 rounded-xl mb-6 text-xs">
            <div>
              <span className="text-cream/40 block text-[10px] uppercase">Guest</span>
              <span className="font-semibold text-cream">{order.customer_name}</span>
            </div>
            <div>
              <span className="text-cream/40 block text-[10px] uppercase">Contact</span>
              <span className="font-semibold text-cream">{order.customer_phone}</span>
            </div>
            <div>
              <span className="text-cream/40 block text-[10px] uppercase">Destination</span>
              <span className="font-semibold text-amber">Table #{order.table_number || "Counter"}</span>
            </div>
            <div>
              <span className="text-cream/40 block text-[10px] uppercase">Payment</span>
              <span className="font-semibold text-emerald-400">Cash / Counter Pay</span>
            </div>
          </div>

          {order.taste_preferences && (
            <div className="mb-6 p-3 rounded-lg bg-amber/5 border border-amber/20 text-xs">
              <span className="text-amber font-semibold block text-[10px] uppercase mb-0.5">
                Barista Notes & Customizations:
              </span>
              <span className="text-cream/80">{order.taste_preferences}</span>
            </div>
          )}

          {/* Items Table */}
          <div className="divide-y divide-white/5 mb-6">
            {order.order_items && order.order_items.length > 0 ? (
              order.order_items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-white/5 text-amber text-xs font-mono font-bold flex items-center justify-center">
                      {item.quantity}x
                    </span>
                    <span className="text-cream font-medium">{item.item_name}</span>
                  </div>
                  <span className="font-mono text-cream/90 font-semibold">₹{item.item_price * item.quantity}</span>
                </div>
              ))
            ) : (
              <p className="py-4 text-xs text-cream/50 italic text-center">Items recorded on kitchen ticket</p>
            )}
          </div>

          {/* Cost Summary */}
          <div className="border-t border-white/10 pt-4 space-y-1.5 text-xs text-cream/70">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono text-cream">₹{Math.round(order.total_amount / 1.05)}</span>
            </div>
            <div className="flex justify-between">
              <span>CGST & SGST (5%)</span>
              <span className="font-mono text-cream">₹{order.total_amount - Math.round(order.total_amount / 1.05)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-cream pt-2 border-t border-white/10">
              <span className="font-serif">Total Amount</span>
              <span className="font-mono text-amber text-lg">₹{order.total_amount}</span>
            </div>
          </div>
        </motion.div>

        {/* Bottom Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/menu"
            className="w-full sm:w-auto px-6 py-3 bg-amber hover:bg-amber-dark text-dark font-bold text-xs uppercase tracking-widest rounded text-center transition-all duration-300 shadow-md"
          >
            Order Additional Brews
          </Link>
          <Link
            href="/reservations"
            className="w-full sm:w-auto px-6 py-3 bg-white/5 hover:bg-white/10 text-cream text-xs uppercase tracking-widest rounded text-center transition-colors"
          >
            Book Next Visit
          </Link>
        </div>
      </div>
    </div>
  );
}
