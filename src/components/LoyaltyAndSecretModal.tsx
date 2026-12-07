"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  KeyRound,
  Lock,
  Unlock,
  CheckCircle2,
  Sparkles,
  X,
  Coffee,
  Plus,
  Flame,
  ShieldCheck,
  Gift
} from "lucide-react";
import { MenuItemItem } from "@/components/MenuPageClient";
import { useToast } from "@/components/Toast";

interface LoyaltyAndSecretModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: MenuItemItem) => void;
  initialTab?: "loyalty" | "secret";
}

export const SECRET_SPEAKEASY_ITEMS: MenuItemItem[] = [
  {
    id: "secret-1",
    category_id: "secret",
    title: "Smoked Bourbon Barrel Cold Brew",
    price: 420,
    description:
      "Single-origin Chikmagalur cold brew steeped with charred American oak chips and a non-alcoholic bourbon reduction, expressed with smoked orange peel.",
    image: "",
    tasting_notes: ["Toasted Oak", "Charred Vanilla", "Smoked Citrus"],
    ingredients: ["Cold Brew", "Charred Oak Essence", "Bourbon Reduction", "Orange"],
    is_available: true,
    is_featured: true,
    display_order: 991,
  },
  {
    id: "secret-2",
    category_id: "secret",
    title: "Midnight Truffle Cortado",
    price: 340,
    description:
      "Equal parts dense ristretto espresso and steamed velvet milk poured over melted 85% Ecuadorian cacao and shaved dark truffle crystals.",
    image: "",
    tasting_notes: ["Dark Truffle", "85% Raw Cacao", "Malted Caramel"],
    ingredients: ["Double Ristretto", "Belgian Truffle", "Raw Cacao", "Microfoam"],
    is_available: true,
    is_featured: true,
    display_order: 992,
  },
  {
    id: "secret-3",
    category_id: "secret",
    title: "Velvet Pistachio Cloud Latte",
    price: 380,
    description:
      "Artisanal Sicilian pistachio paste infused into double espresso, crowned with a floating cloud of Kashmiri saffron whipped cold foam.",
    image: "",
    tasting_notes: ["Sicilian Pistachio", "Kashmiri Saffron", "Silky Microfoam"],
    ingredients: ["Espresso", "Pistachio Emulsion", "Saffron Cold Foam"],
    is_available: true,
    is_featured: true,
    display_order: 993,
  },
];

