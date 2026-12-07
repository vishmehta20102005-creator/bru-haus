"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Coffee, MapPin, Calendar, Heart, Shield } from "lucide-react";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const TIMELINE_STEPS = [
  {
    year: "Sourcing",
    title: "Chikmagalur Highlands Selection",
    description:
      "We hand-select single-origin microlots from organic family farms in the high-altitude Baba Budangiri range in Chikmagalur, where coffee was first planted in India.",
    icon: Coffee,
  },
  {
    year: "Processing",
    title: "100% Organic Sun Drying",
    description:
      "The harvested coffee cherries are dry-processed on elevated beds, letting the sweet fruit pulp soak into the bean to yield unique berry and dark chocolate notes.",
    icon: Calendar,
  },
  {
    year: "Roasting",
    title: "Daily Precision Profiling",
    description:
      "Our beans travel to our Surat roastery where our master roaster applies precise thermal curves to bring out maximum oils and preserve the bean's genetic story.",
    icon: Heart,
  },
  {
    year: "Serving",
    title: "The Speakeasy Extraction",
    description:
      " calibrate our espresso pumps and pour-over kettle temps every morning. Served inside a dark, atmospheric environment designed for listening and savoring.",
    icon: MapPin,
  },
];

const TEAM_MEMBERS = [
  {
    name: "Aarav Surana",
    role: "Founder & Creative Director",
    favoriteBrew: "Smoked Amber Latte",
    bio: "Visionary behind the speakeasy concept. Aarav combined his passion for vintage vinyl music with specialty coffee culture in Surat.",
    image: "/images/espresso_pour.png",
  },
  {
    name: "Riya Mehta",
    role: "Head Roaster & Cupper",
    favoriteBrew: "Chikmagalur V60 Pour-Over",
    bio: "Certified Q-Grader. Riya spent five years studying agricultural extraction chemistry in Karnataka before taking charge of our roasting curves.",
    image: "/images/espresso_pour.png",
  },
  {
    name: "Kabir Shah",
    role: "Master Barista",
    favoriteBrew: "Surat Spiced Mocha",
    bio: "Flavor alchemist. Kabir crafts our signature spiced syrups and designs our seasonal botanical cold brews.",
    image: "/images/espresso_pour.png",
  },
];

