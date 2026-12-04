import { useEffect, useRef } from "react";
import { useIsDark } from "../theme.js";

const SPRITE = 128;

function makeDot(dark) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d");
  const r = SPRITE / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  if (dark) {
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(240,247,255,0.9)");
    grad.addColorStop(0.6, "rgba(200,225,255,0.25)");
    grad.addColorStop(1, "rgba(200,225,255,0)");
  } else {
    grad.addColorStop(0, "rgba(150,180,225,0.95)");
    grad.addColorStop(0.3, "rgba(165,192,232,0.75)");
    grad.addColorStop(0.65, "rgba(180,205,240,0.2)");
    grad.addColorStop(1, "rgba(180,205,240,0)");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

function makeCrystal(dark, branches) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d");
  const R = SPRITE * 0.4;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.lineCap = "round";
  g.strokeStyle = dark ? "rgba(245,250,255,0.95)" : "rgba(110,145,205,0.9)";
  g.shadowColor = dark ? "rgba(170,210,255,0.9)" : "rgba(140,175,230,0.5)";
  g.shadowBlur = SPRITE * 0.06;
  g.lineWidth = SPRITE * 0.028;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const ux = Math.sin(a);
    const uy = -Math.cos(a);
    g.moveTo(0, 0);
    g.lineTo(ux * R, uy * R);
    for (const [at, len] of branches) {
      const bx = ux * R * at;
      const by = uy * R * at;
      for (const side of [-1, 1]) {
        const b = a + side * (Math.PI / 4);
        g.moveTo(bx, by);
        g.lineTo(bx + Math.sin(b) * R * len, by - Math.cos(b) * R * len);
      }
    }
  }
  g.stroke();
  g.shadowBlur = 0;
  g.fillStyle = g.strokeStyle;
  g.beginPath();
  g.arc(0, 0, SPRITE * 0.035, 0, Math.PI * 2);
  g.fill();
  return c;
}

const CRYSTALS = [
  [[0.55, 0.28]],
  [[0.45, 0.24], [0.72, 0.18]],
  [[0.35, 0.2], [0.6, 0.26], [0.82, 0.14]],
];

export default function Snowfall({ className = "", density = 1 }) {
  const ref = useRef(null);
  const dark = useIsDark();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dot = makeDot(dark);
    const crystals = CRYSTALS.map((b) => makeCrystal(dark, b));
    const any = (list) => list[Math.floor(Math.random() * list.length)];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes = [];
    let raf = 0;
    let last = performance.now();

    const flake = (anywhere) => {
      const z = Math.random() ** 1.8;
      const kind = Math.random();
      const base = {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -30,
        drift: (Math.random() - 0.5) * 4,
        rock: 8 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        freq: 0.2 + Math.random() * 0.4,
        rot: Math.random() * Math.PI * 2,
        tilt: 0,
        shimmer: 0.5 + Math.random() * 1.2,
      };
      if (kind < 0.22) {
        return { ...base, sprite: any(crystals), size: 18 + z * 16, alpha: 0.7 + z * 0.3, vy: 10 + z * 14,
          spin: (Math.random() - 0.5) * 0.6, tilt: 0.15 + Math.random() * 0.3 };
      }
      if (kind < 0.3) {
        return { ...base, sprite: dot, size: 30 + Math.random() * 26, alpha: 0.1 + Math.random() * 0.1, vy: 6 + Math.random() * 4, spin: 0 };
      }
      return { ...base, sprite: dot, size: 7 + z * 11, alpha: 0.55 + z * 0.45, vy: 12 + z * 22, spin: 0 };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const count = Math.max(5, Math.round(Math.min(60, Math.max(18, (w * h) / 24000)) * density));
      flakes = flakes.slice(0, count);
      while (flakes.length < count) flakes.push(flake(true));
    };

    const draw = (time) => {
      const t = time / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of flakes) {
        const x = f.x + Math.sin(t * f.freq + f.phase) * f.rock;
        const squash = 1 - f.tilt * (0.5 - 0.5 * Math.cos(t * f.freq * 1.3 + f.phase));
        ctx.globalAlpha = f.alpha * (0.85 + 0.15 * Math.sin(t * f.shimmer + f.phase));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(x, f.y);
        ctx.rotate(f.rot);
        ctx.scale(1, squash);
        ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
      }
      ctx.globalAlpha = 1;
    };

    const step = (time) => {
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      draw(time);
      const wind = Math.sin(time * 0.0001) * 4 + Math.sin(time * 0.00031) * 2;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (f.drift + wind * (0.3 + f.alpha)) * dt;
        f.rot += f.spin * dt;
        if (f.y > h + 40) Object.assign(f, flake(false));
        if (f.x > w + 40) f.x = -40;
        else if (f.x < -40) f.x = w + 40;
      }
      raf = requestAnimationFrame(step);
    };

    resize();
    if (still) draw(0);
    else raf = requestAnimationFrame(step);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [dark, density]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
