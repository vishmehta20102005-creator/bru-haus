"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Coffee,
  CheckCircle2,
  X,
  ArrowRight,
  RotateCcw,
  Plus,
  Flame,
  Zap,
  Moon,
  Heart,
  Droplets,
  Award
} from "lucide-react";
import { MenuItemItem } from "@/components/MenuPageClient";
import { useToast } from "@/components/Toast";

interface FlavorMatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItems: MenuItemItem[];
  onAddToCart: (item: MenuItemItem) => void;
}

interface QuizAnswers {
  vibe: string;
  palette: string;
  style: string;
}

const VIBE_OPTIONS = [
  {
    id: "morning",
    title: "Morning Ignition",
    subtitle: "Clean double-shot kickstart to conquer the day",
    icon: Zap,
    gradient: "from-amber/20 to-transparent",
  },
  {
    id: "focus",
    title: "Deep Creative Flow",
    subtitle: "Complex notes, smooth finish, uninterrupted stamina",
    icon: Coffee,
    gradient: "from-forest/20 to-transparent",
  },
  {
    id: "sweet",
    title: "Dessert Indulgence",
    subtitle: "Rich, velvety sweet layers like a pastry in a glass",
    icon: Heart,
    gradient: "from-amber/15 to-transparent",
  },
  {
    id: "refresh",
    title: "Chilled & Sparkling",
    subtitle: "Effervescent botanical lift with crisp cold notes",
    icon: Droplets,
    gradient: "from-blue-500/10 to-transparent",
  },
];

const PALETTE_OPTIONS = [
  {
    id: "cacao",
    title: "Dark Chocolate & Roasted Oak",
    desc: "Deep, bitter-sweet, full-bodied with nutty finish",
  },
  {
    id: "citrus",
    title: "Cinnamon, Orange & Ginger Ale",
    desc: "Zesty sparkling brightness and spicy warmth",
  },
  {
    id: "condensed",
    title: "Sweet Condensed Milk & Caramel",
    desc: "Decadent silky sweetness with intense espresso contrast",
  },
  {
    id: "matcha",
    title: "Earthy Ceremonial Matcha & Coconut",
    desc: "Antioxidant-rich herbal calm with tropical sweetness",
  },
  {
    id: "berry",
    title: "Tart Cranberry & Red Bull Spark",
    desc: "Electrifying fruity surge with deep cold brew depth",
  },
];

const STYLE_OPTIONS = [
  {
    id: "cold_signature",
    title: "Cold Signature Brew",
    desc: "Crafted on craft ice, layered or carbonated",
  },
  {
    id: "hot_espresso",
    title: "Hot Espresso & Microfoam",
    desc: "Steamed milk microfoam art or straight single-origin",
  },
  {
    id: "manual",
    title: "Manual Origami Pour-Over",
    desc: "Slow dripped to highlight delicate single-origin terroir",
  },
  {
    id: "cofftail",
    title: "Botanical Cofftail / Tonic",
    desc: "Non-alcoholic speakeasy bar layered mixology",
  },
];

