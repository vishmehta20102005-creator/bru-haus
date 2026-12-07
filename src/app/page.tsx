"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import { ArrowRight, Clock, MapPin, Sparkles, Coffee, Award } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import SteamEffect from "@/components/SteamEffect";
import PastrySteam from "@/components/PastrySteam";
import SpeakeasyCanvas from "@/components/SpeakeasyCanvas";
import dynamic from "next/dynamic";

// Framer Motion animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" as const } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const letterAnimation = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "backOut" as const } },
};

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  text: string;
  favorite: string;
  date: string;
}

const PRESEEDED_REVIEWS: ReviewItem[] = [
  {
    id: "seed-1",
    name: "Aditya Shah",
    rating: 5,
    text: "Surat's first real specialty coffee roastery. The Origami Brew is perfectly calibrated, and the wild mushroom toast is incredible.",
    favorite: "Origami Brew & Mushroom Toast",
    date: "May 2026",
  },
  {
    id: "seed-2",
    name: "Pooja Mehta",
    rating: 5,
    text: "The Matcha Tender Coconut is extremely refreshing and layered. The moody jazz speakeasy ambience is unlike anything else in the city.",
    favorite: "Matcha Tender Coconut",
    date: "Apr 2026",
  },
  {
    id: "seed-3",
    name: "Karan Patel",
    rating: 5,
    text: "Incredible attention to detail. From the custom microfoam art on the barista sensations to the flaky croissant sandwiches. A masterpiece.",
    favorite: "Barista Sensations",
    date: "May 2026",
  },
];

