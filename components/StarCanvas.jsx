'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Three depth layers: far / mid / near
const LAYERS = [
  { count: 700,  rMin: 0.15, rMax: 0.7,  twinkleAmp: 0.25, parallax: 0.012 },
  { count: 260,  rMin: 0.35, rMax: 1.2,  twinkleAmp: 0.40, parallax: 0.030 },
  { count: 100,  rMin: 0.6,  rMax: 2.0,  twinkleAmp: 0.55, parallax: 0.055 },
];

// Pre-built color table: 32 opacity levels per color string → zero GC in draw loop
const COLOR_STEPS = 32;
function buildColorTable(colorRgb) {
  return Array.from({ length: COLOR_STEPS }, (_, i) =>
    `rgba(${colorRgb},${(i / (COLOR_STEPS - 1)).toFixed(3)})`
  );
}

const WARM = ['255,248,230', '255,252,210', '255,255,255'];
const COOL = ['210,228,255', '195,220,255', '220,240,255', '255,255,255'];

// Nebula blobs — static, cached on OffscreenCanvas
const NEBULAE = [
  { rx: 0.12, ry: 0.22, r: 340, color: 'rgba(1,77,248,0.045)' },
  { rx: 0.80, ry: 0.60, r: 260, color: 'rgba(31,40,80,0.09)'  },
  { rx: 0.48, ry: 0.78, r: 220, color: 'rgba(1,60,200,0.035)' },
  { rx: 0.70, ry: 0.12, r: 190, color: 'rgba(50,80,200,0.04)' },
  { rx: 0.22, ry: 0.68, r: 170, color: 'rgba(1,40,150,0.04)'  },
  { rx: 0.90, ry: 0.30, r: 150, color: 'rgba(1,77,248,0.03)'  },
];

/** Build a cached OffscreenCanvas with all nebula blobs painted once. */
function buildNebulaCache(W, H) {
  const oc  = new OffscreenCanvas(W, H);
  const octx = oc.getContext('2d');
  for (const neb of NEBULAE) {
    const nx  = neb.rx * W;
    const ny  = neb.ry * H;
    const grd = octx.createRadialGradient(nx, ny, 0, nx, ny, neb.r);
    grd.addColorStop(0, neb.color);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    octx.beginPath();
    octx.arc(nx, ny, neb.r, 0, Math.PI * 2);
    octx.fillStyle = grd;
    octx.fill();
  }
  return oc;
}

