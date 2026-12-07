"use client";

import React, { useState } from "react";
import { Calendar, Clock, Users, MessageSquare, Sparkles, CheckCircle, ArrowLeft, MapPin, Download, Mail } from "lucide-react";
import { useToast } from "@/components/Toast";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

// Premium Time slots aligned with operating hours
const TIME_SLOTS = [
  "8:30 AM",
  "10:00 AM",
  "11:30 AM",
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
  "5:30 PM",
  "7:00 PM",
  "8:30 PM",
  "10:00 PM",
  "11:00 PM",
];

export default function ReservationsPage() {
  const { showToast } = useToast();

  // Booking Form States
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [partySize, setPartySize] = useState<number>(2);
  const [requests, setRequests] = useState("");
  
  // Interaction/Success States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState("");

  // Ticket Messaging States
  const [whatsAppSending, setWhatsAppSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !date || !timeSlot) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    setIsSubmitting(true);

    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from("reservations")
        .insert({
          name,
          phone,
          date,
          email: "not-provided",
          time_slot: timeSlot,
          party_size: partySize,
          special_requests: requests || null,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      // Generate a neat reference code from DB entry id or custom logic
      const refId = data.id ? `BRU-${String(data.id).split("-")[0].toUpperCase()}` : `BRU-${Math.floor(1000 + Math.random() * 9000)}`;
      setBookingId(refId);
      setBookingConfirmed(true);
      showToast(`Reservation Confirmed! Reference Code: ${refId}`, "success");
    } catch (error: any) {
      console.error("Booking reservation failed:", error);
      showToast(error.message || "Failed to secure reservation. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadTicket = async () => {
    try {
      showToast("Generating high-fidelity PDF ticket...", "info");
      
      // Dynamic imports inside the client-only handler to avoid SSR issues
      const { default: jsPDF } = await import("jspdf");

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [160, 100], // Premium card dimension
      });

      // 1. Charcoal Background
      doc.setFillColor(18, 18, 18);
      doc.rect(0, 0, 160, 100, "F");

      // 2. Amber/Golden border
      doc.setDrawColor(201, 125, 46);
      doc.setLineWidth(1);
      doc.rect(4, 4, 152, 92, "D");

      // 3. Deep Forest Green overlay block (left section)
      doc.setFillColor(30, 58, 47);
      doc.rect(5, 5, 105, 90, "F");

      // 4. Ticket separator (Amber dashed line)
      doc.setDrawColor(201, 125, 46);
      doc.setLineDashPattern([1.5, 1.5], 0);
      doc.line(110, 5, 110, 95);
      doc.setLineDashPattern([], 0); // reset

      // 5. Left Section Typography & Details
      // Brand Title
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("BRÜ HAUS", 10, 16);

      // Sub-label
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(201, 125, 46);
      doc.text("SPEAKEASY SEATING", 80, 14);

      // Accent dividing line
      doc.setDrawColor(201, 125, 46);
      doc.setLineWidth(0.3);
      doc.line(10, 20, 100, 20);

      // Grid Row 1
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("GUEST NAME", 10, 29);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(name.toUpperCase(), 10, 35);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("BOOKING CODE", 60, 29);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(201, 125, 46);
      doc.text(bookingId, 60, 35);

      // Grid Row 2
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("BOOKING DATE", 10, 48);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(date, 10, 54);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("RESERVED TIME", 60, 48);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(timeSlot, 60, 54);

      // Location details
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(245, 240, 232);
      doc.text("LOCATION: 308, IWC - SURANA, VIP ROAD, SURAT", 10, 75);
      doc.setTextColor(201, 125, 46);
      doc.text("PRESENT PASS AT COUNTER UPON ARRIVAL", 10, 81);

      // 6. Right Ticket Stub Details
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("PARTY SIZE", 115, 18);
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(201, 125, 46);
      doc.text(`${partySize} ${partySize === 1 ? 'PERSON' : 'PEOPLE'}`, 115, 24);

      // Draw high-fidelity vector barcode lines
      doc.setDrawColor(201, 125, 46);
      let barX = 115;
      const widths = [1, 2, 0.5, 1.5, 2.5, 0.8, 1.2, 2.2, 0.5, 1.8, 1, 1.5, 2.5, 0.8, 1.2];
      widths.forEach((w) => {
        doc.setLineWidth(w * 0.3); // Scale line width
        doc.line(barX, 35, barX, 58);
        barX += w * 0.3 + 1.1;
      });

      doc.setFont("helvetica", "normal");
      doc.setTextColor(245, 240, 232);
      doc.setFontSize(6);
      doc.text(bookingId, 124, 63);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(201, 125, 46);
      doc.setFontSize(7);
      doc.text("A COFFEE RITUAL AWAITS", 114, 82);

      doc.save(`bruhaus_ticket_${bookingId}.pdf`);
      showToast("Golden ticket downloaded as PDF!", "success");
    } catch (error) {
      console.error("PDF generation failed:", error);
      showToast("Failed to download PDF. Falling back to text ticket...", "error");
      const textContent = `
=============================================
             BRÜ HAUS SPEAKEASY
          SEATING BOARDING TICKET
=============================================
GUEST NAME:   ${name.toUpperCase()}
BOOKING CODE: ${bookingId}
PARTY SIZE:   ${partySize} ${partySize === 1 ? 'PERSON' : 'PEOPLE'}
DATE:         ${date}
TIME:         ${timeSlot}
LOCATION:     308, IWC - Surana, VIP Road, Surat
=============================================
        A SPEAKEASY COFFEE RITUAL AWAITS
=============================================
      `;
      const element = document.createElement("a");
      const file = new Blob([textContent], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = `bruhaus_ticket_${bookingId}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      showToast("Seating ticket downloaded successfully!", "success");
    }
  };

  const handleSendWhatsAppDirect = async () => {
    setWhatsAppSending(true);
    showToast("Preparing your PDF ticket for transmission...", "info");

    try {
      const { default: jsPDF } = await import("jspdf");

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [160, 100], // Premium card dimension
      });

      // 1. Charcoal Background
      doc.setFillColor(18, 18, 18);
      doc.rect(0, 0, 160, 100, "F");

      // 2. Amber/Golden border
      doc.setDrawColor(201, 125, 46);
      doc.setLineWidth(1);
      doc.rect(4, 4, 152, 92, "D");

      // 3. Deep Forest Green overlay block (left section)
      doc.setFillColor(30, 58, 47);
      doc.rect(5, 5, 105, 90, "F");

      // 4. Ticket separator (Amber dashed line)
      doc.setDrawColor(201, 125, 46);
      doc.setLineDashPattern([1.5, 1.5], 0);
      doc.line(110, 5, 110, 95);
      doc.setLineDashPattern([], 0); // reset

      // 5. Left Section Typography & Details
      // Brand Title
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("BRÜ HAUS", 10, 16);

      // Sub-label
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(201, 125, 46);
      doc.text("SPEAKEASY SEATING", 80, 14);

      // Accent dividing line
      doc.setDrawColor(201, 125, 46);
      doc.setLineWidth(0.3);
      doc.line(10, 20, 100, 20);

      // Grid Row 1
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("GUEST NAME", 10, 29);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(name.toUpperCase(), 10, 35);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("BOOKING CODE", 60, 29);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(201, 125, 46);
      doc.text(bookingId, 60, 35);

      // Grid Row 2
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("BOOKING DATE", 10, 48);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(date, 10, 54);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("RESERVED TIME", 60, 48);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(timeSlot, 60, 54);

      // Location details
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(245, 240, 232);
      doc.text("LOCATION: 308, IWC - SURANA, VIP ROAD, SURAT", 10, 75);
      doc.setTextColor(201, 125, 46);
      doc.text("PRESENT PASS AT COUNTER UPON ARRIVAL", 10, 81);

      // 6. Right Ticket Stub Details
      doc.setTextColor(245, 240, 232);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("PARTY SIZE", 115, 18);
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(201, 125, 46);
      doc.text(`${partySize} ${partySize === 1 ? 'PERSON' : 'PEOPLE'}`, 115, 24);

      // Draw high-fidelity vector barcode lines
      doc.setDrawColor(201, 125, 46);
      let barX = 115;
      const widths = [1, 2, 0.5, 1.5, 2.5, 0.8, 1.2, 2.2, 0.5, 1.8, 1, 1.5, 2.5, 0.8, 1.2];
      widths.forEach((w) => {
        doc.setLineWidth(w * 0.3); // Scale line width
        doc.line(barX, 35, barX, 58);
        barX += w * 0.3 + 1.1;
      });

      doc.setFont("helvetica", "normal");
      doc.setTextColor(245, 240, 232);
      doc.setFontSize(6);
      doc.text(bookingId, 124, 63);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(201, 125, 46);
      doc.setFontSize(7);
      doc.text("A COFFEE RITUAL AWAITS", 114, 82);

      const pdfBlob = doc.output("blob");
      const pdfFile = new File([pdfBlob], `bruhaus_ticket_${bookingId}.pdf`, {
        type: "application/pdf",
      });

      const shareText = "Please present this confirmation at the roastery counter. A sensory coffee ritual awaits you! ☕✨";

      // Check if Web Share API with files is supported (e.g. mobile iOS/Android)
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          text: shareText,
        });
        showToast("Reservation ticket shared successfully!", "success");
      } else {
        // Fallback for desktops: Download PDF and open WhatsApp Web with unblocked synchronous prompt
        doc.save(`bruhaus_ticket_${bookingId}.pdf`);
        
        const formattedPhone = phone.replace(/[^0-9]/g, "");
        const encodedText = encodeURIComponent(shareText);
        window.open(`https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodedText}`, "_blank");
        showToast("PDF downloaded! WhatsApp opened to transmit the pass.", "success");
      }
    } catch (error) {
      console.error("PDF transmission failed:", error);
      showToast("Error generating or transmitting PDF.", "error");
    } finally {
      setWhatsAppSending(false);
    }
  };

  const handleReset = () => {
    setBookingConfirmed(false);
    setBookingId("");
    setName("");
    setPhone("");
    setDate("");
    setTimeSlot("");
    setPartySize(2);
    setRequests("");
  };

  return (
    <div className="pt-28 pb-24 bg-dark min-h-screen relative z-10">
      {/* Background ambient lighting */}
      <div className="absolute w-[450px] h-[450px] bg-forest/10 rounded-full blur-[150px] top-1/4 left-1/4 pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] bg-amber/5 rounded-full blur-[150px] bottom-1/4 right-1/4 pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        {!bookingConfirmed ? (
          <>
            {/* Page Header */}
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
                <Sparkles size={12} className="text-amber" /> Seating Desk
              </span>
              <h1 className="font-serif text-4xl md:text-6xl text-cream font-bold mt-3">
                Book A Table
              </h1>
              <p className="text-cream/60 text-xs md:text-sm mt-4 font-light leading-relaxed">
                Reserve an intimate forest green leather booth, a listening corner, or a coffee bar seat. Reservations operate on standard 90-minute blocks.
              </p>
            </div>

            {/* Reservation Form */}
            <div className="glass-panel p-8 md:p-10 rounded-xl border border-white/5 shadow-2xl">
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                
                {/* 1. Contact Details */}
                <div className="flex flex-col gap-4 border-b border-white/5 pb-6">
                  <h3 className="font-serif text-amber font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber" /> 1. Contact Details
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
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

                    <div className="flex flex-col gap-1.5">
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
                  </div>
                </div>

                {/* 2. Seating Details */}
                <div className="flex flex-col gap-4 border-b border-white/5 pb-6">
                  <h3 className="font-serif text-amber font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber" /> 2. Seating Selection
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Date picker */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold flex items-center gap-1">
                        <Calendar size={10} className="text-amber" /> Select Date
                      </label>
                      <input
                        type="date"
                        required
                        value={date}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors cursor-none"
                      />
                    </div>

                    {/* Party Size Selector */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold flex items-center gap-1">
                        <Users size={10} className="text-amber" /> Party Size
                      </label>
                      
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5, 6].map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setPartySize(size)}
                            className={`w-10 h-10 rounded-full text-xs font-bold transition-all duration-300 cursor-none flex items-center justify-center border ${
                              partySize === size
                                ? "bg-amber border-amber text-dark"
                                : "bg-dark-card border-white/10 text-cream hover:border-amber/50"
                            }`}
                          >
                            {size === 6 ? "6+" : size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Time Slot Grid */}
                <div className="flex flex-col gap-4 border-b border-white/5 pb-6">
                  <h3 className="font-serif text-amber font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber" /> 3. Available Slots
                  </h3>

                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2 rounded text-[10px] tracking-wider font-bold transition-all duration-300 cursor-none border ${
                          timeSlot === slot
                            ? "bg-amber border-amber text-dark"
                            : "bg-dark-card border-white/10 text-cream hover:border-amber/50"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Special Requests */}
                <div className="flex flex-col gap-4">
                  <h3 className="font-serif text-amber font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber" /> 4. Special Request
                  </h3>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold flex items-center gap-1">
                      <MessageSquare size={10} className="text-amber" /> Special requests or dietary needs (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={requests}
                      onChange={(e) => setRequests(e.target.value)}
                      placeholder="E.g. Quiet booth, high chair, wheelchair accessibility, cupping masterclass seat..."
                      className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors resize-none"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-amber hover:bg-amber-dark disabled:bg-amber/50 text-dark font-bold text-xs tracking-widest uppercase transition-colors rounded shadow-md mt-4 flex items-center justify-center gap-2 cursor-none"
                >
                  {isSubmitting ? "Processing Reservation..." : "Confirm Ritual Reservation"}
                </button>

              </form>
            </div>
          </>
        ) : (
          /* 5. SUCCESS STATE GOLDEN TICKET BOARDING PASS */
          <div className="flex flex-col items-center gap-8 py-8">
            <div className="text-center max-w-md flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-amber/10 border border-amber flex items-center justify-center text-amber mb-2 animate-bounce">
                <CheckCircle size={30} />
              </div>
              <h2 className="font-serif text-cream font-bold text-3xl">Seating Confirmed</h2>
              <p className="text-cream/60 text-xs leading-relaxed font-light">
                Your luxury coffee experience at Brü Haus Surat has been booked. Present this ticket at the counter upon arrival.
              </p>
            </div>

            {/* GOLDEN BOARDING PASS TICKET CARD */}
            <div id="bruhaus-boarding-ticket" className="relative w-full max-w-xl bg-dark-card border border-amber/35 rounded-2xl overflow-hidden shadow-2xl border-glow flex flex-col md:flex-row">
              
              {/* Left Ticket Hub (Guest Details) */}
              <div className="flex-grow p-8 flex flex-col justify-between gap-8 border-b md:border-b-0 md:border-r border-dashed border-amber/35">
                
                {/* Branding Top */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-forest flex items-center justify-center border border-amber/30">
                      <span className="font-serif font-bold text-cream text-[10px] leading-none mt-0.5">B</span>
                    </div>
                    <span className="font-serif text-xs font-bold text-cream">Brü Haus</span>
                  </div>
                  <span className="text-[8px] tracking-widest uppercase font-bold text-amber px-2 py-0.5 rounded bg-amber/15 border border-amber/25">
                    Speakeasy Seating
                  </span>
                </div>

                {/* Main Middle Row (Timing Grid) */}
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div>
                    <p className="text-[8px] uppercase tracking-widest text-cream/40 font-bold">Guest Name</p>
                    <p className="text-sm font-semibold text-cream truncate mt-0.5">{name}</p>
                  </div>
                  <div>
                    <p className="text-[8px] uppercase tracking-widest text-cream/40 font-bold">Booking Code</p>
                    <p className="text-sm font-bold text-amber font-mono mt-0.5">{bookingId}</p>
                  </div>
                  <div>
                    <p className="text-[8px] uppercase tracking-widest text-cream/40 font-bold">Booking Date</p>
                    <p className="text-xs text-cream/80 mt-0.5">{date}</p>
                  </div>
                  <div>
                    <p className="text-[8px] uppercase tracking-widest text-cream/40 font-bold">Extracted Time</p>
                    <p className="text-xs text-cream/80 mt-0.5">{timeSlot}</p>
                  </div>
                </div>

                {/* Bottom Row */}
                <div className="flex items-center gap-3 text-[10px] text-cream/40 leading-none">
                  <MapPin size={10} className="text-amber" />
                  <span>308 IWC Surana, VIP Road, Surat</span>
                </div>

              </div>

              {/* Right Ticket Stub (Verification) */}
              <div className="w-full md:w-48 p-8 bg-forest/10 flex flex-col justify-between items-center gap-6 text-center">
                
                <div className="flex flex-col items-center gap-1.5">
                  <p className="text-[8px] uppercase tracking-widest text-cream/40 font-bold">Size</p>
                  <div className="flex items-center gap-1.5 text-cream font-bold">
                    <Users size={12} className="text-amber" />
                    <span className="text-base">{partySize} {partySize === 1 ? "Person" : "People"}</span>
                  </div>
                </div>

                {/* Mock Barcode decoration */}
                <div className="flex flex-col items-center gap-2 w-full">
                  <div className="w-full h-10 flex gap-0.5 items-end justify-center bg-transparent opacity-65">
                    {[1, 3, 2, 4, 1, 2, 4, 3, 1, 2, 4, 2, 3, 1, 4, 2].map((w, idx) => (
                      <div
                        key={idx}
                        className="bg-amber"
                        style={{
                          width: `${w * 1.5}px`,
                          height: "100%",
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[8px] font-mono text-cream/30">{bookingId}</span>
                </div>

                <span className="text-[8px] uppercase tracking-widest text-cream/40 leading-tight">
                  A coffee ritual awaits
                </span>

              </div>

            </div>

            {/* Registered Coordinates Info */}
            <div className="text-[10px] text-cream/40 text-center font-light tracking-wide max-w-md">
              Your registered coordinates: Phone: <span className="text-amber font-mono font-medium">{phone}</span>
            </div>

            {/* Download & WhatsApp Action CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-xl">
              <button
                onClick={handleDownloadTicket}
                className="w-full sm:w-1/2 inline-flex flex-col items-center justify-center gap-1.5 px-6 py-4 bg-amber hover:bg-amber-dark text-dark font-bold rounded shadow-md border-glow hover:scale-105 transition-all duration-300 cursor-none"
              >
                <div className="flex items-center gap-2">
                  <Download size={13} />
                  <span className="text-[10px] tracking-widest uppercase">Download PDF</span>
                </div>
                <span className="text-[8px] opacity-75 font-normal tracking-wide text-center">Golden Boarding Card</span>
              </button>

              <button
                onClick={handleSendWhatsAppDirect}
                disabled={whatsAppSending}
                className="w-full sm:w-1/2 inline-flex flex-col items-center justify-center gap-1.5 px-6 py-4 bg-[#25D366] hover:bg-[#128C7E] disabled:bg-white/10 text-white font-bold rounded shadow-md hover:scale-105 transition-all duration-300 cursor-none border border-[#25D366]/20"
              >
                <div className="flex items-center gap-2">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.456L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.745 1.451 5.436 0 9.86-4.413 9.863-9.83.001-2.624-1.023-5.092-2.884-6.956C16.51 1.966 14.05 .944 11.43 .943 6.002.943 1.579 5.352 1.576 10.771c-.002 1.632.428 3.224 1.245 4.636l-.993 3.63 3.72-.977c1.38.752 2.85 1.124 4.5 1.124h.009zm10.46-7.306c-.272-.137-1.614-.797-1.863-.888-.249-.09-.431-.137-.613.137-.182.273-.703.888-.862 1.07-.159.182-.318.205-.59.069-.272-.137-1.15-.424-2.19-1.353-.809-.722-1.356-1.615-1.515-1.888-.159-.273-.017-.42.119-.556.123-.122.272-.318.408-.477.136-.159.182-.273.272-.455.09-.182.046-.341-.023-.477-.069-.136-.613-1.477-.84-2.023-.22-.53-.442-.457-.613-.466-.159-.008-.34-.01-.523-.01-.182 0-.477.069-.727.341-.249.273-.953.932-.953 2.273 0 1.341.977 2.636 1.113 2.818.136.182 1.92 2.932 4.654 4.114.65.28 1.157.448 1.554.574.653.208 1.248.178 1.718.108.524-.078 1.614-.659 1.841-1.295.227-.636.227-1.182.159-1.295-.069-.113-.249-.182-.522-.319z" />
                  </svg>
                  <span className="text-[10px] tracking-widest uppercase">{whatsAppSending ? "Sending..." : "WhatsApp Send"}</span>
                </div>
                <span className="text-[8px] opacity-75 font-normal tracking-wide truncate max-w-full">To {phone}</span>
              </button>
            </div>

            {/* Back Button */}
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 text-xs text-amber hover:text-amber-light font-bold tracking-widest uppercase transition-colors cursor-none mt-2"
            >
              <ArrowLeft size={12} /> Make Another Seating Reservation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
