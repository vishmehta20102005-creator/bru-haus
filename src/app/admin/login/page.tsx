"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Sparkles, Lock, Mail } from "lucide-react";
import { useToast } from "@/components/Toast";

export default function AdminLoginPage() {
  const { showToast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);
    setErrorMsg("");

    const supabase = createClient();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      showToast("Access Granted. Welcome back to the Roastery Console.", "success");
      
      // Redirect to /admin
      router.push("/admin");
      router.refresh();
    } catch (error: any) {
      console.error("Admin authentication failed:", error);
      setErrorMsg(error.message || "Invalid credentials. Please verify and try again.");
      showToast("Access Denied.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-pure flex items-center justify-center p-6 relative">
      {/* Background ambient lighting */}
      <div className="absolute w-[400px] h-[400px] bg-forest/10 rounded-full blur-[150px] top-1/4 left-1/4 pointer-events-none" />
      <div className="absolute w-[350px] h-[350px] bg-forest/5 rounded-full blur-[150px] bottom-1/4 right-1/4 pointer-events-none" />

      <div className="w-full max-w-md glass-panel-heavy border border-forest-light/20 rounded-xl shadow-2xl p-8 z-10">
        {/* Branding header */}
        <div className="text-center flex flex-col items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-full bg-forest flex items-center justify-center border border-forest-light/40 shadow-lg shadow-forest/20">
            <span className="font-serif font-bold text-cream text-2xl leading-none mt-0.5">B</span>
          </div>
          <div>
            <span className="text-[9px] tracking-widest uppercase font-bold text-forest-light flex items-center justify-center gap-2">
              <Sparkles size={10} className="text-forest-light animate-pulse" /> Roastery Console
            </span>
            <h1 className="font-serif text-2xl text-cream font-bold mt-2">
              Admin Authentication
            </h1>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-500/20 text-red-400 text-xs rounded leading-relaxed">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {/* Email address */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold flex items-center gap-1.5">
              <Mail size={10} className="text-forest-light" /> Administrator Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bruhaus.co.in"
              className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold flex items-center gap-1.5">
              <Lock size={10} className="text-forest-light" /> Security Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
            />
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-forest hover:bg-forest-light disabled:bg-forest/50 disabled:cursor-not-allowed text-cream font-bold text-xs tracking-widest uppercase transition-all duration-200 border border-forest-light/30 rounded shadow-md mt-4 flex items-center justify-center gap-2 cursor-none"
          >
            {isSubmitting ? "Authenticating Console..." : "Grant Access Key"}
          </button>
        </form>
      </div>
    </div>
  );
}
