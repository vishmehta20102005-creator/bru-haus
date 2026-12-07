"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { uploadImage } from "@/lib/uploadImage";
import { useToast } from "@/components/Toast";
import { Plus, Edit2, Trash2, Check, X, Upload, Sparkles, AlertCircle, Calendar } from "lucide-react";
import Image from "next/image";

interface EventItem {
  id: string;
  title: string;
  description: string;
  image_url: string;
  event_date: string;
  event_time: string;
  is_active: boolean;
}

export default function AdminEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form States
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");

  const [isActive, setIsActive] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageURL, setImageURL] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const supabase = createClient();

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("event_date", { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to load events.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleResetForm = () => {
    setEditingEvent(null);
    setTitle("");
    setDescription("");
    setEventDate("");
    setEventTime("");
    setIsActive(true);
    setSelectedFile(null);
    setImageURL("");
    setShowAddForm(false);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !eventDate || !eventTime) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    setIsSaving(true);
    try {
      let finalImgURL = imageURL;

      if (selectedFile) {
        showToast("Uploading media asset...", "info");
        finalImgURL = await uploadImage(selectedFile, "events");
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        image_url: finalImgURL,
        event_date: eventDate,
        event_time: eventTime.trim(),
        is_active: isActive,
      };

      if (editingEvent) {
        const { error } = await supabase
          .from("events")
          .update(payload)
          .eq("id", editingEvent.id);
        if (error) throw error;
        showToast("Event updated successfully.", "success");
      } else {
        const { error } = await supabase.from("events").insert(payload);
        if (error) throw error;
        showToast("Event scheduled successfully.", "success");
      }

      handleResetForm();
      fetchEvents();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to save event.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (event: EventItem) => {
    try {
      const { error } = await supabase
        .from("events")
        .update({ is_active: !event.is_active })
        .eq("id", event.id);

      if (error) throw error;
      showToast(`Event status updated successfully.`, "success");
      fetchEvents();
    } catch (e: any) {
      showToast(e.message || "Failed to toggle status.", "error");
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Delete this event schedule permanently?")) return;
    try {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;
      showToast("Event schedule deleted.", "info");
      fetchEvents();
    } catch (e: any) {
      showToast(e.message || "Failed to delete event.", "error");
    }
  };

  const handleEditTrigger = (event: EventItem) => {
    setEditingEvent(event);
    setTitle(event.title);
    setDescription(event.description);
    setEventDate(event.event_date);
    setEventTime(event.event_time);
    setIsActive(event.is_active);
    setImageURL(event.image_url || "");
    setShowAddForm(true);
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Header Banner */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Roastery Database
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Events Desk Scheduler
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Create, edit, and organize scheduled cupping, latte art contest brackets, or acoustic roastery happenings.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <div className="h-10 bg-white/5 rounded animate-pulse" />
          <div className="h-64 bg-white/5 rounded animate-pulse" />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-serif text-sm font-semibold text-cream">Upcoming Happenings</h3>
            <button
              onClick={() => {
                if (showAddForm) {
                  handleResetForm();
                } else {
                  setShowAddForm(true);
                }
              }}
              className="px-4 py-2 rounded bg-forest/20 border border-forest-light/30 hover:bg-forest/35 text-forest-light text-xs font-bold transition-all flex items-center gap-1.5 cursor-none"
            >
              <Plus size={14} /> {showAddForm ? "Close Editor" : "Schedule Event"}
            </button>
          </div>

          {/* Event Editor Form */}
          {showAddForm && (
            <form onSubmit={handleSaveEvent} className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl flex flex-col gap-4 text-xs">
              <h4 className="font-serif text-xs font-semibold text-forest-light uppercase tracking-wider mb-2 border-b border-white/5 pb-2">
                {editingEvent ? `Editing Event: ${editingEvent.title}` : "Schedule New Happening"}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Event Title *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="E.g. Latte Art Championship 2026"
                      className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Event Date *</label>
                      <input
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Event Time *</label>
                      <input
                        type="text"
                        required
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        placeholder="E.g. 7:00 PM - 10:00 PM"
                        className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>
                  </div>


                </div>

                {/* Poster upload and Description */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Event Poster / Backdrop</label>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/5">
                      {imageURL && (
                        <div className="relative w-16 h-16 rounded overflow-hidden border border-white/10 bg-dark flex-shrink-0">
                          <Image src={imageURL} alt="Poster Preview" fill className="object-cover" />
                        </div>
                      )}
                      <div className="flex-grow">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setSelectedFile(e.target.files[0]);
                              setImageURL(URL.createObjectURL(e.target.files[0]));
                            }
                          }}
                          className="text-xs text-cream/60"
                        />
                        <p className="text-[8px] text-cream/30 mt-1">Accepts poster PNG/JPEG. Saved to events storage.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Happening Description</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Detail the experience, master roasters attending, or admission terms..."
                      className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors resize-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 p-1">
                    <input
                      type="checkbox"
                      id="event-active-check"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="accent-forest-light cursor-none"
                    />
                    <label htmlFor="event-active-check" className="text-xs text-cream/80 cursor-none select-none">
                      Publish active instantly on sensory calendar
                    </label>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 mt-2 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="px-5 py-2 glass-panel hover:bg-white/5 border border-white/10 text-cream font-bold uppercase text-[9px] tracking-wider rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-forest hover:bg-forest-light disabled:bg-forest/50 disabled:cursor-not-allowed text-cream border border-forest-light/30 font-bold uppercase text-[9px] tracking-wider rounded"
                >
                  {isSaving ? "Saving Event..." : "Publish Happening"}
                </button>
              </div>
            </form>
          )}

          {/* Events Listings Table */}
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-xl border border-white/5 gap-3">
              <AlertCircle size={28} className="text-cream/30" />
              <p className="text-xs text-cream/50 italic font-light">No happenings scheduled yet. Schedule one above.</p>
            </div>
          ) : (
            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-cream/40 font-semibold text-[10px] uppercase tracking-wider">
                      <th className="py-4 px-4">Poster</th>
                      <th className="py-4 px-4">Title / Info</th>
                      <th className="py-4 px-4">Schedule Details</th>
                      <th className="py-4 px-4">Active</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {events.map((event) => (
                      <tr key={event.id} className="hover:bg-white/[2%] transition-colors">
                        <td className="py-4 px-4">
                          {event.image_url ? (
                            <div className="relative w-12 h-12 rounded border border-white/10 overflow-hidden bg-dark flex-shrink-0">
                              <Image src={event.image_url} alt={event.title} fill className="object-cover" />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded border border-white/5 bg-white/5 flex items-center justify-center text-cream/20">
                              <Calendar size={16} />
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1 max-w-[280px]">
                            <span className="font-serif font-bold text-cream text-sm leading-tight">{event.title}</span>
                            <span className="text-[10px] text-cream/45 line-clamp-2 leading-relaxed font-light">
                              {event.description || <span className="italic">No description provided.</span>}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-emerald-400 font-semibold">{event.event_date}</span>
                            <span className="text-[10px] text-cream/60">{event.event_time}</span>

                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <button
                            onClick={() => handleToggleActive(event)}
                            className={`p-1.5 rounded-full transition-colors cursor-none ${
                              event.is_active
                                ? "bg-green-950/40 border border-green-500/20 text-green-400"
                                : "bg-red-950/40 border border-red-500/20 text-red-400"
                            }`}
                          >
                            {event.is_active ? <Check size={10} /> : <X size={10} />}
                          </button>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex gap-2.5 justify-end">
                            <button
                              onClick={() => handleEditTrigger(event)}
                              className="p-1.5 hover:text-forest-light text-cream/40 transition-colors"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteEvent(event.id)}
                              className="p-1.5 hover:text-red-400 text-cream/40 transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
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
