"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, MapPin, Sparkles, X } from "lucide-react";
import { useToast } from "@/components/Toast";

export interface DBEventItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  event_date: string;
  event_time: string;
  location: string;
  is_active: boolean;
}

interface EventsPageClientProps {
  events: DBEventItem[];
}

function formatTime(timeStr: string): string {
  if (!timeStr) return '';
  // Handle already-formatted strings (e.g., "8:30 PM")
  if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
  // Parse HH:MM:SS or HH:MM
  const parts = timeStr.split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1] || '00';
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
}

export default function EventsPageClient({ events }: EventsPageClientProps) {
  const { showToast } = useToast();
  const [selectedEvent, setSelectedEvent] = useState<DBEventItem | null>(null);
  
  // RSVP Form States
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState("1");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenRsvp = (event: DBEventItem) => {
    setSelectedEvent(event);
  };

  const handleCloseRsvp = () => {
    setSelectedEvent(null);
    setName("");
    setPhone("");
    setGuests("1");
  };

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    
    setIsSubmitting(true);
    
    // Simulate API registration delay
    setTimeout(() => {
      setIsSubmitting(false);
      showToast(`RSVP Confirmed for ${selectedEvent?.title}! See you there.`, "success");
      handleCloseRsvp();
    }, 1500);
  };

  return (
    <div className="pt-28 pb-24 bg-dark min-h-screen relative z-10">
      {/* Background ambient lighting */}
      <div className="absolute w-[450px] h-[450px] bg-forest/10 rounded-full blur-[150px] top-1/3 left-1/4 pointer-events-none" />
      <div className="absolute w-[350px] h-[350px] bg-amber/5 rounded-full blur-[150px] bottom-1/3 right-1/4 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
            <Sparkles size={12} className="text-amber" /> The Happenings
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-cream font-bold mt-3">
            Upcoming Events
          </h1>
          <p className="text-cream/60 text-xs md:text-sm mt-4 font-light leading-relaxed">
            From listening sessions to masterclasses, we curate cultural gatherings that celebrate artistry, music, and the beautiful science of organic extraction.
          </p>
        </div>

        {/* Grid of Events */}
        {events.length === 0 ? (
          <div className="text-center py-20 text-cream/40 max-w-md mx-auto">
            <p className="text-sm font-light">No upcoming events listed yet. Check back soon or view our admin panel!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {events.map((event) => (
              <div
                key={event.id}
                className="glass-panel p-8 rounded-xl border border-white/5 hover:border-amber/20 transition-all duration-300 shadow-xl flex flex-col justify-between"
              >
                {/* Event Tag & Details */}
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] px-2.5 py-1 rounded bg-forest/30 border border-forest-light text-cream font-bold uppercase tracking-wider">
                      Event Seating
                    </span>
                  </div>
                  <h3 className="font-serif text-cream font-bold text-xl md:text-2xl mt-2 line-clamp-1">
                    {event.title}
                  </h3>
                  <p className="text-cream/55 text-xs font-light leading-relaxed mb-4 line-clamp-3">
                    {event.description}
                  </p>
                </div>

                {/* Timing Metadata Details */}
                <div className="border-t border-white/5 pt-5 flex flex-col gap-2 mb-6">
                  <div className="flex items-center gap-3 text-xs text-cream/70">
                    <Calendar size={14} className="text-amber flex-shrink-0" />
                    <span>{new Date(event.event_date).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-cream/70">
                    <Clock size={14} className="text-amber flex-shrink-0" />
                    <span>{formatTime(event.event_time)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-cream/70">
                    <MapPin size={14} className="text-amber flex-shrink-0" />
                    <span>{event.location}</span>
                  </div>
                </div>

                {/* RSVP Action */}
                <button
                  onClick={() => handleOpenRsvp(event)}
                  className="w-full py-3 bg-amber hover:bg-amber-dark text-dark font-bold text-xs tracking-widest uppercase transition-colors rounded shadow-md cursor-none"
                >
                  RSVP Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RSVP Drawer Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-dark-pure/85 backdrop-blur-sm">
            {/* Backdrop Closer */}
            <div className="absolute inset-0" onClick={handleCloseRsvp} />

            {/* Modal Box */}
            <div
              className="relative w-full max-w-md glass-panel-heavy border border-amber/20 rounded-xl shadow-2xl p-8 z-10"
            >
              <button
                onClick={handleCloseRsvp}
                className="absolute top-6 right-6 text-cream/40 hover:text-amber transition-colors cursor-none"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col gap-2 mb-6">
                <span className="text-[9px] uppercase tracking-widest text-amber font-bold">
                  RSVP Registration
                </span>
                <h3 className="font-serif text-cream font-bold text-xl leading-tight">
                  {selectedEvent.title}
                </h3>
                <p className="text-[10px] text-cream/50 leading-relaxed font-light mt-1">
                  Intimate spaces are limited. Fill in your details to secure your spot.
                </p>
              </div>

              <form onSubmit={handleSubmitRsvp} className="flex flex-col gap-4">
                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91"
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors"
                  />
                </div>

                {/* Guests */}
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Party Size
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors cursor-none"
                  >
                    <option value="1">1 Person</option>
                    <option value="2">2 People</option>
                    <option value="3">3 People</option>
                    <option value="4">4 People</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-amber hover:bg-amber-dark disabled:bg-amber/50 disabled:cursor-not-allowed text-dark font-bold text-xs tracking-widest uppercase transition-colors rounded shadow-md mt-4 flex items-center justify-center gap-2 cursor-none"
                >
                  {isSubmitting ? "Registering Spot..." : "Secure My Seat"}
                </button>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
