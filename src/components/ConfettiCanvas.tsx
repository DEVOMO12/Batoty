import React, { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  burstKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  opacity: number;
}

const COLORS = ['#BE123C', '#D97706', '#F59E0B', '#18181B', '#E11D48', '#A16207'];

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ burstKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = Array.from({ length: 110 }, (_, i) => {
      const spreadX = (Math.random() - 0.5) * 14;
      return {
        x: canvas.width * (0.25 + Math.random() * 0.5),
        y: canvas.height * (0.35 + (i % 3) * 0.05),
        vx: spreadX,
        vy: -8 - Math.random() * 10,
        size: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: COLORS[i % COLORS.length],
        opacity: 1,
      };
    });

    let rafId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.vy += 0.28;
        p.y += p.vy;
        p.vx *= 0.99;
        p.rotation += p.vRot;
        if (p.y > canvas.height * 0.78) {
          p.opacity = Math.max(0, p.opacity - 0.025);
        }

        if (p.opacity > 0.02 && p.y < canvas.height + 40) {
          active++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        }
      }

      if (active > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
};
