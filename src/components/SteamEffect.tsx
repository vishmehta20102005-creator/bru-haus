"use client";

import React, { useEffect, useRef } from "react";

export default function SteamEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    window.addEventListener("resize", handleResize);

    class Particle {
      x!: number;
      y!: number;
      size!: number;
      speedY!: number;
      speedX!: number;
      alpha!: number;
      wobbleSpeed!: number;
      wobbleAmount!: number;
      angle!: number;

      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : height + Math.random() * 50;
        this.size = Math.random() * 40 + 20; // Soft large steam clouds
        this.speedY = -(Math.random() * 0.6 + 0.2); // Slow rise
        this.speedX = 0;
        this.alpha = 0;
        this.wobbleSpeed = Math.random() * 0.015 + 0.005;
        this.wobbleAmount = Math.random() * 0.4 + 0.1;
        this.angle = Math.random() * Math.PI * 2;
      }

      update() {
        this.y += this.speedY;
        this.angle += this.wobbleSpeed;
        this.x += Math.sin(this.angle) * this.wobbleAmount;

        // Fade in when starting from bottom, fade out as they reach the top
        if (this.y > height - 150) {
          this.alpha = Math.min(0.08, this.alpha + 0.002);
        } else if (this.y < 200) {
          this.alpha = Math.max(0, this.alpha - 0.001);
        } else {
          this.alpha = Math.max(0.01, Math.min(0.08, this.alpha));
        }

        // Reset particle if it leaves the top of the viewport or fades out
        if (this.y < -50 || (this.alpha <= 0 && this.y < height - 150)) {
          this.reset();
        }
      }

      draw(c: CanvasRenderingContext2D) {
        if (this.alpha <= 0) return;
        c.save();
        c.beginPath();
        const gradient = c.createRadialGradient(
          this.x,
          this.y,
          0,
          this.x,
          this.y,
          this.size
        );
        // Cream-colored steam particles
        gradient.addColorStop(0, `rgba(245, 240, 232, ${this.alpha})`);
        gradient.addColorStop(0.5, `rgba(245, 240, 232, ${this.alpha * 0.4})`);
        gradient.addColorStop(1, "rgba(245, 240, 232, 0)");
        
        c.fillStyle = gradient;
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    const maxParticles = Math.min(40, Math.floor(width / 30));
    const particles: Particle[] = [];
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Particle());
    }

    let isVisible = true;
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    observer.observe(canvas);

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isVisible) return;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.update();
        p.draw(ctx);
      });
    };

    animate();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-40 mix-blend-screen z-0"
      style={{ filter: "blur(6px)" }}
    />
  );
}
