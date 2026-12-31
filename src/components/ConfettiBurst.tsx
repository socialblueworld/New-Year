import { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  burstKey: number;
  accentHex?: string;
  secondaryHex?: string;
  reducedMotion?: boolean;
  fullscreen?: boolean;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  color: string;
  shape: 'ribbon' | 'rect' | 'diamond';
  life: number;
  maxLife: number;
}

/**
 * Lightweight, zero-dependency Canvas 2D confetti cannon matched to Wishora's
 * brushed-gold and theme accent palette. Fires whenever burstKey increments.
 */
export function ConfettiBurst({
  burstKey,
  accentHex = '#FFD36A',
  secondaryHex = '#8B35FF',
  reducedMotion = false,
  fullscreen = true,
}: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey <= 0 || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = [
      '#FFD36A',
      '#FFF3C4',
      '#F5A623',
      accentHex,
      secondaryHex,
      '#FFFFFF',
      '#C4B5FD',
    ];

    let width = 1;
    let height = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const pieces: ConfettiPiece[] = [];
    const spawnCannon = (originX: number, originY: number, baseAngle: number, spread: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * spread;
        const speed = 260 + Math.random() * 440;
        const shapeRoll = Math.random();
        const shape: ConfettiPiece['shape'] =
          shapeRoll < 0.5 ? 'rect' : shapeRoll < 0.8 ? 'ribbon' : 'diamond';
        pieces.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (60 + Math.random() * 80),
          width: shape === 'ribbon' ? 4 + Math.random() * 3 : 6 + Math.random() * 6,
          height: shape === 'ribbon' ? 14 + Math.random() * 10 : 4 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 9,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 3.5 + Math.random() * 5,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape,
          life: 0,
          maxLife: 2.8 + Math.random() * 1.4,
        });
      }
    };

    // Dual bottom-side celebration cannons plus a centered crown burst
    spawnCannon(width * 0.22, height * 0.62, -Math.PI / 3, 0.75, 58);
    spawnCannon(width * 0.78, height * 0.62, (-2 * Math.PI) / 3, 0.75, 58);
    spawnCannon(width * 0.5, height * 0.42, -Math.PI / 2, Math.PI * 0.9, 64);

    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      ctx.clearRect(0, 0, width, height);

      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y > height + 40) {
          pieces.splice(i, 1);
          continue;
        }

        // Air drag, gentle sway, and gravity
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 310 * dt;
        p.x += (p.vx + Math.sin(p.life * 4.5 + p.tilt) * 28) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        const fadeOut = p.life > p.maxLife * 0.72
          ? Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28))
          : 1;
        const flipScale = Math.cos(p.tilt);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.22, Math.abs(flipScale)));
        ctx.globalAlpha = fadeOut;
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          const r = p.width * 0.7;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.7, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.7, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        }

        ctx.restore();
      }

      if (pieces.length > 0) {
        rafId = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [burstKey, accentHex, secondaryHex, reducedMotion]);

  if (reducedMotion || burstKey <= 0) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        fullscreen
          ? 'pointer-events-none fixed inset-0 z-[70] h-full w-full'
          : 'pointer-events-none absolute inset-0 z-30 h-full w-full'
      }
    />
  );
}
