"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { Trash2, Sparkles, AlertCircle, Search, Calendar, Users, Clock, Filter, MessageSquare, Check, X, ShieldAlert } from "lucide-react";

interface Reservation {
  id: string;
  name: string;
  phone: string;
  date: string;
  time_slot: string;
  party_size: number;
  special_requests: string;
  status: "pending" | "confirmed" | "cancelled";
  created_at?: string;
}

export default function AdminReservationsPage() {
  const { showToast } = useToast();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState("");

  const supabase = createClient();

  const fetchReservations = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("reservations")
        .select("*")
        .order("date", { ascending: false })
        .order("time_slot", { ascending: true });

      if (error) throw error;
      setReservations(data || []);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to load reservations.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleUpdateStatus = async (id: string, currentName: string, newStatus: "pending" | "confirmed" | "cancelled") => {
    try {
      const { error } = await supabase
        .from("reservations")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      showToast(`Reservation for ${currentName} updated to ${newStatus}.`, "success");
      
      // Update local state directly to prevent a full reload layout flicker
      setReservations((prev) =>
        prev.map((res) => (res.id === id ? { ...res, status: newStatus } : res))
      );
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to update reservation status.", "error");
    }
  };

  const handleDeleteReservation = async (id: string, name: string) => {
    if (!confirm(`Delete reservation entry for ${name} permanently?`)) return;

    try {
      const { error } = await supabase.from("reservations").delete().eq("id", id);
      if (error) throw error;

      showToast("Reservation record purged.", "info");
      fetchReservations();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to delete reservation.", "error");
    }
  };

  // Filter & Search Logic
  const filteredReservations = reservations.filter((res) => {
    const matchesSearch =
      res.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.phone.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || res.status === statusFilter;
    const matchesDate = !dateFilter || res.date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusBadgeStyles = (status: "pending" | "confirmed" | "cancelled") => {
    switch (status) {
      case "confirmed":
        return "bg-green-950/50 text-green-400 border border-green-500/20";
      case "cancelled":
        return "bg-red-950/50 text-red-400 border border-red-500/20";
      case "pending":
      default:
        return "bg-amber-950/50 text-amber border border-amber/20";
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Header Banner */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Seating Console
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Reservations Manager
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Monitor table bookings, filter upcoming dates, adjust approval statuses, and manage speakeasy seating quotas.
        </p>
      </div>

      {/* Stats Quick panel */}
      {!isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-cream/40">Total Bookings</span>
            <span className="text-xl font-bold font-mono text-cream">{reservations.length}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-forest-light">Pending Check-in</span>
            <span className="text-xl font-bold font-mono text-forest-light">
              {reservations.filter((r) => r.status === "pending").length}
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-green-400">Confirmed Slots</span>
            <span className="text-xl font-bold font-mono text-green-400">
              {reservations.filter((r) => r.status === "confirmed").length}
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-red-400">Cancelled Passes</span>
            <span className="text-xl font-bold font-mono text-red-400">
              {reservations.filter((r) => r.status === "cancelled").length}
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
                  placeholder="Search guest name or phone number..."
                  className="w-full bg-dark border border-white/10 pl-10 pr-4 py-2.5 text-xs text-cream rounded-lg focus:outline-none focus:border-forest-light transition-colors"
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
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Date Filter picker */}
              <div className="relative min-w-[160px]">
                <Calendar size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/40" />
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
          {filteredReservations.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-xl border border-white/5 gap-3">
              <AlertCircle size={28} className="text-cream/30" />
              <p className="text-xs text-cream/50 italic font-light">No reservation bookings found matching search filters.</p>
            </div>
          ) : (
            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-cream/40 font-semibold text-[10px] uppercase tracking-wider">
                      <th className="py-4 px-4">Guest Details</th>
                      <th className="py-4 px-4">Schedule</th>
                      <th className="py-4 px-4">Party Details</th>
                      <th className="py-4 px-4">Special Requests</th>
                      <th className="py-4 px-4">Status & Calibrations</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredReservations.map((res) => (
                      <tr key={res.id} className="hover:bg-white/[2%] transition-colors">
                        {/* Guest details */}
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-serif text-sm font-semibold text-cream">{res.name}</span>
                            <span className="text-[10px] font-mono text-cream/50">{res.phone}</span>
                          </div>
                        </td>

                        {/* Timing schedule */}
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-semibold text-cream flex items-center gap-1">
                              <Calendar size={11} className="text-forest-light" /> {res.date}
                            </span>
                            <span className="text-[10px] text-cream/60 flex items-center gap-1 font-mono">
                              <Clock size={11} className="text-cream/40" /> {res.time_slot}
                            </span>
                          </div>
                        </td>

                        {/* Size */}
                        <td className="py-4 px-4">
                          <span className="px-2.5 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-cream font-bold inline-flex items-center gap-1.5">
                            <Users size={10} className="text-forest-light" />
                            {res.party_size} {res.party_size === 1 ? "Guest" : "Guests"}
                          </span>
                        </td>

                        {/* Requests description */}
                        <td className="py-4 px-4">
                          <div className="max-w-[200px] text-[10px] text-cream/65 leading-relaxed">
                            {res.special_requests ? (
                              <p className="line-clamp-2" title={res.special_requests}>
                                {res.special_requests}
                              </p>
                            ) : (
                              <span className="text-cream/25 italic">No requests</span>
                            )}
                          </div>
                        </td>

                        {/* Status interactive select badge */}
                        <td className="py-4 px-4">
                          <div className="relative inline-block">
                            <select
                              value={res.status}
                              onChange={(e) => handleUpdateStatus(res.id, res.name, e.target.value as any)}
                              className={`px-2.5 py-1 rounded text-[9px] uppercase tracking-widest font-bold font-mono border focus:outline-none transition-all duration-200 cursor-none appearance-none pr-7 bg-no-repeat bg-[right_0.5rem_center] bg-[length:0.5rem] ${getStatusBadgeStyles(res.status)}`}
                              style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='rgba(245,240,232,0.6)' stroke-width='3'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`
                              }}
                            >
                              <option value="pending" className="bg-dark text-cream">Pending</option>
                              <option value="confirmed" className="bg-dark text-cream">Confirmed</option>
                              <option value="cancelled" className="bg-dark text-cream">Cancelled</option>
                            </select>
                          </div>
                        </td>

                        {/* Action buttons */}
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleDeleteReservation(res.id, res.name)}
                            className="p-1.5 hover:text-red-400 text-cream/40 transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>

                      </tr>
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
