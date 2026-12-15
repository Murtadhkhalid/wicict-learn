// wiciCT Learn - Radiotherapy basics, Level 1: Radiation physics basics, with animated drawings (canvas).
// Loaded after rt.js; inserts itself as the first level.
'use strict';

// ---------- animation helper: runs draw(ctx, w, h, t) every frame until the canvas leaves the page
function animCanvas(host, height, draw) {
  const c = document.createElement('canvas');
  c.className = 'animc'; c.style.height = height + 'px';
  host.appendChild(c);
  const ctx = c.getContext('2d');
  const t0 = performance.now();
  const frame = (now) => {
    if (!c.isConnected) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const step = draw(ctx, w, h, (now - t0) / 1000);
    if (typeof step === 'number' && step !== c._step) {
      c._step = step;
      host.querySelectorAll('.animcap li').forEach((li, k) => li.classList.toggle('on', k === step));
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
const COL = { text: '#dfe3e8', muted: '#9aa2ac', p: '#e5625c', n: '#9aa2ac', e: '#4b93d6', photon: '#ffd600', ok: '#4cbf86', amber: '#e3a33d' };
function dot(ctx, x, y, r, fill, label) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
  if (label) { ctx.fillStyle = '#0e1013'; ctx.font = `700 ${Math.round(r * 1.2)}px -apple-system, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y + 0.5); }
}
function txt(ctx, s, x, y, col = COL.text, size = 13, align = 'center', weight = 500) {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px -apple-system, "SF Pro Text", "Segoe UI", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function nucleus(ctx, x, y, nP, nN, r = 6) {
  const all = []; for (let i = 0; i < nP; i++) all.push('p'); for (let i = 0; i < nN; i++) all.push('n');
  all.sort((a, b) => ((a.charCodeAt(0) * 7 + b.charCodeAt(0)) % 3) - 1);
  all.forEach((k, i) => { const a = i * 2.4, rr = r * 0.9 * Math.sqrt(i); dot(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r, k === 'p' ? COL.p : COL.n, k === 'p' ? '+' : ''); });
}
function wave(ctx, x0, y0, x1, y1, lambda, amp, phase, col, width = 2) { // sine wave along a line
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  ctx.beginPath();
  for (let s = 0; s <= L; s += 2) {
    const a = Math.sin((s / lambda) * 2 * Math.PI - phase) * amp;
    const x = x0 + ux * s - uy * a, y = y0 + uy * s + ux * a;
    s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.strokeStyle = col; ctx.lineWidth = width; ctx.stroke();
}
const ease = (x) => Math.max(0, Math.min(1, x));

// ---------- animations
const ANIM = {
  atom(host) {
    animCanvas(host, 260, (ctx, w, h, t) => {
      const cx = w / 2, cy = h / 2;
      [55, 95].forEach((r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = '#3a3f46'; ctx.lineWidth = 1; ctx.stroke(); });
      nucleus(ctx, cx, cy, 6, 6, 6);
      for (let i = 0; i < 2; i++) { const a = t * 1.6 + i * Math.PI; dot(ctx, cx + Math.cos(a) * 55, cy + Math.sin(a) * 55, 6, COL.e, '−'); }
      for (let i = 0; i < 4; i++) { const a = -t * 0.9 + i * Math.PI / 2; dot(ctx, cx + Math.cos(a) * 95, cy + Math.sin(a) * 95, 6, COL.e, '−'); }
      txt(ctx, 'Carbon-12: 6 protons, 6 neutrons, 6 electrons', cx, h - 14, COL.muted, 12);
      [['+', COL.p, 'proton'], ['', COL.n, 'neutron'], ['−', COL.e, 'electron']].forEach(([l, c, n], i) => { dot(ctx, 18, 20 + i * 22, 7, c, l); txt(ctx, n, 32, 20 + i * 22, COL.text, 12, 'left'); });
    });
  },
  spectrum(host) {
    animCanvas(host, 220, (ctx, w, h, t) => {
      const x0 = 20, x1 = w - 20, y = 90;
      // wave with wavelength shrinking left -> right
      ctx.beginPath();
      let ph = 0;
      for (let x = x0; x <= x1; x += 1) {
        const f = (x - x0) / (x1 - x0), lambda = 90 * Math.pow(0.04, f); ph += (2 * Math.PI) / lambda;
        const yy = y + Math.sin(ph - t * 6) * 28;
        x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#4b93d6'); g.addColorStop(0.45, '#4cbf86'); g.addColorStop(0.58, '#ffd600'); g.addColorStop(0.75, '#e3a33d'); g.addColorStop(1, '#e5625c');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.stroke();
      const names = ['Radio', 'Microwave', 'Infrared', 'Visible', 'UV', 'X-rays', 'Gamma'];
      names.forEach((n, i) => txt(ctx, n, x0 + (i + 0.5) * (x1 - x0) / names.length, 150, COL.text, 12));
      const xi = x0 + 4.55 * (x1 - x0) / names.length;
      ctx.fillStyle = 'rgba(229,98,92,.12)'; ctx.fillRect(xi, 30, x1 - xi, 135);
      ctx.strokeStyle = COL.p; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(xi, 30); ctx.lineTo(xi, 165); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'IONISING', (xi + x1) / 2, 22, COL.p, 12, 'center', 700);
      txt(ctx, 'non-ionising', (x0 + xi) / 2, 22, COL.muted, 12);
      txt(ctx, '← longer wavelength, lower energy', x0, 190, COL.muted, 12, 'left');
      txt(ctx, 'shorter wavelength, higher energy →', x1, 190, COL.muted, 12, 'right');
    });
  },
  ionisation(host) {
    animCanvas(host, 260, (ctx, w, h, t) => {
      const T = 4.5, p = (t % T) / T, cx = w * 0.62, cy = h / 2 - 5;
      ctx.beginPath(); ctx.arc(cx, cy, 60, 0, Math.PI * 2); ctx.strokeStyle = '#3a3f46'; ctx.stroke();
      nucleus(ctx, cx, cy, 3, 4, 6);
      dot(ctx, cx + Math.cos(t * 1.5 + 2) * 60, cy + Math.sin(t * 1.5 + 2) * 60, 6, COL.e, '−');
      // incoming photon packet until p = .4
      const hitX = cx - 60;
      if (p < 0.4) { const head = 20 + (hitX - 20) * (p / 0.4); wave(ctx, Math.max(10, head - 120), cy, head, cy, 18, 8 * 1, t * 14, COL.photon, 2.5); txt(ctx, 'photon', head - 60, cy - 26, COL.photon, 12); }
      // ejected electron after hit
      if (p < 0.4) dot(ctx, hitX, cy, 6, COL.e, '−');
      else {
        const q = ease((p - 0.4) / 0.45), ex = hitX - 10 - q * (w * 0.45), ey = cy + 20 + q * 70;
        dot(ctx, ex, ey, 6, COL.e, '−'); txt(ctx, 'free electron', ex, ey + 18, COL.e, 12);
        ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.strokeStyle = `rgba(229,98,92,${0.5 + 0.5 * Math.sin(t * 6)})`; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
        txt(ctx, 'positive ion (+)', cx, cy - 82, COL.p, 13, 'center', 700);
        if (p > 0.45 && p < 0.6) { ctx.beginPath(); ctx.arc(hitX, cy, 22 * ((p - 0.45) / 0.15) + 4, 0, Math.PI * 2); ctx.strokeStyle = COL.photon; ctx.stroke(); }
      }
      txt(ctx, p < 0.4 ? '1. Radiation arrives with enough energy…' : '2. …to knock an electron out: IONISATION', w / 2, h - 14, COL.text, 13);
      return p < 0.4 ? 0 : p < 0.6 ? 1 : 2;
    });
  },
  penetration(host) {
    const rows = [['α alpha', COL.p, 0], ['β beta', COL.e, 1], ['γ / X photon', COL.photon, 2], ['n neutron', COL.n, 3]];
    const parts = []; let last = 0;
    animCanvas(host, 300, (ctx, w, h, t) => {
      const left = 110, bars = [['Paper', 0.30, '#c9ced5'], ['Aluminium', 0.48, '#8fa3b8'], ['Lead', 0.66, '#6c747e'], ['Water / concrete', 0.84, '#2f6fae']];
      const rowY = (i) => 50 + i * 60;
      bars.forEach(([n, f, c]) => { const x = left + f * (w - left - 20); ctx.fillStyle = c; ctx.globalAlpha = 0.55; ctx.fillRect(x - 6, 30, 12, 245); ctx.globalAlpha = 1; txt(ctx, n, x, 18, COL.muted, 11); });
      rows.forEach(([n, c, i]) => txt(ctx, n, 10, rowY(i), c, 13, 'left', 600));
      if (t - last > 0.35) { last = t; rows.forEach(([, , i]) => parts.push({ row: i, x: left - 10, alive: true, stopAt: null })); }
      const barX = (k) => left + bars[k][1] * (w - left - 20);
      for (const q of parts) {
        if (q.stopAt == null) {
          // where this particle stops: alpha at paper, beta at aluminium, photon: half pass lead, neutron: stopped in water/concrete
          q.stopAt = q.row === 0 ? barX(0) - 6 : q.row === 1 ? barX(1) - 6 : q.row === 2 ? (Math.random() < 0.55 ? barX(2) - 6 + Math.random() * 10 : w + 20) : barX(3) - 6 + Math.random() * 10;
        }
        const speed = [70, 160, 240, 120][q.row];
        if (q.x < q.stopAt) q.x += speed / 60; else q.dead = (q.dead || 0) + 1;
        const y = rowY(q.row) + Math.sin(q.x / 9 + q.row) * (q.row === 1 ? 6 : 0);
        ctx.globalAlpha = q.dead ? Math.max(0, 1 - q.dead / 30) : 1;
        if (q.row === 2) wave(ctx, q.x - 16, y, q.x, y, 6, 3, t * 20, COL.photon, 1.6);
        else dot(ctx, q.x, y, q.row === 0 ? 6 : q.row === 3 ? 5 : 3.5, rows[q.row][1]);
        ctx.globalAlpha = 1;
      }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].dead > 30 || parts[i].x > w + 10) parts.splice(i, 1);
    });
  },
  brems(host) {
    animCanvas(host, 250, (ctx, w, h, t) => {
      const T = 3.5, p = (t % T) / T, nx = w * 0.5, ny = h * 0.55;
      nucleus(ctx, nx, ny, 5, 5, 6); txt(ctx, 'nucleus (target, e.g. tungsten)', nx, ny + 40, COL.muted, 12);
      // electron path bending around the nucleus
      const path = (s) => { const x = 20 + s * (w - 40); const d = (x - nx) / 80; return [x, ny - 70 + 45 * Math.exp(-d * d) + (x > nx ? (x - nx) * 0.35 : 0)]; };
      ctx.beginPath(); for (let s = 0; s <= 1; s += 0.01) { const [x, y] = path(s); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = 'rgba(75,147,214,.35)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      const [ex, ey] = path(p); dot(ctx, ex, ey, 6, COL.e, '−');
      if (p > 0.5) { const q = ease((p - 0.5) / 0.5); const [bx, by] = path(0.5); wave(ctx, bx, by, bx + 30 + q * 170, by - 10 - q * 50, 12, 5, t * 16, COL.photon, 2.2); txt(ctx, 'X-ray photon', bx + 210, by - 70, COL.photon, 12, 'left'); }
      txt(ctx, 'A fast electron is slowed by the nucleus and the lost energy leaves as an X-ray (bremsstrahlung)', w / 2, 16, COL.text, 12);
      return p < 0.42 ? 0 : p < 0.58 ? 1 : 2;
    });
  },
  compton(host) {
    animCanvas(host, 290, (ctx, w, h, t) => {
      const T = 4, p = (t % T) / T, cx = w * 0.45, cy = h / 2;
      if (p < 0.45) { const head = 20 + (cx - 20) * (p / 0.45); wave(ctx, Math.max(10, head - 140), cy, head, cy, 14, 8, t * 16, COL.photon, 2.5); txt(ctx, 'incoming photon (high energy)', Math.max(110, head - 70), cy - 28, COL.photon, 12); }
      dot(ctx, p < 0.45 ? cx : cx + ease((p - 0.45) / 0.5) * 180, p < 0.45 ? cy : cy + ease((p - 0.45) / 0.5) * 80, 6, COL.e, '−');
      if (p >= 0.45) {
        const q = ease((p - 0.45) / 0.5);
        wave(ctx, cx, cy, cx + 40 + q * 200, cy - 20 - q * 70, 24, 8, t * 12, COL.amber, 2.5);
        txt(ctx, 'scattered photon: lower energy, longer wavelength', cx + 120 + q * 40, cy - 110, COL.amber, 12);
        txt(ctx, 'recoil electron (ionises along its track)', cx + 180, cy + 100, COL.e, 12);
      }
      txt(ctx, 'Compton scattering: the main interaction of MV therapy photons in tissue', w / 2, h - 12, COL.text, 12);
      return p < 0.45 ? 0 : p < 0.6 ? 1 : 2;
    });
  },
  decay(host) {
    const N = 120; let nuc, t0, hist;
    const reset = (t) => { nuc = Array.from({ length: N }, () => ({ alive: true, flash: 0 })); t0 = t; hist = []; };
    const half = 2.5; // seconds in the animation
    animCanvas(host, 280, (ctx, w, h, t) => {
      if (!nuc) reset(t);
      const lam = Math.LN2 / half;
      const cols = 12, gx = 20, gy = 30, cell = Math.min(18, (w * 0.45) / cols);
      nuc.forEach((n, i) => {
        if (n.alive && Math.random() < lam / 60) { n.alive = false; n.flash = 1; }
        const x = gx + (i % cols) * cell + cell / 2, y = gy + Math.floor(i / cols) * cell + cell / 2;
        dot(ctx, x, y, cell * 0.36, n.alive ? COL.ok : '#3a3f46');
        if (n.flash > 0) { ctx.beginPath(); ctx.arc(x, y, cell * (1.4 - n.flash), 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,214,0,${n.flash})`; ctx.stroke(); n.flash -= 0.04; }
      });
      const alive = nuc.filter((n) => n.alive).length, el = t - t0;
      hist.push([el, alive]);
      // graph
      const px = w * 0.55, pw = w * 0.42, py = 30, ph = 200, tMax = half * 5;
      ctx.strokeStyle = '#3a3f46'; ctx.strokeRect(px, py, pw, ph);
      ctx.beginPath(); for (let s = 0; s <= tMax; s += 0.05) { const x = px + (s / tMax) * pw, y = py + ph - (Math.exp(-lam * s)) * ph; s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = 'rgba(154,162,172,.6)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); hist.forEach(([s, a], i) => { const x = px + (s / tMax) * pw, y = py + ph - (a / N) * ph; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.strokeStyle = COL.ok; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      for (let k = 1; k <= 4; k++) { const x = px + (k * half / tMax) * pw; ctx.beginPath(); ctx.moveTo(x, py + ph); ctx.lineTo(x, py + ph + 5); ctx.strokeStyle = COL.muted; ctx.stroke(); txt(ctx, `${k} T½`, x, py + ph + 14, COL.muted, 11); }
      txt(ctx, `Undecayed: ${alive} / ${N}`, px + pw / 2, py - 14, COL.ok, 13, 'center', 600);
      txt(ctx, 'After each half-life about half of the remaining nuclei have decayed', w / 2, h - 10, COL.text, 12);
      if (el > tMax) reset(t);
    });
  },
  inverse(host) {
    animCanvas(host, 260, (ctx, w, h, t) => {
      const sx = 40, sy = h / 2 - 10, d = Math.min(130, (w - 120) / 3);
      dot(ctx, sx, sy, 8, COL.photon); txt(ctx, 'source', sx, sy + 22, COL.photon, 12);
      [1, 2, 3].forEach((k) => {
        const x = sx + k * d, half = 16 * k;
        ctx.strokeStyle = '#4b93d6'; ctx.strokeRect(x - 3, sy - half, 6, half * 2);
        for (let i = 1; i < k; i++) { ctx.beginPath(); ctx.moveTo(x - 6, sy - half + (2 * half * i) / k); ctx.lineTo(x + 6, sy - half + (2 * half * i) / k); ctx.stroke(); }
        txt(ctx, `${k}×d`, x, sy + half + 16, COL.muted, 12);
        txt(ctx, k === 1 ? 'dose rate 1' : `1/${k * k}`, x, sy - half - 14, k === 1 ? COL.text : COL.amber, 13, 'center', 600);
      });
      ctx.strokeStyle = 'rgba(255,214,0,.25)';
      [-1, 1].forEach((s) => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 3.3 * d, sy + s * 16 * 3.3); ctx.stroke(); });
      for (let i = 0; i < 14; i++) { const f = ((t * 0.35 + i / 14) % 1), a = ((i * 37) % 13) / 12 - 0.5; dot(ctx, sx + f * 3.3 * d, sy + a * 2 * 16 * 3.3 * f, 2.5, COL.photon); }
      txt(ctx, 'The same radiation spreads over 4× the area at 2× the distance', w / 2, h - 12, COL.text, 12);
    });
  },
};

