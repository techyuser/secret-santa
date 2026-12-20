import { useEffect, useRef } from 'react';

interface SnowfallProps {
  count?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  depth: number; // 0 = far, 1 = mid, 2 = near
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  driftAmp: number;
  isGold: boolean;
}

/**
 * Depth-layered atmospheric snowfall with natural wind variation,
 * low visual density, DPR capping, and automatic pause on hidden tabs.
 */
export function Snowfall({ count = 42, className = '' }: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = 0;
    let height = 0;
    let isHidden = document.hidden;

    const resize = () => {
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const handleVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const adjustedCount = window.innerWidth < 768 ? Math.round(count * 0.6) : count;

    const particles: Particle[] = Array.from({ length: adjustedCount }, () => {
      const roll = Math.random();
      const depth = roll < 0.5 ? 0 : roll < 0.85 ? 1 : 2;
      const isGold = Math.random() < 0.28;
      const sizeBase = depth === 0 ? 0.65 : depth === 1 ? 1.25 : 2.15;
      const speedBase = isGold
        ? depth === 0
          ? 0.08
          : 0.16
        : depth === 0
        ? 0.14
        : depth === 1
        ? 0.28
        : 0.48;
      const alphaBase = isGold
        ? depth === 0
          ? 0.18
          : depth === 1
          ? 0.3
          : 0.42
        : depth === 0
        ? 0.12
        : depth === 1
        ? 0.2
        : 0.28;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: sizeBase + Math.random() * (depth === 2 ? 0.9 : 0.45),
        depth,
        vx: (Math.random() - 0.5) * 0.08 * (depth + 1),
        vy: speedBase + Math.random() * 0.16,
        alpha: alphaBase + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        driftAmp: (0.08 + Math.random() * 0.16) * (depth + 0.6),
        isGold,
      };
    });

    let time = 0;
    const render = () => {
      animationId = window.requestAnimationFrame(render);
      if (isHidden) return;

      time += 0.008;
      const windGust = Math.sin(time * 0.32) * 0.18 + Math.sin(time * 0.11) * 0.1;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx + windGust * (p.depth * 0.35 + 0.35) + Math.sin(time + p.phase) * p.driftAmp;

        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;

        const twinkle = p.isGold ? 0.65 + 0.35 * Math.sin(time * 3.1 + p.phase * 2) : 1;
        const effectiveAlpha = p.alpha * twinkle;

        ctx.beginPath();
        const blurMult = p.depth === 2 ? 2.6 : 1.9;
        ctx.arc(p.x, p.y, p.r * blurMult, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * blurMult);
        if (p.isGold) {
          grad.addColorStop(0, `rgba(246, 222, 160, ${effectiveAlpha})`);
          grad.addColorStop(0.4, `rgba(223, 192, 122, ${effectiveAlpha * 0.45})`);
          grad.addColorStop(1, 'rgba(223, 192, 122, 0)');
        } else {
          grad.addColorStop(0, `rgba(248, 243, 232, ${effectiveAlpha})`);
          grad.addColorStop(0.45, `rgba(248, 243, 232, ${effectiveAlpha * 0.35})`);
          grad.addColorStop(1, 'rgba(248, 243, 232, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-20 ${className}`}
    />
  );
}
