"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, Sparkles } from "lucide-react";
import { useToast } from "@/components/Toast";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const { showToast } = useToast();
  
  // Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    setIsSubmitting(true);

    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("contact_submissions")
        .insert({
          name,
          email,
          message,
          is_read: false,
        });

      if (error) throw error;

      showToast("Thank you! Your roastery experience has been engraved in our Guestbook.", "success");
      
      // Reset Form
      setName("");
      setEmail("");
      setMessage("");
    } catch (err: any) {
      console.error("Failed to save message:", err);
      showToast(err.message || "Failed to submit message. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-dark min-h-screen relative z-10">
      {/* Background ambient light */}
      <div className="absolute w-[400px] h-[400px] bg-forest/10 rounded-full blur-[150px] top-1/4 left-1/4 pointer-events-none" />
      <div className="absolute w-[450px] h-[450px] bg-amber/5 rounded-full blur-[150px] bottom-1/4 right-1/4 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
            <Sparkles size={12} className="text-amber" /> Connect With Us
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-cream font-bold mt-3">
            Contact the Haus
          </h1>
          <p className="text-cream/60 text-xs md:text-sm mt-4 font-light leading-relaxed">
            Leave us a review to engrave your roastery journey, or find our late-night operating hours and contact details below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto items-start">
          
          {/* LEFT COLUMN: Map, Address, Hours */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            
            {/* Contact Details Card */}
            <div className="glass-panel p-6 rounded-xl border border-white/5 flex flex-col gap-5">
              <h3 className="font-serif text-cream font-semibold text-lg border-b border-white/5 pb-2">
                Information Desk
              </h3>
              
              <ul className="flex flex-col gap-4 text-xs">
                <li className="flex items-start gap-4">
                  <MapPin size={16} className="text-amber mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-cream mb-0.5">Address</p>
                    <p className="text-cream/50 leading-relaxed">
                      308, IWC - Surana, VIP Road,<br />Surat, Gujarat, India
                    </p>
                  </div>
                </li>
                
                <li className="flex items-start gap-4">
                  <Clock size={16} className="text-amber mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-cream mb-0.5">Operation Hours</p>
                    <p className="text-cream/50">Mon – Fri: 8:00 AM – 11:30 PM</p>
                    <p className="text-cream/50">Sat – Sun: 8:00 AM – 1:00 AM (Late Night)</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <Phone size={16} className="text-amber mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-cream mb-0.5">Phone Call</p>
                    <p className="text-cream/50">+91 261 408 8888</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <Mail size={16} className="text-amber mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-cream mb-0.5">Electronic Mail</p>
                    <p className="text-cream/50">hello@bruhaus.co.in</p>
                  </div>
                </li>
              </ul>
              
              <div className="border-t border-white/5 pt-4 flex justify-between items-center text-xs">
                <span className="text-cream/40 font-bold uppercase tracking-widest">Follow Us</span>
                <a
                  href="https://instagram.com/bruhaus_official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-amber hover:text-amber-light font-bold"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051C.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                  <span>@bruhaus_official</span>
                </a>
              </div>
            </div>

            {/* Dark Styled grayscaled Map Iframe */}
            <div className="relative h-64 w-full rounded-xl overflow-hidden border border-white/10 shadow-lg">
              <iframe
                title="Brü Haus Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3720.906466986518!2d72.78440537596825!3d21.156121483390906!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be053d26210efad%3A0xe510b991b1df4000!2sVIP%20Road%2C%20Surat%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{
                  border: 0,
                  filter: "grayscale(1) invert(0.9) contrast(1.15) brightness(0.9)",
                }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Review Form */}
          <div className="lg:col-span-7">
            <div className="glass-panel p-8 rounded-xl border border-white/5 shadow-xl flex flex-col gap-6">
              <div className="flex flex-col gap-1 border-b border-white/5 pb-4">
                <h3 className="font-serif text-cream font-semibold text-xl">
                  Customer Guestbook & Review Desk
                </h3>
                <p className="text-[10px] text-cream/40 leading-relaxed font-light mt-1">
                  Engrave your roastery experience. Your thoughts will be showcased on our live Home Page gallery.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                      Your Email (Confidential)
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Your Roastery Story / Experience
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your sensory visit, the coffee taste notes, the vinyl jazz mood..."
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors resize-none"
                  />
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-amber hover:bg-amber-dark disabled:bg-amber/50 text-dark font-bold text-xs tracking-widest uppercase transition-colors rounded shadow-md mt-4 flex items-center justify-center gap-2 cursor-none"
                >
                  {isSubmitting ? (
                    "Engraving Testimony..."
                  ) : (
                    <>
                      <span>Submit Message to Guestbook</span>
                      <Send size={12} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