const RT_PHYSICS = {
  key: 'P1', title: 'Level 1 - Radiation physics basics', lessons: [
    {
      key: 'p_atom', animCap: ['The red balls with + are protons and the grey balls are neutrons. Together they make the small, heavy nucleus in the centre.', 'The blue balls with − are electrons. They move around the nucleus in shells: 2 in the inner shell and 4 in the outer shell for carbon.', 'Electrons in the inner shell are held more tightly (higher binding energy) than the outer ones.'], title: 'The atom', anim: 'atom',
      body: [
        'Everything is made of atoms. An atom has a small, heavy <b>nucleus</b> with positive <b>protons</b> and neutral <b>neutrons</b>, surrounded by negative <b>electrons</b> arranged in shells.',
        'The number of protons (the atomic number, <b>Z</b>) decides the element. Atoms of the same element with different numbers of neutrons are <b>isotopes</b>, for example C-12 and C-14. Unstable isotopes are <b>radioactive</b>.',
        'Electrons are held in their shells by a <b>binding energy</b>. To remove an electron you must give it more energy than its binding energy. This is the key to ionising radiation.',
      ],
      quiz: [
        ['What decides which element an atom is?', ['Number of protons', 'Number of neutrons', 'Number of shells', 'Its mass'], 0],
        ['C-12 and C-14 are:', ['Isotopes of carbon', 'Different elements', 'Ions', 'Molecules'], 0],
      ],
    },
    {
      key: 'p_radiation', animCap: ['The moving wave is electromagnetic radiation. From left to right the wavelength gets shorter and each photon carries more energy.', 'Radio, microwave, infrared and visible light (left) do not have enough energy per photon to ionise.', 'The red zone on the right (high-energy UV, X-rays, gamma) is ionising radiation, the kind used in CT and radiotherapy.'], title: 'What is radiation?', anim: 'spectrum',
      body: [
        '<b>Radiation</b> is energy travelling through space, either as <b>electromagnetic waves</b> (photons) or as moving <b>particles</b> (such as electrons, protons, alpha particles, neutrons).',
        'All electromagnetic radiation travels at the speed of light. The shorter the wavelength (the higher the frequency), the more energy each photon carries.',
        'Radio waves, microwaves, infrared and visible light are <b>non-ionising</b>. High-energy ultraviolet, <b>X-rays</b> and <b>gamma rays</b> are <b>ionising</b>.',
      ],
      quiz: [
        ['Which photon carries the most energy?', ['Gamma ray', 'Visible light', 'Microwave', 'Radio wave'], 0],
        ['Shorter wavelength means:', ['Higher photon energy', 'Lower photon energy', 'Slower speed', 'No change in energy'], 0],
      ],
    },
    {
      key: 'p_ionising', animCap: ['A yellow wave (photon) travels towards the atom.', 'It hits an electron and gives it more energy than its binding energy (the yellow flash).', 'The electron flies away as a free electron, and the atom, now missing one negative charge, becomes a positive ion (red ring).'], title: 'What does "ionising" mean?', anim: 'ionisation',
      body: [
        '<b>Ionisation</b> is when radiation gives an electron enough energy to leave its atom. The atom becomes a <b>positive ion</b> and a free electron is released. If the energy is smaller, the electron only jumps to a higher shell (<b>excitation</b>).',
        'Radiation is called <b>ionising</b> when each photon or particle carries enough energy to do this, roughly 10 eV or more (1 eV = the energy an electron gains across 1 volt).',
        'In tissue, ionisation breaks chemical bonds and produces free radicals that damage DNA. This is why ionising radiation can kill cancer cells, and why it must be controlled carefully.',
        '<b>Directly ionising</b> radiation is charged (electrons, protons, alpha particles) and ionises along its own track. <b>Indirectly ionising</b> radiation is uncharged (X-rays, gamma rays, neutrons): it first sets charged particles in motion, and those do the ionising.',
      ],
      quiz: [
        ['When an electron is removed from an atom, the atom becomes:', ['A positive ion', 'A negative ion', 'A new element', 'An isotope'], 0],
        ['X-ray photons are:', ['Indirectly ionising', 'Directly ionising', 'Non-ionising', 'Charged particles'], 0],
      ],
    },
    {
      key: 'p_types', animCap: ['Each row sends one type of radiation from left to right towards four barriers: paper, aluminium, lead and water/concrete.', 'Alpha (red, large) stops at the paper. Beta (blue, small, wobbling) passes paper but stops in the aluminium.', 'Gamma/X photons (yellow waves) pass paper and aluminium; lead absorbs many of them but some still get through, so lead reduces but never fully stops them.', 'Neutrons (grey) pass paper, aluminium and lead and are stopped in the hydrogen-rich water/concrete.'], title: 'Types of ionising radiation', anim: 'penetration',
      body: [
        '<b>Alpha (α)</b>: 2 protons + 2 neutrons. Heavy and charged, very short range (stopped by paper or the outer skin), but very damaging inside the body.',
        '<b>Beta (β)</b>: fast electrons (β−) or positrons (β+) from the nucleus. Range of millimetres in tissue; stopped by a few mm of plastic or aluminium. Lu-177 and I-131 emit β− used for therapy; F-18 emits β+ used for PET.',
        '<b>Gamma (γ) and X-rays</b>: photons with no mass or charge. Very penetrating; they are <b>attenuated</b> (reduced) by lead or concrete, never stopped completely.',
        '<b>Neutrons</b>: uncharged particles. Best slowed and absorbed by hydrogen-rich materials such as water, polyethylene or thick concrete. They are produced in cyclotrons and in high-energy linacs (above about 10 MV).',
      ],
      quiz: [
        ['Which radiation is stopped by a sheet of paper?', ['Alpha', 'Beta', 'Gamma', 'Neutrons'], 0],
        ['Best shielding material for neutrons:', ['Hydrogen-rich material (water, polyethylene, concrete)', 'Thin aluminium', 'Paper', 'Glass'], 0],
        ['Lu-177 therapy works mainly through:', ['Beta particles', 'Alpha particles', 'Neutrons', 'Radio waves'], 0],
      ],
    },
    {
      key: 'p_xgamma', animCap: ['A fast electron (blue) travels towards a heavy nucleus, like the tungsten target of a linac or CT tube.', 'The positive nucleus pulls on it and bends its path, so the electron slows down.', 'The energy it loses leaves as an X-ray photon (yellow wave). This is bremsstrahlung, braking radiation.'], title: 'X-rays and gamma rays', anim: 'brems',
      body: [
        'X-rays and gamma rays are the same thing, photons. The difference is <b>where they come from</b>.',
        '<b>Gamma rays</b> come from the <b>nucleus</b> during radioactive decay, for example Co-60 (used in older teletherapy units and Gamma Knife) or Tc-99m in nuclear medicine.',
        '<b>X-rays</b> come from <b>electrons</b>. In a CT tube or a linac, fast electrons hit a target. Most X-rays are <b>bremsstrahlung</b> ("braking radiation"): electrons slowed by the nuclei emit a continuous spectrum of energies. A few are <b>characteristic X-rays</b> with fixed energies, emitted when an electron fills a vacancy in an inner shell.',
        'A linac does not use a 6-million-volt supply: it accelerates electrons with high-frequency microwaves. In a "6 MV" beam the electrons reach about 6 MeV, so the X-ray spectrum runs up to about 6 MeV, with an average energy roughly one-third of the maximum.',
        'Diagnostic X-rays (CT) are kilovoltage (kV, tens of keV); therapy beams are megavoltage (MV, millions of eV). Higher energy beams penetrate deeper and spare the skin more.',
      ],
      quiz: [
        ['The difference between X-rays and gamma rays is their:', ['Origin (electrons vs nucleus)', 'Speed', 'Charge', 'Mass'], 0],
        ['A linac makes its photon beam by:', ['Bremsstrahlung from electrons hitting a target', 'Radioactive decay of Co-60', 'Nuclear fission', 'Lasers'], 0],
      ],
    },
    {
      key: 'p_interact', animCap: ['A high-energy photon (yellow wave) comes in from the left.', 'It hits a loosely bound outer electron (Compton scattering).', 'The electron recoils and ionises the tissue along its path, and the photon continues in a new direction with lower energy and a longer wavelength (orange wave).'], title: 'How photons interact with tissue', anim: 'compton',
      body: [
        '<b>Photoelectric effect</b>: the photon is fully absorbed and ejects an inner-shell electron. Its probability rises steeply with atomic number and falls steeply with energy (about Z³/E³). In water and soft tissue it is the main interaction only up to about 25 keV, but in high-Z materials it stays strong at CT energies, so bone and iodine contrast look bright on CT.',
        '<b>Compton scattering</b>: the photon hits a loosely bound outer electron, gives it part of its energy and continues as a scattered photon of lower energy. It is the main interaction in water and soft tissue from about 30 keV to 24 MeV, which covers all therapy X-ray beams. It is almost independent of Z and depends on electron density.',
        '<b>Pair production</b>: above 1.022 MeV a photon near a nucleus turns into an electron and a positron. It becomes more important at high energies.',
        'In all three, the photon\'s energy is handed to electrons, and those electrons deposit the dose. This is why we call photons indirectly ionising.',
      ],
      quiz: [
        ['Main interaction of a 6 MV beam in soft tissue:', ['Compton scattering', 'Photoelectric effect', 'Pair production', 'Coherent scattering'], 0],
        ['Why does iodine contrast look bright on CT?', ['High Z increases photoelectric absorption at kV energies', 'It is radioactive', 'It emits light', 'It slows the X-ray tube'], 0],
      ],
    },
    {
      key: 'p_decay', animCap: ['Each green dot is one radioactive nucleus. When it decays it flashes yellow and turns grey.', 'You cannot predict which dot decays next, but the count falls at a steady rate.', 'The green line on the graph is the count you are watching; the dashed line is the theoretical curve A = A₀·e^(−λt).', 'At each T½ mark about half of the remaining dots are left: 50%, 25%, 12.5%, 6.25%.'], title: 'Radioactive decay and half-life', anim: 'decay',
      body: [
        'Unstable nuclei decay at random, but a large number of them decays at a predictable rate. <b>Activity</b> is the number of decays per second: 1 becquerel (Bq) = 1 decay/s; the old unit is the curie, 1 mCi = 37 MBq.',
        'The <b>half-life (T½)</b> is the time for the activity to fall to half. After 1 T½ 50% remains, after 2 T½ 25%, after 3 T½ 12.5%, and so on: A = A₀ · e<sup>−λt</sup>, with λ = ln2 / T½.',
        'Examples: F-18 about 110 minutes, Tc-99m about 6 hours, Lu-177 about 6.6 days, I-131 about 8 days, Co-60 about 5.3 years.',
      ],
      quiz: [
        ['After 3 half-lives, what fraction of the activity remains?', ['1/8', '1/3', '1/6', '1/9'], 0],
        ['1 mCi equals:', ['37 MBq', '3.7 MBq', '370 MBq', '1 MBq'], 0],
      ],
    },
    {
      key: 'p_inverse', animCap: ['Radiation leaves the point source (yellow) in straight lines and spreads out.', 'The blue detectors at 1, 2 and 3 times the distance each catch radiation that is spread over a bigger area: 1, 4 and 9 squares.', 'So the dose rate is 1, then 1/4, then 1/9. Stepping back is one of the easiest ways to reduce your dose.'], title: 'Distance: the inverse square law', anim: 'inverse',
      body: [
        'From a small (point) source, radiation spreads out in all directions. At twice the distance the same radiation covers four times the area, so the dose rate falls to <b>one quarter</b>.',
        '<b>Dose rate ∝ 1 / distance²</b>. Doubling the distance gives 1/4, tripling gives 1/9.',
        'This is why distance is one of the three basic protections (time, distance, shielding), and why source-to-skin distance (SSD) matters when setting up a patient on the linac.',
      ],
      quiz: [
        ['You move from 1 m to 3 m from a point source. The dose rate becomes:', ['1/9', '1/3', '1/6', 'Unchanged'], 0],
        ['The three basic protections are time, distance and:', ['Shielding', 'Filtration', 'Collimation', 'Fractionation'], 0],
      ],
    },
  ],
};
RT_LEVELS.unshift(RT_PHYSICS);
RT_LEVELS[1].title = 'Level 2 - Clinical radiotherapy foundations';
