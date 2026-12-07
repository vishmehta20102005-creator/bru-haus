"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Maximize2, Sparkles } from "lucide-react";

export interface GalleryPhotoItem {
  id: string;
  url: string;
  caption: string;
  category: string;
  display_order: number;
}

interface GalleryPageClientProps {
  photos: GalleryPhotoItem[];
}

export default function GalleryPageClient({ photos }: GalleryPageClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = photos.filter(
    (item) => activeCategory === "all" || item.category === activeCategory
  );

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const navigateLightbox = (direction: "prev" | "next") => {
    if (lightboxIndex === null) return;

    let newIndex = lightboxIndex;
    if (direction === "prev") {
      newIndex = lightboxIndex === 0 ? filteredItems.length - 1 : lightboxIndex - 1;
    } else {
      newIndex = lightboxIndex === filteredItems.length - 1 ? 0 : lightboxIndex + 1;
    }
    setLightboxIndex(newIndex);
  };

  // Categories list extracted from photos
  const categoriesList = ["all", ...Array.from(new Set(photos.map((p) => p.category)))];

  return (
    <div className="pt-28 pb-24 bg-dark min-h-screen relative z-10">
      {/* Background ambient lighting */}
      <div className="absolute w-[400px] h-[400px] bg-forest/10 rounded-full blur-[150px] top-1/4 right-1/4 pointer-events-none" />
      <div className="absolute w-[450px] h-[450px] bg-amber/5 rounded-full blur-[150px] bottom-1/4 left-1/4 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
            <Sparkles size={12} className="text-amber" /> Instagram Stories
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-cream font-bold mt-3">
            The Brü Gallery
          </h1>
          <p className="text-cream/60 text-xs md:text-sm mt-4 font-light leading-relaxed">
            A visual anthology of our roasting trials, bespoke celebrations, curated events, culinary bakes, and raw speakeasy vibes. Click on any frame to view in high fidelity.
          </p>
        </div>

        {/* Category Toggles */}
        {photos.length > 0 && (
          <div className="flex justify-center mb-16 overflow-x-auto pb-4">
            <div className="inline-flex glass-panel p-1.5 rounded-full border border-white/5 shadow-lg whitespace-nowrap">
              {categoriesList.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setActiveCategory(category);
                    closeLightbox();
                  }}
                  className={`relative px-5 py-2 rounded-full text-[9px] tracking-widest uppercase font-bold transition-all duration-300 ${
                    activeCategory === category ? "text-dark" : "text-cream/70 hover:text-amber"
                  }`}
                >
                  {category}
                  {activeCategory === category && (
                    <motion.span
                      className="absolute inset-0 bg-amber rounded-full -z-10"
                      layoutId="activeGalleryTab"
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Masonry Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 text-cream/40">
            <p className="text-sm font-light">No items yet. Add from admin panel.</p>
          </div>
        ) : (
          <motion.div
            layout
            className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, index) => {
                // Alternating masonry height variation based on index
                const heightClass =
                  index % 3 === 0
                    ? "h-48"
                    : index % 3 === 1
                    ? "h-72"
                    : "h-96";

                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
                    transition={{ duration: 0.4 }}
                    onClick={() => openLightbox(index)}
                    className={`relative w-full ${heightClass} rounded-xl overflow-hidden glass-panel border border-white/5 group cursor-none break-inside-avoid`}
                  >
                    <Image
                      src={item.url}
                      alt={item.caption || "Gallery Photo"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700 brightness-90 group-hover:brightness-100"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-pure/80 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-300" />
                    
                    {/* Hover indicator details */}
                    <div className="absolute bottom-5 left-5 right-5 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] uppercase tracking-widest text-amber font-bold">
                          {item.category}
                        </span>
                        <h4 className="font-serif text-cream font-semibold text-xs leading-none line-clamp-1">
                          {item.caption}
                        </h4>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-amber flex items-center justify-center text-dark shadow-md border border-amber-light flex-shrink-0">
                        <Maximize2 size={12} />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* LIGHTBOX OVERLAY */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-dark-pure/95 backdrop-blur-md flex items-center justify-center p-6"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 hover:bg-amber/15 border border-white/10 flex items-center justify-center text-cream hover:text-amber transition-colors z-50 cursor-none"
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>

            {/* Left Navigate Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigateLightbox("prev");
              }}
              className="absolute left-6 w-12 h-12 rounded-full bg-white/5 hover:bg-amber/15 border border-white/10 flex items-center justify-center text-cream hover:text-amber transition-colors z-50 cursor-none"
              aria-label="Previous image"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Right Navigate Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigateLightbox("next");
              }}
              className="absolute right-6 w-12 h-12 rounded-full bg-white/5 hover:bg-amber/15 border border-white/10 flex items-center justify-center text-cream hover:text-amber transition-colors z-50 cursor-none"
              aria-label="Next image"
            >
              <ChevronRight size={24} />
            </button>

            {/* Central Enlarged Image Card */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 30 }}
              className="relative max-w-4xl w-full h-[70vh] rounded-xl overflow-hidden border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={filteredItems[lightboxIndex].url}
                alt={filteredItems[lightboxIndex].caption || "Gallery Photo"}
                fill
                className="object-contain bg-dark-pure"
                sizes="(max-width: 1200px) 100vw, 1200px"
              />

              {/* Title Overlay in Lightbox */}
              <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-dark-pure via-dark-pure/60 to-transparent flex flex-col gap-1 border-t border-white/5">
                <span className="text-[9px] uppercase tracking-widest text-amber font-bold">
                  {filteredItems[lightboxIndex].category}
                </span>
                <h4 className="font-serif text-cream font-bold text-lg">
                  {filteredItems[lightboxIndex].caption}
                </h4>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
