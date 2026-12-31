import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { wishoraAudio } from '../lib/audio';
import type { ThemeEffectType } from '../types/wishora';

export interface ThemeCanvasHandle {
  launchFireworkAt: (clientX: number, clientY: number) => void;
  launchSalvo: () => void;
  releaseLantern: (clientX?: number) => void;
}

interface ThemeCanvasProps {
  effectType: ThemeEffectType;
  accentHex: string;
  secondaryHex: string;
  density?: 'low' | 'medium' | 'high';
  reducedMotion?: boolean;
  burstKey?: number;
  ambientLanterns?: boolean;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  depth: number;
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
  kind: 'spark' | 'confetti' | 'ember';
  rot: number;
  vRot: number;
  history?: { x: number; y: number }[];
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  userTriggered: boolean;
  history: { x: number; y: number }[];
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

interface SkyLantern {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  size: number;
  alpha: number;
  emberTimer: number;
  hue: string;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  rot: number;
  vRot: number;
  alpha: number;
  depth: number;
  crystal: boolean;
}

export const ThemeCanvas = forwardRef<ThemeCanvasHandle, ThemeCanvasProps>(
  function ThemeCanvas(
    {
      effectType,
      accentHex,
      secondaryHex,
      density = 'medium',
      reducedMotion = false,
      burstKey = 0,
      ambientLanterns = false,
      className = '',
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const actionsRef = useRef<{
      salvo: () => void;
      launchAt: (clientX: number, clientY: number) => void;
      lantern: (clientX?: number) => void;
    } | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        launchFireworkAt: (clientX: number, clientY: number) => {
          actionsRef.current?.launchAt(clientX, clientY);
        },
        launchSalvo: () => {
          actionsRef.current?.salvo();
        },
        releaseLantern: (clientX?: number) => {
          actionsRef.current?.lantern(clientX);
        },
      }),
      []
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let rafId = 0;
      let width = 1;
      let height = 1;
      let time = 0;
      let skyFlash = 0;
      let skyFlashColor = accentHex;
      let flashX = 0.5;
      let flashY = 0.3;
      let pointerX = 0;
      let pointerY = 0;

      const scaleFactor = density === 'low' ? 0.55 : density === 'high' ? 1.2 : 0.85;
      const stars: Star[] = [];
      const particles: Particle[] = [];
      const rockets: Rocket[] = [];
      const floaters: Floater[] = [];
      const lanterns: SkyLantern[] = [];
      const snowflakes: Snowflake[] = [];

      const fireworkPalette =
        effectType === 'winter_snow'
          ? ['#E0F2FE', '#FFFFFF', '#BAE6FD', '#F2C264', '#93C5FD']
          : effectType === 'balloons_celebration'
            ? ['#FBBF24', '#F472B6', '#38BDF8', '#C084FC', '#34D399']
            : effectType === 'hearts_romantic'
              ? ['#FF85BA', '#F472B6', '#F7D57E', '#C084FC', '#FFE4B5']
              : ['#F7D57E', '#F5A623', '#FFF5D6', '#E5B454', '#C084FC'];

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        stars.length = 0;
        const starCount = Math.max(30, Math.floor((width * height) / (8600 / scaleFactor)));
        for (let i = 0; i < starCount; i++) {
          stars.push({
            x: Math.random() * width,
            y: Math.random() * height * 0.9,
            r: 0.55 + Math.random() * 1.55,
            alpha: 0.25 + Math.random() * 0.68,
            phase: Math.random() * Math.PI * 2,
            speed: 0.6 + Math.random() * 1.6,
            depth: 0.3 + Math.random() * 0.9,
          });
        }

        floaters.length = 0;
        const floaterCount =
          effectType === 'hearts_romantic' || effectType === 'balloons_celebration'
            ? Math.max(8, Math.floor(15 * scaleFactor))
            : 0;
        for (let i = 0; i < floaterCount; i++) {
          floaters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vy: 14 + Math.random() * 20,
            vx: (Math.random() - 0.5) * 10,
            size: effectType === 'balloons_celebration' ? 12 + Math.random() * 11 : 8 + Math.random() * 9,
            phase: Math.random() * Math.PI * 2,
            color: fireworkPalette[i % fireworkPalette.length],
            alpha: effectType === 'hearts_romantic' ? 0.24 + Math.random() * 0.3 : 0.4 + Math.random() * 0.32,
          });
        }

        snowflakes.length = 0;
        if (effectType === 'winter_snow') {
          const flakeCount =
            density === 'low'
              ? 42
              : density === 'high'
                ? Math.min(180, Math.max(95, Math.floor((width * height) / 7200)))
                : 90;
          for (let i = 0; i < flakeCount; i++) {
            const depth = 0.28 + Math.random() * 0.92;
            const crystal = i % 5 === 0;
            snowflakes.push({
              x: Math.random() * width,
              y: Math.random() * height,
              r: crystal ? 4.2 + depth * 5.2 : 1.1 + depth * 2.5,
              vy: (crystal ? 18 : 22) + depth * 36 + Math.random() * 14,
              swayAmp: (crystal ? 18 : 10) + Math.random() * 22,
              swaySpeed: 0.45 + Math.random() * 0.75,
              phase: Math.random() * Math.PI * 2,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.9,
              alpha: crystal ? 0.55 + depth * 0.38 : 0.32 + depth * 0.58,
              depth,
              crystal,
            });
          }
        }

        if (ambientLanterns && lanterns.length === 0 && density !== 'low') {
          const initialCount = 4;
          for (let i = 0; i < initialCount; i++) {
            lanterns.push({
              x: width * (0.14 + Math.random() * 0.72),
              y: height * (0.25 + Math.random() * 0.65),
              vy: 16 + Math.random() * 12,
              swayAmp: 12 + Math.random() * 16,
              swaySpeed: 0.45 + Math.random() * 0.4,
              phase: Math.random() * Math.PI * 2,
              size: 11 + Math.random() * 8,
              alpha: 0.78 + Math.random() * 0.2,
              emberTimer: Math.random() * 0.4,
              hue: i % 2 === 0 ? '#F7D57E' : '#F59E0B',
            });
          }
        }
      };

      const spawnBurst = (
        cx: number,
        cy: number,
        color: string,
        count = 54,
        includeConfetti = false,
        grand = false
      ) => {
        const ringCount = grand ? count : Math.floor(count * 0.85);
        for (let i = 0; i < ringCount; i++) {
          const isInner = grand && i % 3 === 0;
          const angle = (Math.PI * 2 * i) / ringCount + (Math.random() - 0.5) * 0.14;
          const baseSpeed = isInner ? 48 + Math.random() * 58 : 75 + Math.random() * (grand ? 155 : 118);
          const speed = baseSpeed * (density === 'low' ? 0.68 : 1);
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: (grand ? 1.25 : 0.95) + Math.random() * 0.7,
            size: includeConfetti && i % 3 === 0 ? 4.5 : isInner ? 1.5 : 1.9 + Math.random() * 1.4,
            color: i % 4 === 0 ? '#FFF9E8' : isInner ? accentHex : color,
            gravity: includeConfetti && i % 3 === 0 ? 58 : 78,
            kind: includeConfetti && i % 3 === 0 ? 'confetti' : 'spark',
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 8,
            history: density !== 'low' ? [{ x: cx, y: cy }] : undefined,
          });
        }
        skyFlash = Math.min(1, skyFlash + (grand ? 0.58 : 0.34));
        skyFlashColor = color;
        flashX = Math.max(0, Math.min(1, cx / width));
        flashY = Math.max(0, Math.min(1, cy / height));
      };

      const launchRocketTo = (targetX: number, targetY: number, userTriggered = false) => {
        const color = fireworkPalette[Math.floor(Math.random() * fireworkPalette.length)];
        const startX = userTriggered
          ? targetX + (Math.random() - 0.5) * 70
          : width * (0.12 + Math.random() * 0.76);
        const startY = height + 14;
        const clampedTargetY = Math.max(height * 0.08, Math.min(height * 0.78, targetY));
        const duration = Math.max(0.32, Math.min(0.68, (startY - clampedTargetY) / (height * 1.35)));
        const vx = (targetX - startX) / duration;
        const vy = (clampedTargetY - startY) / duration;

        rockets.push({
          x: startX,
          y: startY,
          vx,
          vy,
          targetY: clampedTargetY,
          color,
          userTriggered,
          history: [{ x: startX, y: startY }],
        });

        if (userTriggered) {
          wishoraAudio.unlock();
          wishoraAudio.playRocketWhoosh();
        }
      };

      const spawnLanternAt = (clientX?: number) => {
        const rect = canvas.getBoundingClientRect();
        const x =
          typeof clientX === 'number'
            ? Math.max(36, Math.min(width - 36, clientX - rect.left))
            : width * (0.18 + Math.random() * 0.64);
        lanterns.push({
          x,
          y: height + 30,
          vy: 28 + Math.random() * 18,
          swayAmp: 14 + Math.random() * 16,
          swaySpeed: 0.65 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          size: 15 + Math.random() * 10,
          alpha: 0.96,
          emberTimer: 0.08,
          hue: Math.random() > 0.35 ? '#F7D57E' : '#F59E0B',
        });
        if (lanterns.length > 18) lanterns.shift();
        wishoraAudio.unlock();
        wishoraAudio.playLanternWhoosh();
      };

      actionsRef.current = {
        salvo: () => {
          if (reducedMotion) return;
          spawnBurst(width * 0.28, height * 0.3, accentHex, 60, effectType === 'balloons_celebration', true);
          spawnBurst(width * 0.72, height * 0.26, secondaryHex, 58, effectType === 'balloons_celebration', true);
          spawnBurst(width * 0.5, height * 0.22, '#FFF7DE', 68, false, true);
        },
        launchAt: (clientX: number, clientY: number) => {
          if (reducedMotion) return;
          const rect = canvas.getBoundingClientRect();
          const tx = Math.max(24, Math.min(width - 24, clientX - rect.left));
          const ty = Math.max(32, Math.min(height - 32, clientY - rect.top));
          launchRocketTo(tx, ty, true);
          // Occasional companion mini burst for extra delight
          if (Math.random() > 0.45) {
            window.setTimeout(() => {
              launchRocketTo(
                Math.max(40, Math.min(width - 40, tx + (Math.random() - 0.5) * 140)),
                Math.max(40, ty + (Math.random() - 0.5) * 70),
                false
              );
            }, 130);
          }
        },
        lantern: (clientX?: number) => {
          if (reducedMotion) return;
          spawnLanternAt(clientX);
        },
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

      const drawLantern = (l: SkyLantern) => {
        const flicker = 0.88 + 0.12 * Math.sin(time * 9 + l.phase);
        const w = l.size * 0.9;
        const h = l.size * 1.24;

        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.globalAlpha = l.alpha;

        // Outer warm atmosphere halo
        const halo = ctx.createRadialGradient(0, 0, l.size * 0.15, 0, 0, l.size * 2.75);
        halo.addColorStop(0, `rgba(255, 214, 120, ${(0.34 * flicker).toFixed(3)})`);
        halo.addColorStop(0.45, `rgba(245, 158, 11, ${(0.14 * flicker).toFixed(3)})`);
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, l.size * 2.75, 0, Math.PI * 2);
        ctx.fill();

        // Paper lantern body
        const body = ctx.createRadialGradient(0, h * 0.22, l.size * 0.06, 0, 0, h * 0.85);
        body.addColorStop(0, '#FFFBEB');
        body.addColorStop(0.32, l.hue);
        body.addColorStop(0.88, '#B45309');
        body.addColorStop(1, '#78350F');
        ctx.fillStyle = body;

        ctx.beginPath();
        ctx.moveTo(-w * 0.36, h * 0.5);
        ctx.bezierCurveTo(-w * 0.65, h * 0.05, -w * 0.52, -h * 0.52, 0, -h * 0.54);
        ctx.bezierCurveTo(w * 0.52, -h * 0.52, w * 0.65, h * 0.05, w * 0.36, h * 0.5);
        ctx.closePath();
        ctx.fill();

        // Rim highlight & tiny flame
        ctx.fillStyle = `rgba(255, 248, 220, ${(0.9 * flicker).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, h * 0.34, l.size * 0.14, l.size * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      };

      const drawSnowflake = (f: Snowflake, px: number, py: number) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.globalAlpha = f.alpha;

        if (f.crystal) {
          ctx.rotate(f.rot);
          ctx.strokeStyle = '#F0F9FF';
          ctx.lineWidth = Math.max(0.9, f.r * 0.14);
          ctx.lineCap = 'round';
          const arm = f.r;
          const branch = arm * 0.36;
          for (let k = 0; k < 6; k++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -arm);
            ctx.moveTo(0, -arm * 0.6);
            ctx.lineTo(-branch * 0.72, -arm * 0.82);
            ctx.moveTo(0, -arm * 0.6);
            ctx.lineTo(branch * 0.72, -arm * 0.82);
            ctx.stroke();
            ctx.rotate(Math.PI / 3);
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(1.1, f.r * 0.18), 0, Math.PI * 2);
          ctx.fill();
        } else {
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r * 1.9);
          glow.addColorStop(0, '#FFFFFF');
          glow.addColorStop(0.45, 'rgba(224, 242, 254, 0.72)');
          glow.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, f.r * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      };

      const drawFrostedPine = (tx: number, ty: number, scale: number, twinkleOffset: number) => {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(scale, scale);

        // Trunk
        ctx.fillStyle = '#3B2820';
        ctx.fillRect(-4, -10, 8, 12);

        // 3 layered pine tiers with bright snow caps
        const tiers = [
          { y: -12, w: 30, h: 28, shade: '#173A54' },
          { y: -32, w: 24, h: 26, shade: '#1E4A68' },
          { y: -50, w: 17, h: 24, shade: '#24587A' },
        ];
        for (const t of tiers) {
          ctx.fillStyle = t.shade;
          ctx.beginPath();
          ctx.moveTo(0, t.y - t.h);
          ctx.lineTo(-t.w, t.y);
          ctx.lineTo(t.w, t.y);
          ctx.closePath();
          ctx.fill();

          // Thick crisp snow cap draping each tier
          ctx.fillStyle = '#F1F8FF';
          ctx.beginPath();
          ctx.moveTo(0, t.y - t.h);
          ctx.lineTo(-t.w * 0.62, t.y - t.h * 0.34);
          ctx.quadraticCurveTo(-t.w * 0.25, t.y - t.h * 0.14, 0, t.y - t.h * 0.3);
          ctx.quadraticCurveTo(t.w * 0.28, t.y - t.h * 0.12, t.w * 0.62, t.y - t.h * 0.34);
          ctx.closePath();
          ctx.fill();
        }

        // Subtle twinkling warm gold & ice-blue fairy lights
        const lights = [
          { lx: -9, ly: -20, col: '#F2C264' },
          { lx: 8, ly: -24, col: '#BAE6FD' },
          { lx: -6, ly: -38, col: '#FFFDF9' },
          { lx: 6, ly: -40, col: '#F2C264' },
          { lx: 0, ly: -56, col: '#F7D57E' },
        ];
        lights.forEach((lt, idx) => {
          const glow = 0.55 + 0.45 * Math.sin(time * 2.4 + twinkleOffset + idx * 1.4);
          ctx.globalAlpha = glow;
          ctx.fillStyle = lt.col;
          ctx.beginPath();
          ctx.arc(lt.lx, lt.ly, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.restore();
      };

      const drawIceCrystals = (ix: number, iy: number, scale: number) => {
        ctx.save();
        ctx.translate(ix, iy);
        ctx.scale(scale, scale);

        const shimmer = 0.78 + 0.22 * Math.sin(time * 1.8 + ix * 0.01);
        const shards = [
          { dx: -14, h: 30, w: 9, tilt: -0.26, col: '#7DD3FC' },
          { dx: 0, h: 44, w: 12, tilt: 0.04, col: '#BAE6FD' },
          { dx: 13, h: 25, w: 8, tilt: 0.32, col: '#93C5FD' },
        ];
        for (const s of shards) {
          ctx.save();
          ctx.translate(s.dx, 0);
          ctx.rotate(s.tilt);
          ctx.globalAlpha = shimmer;
          ctx.fillStyle = s.col;
          ctx.beginPath();
          ctx.moveTo(0, -s.h);
          ctx.lineTo(-s.w, -s.h * 0.2);
          ctx.lineTo(-s.w * 0.65, 2);
          ctx.lineTo(s.w * 0.65, 2);
          ctx.lineTo(s.w, -s.h * 0.2);
          ctx.closePath();
          ctx.fill();

          // Glossy white facet highlight
          ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
          ctx.beginPath();
          ctx.moveTo(0, -s.h);
          ctx.lineTo(-s.w * 0.2, -s.h * 0.2);
          ctx.lineTo(s.w * 0.12, 0);
          ctx.lineTo(s.w * 0.75, -s.h * 0.2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      };

      const drawSnowman = (sx: number, sy: number, scale: number) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(scale, scale);

        const sway = Math.sin(time * 2.1) * 3.5;

        // Soft grounding shadow on snowdrift
        ctx.fillStyle = 'rgba(15, 34, 64, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wooden stick arms
        ctx.strokeStyle = '#5C3A21';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        // Left waving arm
        ctx.beginPath();
        ctx.moveTo(-18, -46);
        ctx.lineTo(-42, -62 + Math.sin(time * 1.9) * 3);
        ctx.moveTo(-34, -57 + Math.sin(time * 1.9) * 2);
        ctx.lineTo(-39, -68 + Math.sin(time * 1.9) * 3);
        ctx.stroke();
        // Right arm
        ctx.beginPath();
        ctx.moveTo(18, -46);
        ctx.lineTo(40, -58);
        ctx.moveTo(32, -54);
        ctx.lineTo(39, -64);
        ctx.stroke();

        // Helper for shaded plump snowball
        const drawBall = (cy: number, r: number) => {
          const grad = ctx.createRadialGradient(-r * 0.28, cy - r * 0.3, r * 0.12, 0, cy, r);
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.68, '#EAF4FF');
          grad.addColorStop(1, '#9CC3E8');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, cy, r, 0, Math.PI * 2);
          ctx.fill();
        };

        // 3 stacked snowballs
        drawBall(-18, 24);
        drawBall(-48, 18.5);
        drawBall(-75, 14);

        // 3 coal buttons on torso
        ctx.fillStyle = '#1E293B';
        [-54, -44, -28].forEach((by) => {
          ctx.beginPath();
          ctx.arc(0, by, 2.3, 0, Math.PI * 2);
          ctx.fill();
        });

        // Cozy crimson knitted scarf with animated swaying tail
        ctx.fillStyle = '#C82E58';
        ctx.beginPath();
        ctx.roundRect(-14.5, -65, 29, 7.5, 4);
        ctx.fill();
        // Gold stripe on scarf
        ctx.fillStyle = '#F2C264';
        ctx.fillRect(-13, -62.5, 26, 2);
        // Swaying tail
        ctx.fillStyle = '#C82E58';
        ctx.beginPath();
        ctx.moveTo(5, -60);
        ctx.quadraticCurveTo(14 + sway * 0.5, -49, 10 + sway, -36);
        ctx.lineTo(17 + sway, -34);
        ctx.quadraticCurveTo(21 + sway * 0.5, -49, 11, -60);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#F2C264';
        ctx.beginPath();
        ctx.arc(13.5 + sway, -35.5, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Rosy winter cheeks
        ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
        ctx.beginPath();
        ctx.ellipse(-7, -72.5, 3, 1.9, 0, 0, Math.PI * 2);
        ctx.ellipse(7, -72.5, 3, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Coal eyes
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-5, -77.5, 1.8, 0, Math.PI * 2);
        ctx.arc(5, -77.5, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Carrot nose
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(0, -75);
        ctx.lineTo(12, -72);
        ctx.lineTo(0, -71);
        ctx.closePath();
        ctx.fill();

        // Cheerful coal smile
        ctx.fillStyle = '#0F172A';
        [
          [-5, -68.5],
          [-2.2, -67],
          [1, -67],
          [4, -68.5],
        ].forEach(([mx, my]) => {
          ctx.beginPath();
          ctx.arc(mx, my, 1.1, 0, Math.PI * 2);
          ctx.fill();
        });

        // Classic royal navy top hat with gold band
        ctx.fillStyle = '#131C40';
        ctx.beginPath();
        ctx.roundRect(-16, -88.5, 32, 4.5, 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(-10.5, -109, 21, 21.5, 3);
        ctx.fill();
        // Gold ribbon band
        ctx.fillStyle = '#F2C264';
        ctx.fillRect(-10.5, -93, 21, 4.2);

        ctx.restore();
      };

      const drawWinterHills = () => {
        if (effectType !== 'winter_snow') return;
        const h = height;
        const w = width;
        const isCompact = h < 340;
        const sceneScale = isCompact
          ? Math.max(0.68, Math.min(0.95, h / 250))
          : Math.max(0.85, Math.min(1.45, Math.min(w, h) / 480));

        // 1. Glistening hanging icicles along the top edge
        ctx.save();
        const icicleStep = isCompact ? 22 : 34;
        const icicleCount = Math.ceil(w / icicleStep) + 1;
        for (let i = 0; i < icicleCount; i++) {
          const ix = i * icicleStep;
          const seed = Math.sin(i * 12.7 + 1.3) * 0.5 + 0.5;
          const iLen = (isCompact ? 12 : 18) + seed * (isCompact ? 18 : 30);
          const halfW = (isCompact ? 6 : 9) + (1 - seed) * 4;
          const iceGrad = ctx.createLinearGradient(ix, 0, ix, iLen);
          iceGrad.addColorStop(0, 'rgba(240, 249, 255, 0.88)');
          iceGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.58)');
          iceGrad.addColorStop(1, 'rgba(125, 211, 252, 0.12)');
          ctx.fillStyle = iceGrad;
          ctx.beginPath();
          ctx.moveTo(ix - halfW, 0);
          ctx.lineTo(ix + halfW, 0);
          ctx.lineTo(ix, iLen);
          ctx.closePath();
          ctx.fill();

          // Tiny vertical specular glint
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ix - halfW * 0.25, 2);
          ctx.lineTo(ix - halfW * 0.08, iLen * 0.65);
          ctx.stroke();
        }
        ctx.restore();

        // 2. Soft icy horizon mist
        const mist = ctx.createLinearGradient(0, h * 0.62, 0, h);
        mist.addColorStop(0, 'rgba(186, 230, 253, 0)');
        mist.addColorStop(1, 'rgba(224, 242, 254, 0.26)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, h * 0.62, w, h * 0.38);

        // 3. Snow-capped distant alpine mountains
        const peakBaseY = isCompact ? h * 0.88 : h * 0.84;
        ctx.fillStyle = 'rgba(22, 48, 86, 0.72)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, peakBaseY);
        ctx.lineTo(w * 0.15, h * 0.66);
        ctx.lineTo(w * 0.31, peakBaseY - 8);
        ctx.lineTo(w * 0.48, h * 0.62);
        ctx.lineTo(w * 0.66, peakBaseY - 6);
        ctx.lineTo(w * 0.83, h * 0.65);
        ctx.lineTo(w, peakBaseY - 2);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Bright snow caps on mountain peaks
        const peaks = [
          { px: w * 0.15, py: h * 0.66, spread: w * 0.055, drop: h * 0.075 },
          { px: w * 0.48, py: h * 0.62, spread: w * 0.065, drop: h * 0.085 },
          { px: w * 0.83, py: h * 0.65, spread: w * 0.058, drop: h * 0.075 },
        ];
        ctx.fillStyle = 'rgba(240, 249, 255, 0.72)';
        for (const p of peaks) {
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.px - p.spread, p.py + p.drop);
          ctx.lineTo(p.px - p.spread * 0.25, p.py + p.drop * 0.72);
          ctx.lineTo(p.px + p.spread * 0.18, p.py + p.drop * 0.92);
          ctx.lineTo(p.px + p.spread, p.py + p.drop);
          ctx.closePath();
          ctx.fill();
        }

        // 4. Midground frosted hill
        ctx.fillStyle = 'rgba(219, 238, 255, 0.85)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.84);
        ctx.quadraticCurveTo(w * 0.25, h * 0.76, w * 0.52, h * 0.85);
        ctx.quadraticCurveTo(w * 0.78, h * 0.77, w, h * 0.84);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // 5. Frosted pine trees on left & right sides
        if (isCompact) {
          drawFrostedPine(w * 0.12, h * 0.84, sceneScale * 0.88, 0.4);
          drawFrostedPine(w * 0.26, h * 0.85, sceneScale * 0.68, 1.8);
          drawFrostedPine(w * 0.66, h * 0.84, sceneScale * 0.72, 2.7);
          drawFrostedPine(w * 0.92, h * 0.85, sceneScale * 0.84, 3.6);
        } else {
          drawFrostedPine(w * 0.08, h * 0.86, sceneScale * 1.12, 0.4);
          drawFrostedPine(w * 0.18, h * 0.87, sceneScale * 0.82, 1.4);
          drawFrostedPine(w * 0.88, h * 0.86, sceneScale * 1.04, 2.5);
          drawFrostedPine(w * 0.95, h * 0.88, sceneScale * 0.76, 3.8);
        }

        // 6. Bright foreground snowdrift bank
        const drift = ctx.createLinearGradient(0, h * 0.84, 0, h);
        drift.addColorStop(0, '#F8FCFF');
        drift.addColorStop(0.55, '#E0F2FE');
        drift.addColorStop(1, '#BAE6FD');
        ctx.fillStyle = drift;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.89);
        ctx.quadraticCurveTo(w * 0.26, h * 0.83, w * 0.54, h * 0.9);
        ctx.quadraticCurveTo(w * 0.8, h * 0.82, w, h * 0.88);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // 7. Translucent shimmering ice crystals on left bank
        drawIceCrystals(
          isCompact ? w * 0.14 : w * 0.14,
          isCompact ? h * 0.86 : h * 0.92,
          sceneScale * (isCompact ? 0.65 : 1.0)
        );

        // 8. Adorable Snowman standing on right snowbank
        drawSnowman(
          isCompact ? w * 0.79 : w * 0.82,
          isCompact ? h * 0.85 : h * 0.92,
          sceneScale * (isCompact ? 0.92 : 1.15)
        );
      };

      const renderStaticFrame = () => {
        ctx.clearRect(0, 0, width, height);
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
        drawWinterHills();
        for (const f of snowflakes) {
          drawSnowflake(f, f.x, f.y);
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      };

      resize();
      window.addEventListener('resize', resize);
      if (density !== 'low') {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
      }

      if (reducedMotion) {
        renderStaticFrame();
        return () => {
          window.removeEventListener('resize', resize);
          window.removeEventListener('pointermove', onPointerMove);
          actionsRef.current = null;
        };
      }

      // Opening delicate bursts
      if (
        effectType === 'fireworks_gold' ||
        effectType === 'balloons_celebration'
      ) {
        spawnBurst(width * 0.22, height * 0.28, accentHex, Math.floor(34 * scaleFactor), effectType === 'balloons_celebration', density === 'high');
        spawnBurst(width * 0.78, height * 0.22, secondaryHex, Math.floor(30 * scaleFactor), effectType === 'balloons_celebration', false);
      }

      let lastTs = performance.now();
      let rocketTimer = effectType === 'winter_snow' ? 2.4 : 0.85;

      const frame = (ts: number) => {
        const dt = Math.min((ts - lastTs) / 1000, 0.05);
        lastTs = ts;
        time += dt;

        ctx.clearRect(0, 0, width, height);

        // Soft aurora / frost / atmospheric illumination
        if (effectType === 'winter_snow') {
          const waveY = height * (0.24 + Math.sin(time * 0.28) * 0.04);
          const frost = ctx.createRadialGradient(
            width * (0.42 + Math.sin(time * 0.2) * 0.16),
            waveY,
            18,
            width * 0.5,
            waveY,
            Math.max(width, height) * 0.62
          );
          frost.addColorStop(0, 'rgba(186, 230, 253, 0.26)');
          frost.addColorStop(0.45, 'rgba(96, 165, 250, 0.13)');
          frost.addColorStop(1, 'transparent');
          ctx.fillStyle = frost;
          ctx.fillRect(0, 0, width, height);

          // Secondary subtle teal-gold northern ribbon
          const ribbon = ctx.createLinearGradient(0, 0, width, height * 0.48);
          ribbon.addColorStop(0, 'rgba(167, 243, 208, 0.05)');
          ribbon.addColorStop(0.5, `rgba(186, 230, 253, ${(0.08 + 0.04 * Math.sin(time * 0.5)).toFixed(3)})`);
          ribbon.addColorStop(1, 'rgba(242, 194, 100, 0.06)');
          ctx.fillStyle = ribbon;
          ctx.fillRect(0, 0, width, height * 0.55);
        } else if (effectType === 'hearts_romantic') {
          const waveY = height * (0.28 + Math.sin(time * 0.35) * 0.05);
          const aurora = ctx.createRadialGradient(
            width * (0.38 + Math.sin(time * 0.24) * 0.14),
            waveY,
            20,
            width * 0.5,
            waveY,
            Math.max(width, height) * 0.58
          );
          aurora.addColorStop(0, `${accentHex}2E`);
          aurora.addColorStop(0.5, `${secondaryHex}19`);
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
          glow.addColorStop(0, `${accentHex}1A`);
          glow.addColorStop(0.52, `${secondaryHex}10`);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }

        // Dynamic sky illumination on firework bursts
        if (skyFlash > 0.01) {
          skyFlash = Math.max(0, skyFlash - dt * 1.45);
          const flash = ctx.createRadialGradient(
            width * flashX,
            height * flashY,
            10,
            width * flashX,
            height * flashY,
            Math.max(width, height) * 0.5
          );
          flash.addColorStop(0, `${skyFlashColor}${Math.round(skyFlash * 52).toString(16).padStart(2, '0')}`);
          flash.addColorStop(1, 'transparent');
          ctx.fillStyle = flash;
          ctx.fillRect(0, 0, width, height);
        }

        // Twinkling parallax stars
        for (const s of stars) {
          const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
          const px = s.x + pointerX * -6 * s.depth;
          const py = s.y + pointerY * -4 * s.depth;
          ctx.fillStyle = `rgba(255, 249, 232, ${(s.alpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rising sky lanterns with warm glowing embers
        for (let i = lanterns.length - 1; i >= 0; i--) {
          const l = lanterns[i];
          l.y -= l.vy * dt;
          l.x += Math.sin(time * l.swaySpeed + l.phase) * l.swayAmp * dt;
          l.emberTimer -= dt;
          if (l.emberTimer <= 0 && density !== 'low') {
            l.emberTimer = 0.22 + Math.random() * 0.2;
            particles.push({
              x: l.x + (Math.random() - 0.5) * 6,
              y: l.y + l.size * 0.6,
              vx: (Math.random() - 0.5) * 14,
              vy: 16 + Math.random() * 14,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.4,
              size: 1.3,
              color: '#FDE68A',
              gravity: 0,
              kind: 'ember',
              rot: 0,
              vRot: 0,
            });
          }
          if (l.y < -l.size * 4) {
            if (ambientLanterns && i < 4) {
              l.y = height + l.size * 3;
              l.x = width * (0.12 + Math.random() * 0.76);
            } else {
              lanterns.splice(i, 1);
              continue;
            }
          }
          drawLantern(l);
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

        // Layered animated winter hills & falling crystalline snowflakes
        if (effectType === 'winter_snow') {
          drawWinterHills();
          const wind = Math.sin(time * 0.28) * 14;
          for (const f of snowflakes) {
            f.y += f.vy * dt;
            f.x += (wind * f.depth + Math.sin(time * f.swaySpeed + f.phase) * f.swayAmp) * dt;
            f.rot += f.vRot * dt;
            if (f.y > height + 16) {
              f.y = -16;
              f.x = Math.random() * width;
            }
            if (f.x < -20) f.x = width + 20;
            if (f.x > width + 20) f.x = -20;
            drawSnowflake(f, f.x + pointerX * -9 * f.depth, f.y + pointerY * -4 * f.depth);
          }
        }

        // Periodic ambient firework rockets
        const allowsFireworks =
          effectType === 'fireworks_gold' ||
          effectType === 'balloons_celebration' ||
          effectType === 'winter_snow';
        if (allowsFireworks) {
          rocketTimer -= dt;
          const interval =
            effectType === 'winter_snow'
              ? density === 'low'
                ? 4.6
                : 3.4
              : density === 'low'
                ? 2.9
                : density === 'high'
                  ? 1.5
                  : 2.1;
          if (rocketTimer <= 0 && rockets.length < 4) {
            launchRocketTo(width * (0.14 + Math.random() * 0.72), height * (0.14 + Math.random() * 0.34), false);
            rocketTimer = interval + Math.random() * 0.9;
          }
        }

        // Update rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.history.push({ x: r.x, y: r.y });
          if (r.history.length > 9) r.history.shift();

          if (r.history.length > 1) {
            ctx.save();
            ctx.strokeStyle = r.color;
            ctx.globalAlpha = 0.65;
            ctx.lineWidth = r.userTriggered ? 2.4 : 1.7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(r.history[0].x, r.history[0].y);
            for (let h = 1; h < r.history.length; h++) {
              ctx.lineTo(r.history[h].x, r.history[h].y);
            }
            ctx.stroke();
            ctx.restore();
          }

          ctx.fillStyle = '#FFF7DE';
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.userTriggered ? 2.6 : 1.9, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY) {
            spawnBurst(
              r.x,
              r.y,
              r.color,
              Math.floor((r.userTriggered ? 68 : density === 'low' ? 24 : 44) * scaleFactor),
              effectType === 'balloons_celebration',
              r.userTriggered
            );
            if (r.userTriggered) {
              wishoraAudio.playFireworkBoom(1.0);
            }
            rockets.splice(i, 1);
          }
        }

        // Update particles & glowing spark trails
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.vx *= p.kind === 'ember' ? 0.99 : 0.98;
          p.vy = p.vy * (p.kind === 'ember' ? 0.99 : 0.98) + p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;

          if (p.history) {
            p.history.push({ x: p.x, y: p.y });
            if (p.history.length > 5) p.history.shift();
          }

          const alpha = Math.max(0, 1 - p.life / p.maxLife);

          if (p.history && p.history.length > 1 && p.kind === 'spark') {
            ctx.save();
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = alpha * 0.45;
            ctx.lineWidth = Math.max(0.8, p.size * 0.72);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.history[0].x, p.history[0].y);
            for (let h = 1; h < p.history.length; h++) {
              ctx.lineTo(p.history[h].x, p.history[h].y);
            }
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          if (p.kind === 'confetti') {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.55 + alpha * 0.55), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (particles.length > 520) {
          particles.splice(0, particles.length - 520);
        }

        rafId = requestAnimationFrame(frame);
      };

      rafId = requestAnimationFrame(frame);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        actionsRef.current = null;
      };
    }, [effectType, accentHex, secondaryHex, density, reducedMotion, ambientLanterns]);

    useEffect(() => {
      if (burstKey > 0) {
        actionsRef.current?.salvo();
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
);