export default function FlavorMatcherModal({
  isOpen,
  onClose,
  menuItems,
  onAddToCart,
}: FlavorMatcherModalProps) {
  const { showToast } = useToast();
  const [step, setStep] = useState<number>(1);
  const [answers, setAnswers] = useState<QuizAnswers>({
    vibe: "",
    palette: "",
    style: "",
  });

  const [matchedItem, setMatchedItem] = useState<{
    item: MenuItemItem;
    matchScore: number;
    baristaNote: string;
  } | null>(null);

  const handleSelectVibe = (id: string) => {
    setAnswers((prev) => ({ ...prev, vibe: id }));
    setStep(2);
  };

  const handleSelectPalette = (id: string) => {
    setAnswers((prev) => ({ ...prev, palette: id }));
    setStep(3);
  };

  const handleSelectStyle = (id: string) => {
    const finalAnswers = { ...answers, style: id };
    setAnswers(finalAnswers);
    computeMatch(finalAnswers);
    setStep(4);
  };

  const computeMatch = (ans: QuizAnswers) => {
    // Intelligent scoring against real Brü Haus menu items
    let targetName = "Brüs Special";
    let baristaNote =
      "Our signature cold brew cut with cinnamon and orange zest, crowned with crisp ginger ale. Matches your zesty adventurous palate.";
    let score = 98;

    if (ans.palette === "citrus" || ans.vibe === "refresh") {
      targetName = "Brüs Special";
      baristaNote =
        "The citrus and cinnamon oils marry with sparkling ginger ale over a 16-hour steeped single-origin cold brew.";
      score = 99;
    } else if (ans.palette === "berry") {
      targetName = "Cryo Boost";
      baristaNote =
        "Tart cranberry juice meets energetic Red Bull and deep cold brew. The ultimate high-octane focus fuel.";
      score = 97;
    } else if (ans.palette === "matcha") {
      targetName = "Matcha";
      baristaNote =
        "Ceremonial Uji matcha hand-whisked to velvety perfection, offering smooth L-theanine calm with zero jitters.";
      score = 96;
    } else if (ans.palette === "condensed" || ans.vibe === "sweet") {
      targetName = "Bonbon";
      baristaNote =
        "Spanish-style layered indulgence: rich condensed milk cradling a freshly extracted dark espresso double shot.";
      score = 98;
    } else if (ans.style === "manual" || ans.vibe === "focus") {
      targetName = "Espresso";
      baristaNote =
        "Unfiltered purity. Single-origin Chikmagalur beans pulled at 9 bars of pressure with thick golden crema.";
      score = 95;
    } else if (ans.style === "cofftail") {
      targetName = "Barista Sensations";
      baristaNote =
        "An aromatic floral symphony of elderflower, litchi, espresso, and premium tonic water.";
      score = 98;
    }

    // Find in actual menu items list
    let item = menuItems.find(
      (m) => m.title.toLowerCase().includes(targetName.toLowerCase())
    );

    // Fallback if not found
    if (!item && menuItems.length > 0) {
      item = menuItems.find((m) => m.is_featured) || menuItems[0];
    }

    if (item) {
      setMatchedItem({
        item,
        matchScore: score,
        baristaNote,
      });
    }
  };

  const handleReset = () => {
    setStep(1);
    setAnswers({ vibe: "", palette: "", style: "" });
    setMatchedItem(null);
  };

  const handleAddAndClose = () => {
    if (matchedItem) {
      onAddToCart(matchedItem.item);
      showToast(`Added ${matchedItem.item.title} to your order!`, "success");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-dark-pure/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-xl bg-dark-card border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-forest flex items-center justify-center border border-amber/30 text-amber">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-cream">Brü Haus AI Sommelier</h3>
                <p className="text-[11px] text-cream/50">Palate & Mood Diagnostic</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-cream/60 hover:text-cream transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Stepper Indicator */}
          {step < 4 && (
            <div className="flex items-center justify-between mb-6 px-1">
              <span className="text-[11px] uppercase tracking-wider text-amber font-bold">
                Step {step} of 3
              </span>
              <div className="flex gap-1.5">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      s === step ? "w-8 bg-amber" : s < step ? "w-4 bg-amber/50" : "w-4 bg-white/10"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Content Area */}
          <div className="overflow-y-auto flex-1 pr-1">
            {/* STEP 1: VIBE */}
            {step === 1 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-cream mb-1">
                  What is your mood or energy goal?
                </h2>
                <p className="text-xs text-cream/60 mb-6">
                  Select the sensation you wish to experience right now at Brü Haus.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {VIBE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleSelectVibe(opt.id)}
                        className="text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber/40 transition-all group relative overflow-hidden"
                      >
                        <div className="w-9 h-9 rounded-lg bg-amber/10 text-amber flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                          <Icon size={18} />
                        </div>
                        <h4 className="font-serif text-base font-bold text-cream group-hover:text-amber transition-colors mb-1">
                          {opt.title}
                        </h4>
                        <p className="text-xs text-cream/60 leading-relaxed">{opt.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: PALETTE */}
            {step === 2 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-cream mb-1">
                  Which flavor profile entices you?
                </h2>
                <p className="text-xs text-cream/60 mb-6">
                  What taste notes does your palate crave today?
                </p>

                <div className="space-y-3">
                  {PALETTE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectPalette(opt.id)}
                      className="w-full text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber/40 transition-all flex items-center justify-between group"
                    >
                      <div>
                        <h4 className="font-serif text-base font-bold text-cream group-hover:text-amber transition-colors mb-0.5">
                          {opt.title}
                        </h4>
                        <p className="text-xs text-cream/60">{opt.desc}</p>
                      </div>
                      <ArrowRight
                        size={16}
                        className="text-cream/30 group-hover:text-amber group-hover:translate-x-1 transition-all shrink-0 ml-3"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: STYLE */}
            {step === 3 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-cream mb-1">
                  Preferred brewing craft style?
                </h2>
                <p className="text-xs text-cream/60 mb-6">
                  Choose how your cup should be constructed.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {STYLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectStyle(opt.id)}
                      className="text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber/40 transition-all group"
                    >
                      <h4 className="font-serif text-base font-bold text-cream group-hover:text-amber transition-colors mb-1">
                        {opt.title}
                      </h4>
                      <p className="text-xs text-cream/60 leading-relaxed">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4: RECOMMENDATION RESULT */}
            {step === 4 && matchedItem && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-2"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest/30 border border-amber/30 text-amber text-xs uppercase tracking-widest font-bold mb-4">
                  <Sparkles size={14} /> {matchedItem.matchScore}% Palate Compatibility
                </div>

                <h3 className="text-xs uppercase tracking-widest text-cream/50 mb-1">
                  Your Bespoke Signature Match
                </h3>
                <h2 className="font-serif text-3xl font-bold text-cream mb-2">
                  {matchedItem.item.title}
                </h2>
                <p className="text-amber font-mono font-bold text-lg mb-6">
                  ₹{matchedItem.item.price}
                </p>

                {/* Description & Barista Note Card */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-5 text-left mb-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 bottom-0 w-1 bg-amber" />
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber mb-1 flex items-center gap-1.5">
                    <Award size={14} /> Head Barista Tasting Note:
                  </p>
                  <p className="text-xs text-cream/90 italic leading-relaxed mb-3">
                    "{matchedItem.baristaNote}"
                  </p>

                  <div className="border-t border-white/10 pt-3">
                    <span className="text-[10px] uppercase tracking-wider text-cream/40 block mb-1">
                      Menu Description:
                    </span>
                    <p className="text-xs text-cream/70 leading-relaxed">
                      {matchedItem.item.description}
                    </p>
                  </div>

                  {matchedItem.item.ingredients && matchedItem.item.ingredients.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {matchedItem.item.ingredients.map((ing, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-cream/70 border border-white/5"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={handleAddAndClose}
                    className="w-full sm:w-auto px-8 py-3 bg-amber hover:bg-amber-dark text-dark font-bold text-xs uppercase tracking-widest rounded-lg transition-all duration-300 shadow-md flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> Add to Order (₹{matchedItem.item.price})
                  </button>
                  <button
                    onClick={handleReset}
                    className="w-full sm:w-auto px-5 py-3 bg-white/5 hover:bg-white/10 text-cream text-xs uppercase tracking-widest rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw size={14} /> Retake Quiz
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