export default function StarCanvas() {
  const canvasRef = useRef(null);
  // Ciel animé sur l'accueil seulement. Ailleurs on lit : un ciel fixe, plus discret, évite les
  // points lumineux sur le texte et ne consomme rien une fois dessiné.
  const calm = usePathname() !== '/';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx     = canvas.getContext('2d');
    const isMobile = window.innerWidth < 768;
    const reduced  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still    = calm || reduced;
    const factor   = (isMobile ? 0.25 : 1) * (calm ? 0.35 : 1);
    const glow     = calm ? 0.42 : 1;

    let W = 0, H = 0;
    let nebulaCache = null;
    let mouseX = 0.5, mouseY = 0.5;
    let smX = 0.5, smY = 0.5;
    let raf;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width  = W;
      canvas.height = H;
      mouseX = 0.5;
      mouseY = 0.5;
      // Rebuild nebula cache at new size
      nebulaCache = buildNebulaCache(W, H);
    }
    resize();

    function onMouseMove(e) {
      mouseX = e.clientX / W;
      mouseY = e.clientY / H;
    }
    if (!isMobile && !still) window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Build star layers — pre-cache color strings to avoid GC in draw loop
    const layers = LAYERS.map((cfg) => ({
      ...cfg,
      stars: Array.from({ length: Math.floor(cfg.count * factor) }, () => {
        const palette = Math.random() < 0.55 ? COOL : WARM;
        const color   = palette[Math.floor(Math.random() * palette.length)];
        return {
          x:      Math.random(),
          y:      Math.random(),
          r:      cfg.rMin + Math.random() * (cfg.rMax - cfg.rMin),
          base:   0.25 + Math.random() * 0.75,
          speed:  (0.6 + Math.random() * 4.5) * 0.0009,
          phase:  Math.random() * Math.PI * 2,
          colors: buildColorTable(color), // pre-built: no string alloc in draw loop
        };
      }),
    }));

    // Shooting star state
    let shoot     = null;
    let nextShoot = Date.now() + 3000 + Math.random() * 5000;

    function launchShoot() {
      const ang = -Math.PI / 8 + Math.random() * (Math.PI / 4);
      const spd = 850 + Math.random() * 550;
      shoot = {
        x:    W * (0.05 + Math.random() * 0.6),
        y:    H * (0.02 + Math.random() * 0.35),
        vx:   Math.cos(ang) * spd,
        vy:   Math.sin(ang) * spd,
        life: 0,
        dur:  0.45 + Math.random() * 0.25,
        len:  70 + Math.random() * 70,
      };
    }

    let last   = performance.now();
    // ~30fps desktop; ~20fps mobile — the lower mobile rate cuts this
    // canvas's share of main-thread time by another third on exactly the
    // CPU-constrained devices this matters for, and is imperceptible at
    // this density (already true of the desktop 30fps target).
    const FRAME_MS = isMobile ? 50 : 33;

    // Aurora gradients are the priciest per-frame op here (createRadialGradient
    // + arc + fill, twice). Desktop recomputes them every drawn frame; mobile
    // recomputes only every 3rd drawn frame and re-blits the cached result the
    // rest of the time — the drift is slow/subtle enough (~0.03-0.04 of W/H,
    // over a multi-second period) that a ~150ms-stale position is invisible,
    // while cutting this cost by two-thirds on mobile.
    const AURORA_SKIP = isMobile ? 3 : 1;
    let auroraFrame = 0;
    let ab1 = null, ab2 = null, a1x = 0, a1y = 0, a2x = 0, a2y = 0;

    function draw(now) {
      if (!still) {
        raf = requestAnimationFrame(draw);
        // Throttle: skip if not enough time elapsed (targets ~30fps/~20fps)
        if (now - last < FRAME_MS) return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      smX += (mouseX - smX) * 0.04;
      smY += (mouseY - smY) * 0.04;
      const mx = smX - 0.5;
      const my = smY - 0.5;

      ctx.clearRect(0, 0, W, H);

      // ── Nebulae: blit cached offscreen (6 gradients pre-rendered, free!)
      if (nebulaCache) ctx.drawImage(nebulaCache, 0, 0);

      // ── Aurora blobs — arc-clipped, NOT fillRect(0,0,W,H) for speed
      if (auroraFrame % AURORA_SKIP === 0 || !ab1) {
        const t = now * 0.00012;
        a1x = W * (0.18 + 0.03 * Math.sin(t * 0.7));
        a1y = H * (0.62 + 0.04 * Math.cos(t * 0.5));
        ab1 = ctx.createRadialGradient(a1x, a1y, 0, a1x, a1y, W * 0.36);
        ab1.addColorStop(0, 'rgba(1,77,248,0.065)');
        ab1.addColorStop(1, 'rgba(0,0,0,0)');

        a2x = W * (0.82 + 0.03 * Math.cos(t * 0.6));
        a2y = H * (0.35 + 0.04 * Math.sin(t * 0.4));
        ab2 = ctx.createRadialGradient(a2x, a2y, 0, a2x, a2y, W * 0.28);
        ab2.addColorStop(0, 'rgba(31,40,80,0.10)');
        ab2.addColorStop(1, 'rgba(0,0,0,0)');
      }
      auroraFrame++;

      ctx.fillStyle = ab1;
      ctx.beginPath();
      ctx.arc(a1x, a1y, W * 0.36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ab2;
      ctx.beginPath();
      ctx.arc(a2x, a2y, W * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // ── Stars per layer
      for (const layer of layers) {
        const ox = mx * layer.parallax * W;
        const oy = my * layer.parallax * H;

        for (const s of layer.stars) {
          const opacity = still
            ? s.base * glow
            : Math.max(0.04, Math.min(1, s.base + layer.twinkleAmp * Math.sin(now * s.speed + s.phase)));

          const sx = ((s.x * W + ox) % W + W) % W;
          const sy = ((s.y * H + oy) % H + H) % H;

          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fillStyle = s.colors[Math.round(opacity * (COLOR_STEPS - 1))];
          ctx.fill();
        }
      }

      // ── Shooting star
      if (!still) {
        if (!shoot && Date.now() >= nextShoot) launchShoot();
        if (shoot) {
          shoot.life += dt;
          const p = shoot.life / shoot.dur;
          if (p >= 1) {
            shoot = null;
            nextShoot = Date.now() + 3500 + Math.random() * 6000;
          } else {
            const alpha = p < 0.5 ? p * 2 : 2 - p * 2;
            shoot.x += shoot.vx * dt;
            shoot.y += shoot.vy * dt;
            const ang = Math.atan2(shoot.vy, shoot.vx);
            const tx  = shoot.x - Math.cos(ang) * shoot.len;
            const ty  = shoot.y - Math.sin(ang) * shoot.len;
            const grd = ctx.createLinearGradient(tx, ty, shoot.x, shoot.y);
            grd.addColorStop(0,   'rgba(255,255,255,0)');
            grd.addColorStop(0.7, `rgba(200,225,255,${(alpha * 0.35).toFixed(3)})`);
            grd.addColorStop(1,   `rgba(255,255,255,${(alpha * 0.9).toFixed(3)})`);
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(shoot.x, shoot.y);
            ctx.strokeStyle = grd;
            ctx.lineWidth   = 1.5;
            ctx.stroke();
            // glow head
            const hg = ctx.createRadialGradient(shoot.x, shoot.y, 0, shoot.x, shoot.y, 8);
            hg.addColorStop(0, `rgba(255,255,255,${(alpha * 0.9).toFixed(3)})`);
            hg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.beginPath();
            ctx.arc(shoot.x, shoot.y, 8, 0, Math.PI * 2);
            ctx.fillStyle = hg;
            ctx.fill();
          }
        }
      }
    }

    raf = requestAnimationFrame(draw);

    // Redimensionner efface le canvas : un ciel fixe doit être redessiné aussitôt.
    function onResize() {
      resize();
      if (still) draw(performance.now());
    }
    window.addEventListener('resize', onResize, { passive: true });

    // Pause animation when tab is hidden — saves battery + GPU
    function onVisibility() {
      if (still) return;
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        last = performance.now();
        raf  = requestAnimationFrame(draw);
      }
    }
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [calm]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed', inset: 0,
        width: '100%', height: '100%',
        zIndex: 0, pointerEvents: 'none',
        /* 'transform' promotes to own compositor layer for cheap repaints */
        willChange: 'transform',
        transform: 'translateZ(0)',
      }}
    />
  );
}
