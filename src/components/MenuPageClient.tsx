"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Sparkles, Compass, CheckCircle2, ShoppingBag, Plus, Minus, Trash2, X, ShoppingCart, Search, Award, Lock, KeyRound } from "lucide-react";
import { useToast } from "@/components/Toast";
import { createClient } from "@/lib/supabase/client";
import FlavorMatcherModal from "@/components/FlavorMatcherModal";
import LoyaltyAndSecretModal from "@/components/LoyaltyAndSecretModal";

export interface MenuCategoryItem {
  id: string;
  name: string;
  display_order: number;
}

export interface MenuItemItem {
  id: string;
  category_id: string;
  title: string;
  price: number;
  description: string;
  image: string;
  tasting_notes?: string[];
  ingredients?: string[];
  origin?: string;
  allergens?: string[];
  is_available: boolean;
  is_featured: boolean;
  display_order: number;
}

interface CartItem {
  item: MenuItemItem;
  quantity: number;
}

interface FlyingParticle {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  xPath: number[];
  yPath: number[];
}

const playClinkSound = () => {
  if (typeof window === "undefined") return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Crisp click synthesizer:
    // We combine a short higher sine overtone and a low thud, filtered to make it sharp and mechanical
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(1800, now); // Crisp metallic spike

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(3200, now); // Ultra-high selection tick

    const masterGain = ctx.createGain();
    
    // High-pass filter cuts all muddy frequencies, maintaining clean interaction feel
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1000, now);

    osc1.connect(masterGain);
    osc2.connect(masterGain);
    masterGain.connect(filter);
    filter.connect(ctx.destination);

    // Extremely fast attack and micro decay
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.12, now + 0.002); // Sharp attack
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08); // Tiny decay (80ms)

    osc1.start(now);
    osc2.start(now);

    osc1.stop(now + 0.1);
    osc2.stop(now + 0.1);

    setTimeout(() => {
      ctx.close();
    }, 150);
  } catch (err) {
    console.warn("AudioContext bypassed:", err);
  }
};

interface MenuPageClientProps {
  categories: MenuCategoryItem[];
  items: MenuItemItem[];
}

