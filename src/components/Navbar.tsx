"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/orders", label: "Track Order" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/events", label: "Events" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <motion.header
      className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-dark-pure/90 backdrop-blur-md border-b border-white/5 py-4"
          : "bg-transparent py-6"
      }`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Brand Circular Logo Badge */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-forest flex items-center justify-center border border-amber/30 group-hover:border-amber transition-colors duration-300">
            <span className="font-serif font-bold text-cream text-lg leading-none mt-0.5 group-hover:text-amber transition-colors duration-300">
              B
            </span>
          </div>
          <span className="font-serif text-lg tracking-wider font-bold text-cream flex items-center">
            Brü<span className="text-amber font-light italic ml-0.5">Haus</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="relative text-xs tracking-widest uppercase hover:text-amber transition-colors duration-300 text-cream/80 py-1"
              >
                {link.label}
                {isActive && (
                  <motion.span
                    className="absolute bottom-0 left-0 w-full h-[2px] bg-amber"
                    layoutId="activeNavLink"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Action Button & Hamburger Toggle */}
        <div className="flex items-center gap-4">
          <Link
            href="/reservations"
            className="hidden md:inline-flex items-center justify-center px-5 py-2 bg-amber hover:bg-amber-dark text-dark font-bold text-[10px] tracking-widest uppercase transition-all duration-300 rounded shadow-md border-glow hover:scale-105"
          >
            Reserve
          </Link>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-cream hover:text-amber transition-colors duration-300"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-dark-card border-b border-white/5 absolute top-full left-0 w-full overflow-hidden"
          >
            <div className="px-6 py-8 flex flex-col gap-5">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm tracking-widest uppercase py-2 border-b border-white/5 ${
                      isActive ? "text-amber font-semibold" : "text-cream/70 hover:text-amber"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/reservations"
                className="w-full py-3 bg-amber hover:bg-amber-dark text-dark font-bold text-center text-xs tracking-widest uppercase transition-colors duration-300 rounded shadow-md mt-2"
              >
                Reserve a Table
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
