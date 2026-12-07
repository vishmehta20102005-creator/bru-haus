"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useToast } from "@/components/Toast";

export default function Footer() {
  const { showToast } = useToast();

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Thank you for joining our Roastery Club!", "success");
    const form = e.target as HTMLFormElement;
    form.reset();
  };

  return (
    <footer className="bg-dark-pure border-t border-white/5 pt-16 pb-8 text-cream/70">
      {/* Massive Infinite-Scrolling Kinetic Marquee */}
      <div className="w-full overflow-hidden border-b border-white/5 pb-12 mb-12 select-none kinetic-marquee-container">
        <div className="flex whitespace-nowrap overflow-x-hidden select-none">
          <div className="inline-flex animate-marquee py-2 gap-8 font-serif font-medium uppercase text-lg sm:text-2xl md:text-3xl tracking-widest">
            <span className="kinetic-marquee-text text-cream opacity-10">BRÜ HAUS ROASTERY • LATE NIGHT SPEAKEASY • EVERY BEAN HAS A STORY •&nbsp;</span>
            <span className="kinetic-marquee-text text-cream opacity-10">BRÜ HAUS ROASTERY • LATE NIGHT SPEAKEASY • EVERY BEAN HAS A STORY •&nbsp;</span>
          </div>
          <div className="inline-flex animate-marquee py-2 gap-8 font-serif font-medium uppercase text-lg sm:text-2xl md:text-3xl tracking-widest" aria-hidden="true">
            <span className="kinetic-marquee-text text-cream opacity-10">BRÜ HAUS ROASTERY • LATE NIGHT SPEAKEASY • EVERY BEAN HAS A STORY •&nbsp;</span>
            <span className="kinetic-marquee-text text-cream opacity-10">BRÜ HAUS ROASTERY • LATE NIGHT SPEAKEASY • EVERY BEAN HAS A STORY •&nbsp;</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
        {/* Brand Story Column */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-forest flex items-center justify-center border border-amber/30">
              <span className="font-serif font-bold text-cream text-lg leading-none mt-0.5">B</span>
            </div>
            <span className="font-serif text-lg tracking-wider font-bold text-cream">
              Brü<span className="text-amber font-light italic ml-0.5">Haus</span>
            </span>
          </Link>
          <p className="font-serif italic text-sm text-cream/60 max-w-sm mt-2 leading-relaxed">
            "Every Bean Has A Story"
          </p>
          <p className="text-xs leading-relaxed text-cream/40 max-w-sm">
            Discover specialty coffee meets upscale cinematic speakeasy. Experience single-origin roasting masterclasses and curated tastings on VIP Road, Surat.
          </p>
          <div className="flex items-center gap-4 mt-2">
            <a
              href="https://instagram.com/bruhaus_official"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber/10 flex items-center justify-center text-cream/80 hover:text-amber border border-white/5 hover:border-amber/30 transition-all duration-300"
              aria-label="Instagram"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051C.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Location & Timings Column */}
        <div className="flex flex-col gap-4">
          <h4 className="font-serif text-cream font-semibold tracking-wider text-sm uppercase border-b border-white/5 pb-2">
            Hours & Location
          </h4>
          <ul className="flex flex-col gap-3 text-xs leading-relaxed mt-2">
            <li className="flex items-start gap-3">
              <Clock size={16} className="text-amber mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-cream">Opening Hours</p>
                <p className="text-cream/50 mt-1">Mon – Fri: 8:00 AM – 11:30 PM</p>
                <p className="text-cream/50">Sat – Sun: 8:00 AM – 1:00 AM (Late Night)</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={16} className="text-amber mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-cream">Address</p>
                <p className="text-cream/50 mt-1">
                  308, IWC - Surana, VIP Road,<br />Surat, Gujarat, India
                </p>
              </div>
            </li>
          </ul>
        </div>

        {/* Newsletter & Contact Column */}
        <div className="flex flex-col gap-4">
          <h4 className="font-serif text-cream font-semibold tracking-wider text-sm uppercase border-b border-white/5 pb-2">
            Roastery Club Newsletter
          </h4>
          <p className="text-xs text-cream/40 leading-relaxed mt-2">
            Join our mailing list to receive exclusive invitations to cupping sessions, jazz nights, and seasonal menu releases.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="flex gap-2 mt-2">
            <input
              type="email"
              placeholder="Your email address"
              required
              className="bg-dark-card border border-white/10 px-4 py-2 text-xs text-cream rounded flex-grow focus:outline-none focus:border-amber transition-colors"
            />
            <button
              type="submit"
              className="bg-amber hover:bg-amber-dark text-dark font-bold text-[10px] tracking-widest uppercase px-4 py-2 rounded transition-colors cursor-none"
            >
              Join
            </button>
          </form>
          <div className="flex flex-col gap-2 mt-2 text-xs text-cream/40">
            <div className="flex items-center gap-2">
              <Phone size={12} className="text-amber flex-shrink-0" />
              <span>+91 261 408 8888</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={12} className="text-amber flex-shrink-0" />
              <span>hello@bruhaus.co.in</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer bottom bar */}
      <div className="max-w-7xl mx-auto px-6 border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-cream/30">
        <p>© {new Date().getFullYear()} Brü Haus. All rights reserved.</p>
        <p className="tracking-wider">
          Crafted in Surat, Gujarat • Designed for Speakeasy Coffee Culture
        </p>
      </div>
    </footer>
  );
}
