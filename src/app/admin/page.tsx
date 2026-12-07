"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Users,
  Coffee,
  Star,
  Clock,
  CalendarDays,
  Package,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// ─── Types ───────────────────────────────────
interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  table_number: string;
  total_amount: number;
  status: string;
  created_at: string;
}

interface OrderItem {
  id: string;
  order_id: string;
  item_name: string;
  item_price: number;
  quantity: number;
}

interface Reservation {
  id: string;
  status: string;
  date: string;
  created_at: string;
}

// ─── Custom Tooltip ──────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel-heavy px-3 py-2 rounded-lg border border-white/10 text-xs">
        <p className="text-cream/60 font-mono text-[10px] mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="font-semibold" style={{ color: p.color }}>
            {p.name}: {typeof p.value === "number" && p.name?.toLowerCase().includes("revenue") ? `₹${p.value.toLocaleString()}` : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Component ───────────────────────────────
export default function AdminOverviewPage() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  // Raw data
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menuCount, setMenuCount] = useState(0);
  const [galleryCount, setGalleryCount] = useState(0);
  const [eventCount, setEventCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);

  const supabase = createClient();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const [
        ordersRes,
        orderItemsRes,
        reservationsRes,
        menuRes,
        galleryRes,
        eventRes,
        messageRes,
      ] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("order_items").select("*"),
        supabase.from("reservations").select("*"),
        supabase.from("menu_items").select("*", { count: "exact", head: true }),
        supabase.from("gallery_photos").select("*", { count: "exact", head: true }),
        supabase.from("events").select("*", { count: "exact", head: true }),
        supabase.from("contact_submissions").select("*", { count: "exact", head: true }),
      ]);

      setOrders(ordersRes.data || []);
      setOrderItems(orderItemsRes.data || []);
      setReservations(reservationsRes.data || []);
      setMenuCount(menuRes.count || 0);
      setGalleryCount(galleryRes.count || 0);
      setEventCount(eventRes.count || 0);
      setMessageCount(messageRes.count || 0);
    } catch (e: any) {
      console.error(e);
      showToast("Failed to load dashboard data.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Computed Metrics ────────────────────────
  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + (o.total_amount || 0), 0),
    [orders]
  );

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const preparingOrders = orders.filter((o) => o.status === "preparing").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;

  const avgOrderValue = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelled");
    return valid.length > 0 ? Math.round(totalRevenue / valid.length) : 0;
  }, [orders, totalRevenue]);

  // Orders per day (last 7 days)
  const ordersPerDay = useMemo(() => {
    const days: { date: string; orders: number; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
      const dayOrders = orders.filter(
        (o) => o.created_at?.split("T")[0] === dateStr && o.status !== "cancelled"
      );
      days.push({
        date: label,
        orders: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + (o.total_amount || 0), 0),
      });
    }
    return days;
  }, [orders]);

  // Top selling items
  const topItems = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    orderItems.forEach((oi) => {
      if (!map[oi.item_name]) map[oi.item_name] = { name: oi.item_name, qty: 0, revenue: 0 };
      map[oi.item_name].qty += oi.quantity;
      map[oi.item_name].revenue += oi.item_price * oi.quantity;
    });
    return Object.values(map)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  }, [orderItems]);

  // Order status distribution for pie chart
  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const STATUS_COLORS: Record<string, string> = {
    pending: "#3ea075",
    preparing: "#60A5FA",
    ready: "#4ADE80",
    delivered: "#A1A1AA",
    cancelled: "#F87171",
  };

  // Peak hours analysis
  const peakHours = useMemo(() => {
    const hourCounts: number[] = new Array(24).fill(0);
    orders.forEach((o) => {
      if (o.created_at) {
        const h = new Date(o.created_at).getHours();
        hourCounts[h]++;
      }
    });
    // Show only hours 8am-11pm
    return hourCounts
      .map((count, hour) => ({
        hour: `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`,
        orders: count,
      }))
      .filter((_, i) => i >= 8 && i <= 23);
  }, [orders]);

  // Popular tables
  const tableCounts = useMemo(() => {
    const map: Record<string, number> = {};
    orders.filter((o) => o.status !== "cancelled").forEach((o) => {
      const t = o.table_number || "Unknown";
      map[t] = (map[t] || 0) + 1;
    });
    return Object.entries(map)
      .map(([table, count]) => ({ table: table === "takeaway" ? "Takeaway" : table === "bar" ? "Bar" : `T-${table}`, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [orders]);

  // Recent 5 orders
  const recentOrders = orders.slice(0, 5);

  // Today's metrics
  const todayStr = new Date().toISOString().split("T")[0];
  const todayOrders = orders.filter((o) => o.created_at?.split("T")[0] === todayStr);
  const todayRevenue = todayOrders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.total_amount || 0), 0);
  const todayReservations = reservations.filter((r) => r.date === todayStr).length;

  const formatRelativeTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getStatusDot = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-forest-light",
      preparing: "bg-blue-400",
      ready: "bg-green-400",
      delivered: "bg-zinc-400",
      cancelled: "bg-red-400",
    };
    return colors[status] || "bg-cream/40";
  };

  // ─── Render ────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center gap-2">
            <Sparkles size={12} className="text-amber animate-pulse" /> Console Home
          </span>
          <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold">Console Overview</h1>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-72 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* ─── Header ─── */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Console Home
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Console Overview
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Real-time roastery analytics. Track orders, revenue, popular items, and operational metrics.
        </p>
      </div>

      {/* ─── KPI Cards Row 1: Revenue & Orders ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[8px] tracking-widest uppercase font-bold text-forest-light">Total Revenue</span>
            <DollarSign size={14} className="text-forest-light/50" />
          </div>
          <span className="text-2xl font-bold font-mono text-cream">₹{totalRevenue.toLocaleString()}</span>
          <span className="text-[9px] text-cream/40">All time (excl. cancelled)</span>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[8px] tracking-widest uppercase font-bold text-green-400">Today&apos;s Revenue</span>
            <TrendingUp size={14} className="text-green-400/50" />
          </div>
          <span className="text-2xl font-bold font-mono text-cream">₹{todayRevenue.toLocaleString()}</span>
          <span className="text-[9px] text-cream/40">{todayOrders.length} orders today</span>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[8px] tracking-widest uppercase font-bold text-cream/60">Total Orders</span>
            <ShoppingBag size={14} className="text-cream/30" />
          </div>
          <span className="text-2xl font-bold font-mono text-cream">{totalOrders}</span>
          <span className="text-[9px] text-cream/40">Avg ₹{avgOrderValue} per order</span>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[8px] tracking-widest uppercase font-bold text-blue-400">Active Now</span>
            <Clock size={14} className="text-blue-400/50" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold font-mono text-cream">{pendingOrders + preparingOrders}</span>
          </div>
          <span className="text-[9px] text-cream/40">{pendingOrders} pending · {preparingOrders} preparing</span>
        </div>
      </div>

      {/* ─── KPI Cards Row 2: Inventory & Ops ─── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="p-2.5 bg-forest/20 rounded-lg"><Coffee size={16} className="text-forest-light" /></div>
          <div>
            <span className="text-lg font-bold font-mono text-cream">{menuCount}</span>
            <p className="text-[8px] text-cream/40 uppercase tracking-wider font-bold">Menu Items</p>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="p-2.5 bg-green-500/10 rounded-lg"><Package size={16} className="text-green-400" /></div>
          <div>
            <span className="text-lg font-bold font-mono text-cream">{deliveredOrders}</span>
            <p className="text-[8px] text-cream/40 uppercase tracking-wider font-bold">Delivered</p>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="p-2.5 bg-red-500/10 rounded-lg"><ShoppingBag size={16} className="text-red-400" /></div>
          <div>
            <span className="text-lg font-bold font-mono text-cream">{cancelledOrders}</span>
            <p className="text-[8px] text-cream/40 uppercase tracking-wider font-bold">Cancelled</p>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="p-2.5 bg-forest/20 rounded-lg"><Users size={16} className="text-forest-light" /></div>
          <div>
            <span className="text-lg font-bold font-mono text-cream">{todayReservations}</span>
            <p className="text-[8px] text-cream/40 uppercase tracking-wider font-bold">Today Bookings</p>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/10 rounded-lg"><MessageSquare size={16} className="text-purple-400" /></div>
          <div>
            <span className="text-lg font-bold font-mono text-cream">{messageCount}</span>
            <p className="text-[8px] text-cream/40 uppercase tracking-wider font-bold">Messages</p>
          </div>
        </div>
      </div>

      {/* ─── Charts Row 1: Revenue Trend + Order Status ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend (7 days) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-sm font-semibold text-cream">Revenue & Orders — Last 7 Days</h3>
              <p className="text-[9px] text-cream/40 mt-1">Daily breakdown of order volume and revenue</p>
            </div>
            <BarChart3 size={16} className="text-forest-light/40" />
          </div>
          {ordersPerDay.some((d) => d.orders > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={ordersPerDay} barGap={4}>
                <CartesianGrid stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "rgba(245,240,232,0.4)", fontSize: 9 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "rgba(245,240,232,0.3)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="orders" name="Orders" fill="#3ea075" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-cream/30 text-xs">
              No order data for the last 7 days
            </div>
          )}
        </div>

        {/* Order Status Pie */}
        <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
          <div className="mb-4">
            <h3 className="font-serif text-sm font-semibold text-cream">Order Status</h3>
            <p className="text-[9px] text-cream/40 mt-1">Distribution across all orders</p>
          </div>
          {statusDistribution.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusDistribution.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#666"} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-3 justify-center">
                {statusDistribution.map((s) => (
                  <div key={s.name} className="flex items-center gap-1.5 text-[9px] text-cream/60">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.name] }} />
                    <span className="capitalize">{s.name}</span>
                    <span className="font-mono text-cream/40">({s.value})</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-cream/30 text-xs">
              No orders yet
            </div>
          )}
        </div>
      </div>

      {/* ─── Charts Row 2: Top Items + Peak Hours ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Items */}
        <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-sm font-semibold text-cream">Top Selling Items</h3>
              <p className="text-[9px] text-cream/40 mt-1">Most ordered dishes by quantity</p>
            </div>
            <Star size={16} className="text-forest-light/40" />
          </div>
          {topItems.length > 0 ? (
            <div className="flex flex-col gap-3">
              {topItems.map((item, i) => {
                const maxQty = topItems[0]?.qty || 1;
                const pct = (item.qty / maxQty) * 100;
                return (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="text-[9px] font-mono text-cream/30 w-4 text-right">{i + 1}</span>
                    <div className="flex-grow">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-semibold text-cream truncate max-w-[180px]">{item.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono text-cream/50">{item.qty} sold</span>
                          <span className="text-[9px] font-mono text-emerald-400">₹{item.revenue.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-forest to-forest-light transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-cream/30 text-xs">
              No item data yet
            </div>
          )}
        </div>

        {/* Peak Hours */}
        <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-sm font-semibold text-cream">Peak Hours</h3>
              <p className="text-[9px] text-cream/40 mt-1">Order volume by hour (8AM–11PM)</p>
            </div>
            <Clock size={16} className="text-forest-light/40" />
          </div>
          {peakHours.some((h) => h.orders > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={peakHours}>
                <CartesianGrid stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: "rgba(245,240,232,0.35)", fontSize: 8 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
                  tickLine={false}
                  interval={1}
                />
                <YAxis
                  tick={{ fill: "rgba(245,240,232,0.3)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  width={20}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="orders" name="Orders" fill="#2D5847" radius={[3, 3, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-cream/30 text-xs">
              No order time data yet
            </div>
          )}
        </div>
      </div>

      {/* ─── Row 3: Revenue Line Chart + Table Popularity ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-sm font-semibold text-cream">Revenue Trend</h3>
              <p className="text-[9px] text-cream/40 mt-1">Daily revenue flow over the past week</p>
            </div>
            <TrendingUp size={16} className="text-green-400/40" />
          </div>
          {ordersPerDay.some((d) => d.revenue > 0) ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={ordersPerDay}>
                <CartesianGrid stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "rgba(245,240,232,0.4)", fontSize: 9 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "rgba(245,240,232,0.3)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#4ADE80"
                  strokeWidth={2}
                  dot={{ fill: "#4ADE80", r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#4ADE80" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-cream/30 text-xs">
              No revenue data yet
            </div>
          )}
        </div>

        {/* Table Popularity */}
        <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
          <div className="mb-5">
            <h3 className="font-serif text-sm font-semibold text-cream">Popular Tables</h3>
            <p className="text-[9px] text-cream/40 mt-1">Most ordered-from table seats</p>
          </div>
          {tableCounts.length > 0 ? (
            <div className="flex flex-col gap-3">
              {tableCounts.map((t, i) => {
                const maxCount = tableCounts[0]?.count || 1;
                const pct = (t.count / maxCount) * 100;
                return (
                  <div key={t.table} className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-cream/50 w-14 truncate">{t.table}</span>
                    <div className="flex-grow h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-forest to-forest-light transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-cream/40 w-6 text-right">{t.count}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[160px] text-cream/30 text-xs">
              No table data yet
            </div>
          )}
        </div>
      </div>

      {/* ─── Recent Orders Feed ─── */}
      <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-serif text-sm font-semibold text-cream">Recent Orders</h3>
            <p className="text-[9px] text-cream/40 mt-1">Latest incoming orders</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-[9px] uppercase tracking-widest font-bold text-forest-light hover:text-emerald-400 transition-colors flex items-center gap-1 cursor-none"
          >
            View All <ArrowRight size={10} />
          </Link>
        </div>
        {recentOrders.length > 0 ? (
          <div className="divide-y divide-white/5">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${getStatusDot(order.status)}`} />
                  <div>
                    <span className="text-xs font-semibold text-cream">{order.order_number}</span>
                    <span className="text-[10px] text-cream/40 ml-2">{order.customer_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-mono text-cream/50 capitalize px-2 py-0.5 rounded bg-white/5 border border-white/5">
                    {order.status}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-semibold">₹{order.total_amount}</span>
                  <span className="text-[9px] text-cream/30 font-mono">{formatRelativeTime(order.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center py-12 text-cream/30 text-xs">
            No orders placed yet. Orders will appear here in real-time.
          </div>
        )}
      </div>

      {/* ─── Quick Links ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { title: "Menu Catalog", count: menuCount, link: "/admin/menu", icon: <Coffee size={16} className="text-forest-light" /> },
          { title: "Orders", count: totalOrders, link: "/admin/orders", icon: <ShoppingBag size={16} className="text-forest-light" /> },
          { title: "Gallery", count: galleryCount, link: "/admin/gallery", icon: <CalendarDays size={16} className="text-forest-light" /> },
          { title: "Reservations", count: reservations.length, link: "/admin/reservations", icon: <Users size={16} className="text-forest-light" /> },
          { title: "Messages", count: messageCount, link: "/admin/contact", icon: <MessageSquare size={16} className="text-forest-light" /> },
        ].map((card) => (
          <Link
            key={card.title}
            href={card.link}
            className="glass-panel p-4 rounded-xl border border-white/5 hover:border-forest-light/20 transition-all duration-300 flex items-center gap-3 group cursor-none"
          >
            <div className="p-2 bg-white/5 rounded-lg border border-white/5">{card.icon}</div>
            <div>
              <span className="text-lg font-bold font-mono text-cream group-hover:text-forest-light transition-colors">{card.count}</span>
              <p className="text-[8px] text-cream/40 uppercase tracking-wider font-bold">{card.title}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
