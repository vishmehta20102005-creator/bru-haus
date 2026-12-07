"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { Trash2, Sparkles, AlertCircle, Search, Filter, ShoppingBag, Clock, ChevronDown, ChevronUp, Package } from "lucide-react";

interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  item_price: number;
  quantity: number;
  created_at?: string;
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  table_number: string;
  taste_preferences: string;
  total_amount: number;
  status: "pending" | "preparing" | "ready" | "delivered" | "cancelled";
  created_at: string;
  order_items?: OrderItem[];
}

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState("");

  const supabase = createClient();

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to load orders.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleUpdateStatus = async (id: string, customerName: string, newStatus: Order["status"]) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      showToast(`Order for ${customerName} updated to ${newStatus}.`, "success");

      // Update local state directly to prevent a full reload layout flicker
      setOrders((prev) =>
        prev.map((order) => (order.id === id ? { ...order, status: newStatus } : order))
      );
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to update order status.", "error");
    }
  };

  const handleDeleteOrder = async (id: string, orderNumber: string) => {
    if (!confirm(`Delete order #${orderNumber} permanently?`)) return;

    try {
      const { error } = await supabase.from("orders").delete().eq("id", id);
      if (error) throw error;

      showToast("Order record purged.", "info");
      fetchOrders();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to delete order.", "error");
    }
  };

  // Format relative time
  const formatRelativeTime = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Filter & Search Logic
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_phone.includes(searchTerm) ||
      order.order_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesDate = !dateFilter || order.created_at.startsWith(dateFilter);

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusBadgeStyles = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-amber-950/50 text-amber border border-amber/20";
      case "preparing":
        return "bg-blue-950/50 text-blue-400 border border-blue-500/20";
      case "ready":
        return "bg-green-950/50 text-green-400 border border-green-500/20";
      case "delivered":
        return "bg-cream/10 text-cream/70 border border-cream/20";
      case "cancelled":
        return "bg-red-950/50 text-red-400 border border-red-500/20";
      default:
        return "bg-amber-950/50 text-amber border border-amber/20";
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Header Banner */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Orders Console
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Orders Console
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Track incoming orders, update preparation status, and manage table delivery across the roastery floor.
        </p>
      </div>

      {/* Stats Quick panel */}
      {!isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-cream/40">Total Orders</span>
            <span className="text-xl font-bold font-mono text-cream">{orders.length}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-forest-light">Pending</span>
            <span className="text-xl font-bold font-mono text-forest-light">
              {orders.filter((o) => o.status === "pending").length}
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-blue-400">Preparing</span>
            <span className="text-xl font-bold font-mono text-blue-400">
              {orders.filter((o) => o.status === "preparing").length}
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-green-400">Ready</span>
            <span className="text-xl font-bold font-mono text-green-400">
              {orders.filter((o) => o.status === "ready").length}
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-cream">Delivered</span>
            <span className="text-xl font-bold font-mono text-cream">
              {orders.filter((o) => o.status === "delivered").length}
            </span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <div className="h-12 bg-white/5 rounded animate-pulse" />
          <div className="h-64 bg-white/5 rounded animate-pulse" />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Search, Status Filter & Date Filter Controls */}
          <div className="glass-panel p-5 rounded-xl border border-white/5 shadow-xl flex flex-col md:flex-row gap-4 items-center justify-between text-xs">
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto flex-grow max-w-2xl">
              {/* Search input */}
              <div className="relative flex-grow">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/40" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search customer name, phone, or order #..."
                  className="w-full bg-dark border border-white/10 pl-10 pr-4 py-2.5 text-xs text-cream rounded-lg focus:outline-none focus:border-forest-light transition-colors cursor-none"
                />
              </div>

              {/* Status Select filter */}
              <div className="relative min-w-[150px]">
                <Filter size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/40" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-dark border border-white/10 pl-8 pr-4 py-2.5 text-xs text-cream rounded-lg focus:outline-none focus:border-forest-light transition-colors cursor-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="preparing">Preparing</option>
                  <option value="ready">Ready</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Date Filter picker */}
              <div className="relative min-w-[160px]">
                <Clock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/40" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full bg-dark border border-white/10 pl-8 pr-4 py-2.5 text-xs text-cream rounded-lg focus:outline-none focus:border-forest-light transition-colors cursor-none"
                />
              </div>
            </div>

            {/* Clear filters trigger */}
            {(searchTerm || statusFilter !== "all" || dateFilter) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setDateFilter("");
                }}
                className="text-[10px] text-forest-light hover:text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1 cursor-none flex-shrink-0"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Table display */}
          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-xl border border-white/5 gap-3">
              <AlertCircle size={28} className="text-cream/30" />
              <p className="text-xs text-cream/50 italic font-light">No orders found matching search filters.</p>
            </div>
          ) : (
            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-cream/40 font-semibold text-[10px] uppercase tracking-wider">
                      <th className="py-4 px-4 w-8"></th>
                      <th className="py-4 px-4">Order #</th>
                      <th className="py-4 px-4">Customer</th>
                      <th className="py-4 px-4">Table</th>
                      <th className="py-4 px-4">Items</th>
                      <th className="py-4 px-4">Total</th>
                      <th className="py-4 px-4">Status & Calibrations</th>
                      <th className="py-4 px-4">Time</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredOrders.map((order) => (
                      <React.Fragment key={order.id}>
                        <tr className="hover:bg-white/[2%] transition-colors">
                          {/* Expand toggle */}
                          <td className="py-4 px-4">
                            <button
                              onClick={() => toggleRow(order.id)}
                              className="text-cream/40 hover:text-forest-light transition-colors cursor-none"
                              title="Toggle order items"
                            >
                              {expandedRows.has(order.id) ? (
                                <ChevronUp size={14} />
                              ) : (
                                <ChevronDown size={14} />
                              )}
                            </button>
                          </td>

                          {/* Order number */}
                          <td className="py-4 px-4">
                            <span className="font-mono font-bold text-emerald-400 text-[11px]">
                              #{order.order_number}
                            </span>
                          </td>

                          {/* Customer details */}
                          <td className="py-4 px-4">
                            <div className="flex flex-col gap-1">
                              <span className="font-serif text-sm font-semibold text-cream">{order.customer_name}</span>
                              <span className="text-[10px] font-mono text-cream/50">{order.customer_phone}</span>
                            </div>
                          </td>

                          {/* Table number */}
                          <td className="py-4 px-4">
                            <span className="px-2.5 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-cream font-bold inline-flex items-center gap-1.5">
                              <ShoppingBag size={10} className="text-forest-light" />
                              T-{order.table_number}
                            </span>
                          </td>

                          {/* Items count */}
                          <td className="py-4 px-4">
                            <span className="text-cream/70 text-[11px] flex items-center gap-1">
                              <Package size={11} className="text-cream/40" />
                              {order.order_items?.length || 0} item{(order.order_items?.length || 0) !== 1 ? "s" : ""}
                            </span>
                          </td>

                          {/* Total */}
                          <td className="py-4 px-4">
                            <span className="font-mono font-bold text-cream text-[11px]">
                              ₹{Number(order.total_amount).toLocaleString("en-IN")}
                            </span>
                          </td>

                          {/* Status interactive select badge */}
                          <td className="py-4 px-4">
                            <div className="relative inline-block">
                              <select
                                value={order.status}
                                onChange={(e) => handleUpdateStatus(order.id, order.customer_name, e.target.value as Order["status"])}
                                className={`px-2.5 py-1 rounded text-[9px] uppercase tracking-widest font-bold font-mono border focus:outline-none transition-all duration-200 cursor-none appearance-none pr-7 bg-no-repeat bg-[right_0.5rem_center] bg-[length:0.5rem] ${getStatusBadgeStyles(order.status)}`}
                                style={{
                                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='rgba(245,240,232,0.6)' stroke-width='3'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`
                                }}
                              >
                                <option value="pending" className="bg-dark text-cream">Pending</option>
                                <option value="preparing" className="bg-dark text-cream">Preparing</option>
                                <option value="ready" className="bg-dark text-cream">Ready</option>
                                <option value="delivered" className="bg-dark text-cream">Delivered</option>
                                <option value="cancelled" className="bg-dark text-cream">Cancelled</option>
                              </select>
                            </div>
                          </td>

                          {/* Time */}
                          <td className="py-4 px-4">
                            <span className="text-[10px] text-cream/60 flex items-center gap-1 font-mono">
                              <Clock size={11} className="text-cream/40" />
                              {formatRelativeTime(order.created_at)}
                            </span>
                          </td>

                          {/* Action buttons */}
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => handleDeleteOrder(order.id, order.order_number)}
                              className="p-1.5 hover:text-red-400 text-cream/40 transition-colors cursor-none"
                              title="Delete Order"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>

                        {/* Expanded order items row */}
                        {expandedRows.has(order.id) && (
                          <tr className="bg-white/[1%]">
                            <td colSpan={9} className="py-3 px-4">
                              <div className="ml-8 border-l-2 border-forest-light/30 pl-4">
                                {order.taste_preferences && (
                                  <div className="mb-3 text-[10px] text-cream/50">
                                    <span className="font-bold text-forest-light uppercase tracking-widest">Taste Preferences:</span>{" "}
                                    <span className="italic">{order.taste_preferences}</span>
                                  </div>
                                )}
                                {order.order_items && order.order_items.length > 0 ? (
                                  <table className="w-full text-[10px]">
                                    <thead>
                                      <tr className="text-cream/30 uppercase tracking-widest font-bold">
                                        <th className="py-1.5 text-left">Item</th>
                                        <th className="py-1.5 text-center">Qty</th>
                                        <th className="py-1.5 text-right">Price</th>
                                        <th className="py-1.5 text-right">Subtotal</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {order.order_items.map((item) => (
                                        <tr key={item.id} className="text-cream/70">
                                          <td className="py-1.5 font-medium text-cream/80">{item.item_name}</td>
                                          <td className="py-1.5 text-center font-mono">{item.quantity}</td>
                                          <td className="py-1.5 text-right font-mono">₹{Number(item.item_price).toLocaleString("en-IN")}</td>
                                          <td className="py-1.5 text-right font-mono text-emerald-400">
                                            ₹{(Number(item.item_price) * item.quantity).toLocaleString("en-IN")}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                ) : (
                                  <p className="text-[10px] text-cream/25 italic">No items recorded for this order.</p>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
