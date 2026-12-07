"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";
import { Trash2, Sparkles, AlertCircle, CheckCircle, Mail, MessageSquare, User } from "lucide-react";

interface Submission {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AdminContactPage() {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  const fetchSubmissions = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("contact_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to load guest reviews.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleToggleRead = async (sub: Submission) => {
    try {
      const { error } = await supabase
        .from("contact_submissions")
        .update({ is_read: !sub.is_read })
        .eq("id", sub.id);

      if (error) throw error;
      
      showToast(
        `Message from ${sub.name} marked as ${!sub.is_read ? "reviewed" : "unread"}.`,
        "success"
      );

      // Update state locally to prevent flicker
      setSubmissions((prev) =>
        prev.map((item) => (item.id === sub.id ? { ...item, is_read: !sub.is_read } : item))
      );
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to toggle read status.", "error");
    }
  };

  const handleDeleteSubmission = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete the feedback from ${name}?`)) return;

    try {
      const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
      if (error) throw error;

      showToast("Feedback record deleted.", "info");
      fetchSubmissions();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to delete feedback.", "error");
    }
  };



  return (
    <div className="flex flex-col gap-10">
      {/* Header Banner */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Guestbook Console
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Guest Messages & Reviews
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Review customer roastery feedback, toggle display approvals on the Home page, and analyze roastery experience calibrations.
        </p>
      </div>

      {/* Stats Quick panel */}
      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-cream/40">Total Submissions</span>
            <span className="text-xl font-bold font-mono text-cream">{submissions.length}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col gap-1 shadow-md">
            <span className="text-[8px] tracking-widest uppercase font-bold text-cream/40">Pending Review</span>
            <span className="text-xl font-bold font-mono text-cream/80">
              {submissions.filter((s) => !s.is_read).length}
            </span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <div className="h-10 bg-white/5 rounded animate-pulse" />
          <div className="h-64 bg-white/5 rounded animate-pulse" />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {submissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-xl border border-white/5 gap-3">
              <AlertCircle size={28} className="text-cream/30" />
              <p className="text-xs text-cream/50 italic font-light font-sans">No guest reviews submitted to the roastery.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className={`glass-panel p-6 rounded-xl border transition-all duration-300 flex flex-col justify-between gap-4 shadow-md ${
                    sub.is_read
                      ? "border-white/5 opacity-75 hover:opacity-100"
                      : "border-forest-light/20 bg-forest/10 hover:border-forest-light/45"
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    {/* Top Row - Reviewer Details */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-cream/60 flex-shrink-0">
                          <User size={14} />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-serif text-sm font-semibold text-cream leading-tight">{sub.name}</span>
                          <span className="text-[9px] font-mono text-cream/40 truncate max-w-[160px]" title={sub.email}>
                            {sub.email}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="flex flex-col gap-2">
                      <p className="text-[11px] text-cream/70 leading-relaxed font-light font-sans bg-black/10 p-3 rounded border border-white/[2%]">
                        "{sub.message}"
                      </p>
                    </div>
                  </div>

                  {/* Bottom Segment - Control buttons & timestamps */}
                  <div className="flex justify-between items-center pt-3 border-t border-white/5 text-[10px]">
                    <span className="text-[8px] font-mono text-cream/35">
                      {sub.created_at ? new Date(sub.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }) : ""}
                    </span>

                    <div className="flex gap-2">
                      {/* Check Read Toggle */}
                      <button
                        onClick={() => handleToggleRead(sub)}
                        className={`px-2.5 py-1.5 border rounded text-[9px] uppercase tracking-wider font-semibold transition-all flex items-center gap-1 cursor-none ${
                          sub.is_read
                            ? "bg-white/5 text-cream/40 border-white/10 hover:bg-white/10 hover:text-cream"
                            : "bg-forest/20 text-forest-light border-forest-light/35 hover:bg-forest/35"
                        }`}
                      >
                        <CheckCircle size={10} />
                        {sub.is_read ? "Mark Unread" : "Mark Reviewed"}
                      </button>

                      <button
                        onClick={() => handleDeleteSubmission(sub.id, sub.name)}
                        className="px-2.5 py-1.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-500/10 hover:border-red-500/20 rounded text-[9px] uppercase tracking-wider font-semibold transition-all flex items-center gap-1 cursor-none"
                      >
                        <Trash2 size={10} /> Delete
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