export default function LoyaltyAndSecretModal({
  isOpen,
  onClose,
  onAddToCart,
  initialTab = "loyalty",
}: LoyaltyAndSecretModalProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"loyalty" | "secret">(initialTab);
  const [stamps, setStamps] = useState<number>(3);
  const [passcode, setPasscode] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeError, setPasscodeError] = useState(false);

  // Sync loyalty stamps from localStorage
  useEffect(() => {
    try {
      const storedStamps = localStorage.getItem("bruhaus_loyalty_stamps");
      if (storedStamps !== null) {
        setStamps(parseInt(storedStamps, 10));
      }

      const unlocked = localStorage.getItem("bruhaus_secret_unlocked");
      if (unlocked === "true") {
        setIsUnlocked(true);
      }
    } catch (e) {
      console.warn(e);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleAddStamp = () => {
    const next = Math.min(8, stamps + 1);
    setStamps(next);
    try {
      localStorage.setItem("bruhaus_loyalty_stamps", String(next));
    } catch (e) {
      console.warn(e);
    }

    if (next === 8) {
      showToast("🎉 8 Stamps Reached! You unlocked a Complimentary Brew on the house!", "success");
    } else {
      showToast(`Stamp recorded! ${next} of 8 stamps completed.`, "info");
    }
  };

  const handleResetStamps = () => {
    setStamps(0);
    try {
      localStorage.setItem("bruhaus_loyalty_stamps", "0");
    } catch (e) {
      console.warn(e);
    }
    showToast("Passport stamps reset for a new card.", "info");
  };

  const handleUnlockSecret = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = passcode.trim().toUpperCase();

    if (cleanCode === "1920" || cleanCode === "SPEAKEASY" || cleanCode === "BRUHAUS") {
      setIsUnlocked(true);
      setPasscodeError(false);
      try {
        localStorage.setItem("bruhaus_secret_unlocked", "true");
      } catch (e) {
        console.warn(e);
      }
      showToast("Access Granted. Welcome to the Clandestine Speakeasy List.", "success");
    } else {
      setPasscodeError(true);
      showToast("Invalid speakeasy passcode. (Hint: Year of speakeasy era '1920')", "error");
    }
  };

  const handleAddSecretItem = (item: MenuItemItem) => {
    onAddToCart(item);
    showToast(`Added ${item.title} to your order!`, "success");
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
          className="fixed inset-0 bg-dark-pure/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-xl bg-dark-card border border-amber/30 rounded-2xl shadow-2xl p-6 sm:p-8 overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab("loyalty")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider font-bold transition-all ${
                  activeTab === "loyalty"
                    ? "bg-amber text-dark shadow-md"
                    : "bg-white/5 text-cream/70 hover:text-cream"
                }`}
              >
                <Award size={15} /> Brü Passport
              </button>
              <button
                onClick={() => setActiveTab("secret")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider font-bold transition-all ${
                  activeTab === "secret"
                    ? "bg-amber text-dark shadow-md"
                    : "bg-white/5 text-cream/70 hover:text-cream"
                }`}
              >
                {isUnlocked ? <Unlock size={15} /> : <Lock size={15} />}
                Secret List
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-cream/60 hover:text-cream transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="overflow-y-auto flex-1 pr-1">
            {/* TAB 1: LOYALTY PASSPORT */}
            {activeTab === "loyalty" && (
              <div>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest/30 border border-amber/30 text-amber text-[11px] uppercase tracking-widest font-bold mb-2">
                    <Sparkles size={13} /> The Connoisseur Club
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-cream">Brü Haus Loyalty Passport</h2>
                  <p className="text-xs text-cream/60 mt-1 max-w-sm mx-auto">
                    Collect 8 gold wax seal stamps by placing orders. Your 8th cup is on the house!
                  </p>
                </div>

                {/* 8 Wax Seal Stamp Card Grid */}
                <div className="bg-dark-pure border border-amber/20 rounded-xl p-5 mb-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber/5 rounded-full blur-2xl pointer-events-none" />

                  <div className="grid grid-cols-4 gap-3 sm:gap-4 mb-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((slot) => {
                      const isStamped = slot <= stamps;
                      const isFreeGift = slot === 8;

                      return (
                        <div
                          key={slot}
                          className={`aspect-square rounded-xl flex flex-col items-center justify-center text-center p-2 border transition-all duration-300 relative ${
                            isStamped
                              ? "bg-gradient-to-br from-amber/25 to-amber/10 border-amber shadow-[0_0_12px_rgba(201,125,46,0.3)]"
                              : "bg-white/5 border-white/10 border-dashed"
                          }`}
                        >
                          {isStamped ? (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-10 h-10 rounded-full bg-amber text-dark flex items-center justify-center shadow-md font-serif font-bold text-base"
                            >
                              B
                            </motion.div>
                          ) : isFreeGift ? (
                            <Gift size={22} className="text-amber/40" />
                          ) : (
                            <span className="font-mono text-xs text-cream/20 font-bold">#{slot}</span>
                          )}

                          <span className="text-[10px] uppercase font-bold tracking-wider mt-1.5 text-cream/60">
                            {isFreeGift ? "FREE" : `Seal ${slot}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Status Banner */}
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <span className="text-cream/60">
                      Progress: <b className="text-amber">{stamps} / 8 Stamps</b>
                    </span>
                    {stamps >= 8 ? (
                      <span className="text-emerald-400 font-bold uppercase tracking-wider">
                        Voucher: BRU-VIP-POUR
                      </span>
                    ) : (
                      <span className="text-cream/40">
                        {8 - stamps} more for a free pour
                      </span>
                    )}
                  </div>
                </div>

                {/* Stamp Action Controls */}
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <button
                    onClick={handleAddStamp}
                    disabled={stamps >= 8}
                    className="w-full sm:w-auto px-5 py-2.5 bg-amber hover:bg-amber-dark disabled:opacity-50 text-dark font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    <Award size={15} /> Collect Stamp (+1)
                  </button>

                  {stamps > 0 && (
                    <button
                      onClick={handleResetStamps}
                      className="text-xs text-cream/40 hover:text-cream uppercase tracking-wider underline transition-colors"
                    >
                      Reset Card
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: SECRET SPEAKEASY MENU */}
            {activeTab === "secret" && (
              <div>
                {!isUnlocked ? (
                  /* Passcode Lock Screen */
                  <div className="text-center py-4">
                    <div className="w-14 h-14 rounded-full bg-forest/30 border border-amber/40 flex items-center justify-center text-amber mx-auto mb-4">
                      <Lock size={26} />
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-cream mb-1">
                      Clandestine Speakeasy List
                    </h2>
                    <p className="text-xs text-cream/60 max-w-sm mx-auto mb-6">
                      Strictly reserved for connoisseurs. Enter the secret pass-phrase or era code to unlock our off-menu formulations.
                    </p>

                    <form onSubmit={handleUnlockSecret} className="max-w-xs mx-auto">
                      <div className="mb-4">
                        <input
                          type="password"
                          value={passcode}
                          onChange={(e) => {
                            setPasscode(e.target.value);
                            setPasscodeError(false);
                          }}
                          placeholder="Enter Passcode..."
                          className={`w-full text-center tracking-widest font-mono text-base uppercase bg-dark-pure border rounded-xl py-3 px-4 text-cream placeholder-cream/30 focus:outline-none transition-colors ${
                            passcodeError
                              ? "border-red-500 focus:border-red-500"
                              : "border-white/15 focus:border-amber"
                          }`}
                        />
                        {passcodeError && (
                          <p className="text-[11px] text-red-400 mt-1.5">
                            Passcode rejected. (Hint: Try the speakeasy birth year <b className="text-amber">1920</b>)
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 bg-amber hover:bg-amber-dark text-dark font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                      >
                        <KeyRound size={15} /> Unlock The List
                      </button>
                    </form>
                  </div>
                ) : (
                  /* Unlocked Secret Concoctions */
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-amber font-bold">
                          <Unlock size={14} /> VIP Access Unlocked
                        </div>
                        <h3 className="font-serif text-xl font-bold text-cream">
                          The Secret Formulations
                        </h3>
                      </div>
                      <span className="text-[10px] px-2.5 py-1 rounded bg-amber/15 text-amber border border-amber/30 uppercase font-mono font-bold">
                        Off-Menu
                      </span>
                    </div>

                    <div className="space-y-4">
                      {SECRET_SPEAKEASY_ITEMS.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-xl bg-white/5 border border-amber/20 hover:border-amber/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-serif text-base font-bold text-cream">
                                {item.title}
                              </h4>
                              <span className="font-mono text-xs text-amber font-bold">
                                ₹{item.price}
                              </span>
                            </div>
                            <p className="text-xs text-cream/70 leading-relaxed mb-2">
                              {item.description}
                            </p>
                            {item.tasting_notes && (
                              <div className="flex flex-wrap gap-1.5">
                                {item.tasting_notes.map((note, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded bg-amber/10 text-[10px] text-amber border border-amber/20 font-medium"
                                  >
                                    {note}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => handleAddSecretItem(item)}
                            className="px-4 py-2 bg-amber hover:bg-amber-dark text-dark font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shrink-0 flex items-center gap-1.5 shadow-md"
                          >
                            <Plus size={15} /> Add to Order
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
