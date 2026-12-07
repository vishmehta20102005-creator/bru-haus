"use client";

import React, { useEffect, useRef } from "react";

export default function PastrySteam() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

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

    // Track mouse move relative to container bounds
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
    };
    canvas.addEventListener("mousemove", handleMouseMove);

    const handleMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
    };
    canvas.addEventListener("mouseleave", handleMouseLeave);

    class SteamParticle {
      x!: number;
      y!: number;
      size!: number;
      speedY!: number;
      speedX!: number;
      alpha!: number;
      angle!: number;
      wobbleSpeed!: number;
      wobbleAmount!: number;

      constructor() {
        this.reset();
      }

      reset(init = false) {
        // Positioned at the coffee cup mouth (approx 72% X, 54% Y inside the card frame)
        // Since the canvas is extended 180px at the top, the card starts at y = 180
        const cardHeight = Math.max(100, height - 180);
        const emitterX = width * 0.72;
        const emitterY = 180 + cardHeight * 0.54;

        this.x = emitterX + (Math.random() - 0.5) * 25;
        this.y = init 
          ? emitterY - Math.random() * (height * 0.6) 
          : emitterY + Math.random() * 20;
          
        this.size = Math.random() * 22 + 10;
        this.speedY = -(Math.random() * 0.8 + 0.4); // rise slowly
        this.speedX = 0;
        this.alpha = 0;
        this.angle = Math.random() * Math.PI * 2;
        this.wobbleSpeed = Math.random() * 0.02 + 0.008;
        this.wobbleAmount = Math.random() * 0.3 + 0.1;
      }

      update() {
        this.y += this.speedY;
        this.angle += this.wobbleSpeed;
        
        // Wobbling drift
        this.x += Math.sin(this.angle) * this.wobbleAmount + this.speedX;

        // Apply mouse repel vector
        const mx = mouseRef.current.x;
        const my = mouseRef.current.y;
        
        if (mx > -500 && my > -500) {
          const dx = this.x - mx;
          const dy = this.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 75) {
            const force = (75 - dist) / 75;
            // Repel steam horizontally
            this.speedX = THREE_lerp(this.speedX, (dx / (dist || 1)) * force * 1.8, 0.1);
          } else {
            this.speedX = THREE_lerp(this.speedX, 0, 0.05);
          }
        } else {
          this.speedX = THREE_lerp(this.speedX, 0, 0.05);
        }

        // Fade handling based on altitude (clamped for 180px vertical extension)
        const cardHeight = Math.max(100, height - 180);
        const startY = 180 + cardHeight * 0.54;
        if (this.y > startY - 35) {
          this.alpha = Math.min(0.08, this.alpha + 0.005);
        } else if (this.y < 40) {
          this.alpha = Math.max(0, this.alpha - 0.002);
        } else {
          this.alpha = Math.max(0.01, Math.min(0.08, this.alpha));
        }

        if (this.y < 10 || (this.alpha <= 0 && this.y < startY - 50)) {
          this.reset();
        }
      }

      draw(c: CanvasRenderingContext2D) {
        if (this.alpha <= 0) return;
        c.save();
        c.beginPath();

        const grad = c.createRadialGradient(
          this.x,
          this.y,
          0,
          this.x,
          this.y,
          this.size
        );
        grad.addColorStop(0, `rgba(248, 244, 236, ${this.alpha})`);
        grad.addColorStop(0.5, `rgba(248, 244, 236, ${this.alpha * 0.35})`);
        grad.addColorStop(1, "rgba(248, 244, 236, 0)");

        c.fillStyle = grad;
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    function THREE_lerp(start: number, end: number, amt: number) {
      return (1 - amt) * start + amt * end;
    }

    const numParticles = 24;
    const particles: SteamParticle[] = [];
    for (let i = 0; i < numParticles; i++) {
      particles.push(new SteamParticle());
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
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-[-180px] left-0 w-full h-[calc(100%+180px)] pointer-events-auto opacity-70 mix-blend-screen z-20"
      style={{ filter: "blur(8px)" }}
    />
  );
}
