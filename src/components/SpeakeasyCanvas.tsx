"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface SpeakeasyCanvasProps {
  activeProduct?: "croissant" | "mocha" | "latte" | null;
}

export default function SpeakeasyCanvas({ activeProduct = null }: SpeakeasyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef({ y: 0 });
  const activeProductRef = useRef(activeProduct);

  useEffect(() => {
    activeProductRef.current = activeProduct;
  }, [activeProduct]);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- 1. Scene, Camera, Renderer Setup ---
    const container = containerRef.current;
    const width = container.clientWidth || (typeof window !== "undefined" ? window.innerWidth : 1920);
    const height = container.clientHeight || (typeof window !== "undefined" ? window.innerHeight : 1080);

    const scene = new THREE.Scene();
    // Add speakeasy background fog to create depth and shadow falloff
    scene.fog = new THREE.FogExp2(0x0a0908, 0.025);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1, 26);

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    // --- 2. Speakeasy Cinematic Lighting ---
    // Deep ambient warmth reflecting from mahogany speakeasy walls
    const ambientLight = new THREE.AmbientLight(0x23130c, 0.65);
    scene.add(ambientLight);

    // Dynamic Amber Spotlight - Key Light representing speakeasy incandescent bulbs
    const amberSpotlight = new THREE.SpotLight(0xff7c2a, 12, 60, Math.PI / 4, 0.6, 1.2);
    amberSpotlight.position.set(-15, 20, 12);
    amberSpotlight.castShadow = true;
    amberSpotlight.shadow.mapSize.width = 512;
    amberSpotlight.shadow.mapSize.height = 512;
    amberSpotlight.shadow.bias = -0.001;
    scene.add(amberSpotlight);

    // Secondary Warm Gold Fill Light
    const goldSpotlight = new THREE.SpotLight(0xd97706, 8, 50, Math.PI / 3, 0.8, 1);
    goldSpotlight.position.set(15, -10, 10);
    scene.add(goldSpotlight);

    // Cool moody contrast rim lighting
    const rimLight = new THREE.DirectionalLight(0x2f3e4f, 3.5);
    rimLight.position.set(0, 0, -15);
    scene.add(rimLight);

    // --- Luminous Amber Backlighting Halo (silhouettes central text, clears clutter) ---
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = 256;
    haloCanvas.height = 256;
    const ctx = haloCanvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, "rgba(255, 124, 42, 0.42)");  // Luminous amber core
      grad.addColorStop(0.25, "rgba(217, 119, 6, 0.20)"); // Warm decay
      grad.addColorStop(0.65, "rgba(35, 19, 12, 0.05)");  // Speakeasy deep brown
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");           // Deep background black
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const haloTexture = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), haloMat);
    haloMesh.position.set(0, 0.5, -8); // Center dead-zone background
    scene.add(haloMesh);

    // --- 3D Copper/Brass Architectural Corridor Arches ---
    const archesGroup = new THREE.Group();
    scene.add(archesGroup);

    const numArches = 6;
    const archMat = new THREE.MeshStandardMaterial({
      color: 0xa06020, // warm metallic copper/brass
      roughness: 0.2,
      metalness: 0.9,
    });

    const archWidth = 14;
    const archHeight = 10;
    const thickness = 0.2;
    const topGeom = new THREE.BoxGeometry(archWidth, thickness, thickness);
    const sideGeom = new THREE.BoxGeometry(thickness, archHeight, thickness);

    for (let i = 0; i < numArches; i++) {
      const archFrame = new THREE.Group();
      
      // Top bar
      const topMesh = new THREE.Mesh(topGeom, archMat);
      topMesh.position.y = archHeight / 2;
      archFrame.add(topMesh);

      // Left bar
      const leftMesh = new THREE.Mesh(sideGeom, archMat);
      leftMesh.position.x = -archWidth / 2;
      archFrame.add(leftMesh);

      // Right bar
      const rightMesh = new THREE.Mesh(sideGeom, archMat);
      rightMesh.position.x = archWidth / 2;
      archFrame.add(rightMesh);

      // Place along Z-axis extending backward
      archFrame.position.set(0, 1.8, -5 - i * 6.5);
      archesGroup.add(archFrame);
    }

    // --- 3. Premium Coffee Bean Material Libraries (Standard PBR) ---
    // Three specialized materials for hyper-realistic Depth of Field (DoF)
    const midgroundBeanMat = new THREE.MeshStandardMaterial({
      color: 0x361b11,
      roughness: 0.15,
      metalness: 0.05,
      name: "beanMid",
    });

    const blurryForegroundBeanMat = new THREE.MeshStandardMaterial({
      color: 0x482417,  // Slightly lighter, representing soft out-of-focus light scattering
      roughness: 0.45,  // Highly diffuse for a blurry, out-of-focus effect
      metalness: 0.02,
      name: "beanFore",
    });

    const blurryBackgroundBeanMat = new THREE.MeshStandardMaterial({
      color: 0x22100a,  // Deep, darker brown representing background shadows
      roughness: 0.35,
      metalness: 0.05,
      name: "beanBack",
    });

    // --- 4. Floating organized cloud of coffee beans (Strictly framed to peripheral margins) ---
    interface CoffeeBean {
      group: THREE.Group;
      basePos: THREE.Vector3;
      explodeDir: THREE.Vector3;
      displacement: THREE.Vector3;
      phase: number;
      speed: number;
      amplitude: number;
      rotSpeed: THREE.Vector3;
    }

    const beans: CoffeeBean[] = [];
    const beanHalfGeom = new THREE.SphereGeometry(0.5, 10, 10);

    const numBeans = 60; // Increased count for a richer, premium visual framing cloud
    for (let i = 0; i < numBeans; i++) {
      const beanGroup = new THREE.Group();

      // Enforce the Center Dead-Zone Constraint: Confine beans to left, right, or bottom borders
      let bx = 0;
      let by = 0;
      const side = Math.random();
      if (side < 0.45) {
        // Left margin framing
        bx = -5.2 - Math.random() * 6.5;
        by = (Math.random() - 0.5) * 13.0;
      } else if (side < 0.90) {
        // Right margin framing
        bx = 5.2 + Math.random() * 6.5;
        by = (Math.random() - 0.5) * 13.0;
      } else {
        // Deep bottom screen corners framing
        bx = (Math.random() - 0.5) * 16.0;
        by = -4.5 - Math.random() * 3.5;
      }
      const bz = -5.0 + Math.random() * 9.0;

      // Depth of Field (DoF) shader/material zoning simulation
      let activeMat = midgroundBeanMat;
      if (bz > 2.2) {
        activeMat = blurryForegroundBeanMat;
        beanGroup.scale.set(1.4, 1.4, 1.4); // Foreground blurred out - scaled up bokeh look
      } else if (bz < -2.8) {
        activeMat = blurryBackgroundBeanMat;
        beanGroup.scale.set(0.65, 0.65, 0.65); // Deep background blurry focus falloff
      } else {
        beanGroup.scale.set(0.95, 0.95, 0.95);
      }

      // Model highly glossy realistic coffee bean using 2 squashed halves
      const half1 = new THREE.Mesh(beanHalfGeom, activeMat);
      half1.scale.set(1.4, 0.8, 0.95);
      half1.position.x = -0.16;
      beanGroup.add(half1);

      const half2 = new THREE.Mesh(beanHalfGeom, activeMat);
      half2.scale.set(1.4, 0.8, 0.95);
      half2.position.x = 0.16;
      beanGroup.add(half2);

      beanGroup.position.set(bx, by, bz);

      // Random orientation
      beanGroup.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      scene.add(beanGroup);

      // Create normalized vector pointing outwards from the central vertical axis
      const explodeDir = new THREE.Vector3(bx, by * 0.5, 0).normalize();

      beans.push({
        group: beanGroup,
        basePos: new THREE.Vector3(bx, by, bz),
        explodeDir: explodeDir,
        displacement: new THREE.Vector3(0, 0, 0),
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.5,
        amplitude: 0.2 + Math.random() * 0.35,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.4
        ),
      });
    }

    // --- 5. Amber Speakeasy Micro-particles system ---
    const particleCount = 180;
    const particleGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 28;
      particlePositions[i + 1] = (Math.random() - 0.5) * 20;
      particlePositions[i + 2] = (Math.random() - 0.5) * 16;
    }

    particleGeom.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xff8c00,
      size: 0.08,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    // --- 6. Interactive Event Listeners ---
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse positions to [-0.5, 0.5] range
      mouseRef.current.x = (e.clientX / window.innerWidth) - 0.5;
      mouseRef.current.y = (e.clientY / window.innerHeight) - 0.5;
    };
    window.addEventListener("mousemove", handleMouseMove);

    let isVisible = true;
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    observer.observe(container);

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleScroll = () => {
      scrollRef.current.y = window.scrollY;
    };
    window.addEventListener("scroll", handleScroll);

    // --- 7. Animation & Timeline Assembly Loop ---
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // A. Scroll-Triggered Assembly / Dispersal Timeline Integration
      // Disperses the coffee beans further into the boundaries on scroll down, clamped to avoid negative bounce values
      const targetScroll = Math.max(0, scrollRef.current.y);
      const scrollPercent = Math.max(0, Math.min(1, targetScroll / (window.innerHeight * 0.85)));

      // B. Project 2D normalized mouse coordinates onto dynamic XY plane at Z=0 for physics repelling
      const mouse3D = new THREE.Vector3(
        mouseRef.current.x * 22,
        -mouseRef.current.y * 16,
        0
      );

      // C. Zero-G coffee beans animation + Mouse repel forcefield physics
      beans.forEach((bean) => {
        // 1. Hover floating wobbles
        const wobbleY = Math.sin(elapsed * bean.speed + bean.phase) * bean.amplitude;
        const wobbleX = Math.cos(elapsed * bean.speed + bean.phase) * bean.amplitude * 0.5;

        // 2. Cursor repel physics
        const dx = bean.group.position.x - mouse3D.x;
        const dy = bean.group.position.y - mouse3D.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 4.2) {
          const force = (4.2 - dist) / 4.2; // stronger repel force closer to cursor
          bean.displacement.x += (dx / (dist || 0.1)) * force * 0.22;
          bean.displacement.y += (dy / (dist || 0.1)) * force * 0.22;
          
          // Spin faster on axes during interactive cursor repel contact!
          bean.group.rotation.x += force * 0.08;
          bean.group.rotation.y += force * 0.12;
        }

        // Apply progressive spring decay to bring the bean back to its original orbit framing
        bean.displacement.multiplyScalar(0.93);

        // 3. Scroll Dispersal Logic
        // Pushes beans further outwards into the edges on scroll down (creates a clean expanding tunnel!)
        const scrollOffset = bean.explodeDir.clone().multiplyScalar(scrollPercent * 4.5);

        // Update exact coordinates
        const targetPos = bean.basePos.clone();
        targetPos.x += wobbleX;
        targetPos.y += wobbleY;
        targetPos.add(scrollOffset);
        targetPos.add(bean.displacement);

        bean.group.position.lerp(targetPos, 0.1);

        // 4. Regular continuous slow rotations
        bean.group.rotation.x += bean.rotSpeed.x * 0.015;
        bean.group.rotation.y += bean.rotSpeed.y * 0.015;
        bean.group.rotation.z += bean.rotSpeed.z * 0.015;
      });

      // D. Slow micro-particles movement
      const posArr = particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount * 3; i += 3) {
        posArr[i + 1] -= 0.004; // y
        posArr[i] += 0.002;     // x
        
        if (posArr[i + 1] < -12) {
          posArr[i + 1] = 12;
          posArr[i] = (Math.random() - 0.5) * 28;
        }
      }
      particles.geometry.attributes.position.needsUpdate = true;

      // E. Continuous Scroll Timeline Camera Trajectory & Focal Shift
      const docHeight = typeof document !== "undefined" ? document.documentElement.scrollHeight - window.innerHeight : 1;
      const scrollPercentTotal = docHeight > 0 ? Math.max(0, Math.min(1, targetScroll / docHeight)) : 0;
      
      // Zoom depth accelerates as we scroll to the bottom speakeasy hallway zone
      const zoomEase = Math.pow(scrollPercentTotal, 2.5);
      const baseZ = THREE.MathUtils.lerp(26, 4.5, zoomEase);

      // Interpolate target camera coordinate shifts on product list hover (focal shifts)
      let focalShiftX = 0;
      let focalShiftY = 0;
      let focalShiftZ = 0;
      const currentProduct = activeProductRef.current;
      if (currentProduct === "mocha") {
        focalShiftX = 4.2;
        focalShiftY = -0.5;
        focalShiftZ = -4.0;
      } else if (currentProduct === "latte") {
        focalShiftX = -4.2;
        focalShiftY = -0.5;
        focalShiftZ = -4.0;
      }

      const targetCamZ = baseZ + focalShiftZ;
      const targetCamX = (mouseRef.current.x * 7) + focalShiftX;
      // Fade/adjust camera vertical position on deep scroll
      const targetCamY = (mouseRef.current.y * 5) + 1 + focalShiftY;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.05);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.05);

      // Interpolate lookAt target as well to drift camera focus smoothly
      const lookTarget = new THREE.Vector3(
        THREE.MathUtils.lerp(0, focalShiftX * 0.5, 0.05),
        THREE.MathUtils.lerp(0, focalShiftY * 0.5, 0.05),
        0
      );
      camera.lookAt(lookTarget);

      // Render loop
      renderer.render(scene, camera);
    };

    animate();

    // --- Cleanup resources ---
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      // Dispose of geometries & materials to avoid WebGL memory leaks
      scene.clear();
      beanHalfGeom.dispose();
      topGeom.dispose();
      sideGeom.dispose();
      archMat.dispose();
      haloMesh.geometry.dispose();
      haloMat.dispose();
      haloTexture.dispose();
      particleGeom.dispose();
      midgroundBeanMat.dispose();
      blurryForegroundBeanMat.dispose();
      blurryBackgroundBeanMat.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
}
