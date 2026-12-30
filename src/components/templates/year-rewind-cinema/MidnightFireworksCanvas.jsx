'use client';

import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { useReducedMotion } from 'framer-motion';

function sampleNamePoints(name, width, height, maxPoints) {
  const safeName = String(name || 'Friend').trim() || 'Friend';
  const off = document.createElement('canvas');
  off.width = Math.max(240, Math.floor(width));
  off.height = Math.max(120, Math.floor(height * 0.34));
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  let fontSize = Math.min(72, Math.floor(off.width / Math.max(4.4, safeName.length * 0.72)));
  fontSize = Math.max(28, fontSize);
  ctx.font = `700 ${fontSize}px Georgia, serif`;

  while (ctx.measureText(safeName).width > off.width * 0.84 && fontSize > 22) {
    fontSize -= 2;
    ctx.font = `700 ${fontSize}px Georgia, serif`;
  }

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeName, off.width / 2, off.height / 2);

  const img = ctx.getImageData(0, 0, off.width, off.height).data;
  const step = off.width < 480 ? 5 : 6;
  const candidates = [];

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const alpha = img[(y * off.width + x) * 4 + 3];
      if (alpha > 140) {
        candidates.push({ x, y: y + height * 0.14 });
      }
    }
  }

  if (candidates.length <= maxPoints) return candidates;
  const stride = Math.ceil(candidates.length / maxPoints);
  return candidates.filter((_, idx) => idx % stride === 0).slice(0, maxPoints);
}

/**
 * Single HTML5 Canvas fireworks engine with real trails, gravity, fade,
 * heart / confetti / sparkler looks, and one firework that writes the recipient's name.
 * DPR capped at 2, max 250 particles on phones, paused when off-screen or tab hidden.
 */
export const MidnightFireworksCanvas = forwardRef(function MidnightFireworksCanvas(
  { look, recipientName, active, isVisible, inView },
  ref
) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const sizeRef = useRef({ width: 360, height: 640 });
  const rafRef = useRef(0);

  function spawnBurst(x, y, forceMode) {
    const mode = forceMode || look.burstMode;
    const isPhone = sizeRef.current.width < 640;
    const maxTotal = isPhone ? 200 : 360;
    const colors = look.fireworkColors;

    const remaining = maxTotal - particlesRef.current.length;
    if (remaining <= 6) return;

    const count = Math.min(remaining, isPhone ? 38 : 56);

    for (let i = 0; i < count; i += 1) {
      const color = colors[i % colors.length];
      let vx = 0;
      let vy = 0;
      let size = isPhone ? 2.4 : 2.8;
      let gravity = 0.055;
      let drag = 0.985;
      let decay = 0.012 + Math.random() * 0.01;
      let kind = 'dot';

      if (mode === 'hearts') {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        const speed = 0.2 + Math.random() * 0.06;
        vx = hx * speed;
        vy = hy * speed;
        gravity = 0.032;
        decay = 0.01 + Math.random() * 0.008;
        size = isPhone ? 2.6 : 3.2;
      } else if (mode === 'confetti') {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const speed = 2.0 + Math.random() * 3.8;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed - 0.8;
        gravity = 0.07;
        drag = 0.975;
        kind = i % 3 === 0 ? 'strip' : 'dot';
        size = isPhone ? 3.2 : 3.8;
      } else {
        // Family: warm gold sparkler willow trails
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const speed = 1.4 + Math.random() * 3.1;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed - 0.6;
        gravity = 0.048;
        drag = 0.982;
        decay = 0.009 + Math.random() * 0.008;
        size = isPhone ? 2.2 : 2.6;
      }

      particlesRef.current.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        alpha: 1,
        decay,
        gravity,
        drag,
        size,
        color,
        kind,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        hold: 0,
      });
    }
  }

  function spawnNameFirework() {
    const { width, height } = sizeRef.current;
    const isPhone = width < 640;
    const points = sampleNamePoints(recipientName, width, height, isPhone ? 120 : 180);
    const maxTotal = isPhone ? 200 : 360;
    const colors = look.fireworkColors;

    for (let i = 0; i < points.length; i += 1) {
      if (particlesRef.current.length >= maxTotal) break;
      const pt = points[i];
      particlesRef.current.push({
        x: pt.x + (Math.random() - 0.5) * 1.6,
        y: pt.y + (Math.random() - 0.5) * 1.6,
        px: pt.x,
        py: pt.y,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.12,
        alpha: 1,
        decay: 0.0075 + Math.random() * 0.004,
        gravity: 0.006,
        drag: 0.99,
        size: isPhone ? 2.2 : 2.5,
        color: colors[i % 2 === 0 ? 0 : Math.min(3, colors.length - 1)],
        kind: 'name',
        rot: 0,
        vRot: 0,
        hold: 75,
      });
    }
  }

  useImperativeHandle(ref, () => ({
    launchAt(clientX, clientY) {
      if (shouldReduceMotion || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      spawnBurst(clientX - rect.left, clientY - rect.top);
    },
    launchBurst(relX, relY) {
      if (shouldReduceMotion) return;
      const { width, height } = sizeRef.current;
      spawnBurst(width * relX, height * relY);
    },
    launchName() {
      if (shouldReduceMotion) return;
      spawnNameFirework();
    },
    clear() {
      particlesRef.current = [];
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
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
    if (shouldReduceMotion || !active || !isVisible || !inView) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    function tick() {
      const { width, height } = sizeRef.current;

      // Soft translucent fade for real sky trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      const next = [];
      const list = particlesRef.current;

      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        p.px = p.x;
        p.py = p.y;

        if (p.hold > 0) {
          p.hold -= 1;
          p.x += p.vx * 0.35;
          p.y += p.vy * 0.35;
        } else {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;
        }

        if (p.alpha <= 0.02 || p.y > height + 30) continue;

        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

        if (p.kind === 'strip') {
          ctx.save();
          ctx.translate(p.x, p.y);
          p.rot += p.vRot;
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 1.1, -p.size * 0.45, p.size * 2.2, p.size * 0.9);
          ctx.restore();
        } else {
          // Trail segment
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.kind === 'name' ? p.size * 0.7 : p.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          // Soft halo + crisp core (fast on budget phones — no shadowBlur)
          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * 0.28));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.3, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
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
  }, [active, inView, isVisible, look, shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
});