"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Coffee, Image as ImageIcon, Calendar, Users, MessageSquare, LogOut, Sparkles, LayoutDashboard, ShoppingBag, Menu, X } from "lucide-react";
import { useToast } from "@/components/Toast";

interface LayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: LayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu on path changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // If we are on the login page, render children directly without sidebar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    const supabase = createClient();
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      showToast("Access Revoked. Secure logout complete.", "info");
      router.push("/admin/login");
      router.refresh();
    } catch (e: any) {
      console.error("Logout failed:", e);
      showToast("Failed to secure logout. Please try again.", "error");
    }
  };

  const navLinks = [
    { href: "/admin", label: "Overview", icon: <LayoutDashboard size={14} /> },
    { href: "/admin/menu", label: "Menu Catalog", icon: <Coffee size={14} /> },
    { href: "/admin/orders", label: "Orders", icon: <ShoppingBag size={14} /> },
    { href: "/admin/gallery", label: "Vibes Gallery", icon: <ImageIcon size={14} /> },
    { href: "/admin/events", label: "Events Desk", icon: <Calendar size={14} /> },
    { href: "/admin/reservations", label: "Reservations", icon: <Users size={14} /> },
    { href: "/admin/contact", label: "Guest Messages", icon: <MessageSquare size={14} /> },
  ];

  return (
    <div className="min-h-screen bg-dark-pure flex flex-col md:flex-row text-cream">
      {/* Mobile Top Header */}
      <header className="md:hidden bg-dark-card border-b border-white/5 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-forest flex items-center justify-center border border-forest-light/40">
            <span className="font-serif font-bold text-cream text-xs leading-none">B</span>
          </div>
          <div>
            <span className="text-[7px] tracking-widest uppercase font-bold text-forest-light block">Roastery Console</span>
            <span className="font-serif text-xs font-bold text-cream">Brü Haus Admin</span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1 hover:text-forest-light text-cream transition-colors cursor-none clickable"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* 1. DESKTOP SIDEBAR PANEL */}
      <aside className="hidden md:flex w-64 bg-dark-card border-r border-white/5 flex-col justify-between p-6 flex-shrink-0">
        <div className="flex flex-col gap-8">
          {/* Brand Header */}
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <div className="w-8 h-8 rounded-full bg-forest flex items-center justify-center border border-forest-light/40 shadow-inner">
              <span className="font-serif font-bold text-cream text-base leading-none mt-0.5">B</span>
            </div>
            <div>
              <span className="text-[7px] tracking-widest uppercase font-bold text-forest-light block">Roastery Console</span>
              <span className="font-serif text-sm font-bold text-cream">Brü Haus Admin</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded text-xs font-semibold tracking-wide transition-all duration-200 cursor-none clickable ${
                    isActive
                      ? "bg-forest text-cream border border-forest-light/40 shadow-md shadow-forest-dark/40"
                      : "text-cream/70 hover:text-cream hover:bg-white/5"
                  }`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Toggle */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/20 border border-transparent hover:border-red-500/10 transition-all duration-200 cursor-none"
        >
          <LogOut size={14} />
          <span>Secure Logout</span>
        </button>
      </aside>

      {/* 2. MOBILE SIDEBAR OVERLAY DRAWER */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Backdrop overlay wrapper */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer content frame */}
          <aside className="relative w-64 bg-dark-card border-r border-white/5 flex flex-col justify-between p-6 h-full z-50 shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex flex-col gap-8">
              {/* Brand Header */}
              <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="w-8 h-8 rounded-full bg-forest flex items-center justify-center border border-forest-light/40 shadow-inner">
                  <span className="font-serif font-bold text-cream text-base leading-none mt-0.5">B</span>
                </div>
                <div>
                  <span className="text-[7px] tracking-widest uppercase font-bold text-forest-light block">Roastery Console</span>
                  <span className="font-serif text-sm font-bold text-cream">Brü Haus Admin</span>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1.5">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded text-xs font-semibold tracking-wide transition-all duration-200 cursor-none clickable ${
                        isActive
                          ? "bg-forest text-cream border border-forest-light/40 shadow-md shadow-forest-dark/40"
                          : "text-cream/70 hover:text-cream hover:bg-white/5"
                      }`}
                    >
                      {link.icon}
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Logout Toggle */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/20 border border-transparent hover:border-red-500/10 transition-all duration-200 cursor-none"
            >
              <LogOut size={14} />
              <span>Secure Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* 3. CONSOLE DISPLAY PANEL */}
      <main className="flex-grow overflow-y-auto h-[calc(100vh-65px)] md:h-screen p-4 md:p-10 bg-dark-pure relative">
        <div className="absolute w-[400px] h-[400px] bg-forest/5 rounded-full blur-[150px] top-1/4 left-1/4 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
