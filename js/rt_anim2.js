// wiciCT Learn - animations + descriptions for Level 2 (clinical radiotherapy foundations).
// Uses animCanvas, dot, txt, wave, COL, ease from rt_physics.js.
'use strict';

function ellipse(ctx, x, y, rx, ry, stroke, fill, lw = 1.5, dash) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.setLineDash(dash || []); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; }
}
function rrect(ctx, x, y, w, h, r, stroke, fill) {
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}
const BODY = 'rgba(214,170,140,.10)', BODY_LINE = '#8a7a6e', TUM = '229,98,92', OARC = '#4cbf86';

Object.assign(ANIM, {
  // 1. Cross-fire: many beams meet in the tumour
  crossfire(host) {
    animCanvas(host, 300, (ctx, w, h, t) => {
      const T = 9, p = (t % T) / T, cx = w / 2, cy = h / 2 - 5, n = 5;
      const done = Math.min(n, Math.floor(p * 6)), act = p * 6 < n ? Math.floor(p * 6) : -1;
      ellipse(ctx, cx, cy, Math.min(260, w * 0.32), 110, BODY_LINE, BODY);
      ellipse(ctx, cx + 70, cy + 55, 22, 18, OARC, 'rgba(76,191,134,.15)');
      txt(ctx, 'organ at risk', cx + 70, cy + 88, OARC, 11);
      for (let k = 0; k < n; k++) {
        if (k > done || (k === done && act !== k)) continue;
        const a = -Math.PI / 2 + (k - 2) * 0.62;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
        ctx.fillStyle = k === act ? 'rgba(255,214,0,.35)' : 'rgba(255,214,0,.08)';
        ctx.fillRect(-170, -18, 340, 36);
        if (k === act) { // photons moving along the active beam
          for (let j = 0; j < 6; j++) { const f = ((t * 1.2 + j / 6) % 1); dot(ctx, 170 - f * 340, (j % 3 - 1) * 9, 2.5, COL.photon); }
        }
        ctx.restore();
      }
      const frac = done / n;
      ellipse(ctx, cx, cy, 22, 18, `rgb(${TUM})`, `rgba(${TUM},${0.15 + 0.75 * frac})`, 2);
      txt(ctx, 'tumour', cx, cy - 30, `rgb(${TUM})`, 12, 'center', 600);
      txt(ctx, `Beams delivered: ${done}/${n}  ·  tumour dose ${Math.round(frac * 100)}%  ·  normal tissue in one beam ≈ ${done ? 20 : 0}%`, w / 2, h - 12, COL.text, 12);
      return act === 0 ? 0 : act > 0 ? 1 : 2;
    });
  },
  // 2. EBRT vs brachytherapy vs radionuclide therapy
  rtTypes(host) {
    animCanvas(host, 280, (ctx, w, h, t) => {
      const T = 12, p = (t % T) / T, step = Math.min(2, Math.floor(p * 3)), pw = w / 3;
      ['External beam (EBRT)', 'Brachytherapy', 'Radionuclide therapy'].forEach((n, k) => {
        ctx.globalAlpha = k === step ? 1 : 0.35;
        const x0 = k * pw, cx = x0 + pw / 2, cy = 160;
        txt(ctx, n, cx, 18, k === step ? COL.photon : COL.text, 13, 'center', 600);
        ellipse(ctx, cx, cy, pw * 0.36, 60, BODY_LINE, BODY);
        if (k === 0) {
          rrect(ctx, cx - 26, 40, 52, 26, 5, '#6c747e', '#2a2f36'); txt(ctx, 'linac', cx, 53, COL.muted, 11);
          ctx.fillStyle = 'rgba(255,214,0,.13)'; ctx.beginPath(); ctx.moveTo(cx - 8, 66); ctx.lineTo(cx + 8, 66); ctx.lineTo(cx + 24, 230); ctx.lineTo(cx - 24, 230); ctx.fill();
          for (let j = 0; j < 5; j++) { const f = ((t * 0.9 + j / 5) % 1); wave(ctx, cx + (j - 2) * 3 * (0.5 + f), 66 + f * 150, cx + (j - 2) * 3 * (0.5 + f), 80 + f * 150, 6, 2.5, t * 20, COL.photon, 1.4); }
          ellipse(ctx, cx, cy, 16, 13, `rgb(${TUM})`, `rgba(${TUM},.5)`);
        } else if (k === 1) {
          ellipse(ctx, cx, cy, 30, 24, `rgb(${TUM})`, `rgba(${TUM},.35)`);
          [[18, '200%'], [25.5, '100%'], [36, '50%']].forEach(([r, l], i) => {
            const pulse = 0.5 + 0.5 * Math.sin(t * 3 - i);
            ellipse(ctx, cx, cy, r, r * 0.85, `rgba(255,214,0,${0.9 - i * 0.25 - pulse * 0.15})`, null, 1.5);
            if (i === 0) txt(ctx, l, cx - r - 3, cy, COL.photon, 10, 'right'); else if (i === 1) txt(ctx, l, cx, cy - r * 0.85 - 7, COL.photon, 10); else txt(ctx, l, cx + r + 3, cy, COL.photon, 10, 'left'); // inverse square: 200% at r, 100% at r·√2, 50% at 2r
          });
          dot(ctx, cx, cy, 4, COL.photon); txt(ctx, 'sealed source', cx, cy + 75, COL.muted, 11);
        } else {
          const tx = cx + pw * 0.18, ty = cy - 10;
          ctx.strokeStyle = '#a8443f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - pw * 0.34, cy + 20); ctx.bezierCurveTo(cx - 20, cy + 50, cx, cy - 40, tx, ty); ctx.stroke(); ctx.lineWidth = 1;
          const fill = (t % 4) / 4;
          ellipse(ctx, tx, ty, 18, 15, `rgb(${TUM})`, `rgba(${TUM},${0.2 + 0.5 * fill})`);
          for (let j = 0; j < 6; j++) {
            const f = ((t * 0.4 + j / 6) % 1), u = 1 - f;
            const x = u * u * u * (cx - pw * 0.34) + 3 * u * u * f * (cx - 20) + 3 * u * f * f * cx + f * f * f * tx;
            const y = u * u * u * (cy + 20) + 3 * u * u * f * (cy + 50) + 3 * u * f * f * (cy - 40) + f * f * f * ty;
            dot(ctx, x, y, 3.5, COL.ok);
          }
          txt(ctx, 'injected drug travels in blood', cx - 10, cy + 75, COL.muted, 11);
        }
        ctx.globalAlpha = 1;
      });
      return step;
    });
  },
  // 3. DNA damage: direct photon -> water radical -> double-strand break
  dna(host) {
    animCanvas(host, 260, (ctx, w, h, t) => {
      const T = 7, p = (t % T) / T, y0 = 175, x0 = 40, x1 = w - 40, bx = w * 0.6;
      const s1 = p > 0.55, s2 = p > 0.7;
      // DNA ladder
      for (let x = x0; x < x1; x += 14) {
        const a = Math.sin((x - x0) / 30) * 16;
        if (Math.abs(x - bx) > 8 || !s2) { ctx.strokeStyle = '#4b5560'; ctx.beginPath(); ctx.moveTo(x, y0 - a); ctx.lineTo(x, y0 + a); ctx.stroke(); }
      }
      [1, -1].forEach((sg, i) => {
        const broken = i === 0 ? s1 : s2;
        ctx.strokeStyle = i ? COL.e : '#7fb5e6'; ctx.lineWidth = 3; ctx.beginPath();
        let pen = false;
        for (let x = x0; x <= x1; x += 2) {
          const y = y0 + sg * Math.sin((x - x0) / 30) * 16;
          if (broken && Math.abs(x - bx) < 7) { pen = false; continue; }
          pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true;
        }
        ctx.stroke(); ctx.lineWidth = 1;
      });
      txt(ctx, 'DNA', x0 + 10, y0 + 40, COL.muted, 12, 'left');
      // water molecule + photon
      const wx = bx - 120, wy = 70;
      if (p < 0.3) { const hd = 20 + (wx - 30) * (p / 0.3); wave(ctx, Math.max(10, hd - 100), wy, hd, wy, 14, 6, t * 14, COL.photon, 2.2); }
      dot(ctx, wx, wy, 9, p < 0.3 ? '#4b93d6' : '#3a3f46', 'O'); dot(ctx, wx - 12, wy + 9, 5, '#c9ced5'); dot(ctx, wx + 12, wy + 9, 5, '#c9ced5');
      txt(ctx, 'water (H₂O)', wx, wy - 22, COL.muted, 11);
      if (p >= 0.3) {
        const q = ease((p - 0.3) / 0.25), rx = wx + q * (bx - wx), ry = wy + 10 + q * (y0 - 16 - wy - 10);
        if (p < 0.72) { dot(ctx, rx, ry, 7, COL.p); txt(ctx, 'OH· radical', rx + 14, ry - 10, COL.p, 12, 'left', 600); }
      }
      if (s2) { ellipse(ctx, bx, y0, 22, 30, `rgba(229,98,92,${0.6 + 0.4 * Math.sin(t * 6)})`, null, 2); txt(ctx, 'double-strand break', bx, y0 - 48, COL.p, 13, 'center', 700); }
      return p < 0.3 ? 0 : p < 0.55 ? 1 : 2;
    });
  },
  // 4. Fractionation: normal tissue repairs better between fractions
  fractions(host) {
    animCanvas(host, 300, (ctx, w, h, t) => {
      const N = 10, T = 12, p = (t % T) / T, prog = Math.min(1, p / 0.85) * N;
      const gx = 60, gy = 40, gw = w - 90, gh = 200;
      ctx.strokeStyle = '#3a3f46'; ctx.strokeRect(gx, gy, gw, gh);
      txt(ctx, 'healthy cells remaining', gx - 8, gy - 14, COL.muted, 11, 'left');
      // build curves: each fraction drop 0.14 for both, recovery: normal 75%, tumour 15%
      const curve = (rec) => { const pts = []; let v = 1; for (let k = 0; k < N; k++) { pts.push([k, v]); v -= 0.09; pts.push([k + 0.05, v]); v += 0.09 * rec; pts.push([k + 0.9, v]); } return pts; };
      const draw = (pts, col, lab) => {
        ctx.beginPath(); let last = null;
        for (const [k, v] of pts) { if (k > prog) break; const x = gx + (k / N) * gw, y = gy + gh - v * gh * 0.95; last ? ctx.lineTo(x, y) : ctx.moveTo(x, y); last = [x, y]; }
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
        if (last) txt(ctx, lab, Math.min(last[0] + 6, gx + gw - 70), last[1] - 10, col, 12, 'left', 600);
      };
      draw(curve(0.8), OARC, 'normal tissue'); draw(curve(0.1), `rgb(${TUM})`, 'tumour');
      const fr = Math.min(N, Math.floor(prog + 0.95));
      for (let k = 0; k < fr; k++) { const x = gx + ((k + 0.025) / N) * gw; ctx.fillStyle = COL.photon; ctx.fillRect(x - 2, gy + gh + 6, 4, 10); }
      txt(ctx, `Fraction ${fr} of ${N}  ·  2 Gy each  ·  total ${fr * 2} Gy`, w / 2, h - 18, COL.text, 13, 'center', 600);
      txt(ctx, 'days →', gx + gw, gy + gh + 30, COL.muted, 11, 'right');
      return prog < 1.2 ? 0 : prog < 4 ? 1 : 2;
    });
  },
  // 5. Patient pathway
  pathwayAnim(host) {
    const steps = ['Consultation', 'CT simulation', 'Contouring', 'Planning', 'Treatment'];
    animCanvas(host, 240, (ctx, w, h, t) => {
      const T = 15, p = (t % T) / T, cur = Math.min(4, Math.floor(p * 5)), q = (p * 5) % 1, bw = (w - 40) / 5;
      steps.forEach((s, k) => {
        const x = 20 + k * bw;
        rrect(ctx, x + 6, 20, bw - 12, 34, 8, k === cur ? COL.photon : '#3a3f46', k < cur ? 'rgba(76,191,134,.15)' : k === cur ? 'rgba(255,214,0,.12)' : null);
        txt(ctx, s, x + bw / 2, 37, k === cur ? COL.photon : k < cur ? OARC : COL.muted, 12, 'center', 600);
        if (k < 4) txt(ctx, '→', x + bw, 37, COL.muted, 14);
      });
      const cx = w / 2, cy = 150;
      if (cur === 0) { // doctor and patient talking
        dot(ctx, cx - 60, cy, 18, '#6c747e'); dot(ctx, cx + 60, cy, 18, '#8a7a6e');
        txt(ctx, 'doctor', cx - 60, cy + 32, COL.muted, 11); txt(ctx, 'patient', cx + 60, cy + 32, COL.muted, 11);
        rrect(ctx, cx - 40, cy - 60, 80, 26, 10, COL.text, '#1d2127'); txt(ctx, ['diagnosis', 'stage', 'intent', 'consent'][Math.floor(q * 4)], cx, cy - 47, COL.text, 12);
      } else if (cur === 1) { // CT ring with couch moving
        ellipse(ctx, cx, cy, 55, 55, '#8fa3b8', null, 10);
        const off = (q - 0.5) * 160; rrect(ctx, cx - 130 + off, cy + 8, 160, 10, 3, null, '#4b5560');
        ellipse(ctx, cx - 50 + off, cy, 70, 14, BODY_LINE, BODY);
        txt(ctx, 'scan in the treatment position, with immobilisation and marks', cx, cy + 75, COL.muted, 12);
      } else if (cur === 2) { // contour being drawn
        ellipse(ctx, cx, cy, 110, 60, BODY_LINE, BODY);
        ctx.beginPath(); const n = Math.floor(q * 60);
        for (let i = 0; i <= n; i++) { const a = (i / 60) * Math.PI * 2, r = 24 + 4 * Math.sin(a * 3); i ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8) : ctx.moveTo(cx + r, cy); }
        ctx.strokeStyle = `rgb(${TUM})`; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
        txt(ctx, 'outline targets and organs at risk on each CT slice', cx, cy + 80, COL.muted, 12);
      } else if (cur === 3) { // beams arranged
        ellipse(ctx, cx, cy, 110, 60, BODY_LINE, BODY); ellipse(ctx, cx, cy, 20, 16, `rgb(${TUM})`, `rgba(${TUM},.5)`);
        const nb = 1 + Math.floor(q * 7);
        for (let k = 0; k < nb; k++) { const a = (k / 7) * Math.PI * 2; ctx.strokeStyle = 'rgba(255,214,0,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 130, cy + Math.sin(a) * 75); ctx.lineTo(cx, cy); ctx.stroke(); ctx.lineWidth = 1; }
        txt(ctx, 'physicists design the beams, then the plan is checked (QA)', cx, cy + 80, COL.muted, 12);
      } else { // linac gantry rotating
        rrect(ctx, cx - 110, cy + 12, 220, 10, 3, null, '#4b5560'); ellipse(ctx, cx, cy, 90, 16, BODY_LINE, BODY);
        const a = -Math.PI / 2 + Math.sin(t * 0.8) * 1.0;
        const gx = cx + Math.cos(a) * 80, gy = cy + Math.sin(a) * 80;
        rrect(ctx, gx - 18, gy - 10, 36, 20, 4, '#8fa3b8', '#2a2f36');
        ctx.strokeStyle = 'rgba(255,214,0,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(cx, cy); ctx.stroke(); ctx.lineWidth = 1;
        txt(ctx, 'daily image guidance (cone-beam CT), then the beam is delivered', cx, cy + 80, COL.muted, 12);
      }
      return cur;
    });
  },
  // 6. Target volumes built up step by step
  volumesAnim(host) {
    animCanvas(host, 300, (ctx, w, h, t) => {
      const T = 14, p = (t % T) / T, step = Math.min(4, Math.floor(p * 5)), cx = w * 0.45, cy = 150;
      const breathe = step >= 2 ? Math.sin(t * 2.2) * 10 : 0;
      const lab = (s, x, y, c) => txt(ctx, s, x, y, c, 12, 'left', 700);
      if (step >= 3) { ellipse(ctx, cx, cy, 100, 95, '#4b93d6', 'rgba(75,147,214,.08)', 2); lab('PTV', cx + 104, cy - 55, '#4b93d6'); }
      if (step >= 2) { ellipse(ctx, cx, cy, 82, 82, '#b28ad8', null, 2, [6, 5]); lab('ITV', cx + 86, cy - 25, '#b28ad8'); }
      if (step >= 1) { ellipse(ctx, cx, cy + breathe, 68, 58, COL.amber, 'rgba(227,163,61,.1)', 2); lab('CTV', cx + 72, cy + 10 + breathe, COL.amber); }
      ellipse(ctx, cx, cy + breathe, 38, 32, `rgb(${TUM})`, `rgba(${TUM},.45)`, 2); lab('GTV', cx - 18, cy + breathe, '#fff');
      if (step >= 4) {
        const ox = cx + 175, oy = cy + 60;
        ellipse(ctx, ox, oy, 26, 26, OARC, null, 1.5, [5, 4]); ellipse(ctx, ox, oy, 14, 14, OARC, 'rgba(76,191,134,.35)', 2);
        txt(ctx, 'spinal cord (OAR)', ox, oy + 40, OARC, 12, 'center', 600); txt(ctx, 'PRV (dashed)', ox, oy + 56, OARC, 11);
      }
      if (step >= 2) txt(ctx, '↕ breathing motion', cx - 150, cy, '#b28ad8', 12, 'left');
      return step;
    });
  },
  // 7. Acute vs late effects on a timeline
  effectsAnim(host) {
    animCanvas(host, 280, (ctx, w, h, t) => {
      const T = 10, p = (t % T) / T, gx = 50, gy = 40, gw = w - 80, gh = 170;
      // time axis: 0..1 maps 0..24 months nonlinear; treatment = first 0.12
      ctx.strokeStyle = '#3a3f46'; ctx.strokeRect(gx, gy, gw, gh);
      ctx.fillStyle = 'rgba(255,214,0,.12)'; ctx.fillRect(gx, gy, gw * 0.12, gh); txt(ctx, 'treatment', gx + gw * 0.06, gy + gh - 12, COL.photon, 11);
      const acute = (x) => (x < 0.12 ? x / 0.12 : Math.max(0, 1 - (x - 0.12) / 0.18)) * 0.85;
      const late = (x) => (x < 0.38 ? 0 : 0.6 * (1 - Math.exp(-(x - 0.38) * 4)));
      const curve = (f, col, lab, lx) => {
        ctx.beginPath(); for (let x = 0; x <= p; x += 0.005) { const X = gx + x * gw, Y = gy + gh - f(x) * gh; x ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
        if (p > lx) txt(ctx, lab, gx + lx * gw, gy + gh - f(lx) * gh - 14, col, 12, 'center', 600);
      };
      curve(acute, COL.amber, 'acute (skin, mucosa, gut)', 0.22); curve(late, COL.p, 'late (fibrosis, strictures)', 0.8);
      ctx.strokeStyle = COL.text; ctx.beginPath(); ctx.moveTo(gx + p * gw, gy); ctx.lineTo(gx + p * gw, gy + gh); ctx.stroke();
      [[0, '0'], [0.12, '6 wk'], [0.3, '3 mo'], [0.5, '6 mo'], [0.75, '1 y'], [1, '2 y+']].forEach(([x, l]) => txt(ctx, l, gx + x * gw, gy + gh + 14, COL.muted, 11));
      txt(ctx, 'severity', gx - 8, gy - 14, COL.muted, 11, 'left');
      return p < 0.12 ? 0 : p < 0.38 ? 1 : 2;
    });
  },
  // 8. Linac bunker: set-up, door interlock, beam on
  bunker(host) {
    animCanvas(host, 300, (ctx, w, h, t) => {
      const T = 12, p = (t % T) / T, s = Math.min(w - 40, 560), x0 = (w - s) / 2, y0 = 20, bh = 230;
      // walls
      ctx.fillStyle = '#5a6069';
      ctx.fillRect(x0, y0, s, 22); ctx.fillRect(x0, y0 + bh - 22, s * 0.62, 22); ctx.fillRect(x0, y0, 22, bh); ctx.fillRect(x0 + s * 0.62, y0 + 60, 22, bh - 60);
      ctx.fillRect(x0 + s - 22, y0, 22, bh - 40); ctx.fillRect(x0 + s * 0.62 + 22, y0 + 60, s * 0.38 - 70, 18); // maze wall
      txt(ctx, 'thick concrete walls', x0 + s * 0.3, y0 + 11, '#dfe3e8', 11);
      const door = p > 0.3 && p < 0.82;
      ctx.fillStyle = door ? COL.p : '#3a3f46'; ctx.fillRect(x0 + s - 48, y0 + bh - 40, 48, 8);
      txt(ctx, door ? 'door closed · interlock ON' : 'door open', x0 + s - 24, y0 + bh - 18, door ? COL.p : COL.muted, 11);
      // linac + patient
      const cx = x0 + s * 0.31, cy = y0 + bh / 2;
      rrect(ctx, cx - 70, cy - 6, 140, 12, 3, null, '#4b5560'); ellipse(ctx, cx, cy, 50, 10, BODY_LINE, BODY);
      const beam = p > 0.42 && p < 0.78;
      const a = -Math.PI / 2 + (beam ? Math.sin(t) * 0.8 : 0);
      const gx = cx + Math.cos(a) * 70, gy = cy + Math.sin(a) * 70;
      rrect(ctx, gx - 18, gy - 10, 36, 20, 4, '#8fa3b8', '#2a2f36');
      if (beam) {
        ctx.strokeStyle = 'rgba(255,214,0,.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(cx - Math.cos(a) * 90, cy - Math.sin(a) * 90); ctx.stroke(); ctx.lineWidth = 1;
        for (let j = 0; j < 8; j++) { const f = (t * 0.8 + j / 8) % 1, ang = j * 0.8 + t * 0.1; dot(ctx, cx + Math.cos(ang) * (40 + f * 120), cy + Math.sin(ang) * (20 + f * 80), 2, `rgba(255,214,0,${1 - f})`); }
        rrect(ctx, x0 + s * 0.68, y0 + bh + 8, 90, 20, 5, null, COL.p); txt(ctx, 'BEAM ON', x0 + s * 0.68 + 45, y0 + bh + 18, '#fff', 11, 'center', 700);
      }
      // radiographer path: next to patient -> out through maze -> console
      const path = [[cx + 40, cy + 30], [x0 + s * 0.75, cy + 30], [x0 + s * 0.75, y0 + bh - 30], [x0 + s - 24, y0 + bh - 30], [x0 + s - 24, y0 + bh + 18], [x0 + s + 10, y0 + bh + 18]];
      const along = (f) => { const seg = Math.min(path.length - 2, Math.floor(f * (path.length - 1))), r = f * (path.length - 1) - seg; const [ax, ay] = path[seg], [bx, by] = path[seg + 1]; return [ax + (bx - ax) * r, ay + (by - ay) * r]; };
      let f = p < 0.08 ? 0 : p < 0.3 ? (p - 0.08) / 0.22 : p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15;
      const [sx, sy] = along(Math.max(0, Math.min(1, f)));
      dot(ctx, sx, sy, 7, OARC); txt(ctx, 'staff', sx, sy - 14, OARC, 11);
      txt(ctx, 'maze', x0 + s * 0.8, y0 + 100, COL.muted, 11);
      return p < 0.3 ? 0 : p < 0.42 ? 1 : p < 0.8 ? 2 : 3;
    });
  },
});

// attach animations + descriptions to Level 2 lessons (by lesson key, so progress keys stay the same)
(function () {
  const A = {
    what: ['crossfire', [
      'One beam (yellow) passes through healthy tissue and the tumour (red).',
      'The next beams come from different angles. Each beam crosses a different part of the healthy tissue.',
      'All beams meet in the tumour, so it gets the full dose (it turns bright red), while each part of healthy tissue gets only a small share. This is how radiotherapy targets cancer and spares normal tissue.']],
    types: ['rtTypes', [
      '<b>External beam</b>: a linac outside the body sends a photon beam through the skin to the tumour.',
      '<b>Brachytherapy</b>: a small sealed source sits inside the tumour. The rings show the dose falling quickly with distance (200%, 100%, 50%), so nearby organs get much less.',
      '<b>Radionuclide therapy</b>: the radioactive drug (green) is injected, travels in the blood and collects in the tumour, which builds up activity (for example Lu-177 or I-131).']],
    biology: ['dna', [
      'A photon ionises a water molecule. Most of the body is water, so this is where most photon damage starts.',
      'This creates a very reactive OH· free radical (red), which moves to the DNA. This is <b>indirect</b> action.',
      'The radical breaks one strand, then the second strand: a <b>double-strand break</b>. This is the lesion that kills cells, usually when they next try to divide.']],
    dose: ['fractions', [
      'Each yellow tick is one 2 Gy fraction. Both tumour (red) and normal tissue (green) lose cells.',
      'Between fractions normal tissue repairs most of its damage, but the tumour repairs much less.',
      'After many fractions the gap between the two lines grows: the tumour is controlled while normal tissue keeps most of its cells. This is why we fractionate.']],
    pathway: ['pathwayAnim', [
      '<b>Consultation</b>: diagnosis, stage, treatment intent and consent.',
      '<b>CT simulation</b>: the couch moves the patient through the CT in the exact treatment position.',
      '<b>Contouring</b>: the outline of the target is drawn slice by slice.',
      '<b>Planning</b>: beams are added from several angles to cover the target, and the plan is checked.',
      '<b>Treatment</b>: the linac gantry rotates around the patient after daily imaging.']],
    volumes: ['volumesAnim', [
      '<b>GTV</b> (red): the tumour you can see on imaging.',
      '<b>CTV</b> (orange): GTV plus a margin for microscopic spread.',
      '<b>ITV</b> (purple, dashed): covers the CTV as it moves with breathing. Watch the GTV and CTV move up and down.',
      '<b>PTV</b> (blue): adds a margin for daily set-up error, so the CTV is always covered.',
      '<b>OAR</b> (green): the spinal cord, with a dashed <b>PRV</b> margin around it.']],
    effects: ['effectsAnim', [
      'During treatment (yellow band) the acute effects (orange) rise in fast-dividing tissues such as skin, mucosa and gut.',
      'After treatment, acute effects heal over weeks, usually by about 3 months.',
      'From about 6 months, late effects (red) may appear in slowly renewing tissues. They develop slowly and are often permanent, which is why OAR dose limits matter.']],
    safety: ['bunker', [
      'The radiographer (green) sets up the patient next to the linac.',
      'Staff leave through the maze, which makes scattered radiation bounce many times and lose energy. The door closes and the interlock is ON.',
      '<b>Beam on</b>: only the patient is in the room. Thick concrete walls absorb the radiation, and staff watch from the console outside.',
      'Beam off: the door opens and staff can enter again. If the door opens during treatment, the interlock stops the beam.']],
  };
  const lv = RT_LEVELS.find((l) => l.lessons.some((x) => x.key === 'what'));
  lv.lessons.forEach((ls) => { if (A[ls.key]) { ls.anim = A[ls.key][0]; ls.animCap = A[ls.key][1]; } });
})();
