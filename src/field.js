import { createNoise2D } from 'simplex-noise';

const TAU = Math.PI * 2;

// Curated palettes — switchable at runtime.
const PALETTES = [
  ['#5eead4', '#38bdf8', '#a78bfa', '#f0abfc'], // aurora
  ['#fca5a5', '#fdba74', '#fcd34d', '#fef9c3'], // ember
  ['#67e8f9', '#a5b4fc', '#f9a8d4', '#ffffff'], // candy
  ['#86efac', '#34d399', '#22d3ee', '#bbf7d0'], // moss
];

const FADE = { flow: 0.08, constellation: 0.30, morph: 0.16 };

/** A full-screen generative particle field with three interactive modes. */
export class Field {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.noise = createNoise2D();
    this.mode = 'flow';
    this.paletteIndex = 0;
    this.palette = PALETTES[0];
    this.t = 0;
    this.pointer = { x: -9999, y: -9999, down: false, active: false };
    this.particles = [];
    this.words = ['ゆらぎ', 'FLUX', 'あそぶ', '粒', '∞'];
    this.wordIndex = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    window.addEventListener('resize', () => this.resize());
    this.bindPointer();
    this.resize();
    this.setMode('flow');
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.fillStyle = '#0a0a0f';
    this.ctx.fillRect(0, 0, this.w, this.h);
    if (this.mode === 'morph') this.computeMorphTargets();
  }

  bindPointer() {
    const move = (e) => {
      const p = e.touches ? e.touches[0] : e;
      this.pointer.x = p.clientX;
      this.pointer.y = p.clientY;
      this.pointer.active = true;
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', (e) => { this.pointer.down = true; move(e); this.onPress(); });
    window.addEventListener('pointerup', () => { this.pointer.down = false; });
    window.addEventListener('pointerleave', () => { this.pointer.active = false; });
  }

  onPress() {
    if (this.mode === 'morph') this.nextWord();
    else this.burst();
  }

  burst() {
    const { x, y } = this.pointer;
    for (const p of this.particles) {
      const dx = p.x - x, dy = p.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 240) { const f = (1 - d / 240) * 7; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
    }
  }

  setMode(mode) {
    this.mode = mode;
    this.initParticles(this.countFor(mode));
    if (mode === 'morph') this.computeMorphTargets();
  }

  countFor(mode) {
    const area = this.w * this.h;
    if (mode === 'constellation') return Math.min(220, Math.round(area / 9000));
    if (mode === 'morph') return Math.min(2800, Math.round(area / 650));
    return Math.min(3200, Math.round(area / 500));
  }

  initParticles(n) {
    this.particles = [];
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: 0, vy: 0, tx: 0, ty: 0,
        c: this.palette[i % this.palette.length],
        size: this.mode === 'constellation' ? 1.4 + Math.random() * 1.8 : 0.9 + Math.random() * 1.3,
      });
    }
  }

  cyclePalette() {
    this.paletteIndex = (this.paletteIndex + 1) % PALETTES.length;
    this.palette = PALETTES[this.paletteIndex];
    this.particles.forEach((p, i) => { p.c = this.palette[i % this.palette.length]; });
    return this.paletteIndex;
  }

  nextWord() {
    this.wordIndex = (this.wordIndex + 1) % this.words.length;
    this.computeMorphTargets();
    this.particles.forEach((p) => { p.vx += (Math.random() - 0.5) * 8; p.vy += (Math.random() - 0.5) * 8; });
  }

  computeMorphTargets() {
    const word = this.words[this.wordIndex];
    const off = document.createElement('canvas');
    off.width = this.w;
    off.height = this.h;
    const o = off.getContext('2d');
    o.fillStyle = '#fff';
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    const size = Math.min(this.w * 0.24, this.h * 0.42, 300);
    o.font = `800 ${size}px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif`;
    o.fillText(word, this.w / 2, this.h / 2);
    const data = o.getImageData(0, 0, this.w, this.h).data;
    const pts = [];
    const gap = 6;
    for (let y = 0; y < this.h; y += gap) {
      for (let x = 0; x < this.w; x += gap) {
        if (data[(y * this.w + x) * 4 + 3] > 128) {
          pts.push([x + (Math.random() - 0.5) * gap, y + (Math.random() - 0.5) * gap]);
        }
      }
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    this.particles.forEach((p, i) => {
      const t = pts.length ? pts[i % pts.length] : [this.w / 2, this.h / 2];
      p.tx = t[0]; p.ty = t[1];
    });
  }

  loop() {
    this.t += 0.003;
    const ctx = this.ctx;
    ctx.fillStyle = `rgba(8,8,16,${FADE[this.mode]})`;
    ctx.fillRect(0, 0, this.w, this.h);
    if (this.mode === 'flow') this.stepFlow();
    else if (this.mode === 'constellation') this.stepConstellation();
    else this.stepMorph();
    requestAnimationFrame(this.loop);
  }

  stepFlow() {
    const ctx = this.ctx;
    const s = 0.0016;
    ctx.lineCap = 'round';
    for (const p of this.particles) {
      const a = this.noise(p.x * s, p.y * s + this.t) * TAU * 1.7;
      p.vx += Math.cos(a) * 0.12;
      p.vy += Math.sin(a) * 0.12;
      if (this.pointer.active) {
        const dx = p.x - this.pointer.x, dy = p.y - this.pointer.y, d = Math.hypot(dx, dy);
        if (d < 170) { const f = (1 - d / 170) * 1.6; p.vx += (dx / (d || 1)) * f; p.vy += (dy / (d || 1)) * f; }
      }
      p.vx *= 0.94; p.vy *= 0.94;
      const px = p.x, py = p.y;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x += this.w; else if (p.x > this.w) p.x -= this.w;
      if (p.y < 0) p.y += this.h; else if (p.y > this.h) p.y -= this.h;
      if (Math.abs(p.x - px) < 60 && Math.abs(p.y - py) < 60) {
        ctx.strokeStyle = p.c;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  stepConstellation() {
    const ctx = this.ctx;
    const ps = this.particles;
    for (const p of ps) {
      if (this.pointer.active) {
        const dx = this.pointer.x - p.x, dy = this.pointer.y - p.y, d = Math.hypot(dx, dy);
        if (d < 210) { const f = (this.pointer.down ? 0.55 : -0.45) * (1 - d / 210); p.vx += (dx / (d || 1)) * f; p.vy += (dy / (d || 1)) * f; }
      }
      p.vx += (Math.random() - 0.5) * 0.03;
      p.vy += (Math.random() - 0.5) * 0.03;
      p.vx *= 0.99; p.vy *= 0.99;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > this.w) p.vx *= -1;
      if (p.y < 0 || p.y > this.h) p.vy *= -1;
      p.x = Math.max(0, Math.min(this.w, p.x));
      p.y = Math.max(0, Math.min(this.h, p.y));
    }
    const maxD = 132;
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i];
      for (let j = i + 1; j < ps.length; j++) {
        const b = ps[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < maxD * maxD) {
          ctx.globalAlpha = (1 - Math.sqrt(d2) / maxD) * 0.5;
          ctx.strokeStyle = a.c;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    for (const p of ps) {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }
  }

  stepMorph() {
    const ctx = this.ctx;
    for (const p of this.particles) {
      let ax = (p.tx - p.x) * 0.026;
      let ay = (p.ty - p.y) * 0.026;
      if (this.pointer.active) {
        const dx = p.x - this.pointer.x, dy = p.y - this.pointer.y, d = Math.hypot(dx, dy);
        if (d < 120) { const f = (1 - d / 120) * 4; ax += (dx / (d || 1)) * f; ay += (dy / (d || 1)) * f; }
      }
      p.vx = (p.vx + ax) * 0.86;
      p.vy = (p.vy + ay) * 0.86;
      p.x += p.vx; p.y += p.vy;
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + 0.5, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