export default function AboutPage() {
  return (
    <div className="pt-28 pb-24 bg-dark min-h-screen relative z-10">
      {/* Ambient background blur */}
      <div className="absolute w-[450px] h-[450px] bg-forest/10 rounded-full blur-[150px] top-1/3 right-1/4 pointer-events-none" />
      <div className="absolute w-[350px] h-[350px] bg-amber/5 rounded-full blur-[150px] bottom-1/3 left-1/4 pointer-events-none" />

      {/* 1. EDITORIAL HEADER & BRAND NARRATIVE */}
      <section className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber flex items-center justify-center gap-2">
            <Shield size={12} className="text-amber" /> The Story
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-cream font-bold mt-3">
            Every Bean Has A Story
          </h1>
          <p className="font-serif italic text-amber text-sm md:text-lg mt-3">
            "We do not sell quick caffeine. We share a sensory journey."
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          {/* Photo banner */}
          <div className="relative h-[380px] md:h-[480px] w-full rounded-lg overflow-hidden border border-white/10 shadow-2xl">
            <Image
              src="/images/bruhaus_logo_wall.jpg"
              alt="Brü Haus Wall Art Logo"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent opacity-60" />
          </div>

          {/* Narrative text block */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="flex flex-col gap-6"
          >
            <h3 className="font-serif text-2xl md:text-4xl text-cream font-semibold">
              The Genesis of Brü Haus
            </h3>
            <p className="text-cream/70 text-xs md:text-sm leading-relaxed font-light">
              Brü Haus was born out of a simple question: *Why does coffee have to be rushed?* In a world centered on quick drive-thrus, we wanted to build a sanctuary in Surat that celebrates the history, chemistry, and craftsmanship behind every single origin cup.
            </p>
            <p className="text-cream/70 text-xs md:text-sm leading-relaxed font-light">
              We partnered with small organic growers in the Bababudangiri ranges of Chikmagalur to secure premium specialty lots. Every bean is roasted in-house in small batches, using customized profiles designed to highlight floral notes, smooth caramels, and clean chocolate profiles. 
            </p>
            <p className="text-cream/60 text-xs leading-relaxed font-light">
              By nesting this dedication inside an atmospheric dark speakeasy, we constructed a cinematic sanctuary. A place where you can listen to classic jazz, escape the Surat heat, and understand why we believe that *every bean has a story*.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. THE TIMELINE STORY */}
      <section className="py-24 bg-dark-pure border-t border-b border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <span className="text-[10px] tracking-widest uppercase font-bold text-amber">
              The Journey
            </span>
            <h2 className="font-serif text-3xl md:text-5xl text-cream font-semibold mt-2">
              From Chikmagalur Soil to Surat Cup
            </h2>
            <p className="text-cream/50 text-xs mt-3 font-light">
              Follow the strict, non-compromising extraction path our specialty microlots take.
            </p>
          </div>

          {/* Vertical Timeline Component */}
          <div className="relative max-w-4xl mx-auto">
            {/* Center line */}
            <div className="absolute left-4 md:left-1/2 top-0 h-full w-[1px] bg-white/10 -translate-x-1/2" />

            <div className="flex flex-col gap-12 md:gap-16">
              {TIMELINE_STEPS.map((step, idx) => {
                const IconComponent = step.icon;
                const isEven = idx % 2 === 0;

                return (
                  <motion.div
                    key={step.title}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    variants={fadeInUp}
                    className={`relative flex flex-col md:flex-row items-start md:items-center ${
                      isEven ? "md:flex-row-reverse" : ""
                    }`}
                  >
                    {/* Circle Indicator on line */}
                    <div className="absolute left-4 md:left-1/2 w-8 h-8 rounded-full bg-forest border border-amber flex items-center justify-center -translate-x-1/2 z-10 shadow-md">
                      <IconComponent size={14} className="text-cream" />
                    </div>

                    {/* Timeline Content Card */}
                    <div className="w-full md:w-[45%] pl-12 md:pl-0 flex flex-col gap-2">
                      <div className={`flex flex-col ${isEven ? "md:items-end md:text-right" : ""}`}>
                        <span className="text-[10px] tracking-widest uppercase font-bold text-amber">
                          {step.year}
                        </span>
                        <h4 className="font-serif text-cream text-lg font-semibold mt-1">
                          {step.title}
                        </h4>
                        <p className="text-cream/60 text-xs leading-relaxed font-light mt-2 max-w-sm">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    {/* Spacer for columns */}
                    <div className="hidden md:block w-[10%]" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. TEAM / FOUNDERS SPOTLIGHT */}
      <section className="py-24 max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <span className="text-[10px] tracking-widest uppercase font-bold text-amber">
            The Family
          </span>
          <h2 className="font-serif text-3xl md:text-5xl text-cream font-semibold mt-2">
            The Artisans Behind the Counter
          </h2>
          <p className="text-cream/50 text-xs mt-3 font-light">
            Meet the founders and roasting masterminds who bring the speakeasy coffee experience to life.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TEAM_MEMBERS.map((member) => (
            <motion.div
              key={member.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              className="glass-panel rounded-lg overflow-hidden border border-white/5 hover:border-amber/20 transition-all duration-300 group shadow-lg flex flex-col justify-between"
            >
              {/* Photo section */}
              <div className="relative h-64 w-full border-b border-white/5 overflow-hidden">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-pure via-transparent to-transparent opacity-75" />
                <div className="absolute bottom-4 left-4">
                  <h4 className="font-serif text-cream font-bold text-base">{member.name}</h4>
                  <p className="text-[10px] text-amber font-semibold uppercase tracking-wider mt-0.5">
                    {member.role}
                  </p>
                </div>
              </div>

              {/* Bio details */}
              <div className="p-6 flex flex-col gap-4 flex-grow justify-between">
                <p className="text-cream/70 text-xs leading-relaxed font-light">
                  {member.bio}
                </p>
                <div className="border-t border-white/5 pt-4 flex justify-between items-center text-[10px]">
                  <span className="text-cream/40 font-bold uppercase tracking-widest">Favorite Brew</span>
                  <span className="text-amber font-medium font-serif italic">{member.favoriteBrew}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
