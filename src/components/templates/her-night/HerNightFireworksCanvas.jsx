'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const PALETTE = ['#e9c98c', '#e58fa8', '#fbf6f1', '#f3b7c8', '#f5dca8'];

/**
 * Lightweight HTML5 Canvas fireworks + drifting rose petals for Scene 9 finale.
 * DPR capped at 2, strictly capped particle count for budget phones,
 * paused automatically when the tab is hidden or under reduced motion.
 */
export const HerNightFireworksCanvas = forwardRef(function HerNightFireworksCanvas(
  { active, isVisible },
  ref
) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const sizeRef = useRef({ width: 360, height: 640 });
  const rafRef = useRef(0);

  function spawnBurst(x, y) {
    const isPhone = sizeRef.current.width < 640;
    const cap = isPhone ? 140 : 220;
    const room = cap - particlesRef.current.length;
    if (room < 6) return;

    const count = Math.min(room, isPhone ? 30 : 42);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const speed = 1.6 + Math.random() * 3.1;
      const isPetal = i % 5 === 0;
      particlesRef.current.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isPetal ? 0.6 : 0.3),
        alpha: 1,
        decay: isPetal ? 0.007 + Math.random() * 0.005 : 0.011 + Math.random() * 0.008,
        gravity: isPetal ? 0.025 : 0.048,
        drag: isPetal ? 0.985 : 0.978,
        size: isPetal ? 4.4 : 2.3,
        color: isPetal ? '#e58fa8' : PALETTE[i % PALETTE.length],
        isPetal,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
      });
    }
  }

  useImperativeHandle(ref, () => ({
    launch(relX, relY) {
      if (shouldReduceMotion) return;
      spawnBurst(sizeRef.current.width * relX, sizeRef.current.height * relY);
    },
    launchAt(clientX, clientY) {
      if (shouldReduceMotion || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      spawnBurst(clientX - rect.left, clientY - rect.top);
    },
    clear() {
      particlesRef.current = [];
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || !active || !isVisible) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return undefined;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    function tick() {
      const { width, height } = sizeRef.current;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      const next = [];
      for (const p of particlesRef.current) {
        p.px = p.x;
        p.py = p.y;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02 || p.y > height + 30) continue;

        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

        if (p.isPetal) {
          ctx.save();
          ctx.translate(p.x, p.y);
          p.rot += p.vRot;
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * 0.3));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }

        next.push(p);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      particlesRef.current = next;
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, isVisible, shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
});