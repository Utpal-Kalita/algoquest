"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";

interface FieldStar {
  x: number;
  y: number;
  r: number;
  a: number;
  phase: number;
  speed: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  ttl: number;
  len: number;
  gold: boolean;
}

/** Cool white (ink) and starlight gold, matching the --ink and --star tokens. */
const WHITE = "236, 241, 250";
const GOLD = "247, 205, 120";

/**
 * The page's night sky: faint twinkling field stars, an occasional shooting
 * star, and a gold one whenever the server awards XP. Sits behind every
 * panel, never takes input, pauses in hidden tabs, and is a still field when
 * the visitor prefers reduced motion.
 */
export function SkyBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const { statsPulse } = useStore();
  const spawnRef = useRef<((gold: boolean) => void) | null>(null);
  const firstPulse = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const front = frontRef.current;
    const ctx = canvas?.getContext("2d");
    const fctx = front?.getContext("2d");
    if (!canvas || !ctx || !front || !fctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let stars: FieldStar[] = [];
    const meteors: Meteor[] = [];
    let raf = 0;
    let last = 0;
    let nextAmbient = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      for (const [c, x] of [[canvas, ctx], [front, fctx]] as const) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const count = Math.round((w * h) / 7000);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.08 ? 1.1 + Math.random() * 0.5 : 0.35 + Math.random() * 0.6,
        a: 0.18 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.2,
      }));
      if (reduce.matches) drawStill();
    };

    const spawn = (gold: boolean) => {
      if (reduce.matches || document.hidden) return;
      // Enter from the upper part of the sky, heading down and to one side.
      const fromLeft = Math.random() < 0.5;
      const angle = (18 + Math.random() * 20) * (Math.PI / 180);
      const speed = gold ? 1100 : 750 + Math.random() * 450;
      meteors.push({
        x: fromLeft ? Math.random() * w * 0.6 : w * 0.4 + Math.random() * w * 0.6,
        y: Math.random() * h * 0.35,
        vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
        vy: Math.sin(angle) * speed,
        life: 0,
        ttl: gold ? 1.1 : 0.7 + Math.random() * 0.5,
        len: gold ? 220 : 120 + Math.random() * 100,
        gold,
      });
      if (!raf) raf = requestAnimationFrame(frame);
    };
    spawnRef.current = spawn;

    const drawStars = (t: number) => {
      for (const s of stars) {
        const tw = reduce.matches ? 1 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        ctx.fillStyle = `rgba(${WHITE}, ${s.a * tw})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawStill = () => {
      ctx.clearRect(0, 0, w, h);
      drawStars(0);
    };

    // Ambient meteors pass behind the panels; gold XP meteors streak over
    // them for a moment so the reward is actually seen.
    const drawMeteor = (m: Meteor) => {
      const c = m.gold ? fctx : ctx;
      const p = m.life / m.ttl;
      // Fade in fast, burn out slowly.
      const alpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      const sp = Math.hypot(m.vx, m.vy);
      const tx = m.x - (m.vx / sp) * m.len;
      const ty = m.y - (m.vy / sp) * m.len;
      const rgb = m.gold ? GOLD : WHITE;
      const g = c.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, `rgba(${rgb}, ${0.95 * alpha})`);
      g.addColorStop(0.25, `rgba(${rgb}, ${0.35 * alpha})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      c.strokeStyle = g;
      c.lineWidth = m.gold ? 2 : 1.4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(m.x, m.y);
      c.lineTo(tx, ty);
      c.stroke();
      c.fillStyle = `rgba(${rgb}, ${alpha})`;
      c.beginPath();
      c.arc(m.x, m.y, m.gold ? 2 : 1.4, 0, Math.PI * 2);
      c.fill();
    };

    const frame = (now: number) => {
      raf = 0;
      if (document.hidden || reduce.matches) return;
      const t = now / 1000;
      const dt = last ? Math.min(0.05, t - last) : 0;
      // Twinkle needs ~24fps; meteors get every frame while in flight.
      if (!meteors.length && t - last < 1 / 24) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = t;
      if (!nextAmbient) nextAmbient = t + 4 + Math.random() * 6;
      if (t >= nextAmbient) {
        spawn(false);
        nextAmbient = t + 7 + Math.random() * 11;
      }
      ctx.clearRect(0, 0, w, h);
      fctx.clearRect(0, 0, w, h);
      drawStars(t);
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life >= m.ttl) meteors.splice(i, 1);
        else drawMeteor(m);
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (!document.hidden && !reduce.matches && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const onMotionPref = () => {
      if (reduce.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        meteors.length = 0;
        fctx.clearRect(0, 0, w, h);
        drawStill();
      } else onVisibility();
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onMotionPref);
    if (!reduce.matches) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onMotionPref);
      spawnRef.current = null;
    };
  }, []);

  // A gold shooting star each time the server returns fresh XP.
  useEffect(() => {
    if (firstPulse.current) {
      firstPulse.current = false;
      return;
    }
    if (statsPulse > 0) spawnRef.current?.(true);
  }, [statsPulse]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />
      <canvas ref={frontRef} aria-hidden data-layer="front" className="pointer-events-none fixed inset-0 z-50" />
    </>
  );
}