export default function MenuPageClient({ categories, items }: MenuPageClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  // Flavor Matcher & Loyalty Modals
  const [showFlavorMatcher, setShowFlavorMatcher] = useState(false);
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);
  const [loyaltyInitialTab, setLoyaltyInitialTab] = useState<"loyalty" | "secret">("loyalty");
  
  // Cart & Ordering States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  
  // Flying particles state
  const [flyingParticles, setFlyingParticles] = useState<FlyingParticle[]>([]);
  const [cartPulse, setCartPulse] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const triggerCartPulse = () => {
    setCartPulse(true);
    setTimeout(() => {
      setCartPulse(false);
    }, 450);
  };
  
  // Order Form Details
  const [orderName, setOrderName] = useState("");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderTable, setOrderTable] = useState("1");
  const [tastePreferences, setTastePreferences] = useState("");

  // Retain order state, categories, sections, and customer details on page refresh
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bruhaus_cart");
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
      
      const savedSection = localStorage.getItem("bruhaus_active_section");
      if (savedSection && savedSection !== "null" && savedSection !== "undefined") {
        setActiveSection(savedSection);
      }

      const savedCategory = localStorage.getItem("bruhaus_active_category");
      if (savedCategory) {
        setActiveCategory(savedCategory);
      }

      const savedName = localStorage.getItem("bruhaus_order_name");
      if (savedName) setOrderName(savedName);

      const savedPhone = localStorage.getItem("bruhaus_order_phone");
      if (savedPhone) setOrderPhone(savedPhone);

      const savedTable = localStorage.getItem("bruhaus_order_table");
      if (savedTable) setOrderTable(savedTable);

      const savedPrefs = localStorage.getItem("bruhaus_taste_prefs");
      if (savedPrefs) setTastePreferences(savedPrefs);
    } catch (e) {
      console.warn("Could not load state from localStorage:", e);
    }
  }, []);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("bruhaus_cart", JSON.stringify(cart));
    } catch (e) {
      console.warn("Could not save cart to localStorage:", e);
    }
  }, [cart]);

  // Sync active section to localStorage
  useEffect(() => {
    try {
      if (activeSection === null) {
        localStorage.removeItem("bruhaus_active_section");
      } else {
        localStorage.setItem("bruhaus_active_section", activeSection);
      }
    } catch (e) {
      console.warn("Could not save active section to localStorage:", e);
    }
  }, [activeSection]);

  // Sync active category to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("bruhaus_active_category", activeCategory);
    } catch (e) {
      console.warn("Could not save active category to localStorage:", e);
    }
  }, [activeCategory]);

  // Sync order form info to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("bruhaus_order_name", orderName);
      localStorage.setItem("bruhaus_order_phone", orderPhone);
      localStorage.setItem("bruhaus_order_table", orderTable);
      localStorage.setItem("bruhaus_taste_prefs", tastePreferences);
    } catch (e) {
      console.warn("Could not save order details to localStorage:", e);
    }
  }, [orderName, orderPhone, orderTable, tastePreferences]);

  // Menu sections grouping categories into logical cards
  const MENU_SECTIONS = [
    {
      id: "coffee",
      title: "Coffee",
      subtitle: "Espresso, Cold Brew & Cofftails",
      emoji: "☕",
      gradient: "from-amber/8 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-amber/30",
      categorySlugs: ["Hot Espresso", "Iced Espresso", "Cofftails", "Frappé"],
    },
    {
      id: "specials",
      title: "Barista Specials",
      subtitle: "Signature Brews & Matcha",
      emoji: "✨",
      gradient: "from-forest/8 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-forest/30",
      categorySlugs: ["Barista Special", "Matcha Lab", "Manual Brewings"],
    },
    {
      id: "beverages",
      title: "Beverages",
      subtitle: "Mocktails, Teas & Shakes",
      emoji: "🧃",
      gradient: "from-amber/6 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-amber/25",
      categorySlugs: ["Mocktails", "Trending Tealogy", "Shake It Off", "Protein Coffee"],
    },
    {
      id: "sandwiches",
      title: "Sandwiches & Wraps",
      subtitle: "Multigrain, Croissant & Wraps",
      emoji: "🥪",
      gradient: "from-forest/6 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-forest/25",
      categorySlugs: ["Multigrain Sandwiches", "Croissant Sandwiches", "Toast", "Wraps"],
    },
    {
      id: "mains",
      title: "Mains",
      subtitle: "Pasta, Rice & Burgers",
      emoji: "🍝",
      gradient: "from-amber/7 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-amber/30",
      categorySlugs: ["Pasta", "Rice", "Charcoal Burger"],
    },
    {
      id: "light",
      title: "Light Bites",
      subtitle: "Salads, Fries & Hummus",
      emoji: "🥗",
      gradient: "from-forest/7 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-forest/30",
      categorySlugs: ["Quick Bites", "Salad", "Hummus"],
    },
    {
      id: "desserts",
      title: "Desserts",
      subtitle: "Cheesecakes, Brownies & Bowls",
      emoji: "🍰",
      gradient: "from-amber/8 to-dark-pure/60",
      borderColor: "border-white/5 hover:border-amber/30",
      categorySlugs: ["Desserts", "Protein Smoothie Bowl"],
    },
  ];

  // Get category IDs for the active section
  const activeSectionData = MENU_SECTIONS.find((s) => s.id === activeSection);
  const sectionCategoryIds = activeSectionData
    ? categories
        .filter((c) => activeSectionData.categorySlugs.includes(c.name))
        .map((c) => c.id)
    : [];
  const sectionCategories = categories.filter((c) => sectionCategoryIds.includes(c.id));

  const filteredItems = searchQuery.trim() !== ""
    ? items.filter((item) => {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesIngredients = item.ingredients && item.ingredients.some(ing => ing.toLowerCase().includes(query));
        
        // If we are inside a section, also enforce section boundary
        if (activeSection) {
          const matchesSection = activeCategory === "all"
            ? sectionCategoryIds.includes(item.category_id)
            : item.category_id === activeCategory;
          if (!matchesSection) return false;
        }
        
        return matchesTitle || matchesDesc || matchesIngredients;
      })
    : activeSection
      ? items.filter((item) =>
          activeCategory === "all"
            ? sectionCategoryIds.includes(item.category_id)
            : item.category_id === activeCategory
        )
      : [];

  // Count items per section for the cards
  const getSectionItemCount = (section: typeof MENU_SECTIONS[0]) => {
    const catIds = categories
      .filter((c) => section.categorySlugs.includes(c.name))
      .map((c) => c.id);
    return items.filter((i) => catIds.includes(i.category_id)).length;
  };

  const handleSectionSelect = (sectionId: string) => {
    setActiveSection(sectionId);
    setActiveCategory("all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToSections = () => {
    setActiveSection(null);
    setActiveCategory("all");
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredItems_display = items.filter(
    (item) => activeCategory === "all" || item.category_id === activeCategory
  );

  // Cart Operations
  const handleAddToCart = (item: MenuItemItem, e?: React.MouseEvent) => {
    playClinkSound();

    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      const startX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;
      // Target floating cart center exactly
      const endX = window.innerWidth - 52;
      const endY = window.innerHeight - 52;

      // Compute mathematically perfect quadratic Bezier path keyframes (25 steps)
      const steps = 25;
      const xPath: number[] = [];
      const yPath: number[] = [];
      const p0x = startX - 16;
      const p0y = startY - 16;
      const p2x = endX - 16;
      const p2y = endY - 16;

      // Curve peak arches high towards the screen top, clamping safely to keep it beautifully visible
      const p1x = startX + (endX - startX) * 0.35;
      const p1y = Math.max(40, Math.min(startY, endY) - 220);

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const mt = 1 - t;
        const x = mt * mt * p0x + 2 * mt * t * p1x + t * t * p2x;
        const y = mt * mt * p0y + 2 * mt * t * p1y + t * t * p2y;
        xPath.push(x);
        yPath.push(y);
      }

      const pId = Date.now() + Math.random();
      setFlyingParticles((prev) => [
        ...prev,
        { id: pId, startX, startY, endX, endY, xPath, yPath },
      ]);
    }

    setCart((prevCart) => {
      const existing = prevCart.find((c) => c.item.id === item.id);
      if (existing) {
        return prevCart.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prevCart, { item, quantity: 1 }];
    });
    showToast(`${item.title} added to your order!`, "success");
  };

  const handleUpdateQuantity = (itemId: string, amount: number) => {
    if (amount > 0) {
      playClinkSound();
    }
    setCart((prevCart) =>
      prevCart
        .map((c) => {
          if (c.item.id === itemId) {
            const nextQty = c.quantity + amount;
            return { ...c, quantity: nextQty };
          }
          return c;
        })
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveItem = (itemId: string, title: string) => {
    setCart((prevCart) => prevCart.filter((c) => c.item.id !== itemId));
    showToast(`${title} removed from order.`, "info");
  };

  const cartTotal = cart.reduce((total, c) => total + c.item.price * c.quantity, 0);
  const totalItemsCount = cart.reduce((total, c) => total + c.quantity, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderName || !orderPhone) {
      showToast("Please fill in contact details.", "error");
      return;
    }

    setIsSubmittingOrder(true);
    const supabase = createClient();

    try {
      // Generate order number
      const orderNumber = `BH-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      const totalWithGst = Math.floor(cartTotal * 1.05);

      // 1. Insert the order
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          customer_name: orderName,
          customer_phone: orderPhone,
          table_number: orderTable,
          taste_preferences: tastePreferences || null,
          total_amount: totalWithGst,
          status: "pending",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Insert order items
      const orderItems = cart.map((cartItem) => ({
        order_id: orderData.id,
        menu_item_id: cartItem.item.id,
        item_name: cartItem.item.title,
        item_price: cartItem.item.price,
        quantity: cartItem.quantity,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Update loyalty stamps in localStorage
      try {
        const currentStamps = parseInt(localStorage.getItem("bruhaus_loyalty_stamps") || "0", 10);
        localStorage.setItem("bruhaus_loyalty_stamps", String(Math.min(8, currentStamps + 1)));
      } catch (e) {
        console.warn(e);
      }

      showToast(`Order ${orderNumber} placed! Crafted table delivery on its way.`, "success");

      // Clear everything
      setCart([]);
      setShowOrderModal(false);
      setShowCartDrawer(false);
      setOrderName("");
      setOrderPhone("");
      setOrderTable("1");
      setTastePreferences("");

      // Redirect immediately to customer live tracking page!
      router.push(`/orders/${orderData.id}`);
    } catch (error: any) {
      console.error("Order placement failed:", error);
      showToast(error.message || "Failed to place order. Please try again.", "error");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-dark min-h-screen relative z-10">
      {/* 3D Flying Particles Overlay */}
      <AnimatePresence>
        {flyingParticles.map((particle) => (
          <motion.div
            key={particle.id}
            initial={{ 
              x: particle.xPath[0],
              y: particle.yPath[0], 
              scale: 1, 
              opacity: 1 
            }}
            animate={{ 
              x: particle.xPath,
              y: particle.yPath,
              scale: [1, 0.9, 0.7, 0.35], 
              opacity: [1, 0.95, 0.8, 0] 
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 0.85, 
              ease: "easeOut"
            }}
            onAnimationComplete={() => {
              setFlyingParticles((prev) => prev.filter((p) => p.id !== particle.id));
              triggerCartPulse();
            }}
            className="fixed top-0 left-0 w-8 h-8 rounded-full bg-forest border border-amber/40 shadow-[0_0_15px_rgba(30,58,47,0.85)] flex items-center justify-center pointer-events-none z-50 text-cream font-serif font-extrabold text-[13px] leading-none"
          >
            B
          </motion.div>
        ))}
      </AnimatePresence>
      {/* Background ambient lighting */}
      <div className="absolute w-[400px] h-[400px] bg-forest/10 rounded-full blur-[150px] top-1/4 left-1/4 pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] bg-amber/5 rounded-full blur-[150px] bottom-1/4 right-1/4 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
            <Sparkles size={12} className="text-amber animate-pulse" /> The Brü List
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-cream font-bold mt-3">
            Our Sensory Menu
          </h1>
          <p className="text-cream/60 text-xs md:text-sm mt-4 font-light leading-relaxed">
            {activeSection
              ? "Hover over any item to flip and discover ingredients, allergens, and composition details."
              : "Choose a section to explore our curated collection of specialty coffee, artisanal food, and handcrafted beverages."}
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-12 relative z-25">
          <div className="relative flex items-center">
            <span className="absolute left-4 text-cream/35">
              <Search size={18} />
            </span>
            <input
              id="menu-search-input"
              type="text"
              placeholder="Search coffee, ingredients, desserts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-10 py-3 rounded-full bg-dark-card/25 backdrop-blur-md border border-white/10 text-cream placeholder-cream/30 text-xs md:text-sm transition-all duration-300 focus:outline-none focus:border-amber focus:ring-1 focus:ring-amber shadow-lg select-text"
            />
            {searchQuery && (
              <button
                id="menu-search-clear"
                onClick={() => setSearchQuery("")}
                className="absolute right-4 text-cream/40 hover:text-amber transition-colors duration-300 animate-pulse"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Feature Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12 relative z-20">
          <button
            onClick={() => setShowFlavorMatcher(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest/30 hover:bg-forest/50 border border-amber/30 text-amber text-xs uppercase tracking-wider font-bold transition-all shadow-md hover:scale-105"
          >
            <Sparkles size={13} className="animate-pulse" /> Palate Matcher (Quiz)
          </button>

          <button
            onClick={() => {
              setLoyaltyInitialTab("loyalty");
              setShowLoyaltyModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-cream text-xs uppercase tracking-wider font-semibold transition-all hover:border-amber/30 hover:scale-105"
          >
            <Award size={13} className="text-amber" /> Brü Passport
          </button>

          <button
            onClick={() => {
              setLoyaltyInitialTab("secret");
              setShowLoyaltyModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber/10 hover:bg-amber/20 border border-amber/40 text-amber text-xs uppercase tracking-wider font-bold transition-all hover:scale-105"
          >
            <Lock size={12} /> Secret Speakeasy Menu
          </button>

          <button
            onClick={() => router.push("/orders")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-cream/70 hover:text-cream text-xs uppercase tracking-wider font-semibold transition-all"
          >
            <ShoppingBag size={12} className="text-amber" /> Track Order
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!activeSection && searchQuery.trim() === "" ? (
            /* ═══════════════ SECTION PICKER CARDS ═══════════════ */
            <motion.div
              key="section-picker"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-5xl mx-auto">
                {MENU_SECTIONS.map((section, i) => (
                  <motion.button
                    key={section.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.07 }}
                    onClick={() => handleSectionSelect(section.id)}
                    className={`group relative overflow-hidden rounded-2xl border ${section.borderColor} bg-dark-card/45 backdrop-blur-md bg-gradient-to-br ${section.gradient} p-6 text-left transition-all duration-500 hover:scale-[1.03] hover:shadow-2xl hover:shadow-amber/5 cursor-none`}
                  >
                    {/* Glow effect on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[3%] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    <div className="relative z-10 flex flex-col gap-4">
                      <div className="flex items-start justify-between">
                        <span className="text-4xl">{section.emoji}</span>
                        <span className="text-[9px] tracking-widest uppercase font-bold text-cream/30 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                          {getSectionItemCount(section)} items
                        </span>
                      </div>
                      
                      <div>
                        <h3 className="font-serif text-cream font-bold text-lg group-hover:text-amber transition-colors duration-300">
                          {section.title}
                        </h3>
                        <p className="text-[11px] text-cream/45 font-light mt-1 leading-relaxed">
                          {section.subtitle}
                        </p>
                      </div>

                      {/* Subcategory pills */}
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {section.categorySlugs.slice(0, 3).map((slug) => (
                          <span
                            key={slug}
                            className="text-[8px] px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-cream/40 uppercase tracking-wider font-medium"
                          >
                            {slug}
                          </span>
                        ))}
                        {section.categorySlugs.length > 3 && (
                          <span className="text-[8px] px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-cream/40 uppercase tracking-wider font-medium">
                            +{section.categorySlugs.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom arrow indicator */}
                    <div className="absolute bottom-4 right-4 text-cream/15 group-hover:text-amber/40 transition-all duration-300 group-hover:translate-x-1">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            /* ═══════════════ FILTERED MENU VIEW ═══════════════ */
            <motion.div
              key="menu-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {/* Back button + Section Title */}
              <div className="flex items-center gap-4 mb-8">
                <button
                  onClick={handleBackToSections}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-white/10 hover:border-amber/30 text-cream/70 hover:text-amber text-[10px] uppercase tracking-widest font-bold transition-all duration-300 cursor-none"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-0.5 transition-transform">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                  All Sections
                </button>
                <div className="flex items-center gap-2">
                  {searchQuery.trim() !== "" ? (
                    <>
                      <span className="text-2xl">🔍</span>
                      <h2 className="font-serif text-cream font-bold text-xl">Search Results for "{searchQuery}"</h2>
                    </>
                  ) : (
                    <>
                      <span className="text-2xl">{activeSectionData?.emoji}</span>
                      <h2 className="font-serif text-cream font-bold text-xl">{activeSectionData?.title}</h2>
                    </>
                  )}
                </div>
              </div>

              {/* Category Tabs within section */}
              {searchQuery.trim() === "" && (
                <div className="flex justify-center mb-12 overflow-x-auto pb-4">
                  <div className="inline-flex glass-panel p-1.5 rounded-full border border-white/5 shadow-lg whitespace-nowrap">
                    <button
                      onClick={() => setActiveCategory("all")}
                      className={`relative px-6 py-2.5 rounded-full text-[10px] tracking-widest uppercase font-bold transition-all duration-300 ${
                        activeCategory === "all" ? "text-dark" : "text-cream/70 hover:text-amber"
                      }`}
                    >
                      All
                      {activeCategory === "all" && (
                        <motion.span
                          className="absolute inset-0 bg-amber rounded-full -z-10"
                          layoutId="activeCategoryTab"
                          transition={{ type: "spring", stiffness: 350, damping: 25 }}
                        />
                      )}
                    </button>
                    {sectionCategories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        className={`relative px-6 py-2.5 rounded-full text-[10px] tracking-widest uppercase font-bold transition-all duration-300 ${
                          activeCategory === category.id ? "text-dark" : "text-cream/70 hover:text-amber"
                        }`}
                      >
                        {category.name}
                        {activeCategory === category.id && (
                          <motion.span
                            className="absolute inset-0 bg-amber rounded-full -z-10"
                            layoutId="activeCategoryTab"
                            transition={{ type: "spring", stiffness: 350, damping: 25 }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

        {/* Grid of 3D Flip Cards */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 text-cream/40">
            <p className="text-sm font-light">
              {searchQuery.trim() !== ""
                ? `No items match "${searchQuery}". Try searching for something else.`
                : "No items yet. Add from admin panel."}
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.4 }}
                  className="perspective-1000 w-full h-[360px] group"
                >
                  {/* 3D Inner Card Shell */}
                  <div className="card-inner-shell">
                    
                    {/* FRONT OF THE CARD */}
                    <div className="card-face-front glass-panel rounded-xl overflow-hidden p-5 flex flex-col justify-between border border-white/5 bg-dark-card">
                      {/* Item Image with Layered Overlay */}
                      <div className="relative w-full h-40 rounded-lg overflow-hidden border border-white/5 bg-dark-pure">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-cream/20 text-xs">No Image</div>
                        )}
                        {item.is_featured && (
                          <div className="absolute top-3 left-3 glass-panel-heavy px-2 py-1 rounded text-[8px] font-bold text-amber border border-amber/25 tracking-wider flex items-center gap-1">
                            <span>⭐</span> Featured
                          </div>
                        )}
                        <div className="absolute top-3 right-3 glass-panel px-2.5 py-1 rounded text-[9px] font-bold text-amber border border-amber/20 tracking-wider">
                          ₹{item.price}
                        </div>
                      </div>

                      {/* Title and Short Description */}
                      <div className="mt-4 flex-grow flex flex-col justify-start gap-2">
                        <h3 className="font-serif text-cream font-semibold text-sm group-hover:text-amber transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-cream/50 text-[11px] leading-relaxed font-light line-clamp-3">
                          {item.description}
                        </p>
                      </div>

                      {/* Interactive Action Indicators */}
                      <div className="flex items-center gap-2 border-t border-white/5 pt-3 mt-2 justify-between">
                        <div className="flex items-center gap-1 text-[9px] uppercase tracking-widest text-cream/30 font-semibold">
                          <Compass size={10} className="animate-spin-slow" />
                          <span>Hover to Flip</span>
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(item, e);
                          }}
                          className="px-3 py-1.5 bg-amber hover:bg-amber-dark text-dark font-bold text-[9px] tracking-widest uppercase transition-colors rounded shadow cursor-none clickable"
                        >
                          + Order
                        </button>
                      </div>
                    </div>

                    {/* BACK OF THE CARD */}
                    <div className="card-face-back glass-panel border border-amber/30 rounded-xl p-5 flex flex-col justify-between shadow-2xl">
                      <div className="flex flex-col gap-4 overflow-y-auto pr-1">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <h4 className="font-serif text-amber font-semibold text-xs line-clamp-1">
                            {item.title}
                          </h4>
                          <span className="text-[10px] font-bold text-cream">₹{item.price}</span>
                        </div>

                        {/* Tasting Notes */}
                        {item.tasting_notes && item.tasting_notes.length > 0 && (
                          <div>
                            <p className="text-[8px] uppercase tracking-widest text-cream/40 mb-1.5 font-bold">
                              Tasting Profile
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {item.tasting_notes.map((note) => (
                                <span
                                  key={note}
                                  className="text-[8px] px-2 py-0.5 rounded-full bg-forest/30 border border-forest-light text-cream/80"
                                >
                                  {note}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Sourcing Origin */}
                        {item.origin && (
                          <div className="text-[9px]">
                            <p className="text-[8px] uppercase tracking-widest text-cream/40 mb-1 font-bold">
                              Single-Origin Origin
                            </p>
                            <p className="text-cream/70 font-light leading-relaxed">{item.origin}</p>
                          </div>
                        )}

                        {/* Ingredients */}
                        {item.ingredients && item.ingredients.length > 0 && (
                          <div className="text-[9px]">
                            <p className="text-[8px] uppercase tracking-widest text-cream/40 mb-1.5 font-bold">
                              Craft Composition
                            </p>
                            <ul className="flex flex-col gap-1 text-[9px] text-cream/70 font-light">
                              {item.ingredients.map((ing) => (
                                <li key={ing} className="flex items-start gap-1.5">
                                  <CheckCircle2 size={10} className="text-amber mt-0.5 flex-shrink-0" />
                                  <span>{ing}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Allergens */}
                        {item.allergens && item.allergens.length > 0 && (
                          <div>
                            <p className="text-[8px] uppercase tracking-widest text-cream/40 mb-1 font-bold">
                              Allergens
                            </p>
                            <p className="text-[9px] text-red-400 font-light">
                              Contains: {item.allergens.join(", ")}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Logo/Tag mark & Back Order Trigger */}
                      <div className="border-t border-white/5 pt-3 flex justify-between items-center gap-2 mt-2">
                        <span className="text-[8px] uppercase tracking-widest text-amber/40 font-semibold">100% Organic</span>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(item, e);
                          }}
                          className="px-3 py-1.5 bg-amber hover:bg-amber-dark text-dark font-bold text-[9px] tracking-widest uppercase transition-colors rounded shadow cursor-none clickable"
                        >
                          + Add to Order
                        </button>
                      </div>
                    </div>

                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FLOATING CART TRIGGER BADGE */}
      <AnimatePresence>
        {totalItemsCount > 0 && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ 
              opacity: 1, 
              scale: cartPulse ? [1, 1.25, 0.95, 1] : 1, 
              y: 0 
            }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            onClick={() => setShowCartDrawer(true)}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-forest border-2 border-amber shadow-2xl flex items-center justify-center text-cream hover:bg-forest-light transition-all duration-300 cursor-none border-glow"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{
              scale: { duration: 0.45, ease: "easeOut" },
              opacity: { duration: 0.2 },
              y: { duration: 0.3 }
            }}
          >
            <ShoppingCart size={22} className="text-amber" />
            <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber text-dark font-extrabold text-[10px] flex items-center justify-center border-2 border-forest shadow-md">
              {totalItemsCount}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* SIDEBAR CART DRAWER OVERLAY */}
      <AnimatePresence>
        {showCartDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-dark-pure/60 backdrop-blur-xs">
            {/* Click backdrop closer */}
            <div className="absolute inset-0" onClick={() => setShowCartDrawer(false)} />
            
            {/* Drawer Container Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="relative w-full sm:w-[400px] h-full bg-dark-card border-l border-white/5 shadow-2xl flex flex-col justify-between p-6 z-10"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={18} className="text-amber animate-pulse" />
                    <h3 className="font-serif text-cream font-bold text-lg">Your Order</h3>
                  </div>
                  <button
                    onClick={() => setShowCartDrawer(false)}
                    className="text-cream/50 hover:text-amber transition-colors cursor-none"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Cart list items */}
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-24 text-cream/40">
                    <ShoppingCart size={40} className="stroke-[1px]" />
                    <p className="text-xs tracking-wider">Your order tray is currently empty</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 overflow-y-auto max-h-[60vh] pr-1">
                    {cart.map((cartItem) => (
                      <div
                        key={cartItem.item.id}
                        className="flex gap-4 p-3 rounded-lg bg-white/5 border border-white/5 items-center justify-between"
                      >
                        {/* Title and pricing details */}
                        <div className="flex-grow min-w-0">
                          <h4 className="text-xs font-semibold text-cream truncate">{cartItem.item.title}</h4>
                          <p className="text-[10px] text-amber mt-0.5">₹{cartItem.item.price} each</p>
                        </div>

                        {/* Adjust items */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleUpdateQuantity(cartItem.item.id, -1)}
                            className="w-6 h-6 rounded-full bg-white/5 hover:bg-amber/15 text-cream flex items-center justify-center border border-white/10 hover:border-amber/20 cursor-none"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="text-xs font-mono font-bold text-cream w-4 text-center">
                            {cartItem.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(cartItem.item.id, 1)}
                            className="w-6 h-6 rounded-full bg-white/5 hover:bg-amber/15 text-cream flex items-center justify-center border border-white/10 hover:border-amber/20 cursor-none"
                          >
                            <Plus size={10} />
                          </button>
                        </div>

                        {/* Remove */}
                        <button
                          onClick={() => handleRemoveItem(cartItem.item.id, cartItem.item.title)}
                          className="text-cream/30 hover:text-red-400 p-1 transition-colors cursor-none flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Summary details */}
              {cart.length > 0 && (
                <div className="border-t border-white/5 pt-6 flex flex-col gap-4">
                  {/* Taste & Cooking Preferences */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                        Taste & Cooking Preferences
                      </label>
                      <span className="text-[8px] text-amber/60 font-medium">Optional</span>
                    </div>
                    <textarea
                      rows={2}
                      value={tastePreferences}
                      onChange={(e) => setTastePreferences(e.target.value)}
                      placeholder="E.g. Less sugar, extra hot, no onion, etc."
                      className="bg-dark/60 border border-white/10 px-3 py-2 text-[11px] text-cream rounded focus:outline-none focus:border-amber transition-colors resize-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 text-xs text-cream/70">
                    <div className="flex justify-between font-bold text-sm text-cream">
                      <span>Subtotal</span>
                      <span className="text-amber">₹{cartTotal}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-cream/40">
                      <span>*GST applicable at checkout</span>
                      <span>{totalItemsCount} items</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowOrderModal(true)}
                    className="w-full py-3.5 bg-amber hover:bg-amber-dark text-dark font-bold text-xs tracking-widest uppercase transition-colors rounded shadow-md border-glow cursor-none flex items-center justify-center gap-2"
                  >
                    Confirm Order
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAILED CHECKOUT / ORDER PLACEMENT MODAL */}
      <AnimatePresence>
        {showOrderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-dark-pure/85 backdrop-blur-sm">
            {/* Backdrop Closer */}
            <div className="absolute inset-0" onClick={() => setShowOrderModal(false)} />

            {/* Modal Card Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md glass-panel-heavy border border-amber/20 rounded-xl shadow-2xl p-8 z-10"
            >
              <button
                onClick={() => setShowOrderModal(false)}
                className="absolute top-6 right-6 text-cream/40 hover:text-amber transition-colors cursor-none"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col gap-2 mb-6 border-b border-white/5 pb-4">
                <span className="text-[9px] uppercase tracking-widest text-amber font-bold flex items-center gap-1">
                  <Sparkles size={10} className="animate-pulse" /> Brü Counter Service
                </span>
                <h3 className="font-serif text-cream font-bold text-xl leading-tight">
                  Place Coffee Order
                </h3>
                <p className="text-[10px] text-cream/50 leading-relaxed font-light mt-1">
                  Your order is crafted with single-origin beans. Fill in your coordinates below.
                </p>
              </div>

              <form onSubmit={handlePlaceOrder} className="flex flex-col gap-4">
                {/* Guest Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={orderName}
                    onChange={(e) => setOrderName(e.target.value)}
                    placeholder="E.g. Vishwa"
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors"
                  />
                </div>

                {/* Guest Phone */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={orderPhone}
                    onChange={(e) => setOrderPhone(e.target.value)}
                    placeholder="+91"
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors"
                  />
                </div>

                {/* Table selector */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                    Delivery coordinates
                  </label>
                  <select
                    value={orderTable}
                    onChange={(e) => setOrderTable(e.target.value)}
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors cursor-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                      <option key={num} value={String(num)}>Table {num}</option>
                    ))}
                    <option value="bar">Bar Counter Seating</option>
                    <option value="takeaway">Takeaway (At Roastery Desk)</option>
                  </select>
                </div>

                {/* Taste & Cooking Preferences */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">
                      Taste & Cooking Preferences
                    </label>
                    <span className="text-[8px] text-amber/60 font-medium">Optional</span>
                  </div>
                  <textarea
                    rows={2}
                    value={tastePreferences}
                    onChange={(e) => setTastePreferences(e.target.value)}
                    placeholder="E.g. Less sugar, extra hot, no onion, etc."
                    className="bg-dark-card border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-amber transition-colors resize-none"
                  />
                </div>

                {/* Order total info */}
                <div className="p-4 rounded bg-white/5 border border-white/5 text-xs flex justify-between items-center mt-2">
                  <span className="text-cream/55 font-bold uppercase tracking-widest">Order Total (with GST)</span>
                  <span className="text-amber font-extrabold text-sm">₹{Math.floor(cartTotal * 1.05)}</span>
                </div>

                {/* Place Trigger */}
                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="w-full py-3.5 bg-amber hover:bg-amber-dark disabled:bg-amber/50 disabled:cursor-not-allowed text-dark font-bold text-xs tracking-widest uppercase transition-colors rounded shadow-md mt-4 flex items-center justify-center gap-2 cursor-none"
                >
                  {isSubmittingOrder ? "Brewing Order..." : "Place Order"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Palate Matcher / AI Sommelier Modal */}
      <FlavorMatcherModal
        isOpen={showFlavorMatcher}
        onClose={() => setShowFlavorMatcher(false)}
        menuItems={items}
        onAddToCart={(item) => handleAddToCart(item)}
      />

      {/* Brü Club Loyalty & Secret Speakeasy Menu Modal */}
      <LoyaltyAndSecretModal
        isOpen={showLoyaltyModal}
        onClose={() => setShowLoyaltyModal(false)}
        onAddToCart={(item) => handleAddToCart(item)}
        initialTab={loyaltyInitialTab}
      />
    </div>
  );
}