export default function HomePage() {
  const brandName = "Brü Haus";
  const [reviews, setReviews] = React.useState<ReviewItem[]>(PRESEEDED_REVIEWS);
  const [activeProduct, setActiveProduct] = React.useState<"croissant" | "mocha" | "latte">("croissant");
  
  // Spotlight tracking state for Reservations Banner
  const [bannerMouse, setBannerMouse] = React.useState({ x: 0, y: 0 });
  const [isBannerHovered, setIsBannerHovered] = React.useState(false);

  const handleBannerMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setBannerMouse({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsBannerHovered(true);
  };

  // 3D Parallax Motion values for mouse movement
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Setup smooth spring physics for the floating effect
  const springConfig = { damping: 45, stiffness: 220, mass: 0.6 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  // Map mouse offsets to different translations and rotations for layers
  const bgX = useTransform(springX, [-0.5, 0.5], [-12, 12]);
  const bgY = useTransform(springY, [-0.5, 0.5], [-12, 12]);

  const glowX = useTransform(springX, [-0.5, 0.5], [40, -40]);
  const glowY = useTransform(springY, [-0.5, 0.5], [40, -40]);

  const textX = useTransform(springX, [-0.5, 0.5], [-30, 30]);
  const textY = useTransform(springY, [-0.5, 0.5], [-30, 30]);
  const textRotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);
  const textRotateY = useTransform(springX, [-0.5, 0.5], [-6, 6]);

  const cupX = useTransform(springX, [-0.5, 0.5], [40, -40]);
  const cupY = useTransform(springY, [-0.5, 0.5], [40, -40]);
  const cupRotateX = useTransform(springY, [-0.5, 0.5], [12, -12]);
  const cupRotateY = useTransform(springX, [-0.5, 0.5], [-12, 12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    // Disable parallax on touch devices / mobile screens for performance and layout stability
    if (typeof window !== "undefined" && window.innerWidth < 768) return;

    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Mapped relative cursor position from center [-0.5, 0.5]
    const relativeX = (e.clientX - rect.left) / width - 0.5;
    const relativeY = (e.clientY - rect.top) / height - 0.5;

    mouseX.set(relativeX);
    mouseY.set(relativeY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Narrative Scroll-driven Parallax hooks
  const narrativeRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress: narrativeScrollProgress } = useScroll({
    target: narrativeRef,
    offset: ["start end", "end start"]
  });
  const narrativeImgY = useTransform(narrativeScrollProgress, [0, 1], [80, -80]);
  const narrativeImgScale = useTransform(narrativeScrollProgress, [0, 0.8], [1.0, 1.15]);

  // Narrative Image 3D Parallax coordinates
  const narrativeMouseX = useMotionValue(0);
  const narrativeMouseY = useMotionValue(0);
  const narrativeSpringX = useSpring(narrativeMouseX, springConfig);
  const narrativeSpringY = useSpring(narrativeMouseY, springConfig);
  
  const narrativeRotateX = useTransform(narrativeSpringY, [-0.5, 0.5], [8, -8]);
  const narrativeRotateY = useTransform(narrativeSpringX, [-0.5, 0.5], [-8, 8]);
  const narrativeTranslateX = useTransform(narrativeSpringX, [-0.5, 0.5], [10, -10]);
  const narrativeTranslateY = useTransform(narrativeSpringY, [-0.5, 0.5], [10, -10]);

  const handleNarrativeMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Track cursor coordinates inside the card container for visual glows
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);

    const relativeX = (e.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (e.clientY - rect.top) / rect.height - 0.5;
    narrativeMouseX.set(relativeX);
    narrativeMouseY.set(relativeY);
  };

  const handleNarrativeMouseLeave = () => {
    narrativeMouseX.set(0);
    narrativeMouseY.set(0);
  };

  // Pastry Teaser Image 3D Parallax coordinates
  const pastryMouseX = useMotionValue(0);
  const pastryMouseY = useMotionValue(0);
  const pastrySpringX = useSpring(pastryMouseX, springConfig);
  const pastrySpringY = useSpring(pastryMouseY, springConfig);
  
  const pastryRotateX = useTransform(pastrySpringY, [-0.5, 0.5], [8, -8]);
  const pastryRotateY = useTransform(pastrySpringX, [-0.5, 0.5], [-8, 8]);
  const pastryTranslateX = useTransform(pastrySpringX, [-0.5, 0.5], [10, -10]);
  const pastryTranslateY = useTransform(pastrySpringY, [-0.5, 0.5], [10, -10]);

  const handlePastryMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Track cursor coordinates inside the card container for visual glows
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);

    const relativeX = (e.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (e.clientY - rect.top) / rect.height - 0.5;
    pastryMouseX.set(relativeX);
    pastryMouseY.set(relativeY);
  };

  const handlePastryMouseLeave = () => {
    pastryMouseX.set(0);
    pastryMouseY.set(0);
  };

  // Grid cards spotlight mouse coordinate handlers
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Disable active 3D tilts on mobile/touch screens
    if (typeof window !== "undefined" && window.innerWidth < 768) return;

    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);

    const relativeX = (e.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (e.clientY - rect.top) / rect.height - 0.5;
    
    el.style.setProperty("--tilt-x", `${relativeY * -10}deg`);
    el.style.setProperty("--tilt-y", `${relativeX * 10}deg`);
    el.style.setProperty("--card-scale", "1.02");
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
    el.style.setProperty("--card-scale", "1.00");
  };

  React.useEffect(() => {
    const fetchReviews = async () => {
      const supabase = createClient();
      try {
        const { data, error } = await supabase
          .from("contact_submissions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(10);

        if (data && !error) {
          const customReviews = data.map((sub: any) => ({
            id: String(sub.id),
            name: sub.name,
            rating: 5,
            text: sub.message,
            favorite: "Signature Coffee",
            date: new Date(sub.created_at || Date.now()).toLocaleDateString("en-US", { month: "short", year: "numeric" }),
          }));
          setReviews([...customReviews, ...PRESEEDED_REVIEWS]);
        }
      } catch (err) {
        console.error("Failed to load live reviews:", err);
      }
    };
    fetchReviews();
  }, []);

  return (
    <div className="relative w-full">
      {/* 1. HERO SECTION */}
      <section 
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative h-screen flex items-center justify-center overflow-hidden bg-dark-pure select-none cursor-default"
        style={{ perspective: "1200px" }}
      >
        {/* 3D WebGL Canvas Layer */}
        <SpeakeasyCanvas activeProduct={activeProduct} />

        {/* Background Layer: Drift slightly in mouse direction, very high visual contrast */}
        <motion.div 
          style={{ x: bgX, y: bgY }}
          className="absolute inset-0 z-0 pointer-events-none"
        >
          <Image
            src="/images/hero_bg.png"
            alt="Brü Haus Speakeasy Coffee Bar"
            fill
            priority
            className="object-cover opacity-10 scale-105"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-pure via-dark-pure/95 to-transparent" />
        </motion.div>

        {/* Ambient Steam Particle Overlay */}
        <SteamEffect />

        {/* Dynamic cursor-following spotlight glow behind typography */}
        <motion.div 
          style={{ x: glowX, y: glowY }}
          className="absolute w-[700px] h-[700px] bg-forest/5 rounded-full blur-[180px] top-1/4 left-1/4 pointer-events-none z-0" 
        />
        <motion.div 
          style={{ x: glowX, y: glowY }}
          className="absolute w-[600px] h-[600px] bg-amber/5 rounded-full blur-[180px] bottom-1/4 right-1/4 pointer-events-none z-0" 
        />

        {/* Poster Poster-Shell Container */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 h-full flex flex-col justify-center items-center">
          
          {/* Tagline Indicator - top aligned */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute top-28 flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-white/10 shadow-md z-30"
          >
            <Sparkles size={12} className="text-amber animate-pulse" />
            <span className="text-[10px] tracking-widest uppercase font-bold text-amber">
              Surat's Premier Coffee Roastery
            </span>
          </motion.div>

          {/* Central 3D Layer Group */}
          <div className="relative w-full h-[60vh] flex items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
            
            {/* Massive Editorial Serif Typography - elevated to the main centerpiece */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{ 
                x: textX, 
                y: textY, 
                rotateX: textRotateX, 
                rotateY: textRotateY,
                transformStyle: "preserve-3d",
                translateZ: "60px" 
              }}
              className="absolute z-10 flex flex-col items-center pointer-events-none"
            >
              {/* Massive beautiful serif letters */}
              <h1 className="font-serif text-[14vw] sm:text-[13vw] leading-none text-cream/90 font-black tracking-tight text-center drop-shadow-[0_25px_60px_rgba(0,0,0,0.95)] select-none uppercase">
                BRÜ HAUS
              </h1>
              
              {/* Floating tagline below massive serif letters */}
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 1 }}
                className="font-serif italic text-lg md:text-2xl text-amber mt-4 tracking-widest text-shadow-glow"
              >
                "Every Bean Has A Story"
              </motion.span>
            </motion.div>

          </div>

          {/* Tagline, Description & CTA Buttons - Bottom aligned */}
          <div className="absolute bottom-16 w-full max-w-xl text-center flex flex-col items-center gap-6 z-30">
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-cream/80 text-xs md:text-sm leading-relaxed font-light drop-shadow-md px-4"
            >
              Experience Surat's first specialty coffee speakeasy. Meticulously extracted, single-origin roasts calibrated under moody amber lights, meeting custom artisanal confectionery.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md px-6"
            >
              <Link
                href="/reservations"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-amber hover:bg-amber-dark text-dark font-bold text-xs tracking-widest uppercase transition-all duration-300 rounded shadow-md border-glow hover:scale-105 cursor-none"
              >
                Reserve a Table
              </Link>
              <Link
                href="/menu"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 glass-panel hover:bg-white/5 border border-white/10 hover:border-amber/40 text-cream font-bold text-xs tracking-widest uppercase transition-all duration-300 rounded hover:scale-105 cursor-none"
              >
                View Menu
              </Link>
            </motion.div>

            {/* Quick Interactive Feature Shortcuts */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-cream/50 z-30"
            >
              <Link href="/menu" className="hover:text-amber transition-colors flex items-center gap-1">
                <Sparkles size={11} className="text-amber" /> Palate Quiz
              </Link>
              <span>•</span>
              <Link href="/orders" className="hover:text-amber transition-colors flex items-center gap-1">
                <Clock size={11} className="text-amber" /> Track Live Order
              </Link>
              <span>•</span>
              <Link href="/menu" className="hover:text-amber transition-colors flex items-center gap-1">
                <Award size={11} className="text-amber" /> Brü Passport
              </Link>
            </motion.div>

          </div>

        </div>

        {/* Floating Scroll Down Indicator */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-cream/30 z-30"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.2 }}
        >
          <span className="text-[8px] uppercase tracking-widest font-semibold">Scroll Down</span>
          <div className="w-[1px] h-6 bg-amber/30" />
        </motion.div>
      </section>

      {/* 2. THE STORY NARRATIVE */}
      <section ref={narrativeRef} className="py-24 bg-dark relative z-10 border-t border-white/5 overflow-hidden">
        {/* Cinematic ambient spotlight follows global movements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(62,160,117,0.06)_0%,transparent_70%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Text Content Block */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="flex flex-col gap-6"
          >
            <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber" /> The Narrative
            </span>
            <h3 className="font-serif text-3xl md:text-5xl text-cream font-semibold leading-tight flex flex-wrap gap-x-3 gap-y-1">
              {"Where Specialty Roasting Meets Late-Night Speakeasy".split(" ").map((word, index) => (
                <motion.span
                  key={index}
                  variants={{
                    hidden: { opacity: 0, y: 15 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: index * 0.08, ease: "easeOut" } }
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </h3>
            <motion.p variants={fadeInUp} className="text-cream/70 text-xs md:text-sm leading-relaxed font-light">
              Brü Haus was founded in Surat as an architectural rebellion against plain, bright, hurried coffee spots. We believe that coffee is a slow, sacred ritual. Inspired by cozy speakeasies and dark, moody jazz joints, we built a sanctuary for true coffee connoisseurs.
            </motion.p>
            <motion.p variants={fadeInUp} className="text-cream/60 text-xs leading-relaxed font-light">
              By day, we serve meticulously extracted single-origin pour-overs, showcasing micro-lots harvested from organic Chikmagalur plantations. By night, our ambient lighting shifts to a glowing amber speakeasy mood, where espresso meets custom smoked infusions, operating till 1:00 AM on weekends.
            </motion.p>
            <motion.div variants={fadeInUp} className="mt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-amber hover:text-amber-light font-bold text-xs tracking-widest uppercase transition-colors"
              >
                Our Complete Journey <ArrowRight size={14} />
              </Link>
            </motion.div>
          </motion.div>

          {/* Moody Image Overlay Collage with 3D Parallax hover-tilt & Scroll Parallax */}
          <div className="flex justify-center" style={{ perspective: "1000px" }}>
            <motion.div
              style={{ y: narrativeImgY, scale: narrativeImgScale }}
              className="w-full flex justify-center"
            >
              <motion.div
                onMouseMove={handleNarrativeMouseMove}
                onMouseLeave={handleNarrativeMouseLeave}
                style={{
                  rotateX: narrativeRotateX,
                  rotateY: narrativeRotateY,
                  x: narrativeTranslateX,
                  y: narrativeTranslateY,
                  transformStyle: "preserve-3d",
                }}
                className="relative h-[400px] md:h-[500px] w-full group"
              >
                {/* Asymmetric Organic Clipped Portal Image Container */}
                <div className="absolute inset-0 w-full h-full rounded-[25%_65%_45%_55%_/_45%_55%_35%_65%] overflow-hidden border border-white/10 shadow-2xl shadow-black/65">
                  <Image
                    src="/images/deja_brew_bar.jpg"
                    alt="Inside Brü Haus Surat - Deja Brew Counter"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent opacity-60 pointer-events-none" />
                  
                  {/* Interactive mouse spotlight glow overlay */}
                  <div 
                    className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                    style={{
                      background: "radial-gradient(400px circle at var(--mouse-x, center) var(--mouse-y, center), rgba(62,160,117,0.06), transparent 80%)"
                    }}
                  />
                </div>

                {/* Visual float badge (floats forward in 3D Z-space) - PLACED OUTSIDE overflow-hidden so it is never clipped! */}
                <div 
                  style={{ transform: "translateZ(45px)", transformStyle: "preserve-3d" }}
                  className="absolute bottom-6 left-6 glass-panel-heavy p-4 rounded border border-amber/25 max-w-xs shadow-xl pointer-events-none z-20"
                >
                  <h5 className="font-serif text-amber text-xs font-semibold uppercase tracking-wider mb-1">
                    Cupping Session
                  </h5>
                  <p className="text-[10px] text-cream/70 leading-relaxed font-light">
                    Join our head roaster every Friday 6 PM for exclusive tastings. Learn to identify rare tasting profiles.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. EXPERIENCES / CORE HIGHLIGHTS */}
      <section className="py-24 bg-dark-pure relative z-10 border-t border-white/5 overflow-hidden">
        {/* Soft immersive background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_30%,rgba(201,125,46,0.04)_0%,transparent_60%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 text-center mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber">
            Our Offerings
          </span>
          <h3 className="font-serif text-3xl md:text-5xl text-cream font-semibold mt-2">
            The Sensory Highlights
          </h3>
        </div>

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Artisanal Brewing */}
          <div 
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
            style={{
              transform: "perspective(1000px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--card-scale, 1.00))",
              transition: "transform 0.25s ease-out",
              transformStyle: "preserve-3d"
            }}
            className="glass-panel p-8 rounded-lg border border-white/5 hover:border-amber/20 transition-all duration-300 flex flex-col gap-4 group relative overflow-hidden bg-white/[0.5%] backdrop-blur-md cursor-none"
          >
            {/* Spotlight border glow follows cursor */}
            <div 
              className="absolute inset-0 z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: "radial-gradient(300px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(201, 125, 46, 0.08), transparent 80%)"
              }}
            />
            
            <div 
              style={{ transform: "translateZ(30px)" }}
              className="w-12 h-12 rounded-full bg-forest/20 flex items-center justify-center text-amber border border-amber/10 group-hover:border-amber transition-colors duration-300 z-10"
            >
              <Coffee size={20} />
            </div>
            <h4 
              style={{ transform: "translateZ(20px)" }}
              className="font-serif text-cream text-lg font-semibold mt-2 group-hover:text-amber transition-colors z-10"
            >
              Artisanal Brewing
            </h4>
            <p 
              style={{ transform: "translateZ(10px)" }}
              className="text-cream/60 text-xs leading-relaxed font-light z-10"
            >
              Meticulously brewed V60 pour-overs, cold drips, and custom espresso pulls calibrated daily by our baristas for perfect extraction.
            </p>
          </div>

          {/* Card 2: Speakeasy Ambience */}
          <div 
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
            style={{
              transform: "perspective(1000px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--card-scale, 1.00))",
              transition: "transform 0.25s ease-out",
              transformStyle: "preserve-3d"
            }}
            className="glass-panel p-8 rounded-lg border border-white/5 hover:border-amber/20 transition-all duration-300 flex flex-col gap-4 group relative overflow-hidden bg-white/[0.5%] backdrop-blur-md cursor-none"
          >
            {/* Spotlight border glow follows cursor */}
            <div 
              className="absolute inset-0 z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: "radial-gradient(300px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(201, 125, 46, 0.08), transparent 80%)"
              }}
            />

            <div 
              style={{ transform: "translateZ(30px)" }}
              className="w-12 h-12 rounded-full bg-forest/20 flex items-center justify-center text-amber border border-amber/10 group-hover:border-amber transition-colors duration-300 z-10"
            >
              <Clock size={20} />
            </div>
            <h4 
              style={{ transform: "translateZ(20px)" }}
              className="font-serif text-cream text-lg font-semibold mt-2 group-hover:text-amber transition-colors z-10"
            >
              Late-Night Speakeasy
            </h4>
            <p 
              style={{ transform: "translateZ(10px)" }}
              className="text-cream/60 text-xs leading-relaxed font-light z-10"
            >
              Moody lights, classic vinyl records, and deep conversations. Enjoy premium coffee beverages in intimate forest green leather booths.
            </p>
          </div>

          {/* Card 3: Specialty Confectionery */}
          <div 
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
            style={{
              transform: "perspective(1000px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--card-scale, 1.00))",
              transition: "transform 0.25s ease-out",
              transformStyle: "preserve-3d"
            }}
            className="glass-panel p-8 rounded-lg border border-white/5 hover:border-amber/20 transition-all duration-300 flex flex-col gap-4 group relative overflow-hidden bg-white/[0.5%] backdrop-blur-md cursor-none"
          >
            {/* Spotlight border glow follows cursor */}
            <div 
              className="absolute inset-0 z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: "radial-gradient(300px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(201, 125, 46, 0.08), transparent 80%)"
              }}
            />

            <div 
              style={{ transform: "translateZ(30px)" }}
              className="w-12 h-12 rounded-full bg-forest/20 flex items-center justify-center text-amber border border-amber/10 group-hover:border-amber transition-colors duration-300 z-10"
            >
              <Sparkles size={20} />
            </div>
            <h4 
              style={{ transform: "translateZ(20px)" }}
              className="font-serif text-cream text-lg font-semibold mt-2 group-hover:text-amber transition-colors z-10"
            >
              Artisanal Bakes
            </h4>
            <p 
              style={{ transform: "translateZ(10px)" }}
              className="text-cream/60 text-xs leading-relaxed font-light z-10"
            >
              Gourmet buttery chocolate croissants, organic sourdough tartines, and signature coffee-infused desserts baked fresh daily.
            </p>
          </div>
        </div>
      </section>

      {/* 4. CHEF'S SPECIAL TEASER */}
      <section className="py-24 bg-dark relative z-10 border-t border-white/5 overflow-hidden">
        {/* Soft background ambient gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(62,160,117,0.05)_0%,transparent_60%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Gourmet Croissant & Drink visuals with Zero-G Parallax drift */}
          <div className="flex justify-center" style={{ perspective: "1000px" }}>
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="w-full flex justify-center"
            >
              <motion.div
                onMouseMove={handlePastryMouseMove}
                onMouseLeave={handlePastryMouseLeave}
                style={{
                  rotateX: pastryRotateX,
                  rotateY: pastryRotateY,
                  x: pastryTranslateX,
                  y: pastryTranslateY,
                  transformStyle: "preserve-3d",
                }}
                className="relative h-[350px] md:h-[450px] w-full group cursor-none"
              >
                {/* Asymmetric Organic Clipped Portal Image Container */}
                <div className="absolute inset-0 w-full h-full rounded-[100px_40px_120px_60px] overflow-hidden border border-white/10 shadow-2xl">
                  {/* Single, reactively key-controlled entry animation for smooth cross-fades */}
                  <motion.div
                    key={activeProduct}
                    initial={{ opacity: 0.1 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="absolute inset-0 w-full h-full"
                  >
                    <Image
                      src={
                        activeProduct === "mocha" 
                          ? "/images/surat_spiced_mocha.png" 
                          : activeProduct === "latte" 
                          ? "/images/smoked_amber_latte.png" 
                          : "/images/artisanal_food_clean.png"
                      }
                      alt="Brü Haus Crafted Delicacy"
                      fill
                      className="object-cover group-hover:scale-105 transition-all duration-700 pointer-events-none"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </motion.div>

                  <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent opacity-55 pointer-events-none" />
                </div>
                
                {/* Real-time Aromatic Steam Particle Overlay - PLACED OUTSIDE overflow-hidden to float outside bounds! */}
                <PastrySteam />

                {/* Interactive mouse spotlight glow overlay */}
                <div 
                  className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg z-10"
                  style={{
                    background: "radial-gradient(400px circle at var(--mouse-x, center) var(--mouse-y, center), rgba(201,125,46,0.06), transparent 80%)"
                  }}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Text/Promo block */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="flex flex-col gap-6 z-10"
          >
            <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber" /> The Menu Highlight
            </span>
            <h3 className="font-serif text-3xl md:text-5xl text-cream font-semibold leading-tight">
              Flaky Pastries Meet Crafted Brews
            </h3>
            <p className="text-cream/70 text-xs md:text-sm leading-relaxed font-light">
              We work closely with local master bakers to offer sourdoughs and Viennoiserie that perfectly balance our single-origin coffees. Our signature hot-melt gourmet chocolate croissant is the ideal match for an double espresso, crafted from our signature house blend.
            </p>
            <ul className="flex flex-col gap-3 mt-2 text-xs">
              <li 
                onMouseEnter={() => setActiveProduct("mocha")}
                onMouseLeave={() => setActiveProduct("croissant")}
                className={`flex justify-between border-b border-white/5 pb-3 transition-colors duration-300 cursor-none ${activeProduct === "mocha" ? "text-amber border-amber/25" : "text-cream"}`}
              >
                <span className="font-serif font-medium text-cream group-hover:text-amber transition-colors text-sm">Surat Spiced Mocha</span>
                <span className="text-amber text-sm font-semibold">₹340</span>
              </li>
              <li 
                onMouseEnter={() => setActiveProduct("latte")}
                onMouseLeave={() => setActiveProduct("croissant")}
                className={`flex justify-between border-b border-white/5 pb-3 transition-colors duration-300 cursor-none ${activeProduct === "latte" ? "text-amber border-amber/25" : "text-cream"}`}
              >
                <span className="font-serif font-medium text-cream group-hover:text-amber transition-colors text-sm">Smoked Amber Latte</span>
                <span className="text-amber text-sm font-semibold">₹365</span>
              </li>
              <li 
                onMouseEnter={() => setActiveProduct("croissant")}
                className={`flex justify-between border-b border-white/5 pb-3 transition-colors duration-300 cursor-none ${activeProduct === "croissant" ? "text-amber border-amber/25" : "text-cream"}`}
              >
                <span className="font-serif font-medium text-cream group-hover:text-amber transition-colors text-sm">Hot-Melt Chocolate Croissant</span>
                <span className="text-amber text-sm font-semibold">₹290</span>
              </li>
            </ul>
            <div className="mt-4">
              <Link
                href="/menu"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-amber hover:bg-amber-dark text-dark font-bold text-xs tracking-widest uppercase transition-all duration-300 rounded shadow-md border-glow hover:scale-105 cursor-none"
              >
                Explore Full Menu
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. GUEST BOOK / REVIEWS */}
      <section className="py-24 bg-dark relative z-10 border-t border-white/5 overflow-hidden">
        {/* Ambient bottom-glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(62,160,117,0.04)_0%,transparent_60%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 text-center mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
            <Sparkles size={12} className="text-amber animate-pulse" /> Guest Guestbook
          </span>
          <h3 className="font-serif text-3xl md:text-5xl text-cream font-semibold mt-2">
            Engraved Experiences
          </h3>
          <p className="text-cream/50 text-xs md:text-sm mt-3 font-light max-w-xl mx-auto leading-relaxed">
            Real guest reports submitted directly via our customer review desk. Share your own roastery story on our Contact page.
          </p>
        </div>

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.slice(0, 3).map((rev, index) => (
            <div
              key={rev.id}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              style={{
                transform: "perspective(1000px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--card-scale, 1.00))",
                transition: "transform 0.25s ease-out",
                transformStyle: "preserve-3d"
              }}
              className="glass-panel p-8 rounded-lg border border-white/5 hover:border-amber/20 transition-all duration-300 flex flex-col justify-between gap-6 shadow-xl relative overflow-hidden group bg-white/[0.5%] backdrop-blur-md cursor-none"
            >
              {/* Interactive mouse spotlight glow overlay */}
              <div 
                className="absolute inset-0 z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background: "radial-gradient(300px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(201, 125, 46, 0.08), transparent 80%)"
                }}
              />

              <div className="flex flex-col gap-6 z-10">
                {/* Star Rating & Date */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className={`text-sm transition-transform duration-300 group-hover:scale-110 ${
                          i < rev.rating ? "text-amber" : "text-cream/20"
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-[9px] text-cream/40 font-mono">{rev.date}</span>
                </div>

                {/* Review Text */}
                <p className="text-cream/80 text-[11px] md:text-xs leading-relaxed italic font-light">
                  "{rev.text}"
                </p>
              </div>

              {/* Author and Favorite Item Details */}
              <div className="border-t border-white/5 pt-4 flex flex-col gap-1 z-10">
                <span className="text-xs font-semibold text-cream font-serif">{rev.name}</span>
                <span className="text-[9px] text-amber uppercase tracking-wider font-medium">
                  Fav: {rev.favorite}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. RESERVATIONS BANNER */}
      <section 
        onMouseMove={handleBannerMouseMove}
        onMouseLeave={() => setIsBannerHovered(false)}
        className="py-24 bg-dark-pure relative z-10 border-t border-white/5 overflow-hidden group/banner"
      >
        {/* Immersive cursor-following spotlight lantern glow */}
        <div 
          className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out z-0 ${isBannerHovered ? "opacity-100" : "opacity-0"}`}
          style={{
            background: `radial-gradient(550px circle at ${bannerMouse.x}px ${bannerMouse.y}px, rgba(201,125,46,0.08), transparent 80%)`
          }}
        />

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10 flex flex-col items-center gap-6">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" /> Reserve Your Sanctuary
          </motion.span>
          
          <motion.h3 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="font-serif text-3xl md:text-6xl text-cream font-semibold leading-tight drop-shadow-[0_15px_30px_rgba(0,0,0,0.95)]"
          >
            Indulge In The Full Speakeasy Experience
          </motion.h3>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-cream/70 text-xs md:text-sm max-w-xl font-light leading-relaxed"
          >
            Ensure your booth or table is ready for you. Book an intimate slot for late-night coffee dates, specialized coffee cupping masterclasses, or simply high-fidelity listening.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mt-4"
          >
            <Link
              href="/reservations"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-amber hover:bg-amber-dark text-dark font-bold text-xs tracking-widest uppercase transition-all duration-300 rounded shadow-md border-glow hover:scale-105 cursor-none"
            >
              Book A Table
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 glass-panel hover:bg-white/5 border border-white/10 text-cream font-bold text-xs tracking-widest uppercase transition-all duration-300 rounded hover:scale-105 cursor-none"
            >
              Get Directions
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
