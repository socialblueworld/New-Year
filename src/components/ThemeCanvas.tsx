import { useEffect, useRef } from 'react';
import type { ThemeEffectType } from '../types/wishora';

interface ThemeCanvasProps {
  effectType: ThemeEffectType;
  accentHex: string;
  secondaryHex: string;
  density?: 'low' | 'medium' | 'high';
  reducedMotion?: boolean;
  burstKey?: number;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'confetti';
  rot: number;
  vRot: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Floater {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  phase: number;
  color: string;
  alpha: number;
}

export function ThemeCanvas({
  effectType,
  accentHex,
  secondaryHex,
  density = 'medium',
  reducedMotion = false,
  burstKey = 0,
  className = '',
}: ThemeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerBurstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 1;
    let height = 1;
    let time = 0;

    const scaleFactor = density === 'low' ? 0.55 : density === 'high' ? 1.15 : 0.85;
    const stars: Star[] = [];
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    const floaters: Floater[] = [];

    const fireworkPalette =
      effectType === 'fireworks_royal'
        ? ['#60A5FA', '#3B82F6', '#FFD36A', '#E0F2FE', '#93C5FD']
        : effectType === 'balloons_celebration'
          ? ['#FBBF24', '#F472B6', '#38BDF8', '#A78BFA', '#34D399']
          : effectType === 'hearts_romantic'
            ? ['#FF7AB6', '#F472B6', '#FFD36A', '#C084FC']
            : effectType === 'aurora_magical'
              ? ['#A78BFA', '#38BDF8', '#6EE7B7', '#FFD36A']
              : ['#FFD36A', '#F5A623', '#FFF3C4', '#C084FC', '#FDE68A'];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars.length = 0;
      const starCount = Math.max(24, Math.floor((width * height) / (9500 / scaleFactor)));
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.88,
          r: 0.6 + Math.random() * 1.45,
          alpha: 0.28 + Math.random() * 0.62,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.5,
        });
      }

      floaters.length = 0;
      const floaterCount =
        effectType === 'hearts_romantic' || effectType === 'balloons_celebration'
          ? Math.max(8, Math.floor(16 * scaleFactor))
          : 0;
      for (let i = 0; i < floaterCount; i++) {
        floaters.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vy: 14 + Math.random() * 20,
          vx: (Math.random() - 0.5) * 10,
          size: effectType === 'balloons_celebration' ? 12 + Math.random() * 12 : 8 + Math.random() * 10,
          phase: Math.random() * Math.PI * 2,
          color: fireworkPalette[i % fireworkPalette.length],
          alpha: effectType === 'hearts_romantic' ? 0.26 + Math.random() * 0.34 : 0.42 + Math.random() * 0.35,
        });
      }
    };

    const spawnBurst = (cx: number, cy: number, color: string, count = 42, includeConfetti = false) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 55 + Math.random() * (density === 'low' ? 70 : 125);
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.65,
          size: includeConfetti && i % 2 === 0 ? 4.5 : 1.5 + Math.random() * 1.6,
          color: i % 4 === 0 ? '#FFF7DC' : color,
          gravity: includeConfetti && i % 2 === 0 ? 60 : 88,
          kind: includeConfetti && i % 2 === 0 ? 'confetti' : 'spark',
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8,
        });
      }
    };

    const launchRocket = () => {
      const color = fireworkPalette[Math.floor(Math.random() * fireworkPalette.length)];
      rockets.push({
        x: width * (0.12 + Math.random() * 0.76),
        y: height + 10,
        vy: -(240 + Math.random() * 130),
        targetY: height * (0.14 + Math.random() * 0.34),
        color,
      });
    };

    triggerBurstRef.current = () => {
      if (reducedMotion) return;
      spawnBurst(width * 0.35, height * 0.32, accentHex, 46, effectType === 'balloons_celebration');
      spawnBurst(width * 0.65, height * 0.28, secondaryHex, 46, effectType === 'balloons_celebration');
      spawnBurst(width * 0.5, height * 0.24, '#FFF5D1', 38, false);
    };

    const drawHeart = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.7);
      ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 1.3, -s * 1.6, 0, -s * 0.6);
      ctx.bezierCurveTo(s * 1.3, -s * 1.6, s * 1.6, -s * 0.2, 0, s * 0.7);
      ctx.fill();
      ctx.restore();
    };

    const drawBalloon = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.95);
      ctx.quadraticCurveTo(size * 0.22, size * 1.55, -size * 0.08, size * 2.1);
      ctx.stroke();

      const grad = ctx.createRadialGradient(-size * 0.3, -size * 0.3, size * 0.1, 0, 0, size);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.22, color);
      grad.addColorStop(1, color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.78, size * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric aurora glow
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.28,
        10,
        width * 0.5,
        height * 0.28,
        Math.max(width, height) * 0.65
      );
      glow.addColorStop(0, `${accentHex}24`);
      glow.addColorStop(0.45, `${secondaryHex}14`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        ctx.fillStyle = `rgba(255, 250, 235, ${s.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      renderStaticFrame();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    // Seed initial delicate burst so the hero feels alive immediately
    if (
      effectType === 'fireworks_gold' ||
      effectType === 'fireworks_royal' ||
      effectType === 'balloons_celebration'
    ) {
      spawnBurst(width * 0.24, height * 0.28, accentHex, Math.floor(28 * scaleFactor), effectType === 'balloons_celebration');
      spawnBurst(width * 0.78, height * 0.22, secondaryHex, Math.floor(26 * scaleFactor), effectType === 'balloons_celebration');
    }

    let lastTs = performance.now();
    let rocketTimer = 0.7;

    const frame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      time += dt;

      ctx.clearRect(0, 0, width, height);

      // Soft aurora / atmospheric ribbons
      if (effectType === 'aurora_magical' || effectType === 'hearts_romantic') {
        const waveY = height * (0.28 + Math.sin(time * 0.4) * 0.05);
        const aurora = ctx.createRadialGradient(
          width * (0.35 + Math.sin(time * 0.28) * 0.14),
          waveY,
          20,
          width * 0.5,
          waveY,
          Math.max(width, height) * 0.55
        );
        aurora.addColorStop(0, `${accentHex}30`);
        aurora.addColorStop(0.5, `${secondaryHex}1A`);
        aurora.addColorStop(1, 'transparent');
        ctx.fillStyle = aurora;
        ctx.fillRect(0, 0, width, height);
      } else {
        const glow = ctx.createRadialGradient(
          width * 0.5,
          height * 0.24,
          10,
          width * 0.5,
          height * 0.24,
          Math.max(width, height) * 0.62
        );
        glow.addColorStop(0, `${accentHex}1F`);
        glow.addColorStop(0.5, `${secondaryHex}12`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Twinkling stars
      for (const s of stars) {
        const twinkle = 0.6 + 0.4 * Math.sin(time * s.speed + s.phase);
        ctx.fillStyle = `rgba(255, 250, 235, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating hearts / balloons
      for (const f of floaters) {
        f.y -= f.vy * dt;
        f.x += (f.vx + Math.sin(time * 1.1 + f.phase) * 10) * dt;
        if (f.y < -f.size * 3) {
          f.y = height + f.size * 2;
          f.x = Math.random() * width;
        }
        if (effectType === 'hearts_romantic') {
          drawHeart(f.x, f.y, f.size, f.color, f.alpha);
        } else {
          drawBalloon(f.x, f.y, f.size, f.color, f.alpha);
        }
      }

      // Periodic firework rockets
      const allowsFireworks =
        effectType === 'fireworks_gold' ||
        effectType === 'fireworks_royal' ||
        effectType === 'balloons_celebration' ||
        effectType === 'aurora_magical';
      if (allowsFireworks) {
        rocketTimer -= dt;
        const interval =
          effectType === 'aurora_magical'
            ? 3.8
            : density === 'low'
              ? 2.8
              : density === 'high'
                ? 1.25
                : 1.9;
        if (rocketTimer <= 0 && rockets.length < 3) {
          launchRocket();
          rocketTimer = interval + Math.random() * 0.9;
        }
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt;
        ctx.fillStyle = '#FFF5D1';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        const tail = ctx.createLinearGradient(r.x, r.y, r.x, r.y + 26);
        tail.addColorStop(0, `${r.color}CC`);
        tail.addColorStop(1, 'transparent');
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 26);
        ctx.stroke();

        if (r.y <= r.targetY) {
          spawnBurst(
            r.x,
            r.y,
            r.color,
            Math.floor((density === 'low' ? 24 : 42) * scaleFactor),
            effectType === 'balloons_celebration'
          );
          rockets.splice(i, 1);
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.kind === 'confetti') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.65 + alpha * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Cap particle array to prevent memory pressure
      if (particles.length > 360) {
        particles.splice(0, particles.length - 360);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      triggerBurstRef.current = null;
    };
  }, [effectType, accentHex, secondaryHex, density, reducedMotion]);

  useEffect(() => {
    if (burstKey > 0) {
      triggerBurstRef.current?.();
    }
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
