// wiciCT Learn - Radiotherapy Level 4: the linear accelerator (linac).
// Loaded after rt_colorectal.js; uses animCanvas, txt, dot, wave, COL, ease (rt_physics.js) and ellipse, rrect, BODY, BODY_LINE, TUM (rt_anim2.js).
// Primary reference: Khan & Gibbons 5th ed. (2014), cited by chapter and printed page. QA tolerances are AAPM TG-142 as reprinted in Khan Table 17.8.
// Drawings are schematic and not to scale. Content must be reviewed by a medical physicist before teaching use.
'use strict';

const LN_SOURCES = [
  ['Klein EE et al. AAPM Task Group 142 report: Quality assurance of medical accelerators. Med Phys 2009;36:4197-4212', 'https://doi.org/10.1118/1.3190392'],
];
const LN = { steel: '#8fa3b8', shell: '#24282d', line: '#5a626c', copper: '#c98a5a', mw: '#b28ad8', gun: '#e5625c', heavy: '#6c747e', kv: '#4cbf86' };

// ---------- helpers
function lnSteps(t, n, sec) { // looped timeline: [step index, progress 0..1 inside the step]
  const p = (Math.max(0, t) % (n * sec)) / sec; return [Math.min(n - 1, Math.floor(p)), p % 1];
}
function lnLine(ctx, pts, col, lw = 1.5, dash) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
}
function lnPoly(ctx, pts, fill, stroke) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}
function lnArrow(ctx, x0, y0, x1, y1, col, lw = 2) {
  const a = Math.atan2(y1 - y0, x1 - x0); lnLine(ctx, [[x0, y0], [x1, y1]], col, lw);
  lnPoly(ctx, [[x1, y1], [x1 - 9 * Math.cos(a - 0.45), y1 - 9 * Math.sin(a - 0.45)], [x1 - 9 * Math.cos(a + 0.45), y1 - 9 * Math.sin(a + 0.45)]], col);
}
function lnAlong(pts, f) { // point at fraction f of a polyline
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let s = Math.max(0, Math.min(1, f)) * L;
  for (let i = 0; i < seg.length; i++) { if (s <= seg[i]) { const k = seg[i] ? s / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } s -= seg[i]; }
  return pts[pts.length - 1];
}

Object.assign(ANIM, {
  // 1. Side view of the whole machine
  lnMachine(host) {
    animCanvas(host, 360, (ctx, w, h, t) => {
      const [step] = lnSteps(t, 4, 4), s = Math.min(1.15, w / 640), ox = w / 2 - 310 * s, X = (u) => ox + u * s, Y = (v) => 14 + v * s * Math.min(1, 320 / (330 * s));
      const on = (k) => (step === k ? 1 : 0.55);
      lnLine(ctx, [[X(20), Y(300)], [X(610), Y(300)]], LN.line, 2); // floor
      // stand and gantry
      ctx.globalAlpha = on(0);
      rrect(ctx, X(40), Y(70), 80 * s, Y(300) - Y(70), 6, LN.steel, LN.shell);
      lnPoly(ctx, [[X(122), Y(30)], [X(395), Y(30)], [X(395), Y(92)], [X(190), Y(92)], [X(190), Y(255)], [X(122), Y(255)]], '#1b1f24', LN.steel);
      txt(ctx, 'stand', X(80), Y(285), COL.text, 12); txt(ctx, 'gantry', X(156), Y(240), COL.text, 12);
      ctx.globalAlpha = 1;
      const iso = [X(360), Y(200)];
      lnLine(ctx, [[X(60), iso[1]], [X(600), iso[1]]], step === 0 ? COL.amber : 'rgba(227,163,61,.35)', 1.2, [8, 5]);
      if (step === 0) txt(ctx, 'axis of gantry rotation', X(262), iso[1] - 30 * s, COL.amber, 12);
      // accelerator
      const by = Y(56);
      ctx.globalAlpha = on(1);
      rrect(ctx, X(136), by - 9, 24 * s, 18, 3, LN.gun, 'rgba(229,98,92,.3)');
      rrect(ctx, X(164), by - 9, 160 * s, 18, 3, LN.copper, 'rgba(201,138,90,.2)');
      for (let i = 1; i < 10; i++) { lnLine(ctx, [[X(164 + i * 16), by - 9], [X(164 + i * 16), by - 4]], LN.copper); lnLine(ctx, [[X(164 + i * 16), by + 4], [X(164 + i * 16), by + 9]], LN.copper); }
      ctx.globalAlpha = 1;
      txt(ctx, 'electron gun', X(148), Y(18), step === 1 ? LN.gun : COL.muted, 12); txt(ctx, 'accelerator structure', X(258), Y(18), step === 1 ? LN.copper : COL.muted, 12);
      // bending magnet + head
      ctx.globalAlpha = on(2);
      ellipse(ctx, X(360), by, 26 * s, 20, LN.mw, 'rgba(178,138,216,.18)');
      rrect(ctx, X(330), Y(93), 60 * s, Y(132) - Y(93), 4, LN.steel, LN.shell);
      ctx.globalAlpha = 1;
      txt(ctx, 'bending magnet', X(402), by, step === 2 ? LN.mw : COL.muted, 12, 'left'); txt(ctx, 'treatment head', X(398), Y(114), step === 2 ? COL.text : COL.muted, 12, 'left');
      if (step >= 1) for (let i = 0; i < 6; i++) dot(ctx, X(162 + ((t * 0.7 + i / 6) % 1) * 190), by, 3, COL.e);
      if (step >= 2) {
        lnPoly(ctx, [[X(360), Y(96)], [iso[0] - 24 * s, Y(262)], [iso[0] + 24 * s, Y(262)]], 'rgba(255,214,0,.16)');
        for (let i = 0; i < 5; i++) { const f = (t * 0.8 + i / 5) % 1; dot(ctx, X(360 + ((i * 2) % 5 - 2) * 9 * f), Y(134 + f * 125), 2.5, COL.photon); }
      }
      // patient on couch
      ctx.globalAlpha = on(3);
      ellipse(ctx, X(318), iso[1] - 2, 15 * s, 13 * s, BODY_LINE, 'rgba(214,170,140,.25)'); rrect(ctx, X(334), iso[1] - 14 * s, 190 * s, 26 * s, 12, BODY_LINE, 'rgba(214,170,140,.25)');
      rrect(ctx, X(300), iso[1] + 14 * s, 270 * s, 8, 3, LN.steel, LN.shell); rrect(ctx, X(500), iso[1] + 14 * s + 8, 44 * s, Y(300) - iso[1] - 14 * s - 8, 3, LN.steel, LN.shell);
      ctx.globalAlpha = 1;
      txt(ctx, 'couch', X(565), Y(255), step === 3 ? COL.text : COL.muted, 12);
      dot(ctx, iso[0], iso[1], step === 3 ? 6 + Math.sin(t * 5) : 4, `rgb(${TUM})`);
      if (step === 3) txt(ctx, 'isocentre', iso[0] + 14, iso[1] - 24 * s, `rgb(${TUM})`, 13, 'left', 700);
      txt(ctx, ['The gantry turns around the patient on a horizontal axis', 'Electrons are accelerated along the gantry arm', 'The beam is bent down into the treatment head and makes X-rays', 'The tumour is placed at the isocentre by moving the couch'][step], w / 2, h - 12, COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 2. Block diagram: from mains power to pulsed microwaves and electrons
  lnBlocks(host) {
    animCanvas(host, 330, (ctx, w, h, t) => {
      const [step, p] = lnSteps(t, 4, 4), s = Math.min(1.1, w / 640), ox = w / 2 - 310 * s, X = (u) => ox + u * s, Y = (v) => 10 + v;
      const box = (u, v, bw, l1, l2, col, k) => {
        ctx.globalAlpha = step >= k ? 1 : 0.35; rrect(ctx, X(u), Y(v), bw * s, 46, 6, col, LN.shell);
        txt(ctx, l1, X(u + bw / 2), Y(v + (l2 ? 16 : 23)), COL.text, 12, 'center', 600); if (l2) txt(ctx, l2, X(u + bw / 2), Y(v + 32), COL.muted, 11); ctx.globalAlpha = 1;
      };
      const flow = (pts, col, k) => { lnLine(ctx, pts, step >= k ? col : '#3a3f46', 2); if (step >= k) for (let i = 0; i < 3; i++) { const [x, y] = lnAlong(pts, (t * 0.6 + i / 3) % 1); dot(ctx, x, y, 3.5, col); } };
      flow([[X(75), Y(180)], [X(75), Y(152)]], COL.ok, 0);                                     // supply -> modulator
      flow([[X(75), Y(106)], [X(75), Y(64)]], COL.amber, 1);                                   // modulator -> gun
      flow([[X(140), Y(129)], [X(200), Y(129)]], COL.amber, 1);                                // modulator -> RF source
      flow([[X(260), Y(106)], [X(260), Y(56)]], LN.mw, 2);                                     // waveguide
      box(10, 180, 130, 'Power supply', 'DC power', COL.ok, 0);
      box(10, 106, 130, 'Modulator', 'PFN + thyratron', COL.amber, 0);
      box(200, 106, 130, 'Magnetron', 'or klystron', LN.mw, 1);
      box(10, 18, 130, 'Electron gun', '', LN.gun, 1);
      txt(ctx, 'waveguide', X(272), Y(82), step >= 2 ? LN.mw : COL.muted, 12, 'left');
      // accelerator structure
      ctx.globalAlpha = step >= 2 ? 1 : 0.35; rrect(ctx, X(170), Y(26), 250 * s, 30, 6, LN.copper, 'rgba(201,138,90,.15)');
      for (let i = 1; i < 12; i++) { const x = X(170 + i * 20.8); lnLine(ctx, [[x, Y(26)], [x, Y(34)]], LN.copper); lnLine(ctx, [[x, Y(48)], [x, Y(56)]], LN.copper); }
      txt(ctx, 'accelerator structure (copper, vacuum)', X(295), Y(12), LN.copper, 12); ctx.globalAlpha = 1;
      lnLine(ctx, [[X(140), Y(41)], [X(170), Y(41)]], step >= 3 ? COL.e : '#3a3f46', 2);
      box(480, 18, 130, 'Treatment head', '', LN.steel, 3);
      lnLine(ctx, [[X(420), Y(41)], [X(480), Y(41)]], step >= 3 ? COL.e : '#3a3f46', 2);
      if (step >= 3) for (let i = 0; i < 6; i++) dot(ctx, X(142 + ((t * 0.7 + i / 6) % 1) * 336), Y(41), 3, COL.e);
      if (step === 2) wave(ctx, X(174), Y(41), X(416), Y(41), 26, 5, t * 10, LN.mw, 1.5);
      // timing strip: pulses line up
      const gx = X(385), gw = 225 * s, rows = [['modulator', COL.amber, 1], ['microwaves', LN.mw, 2], ['electrons', COL.e, 3], ['X-rays', COL.photon, 3]];
      txt(ctx, 'pulses (~5 µs long, ~5 ms apart; not to scale)', gx + gw / 2, Y(98), COL.muted, 11);
      rows.forEach(([n, c, k], i) => {
        const y = Y(126 + i * 26); ctx.globalAlpha = step >= k ? 1 : 0.25;
        const pts = [[gx + 70, y]]; [0.2, 0.55, 0.9].forEach((f) => { const x = gx + 70 + f * (gw - 80); pts.push([x - 5, y], [x - 5, y - 15], [x + 5, y - 15], [x + 5, y]); }); pts.push([gx + gw, y]);
        lnLine(ctx, pts, c, 1.6); txt(ctx, n, gx + 62, y - 6, c, 11, 'right'); ctx.globalAlpha = 1;
      });
      if (step >= 1) { const x = gx + 70 + ((t * 0.35) % 1) * (gw - 70); lnLine(ctx, [[x, Y(106)], [x, Y(208)]], 'rgba(255,255,255,.35)', 1, [3, 3]); }
      txt(ctx, ['Mains power becomes DC power for the modulator', 'The modulator fires the gun and the microwave source together', 'Microwaves (~3,000 MHz) travel through the waveguide', 'Electrons are injected in step with the microwaves'][step], w / 2, h - 14, COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 3. Electrons ride the microwave, then go straight or are bent
  lnWave(host) {
    animCanvas(host, 340, (ctx, w, h, t) => {
      const [step, p] = lnSteps(t, 4, 4.5), s = Math.min(1.15, w / 640), ox = w / 2 - 310 * s, X = (u) => ox + u * s, cy = 150;
      const u0 = 60, u1 = 400, cell = 34;
      rrect(ctx, X(12), cy - 16, 40 * s, 32, 4, LN.gun, 'rgba(229,98,92,.25)'); txt(ctx, 'gun', X(32), cy + 32, LN.gun, 12);
      rrect(ctx, X(u0), cy - 44, (u1 - u0) * s, 88, 6, LN.copper, 'rgba(201,138,90,.10)');
      for (let u = u0 + cell; u < u1; u += cell) { ctx.fillStyle = LN.copper; ctx.fillRect(X(u) - 2, cy - 44, 4, 30); ctx.fillRect(X(u) - 2, cy + 14, 4, 30); }
      txt(ctx, 'copper cavities under high vacuum', X((u0 + u1) / 2), cy + 60, LN.copper, 12);
      // bunch position and the travelling wave of forward push; the bunch stays at its crest
      const f = step === 0 ? 0 : step === 1 ? p : 1, bu = step === 0 ? 40 + p * 22 : u0 + 2 + f * (u1 - u0 - 4);
      const crest = step < 2 ? bu : u0 + ((t * 0.5) % 1) * (u1 - u0);
      ctx.beginPath(); for (let u = u0; u <= u1; u += 2) { const y = cy - 26 * Math.cos(((u - crest) / (cell * 3)) * 2 * Math.PI); u === u0 ? ctx.moveTo(X(u), y) : ctx.lineTo(X(u), y); }
      ctx.strokeStyle = step < 2 ? LN.mw : 'rgba(178,138,216,.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      txt(ctx, 'microwave: forward push on the electrons', X((u0 + u1) / 2), cy - 60, LN.mw, 12);
      if (step < 2) for (let i = 0; i < 5; i++) dot(ctx, X(bu) + ((i * 3) % 5 - 2) * 4, cy - (step === 1 ? 26 : 26 * ease(p * 2 - 1)) + ((i * 2) % 3 - 1) * 4, 3.5, COL.e);
      // energy bar
      const top = step === 3 ? 18 : 6, E = step === 0 ? 0.05 : step === 1 ? 0.05 + 5.95 * f : top;
      rrect(ctx, X(u0), 20, (u1 - u0) * s, 14, 4, LN.line, LN.shell); ctx.fillStyle = COL.e; ctx.fillRect(X(u0), 20, (u1 - u0) * s * (E / top), 14);
      txt(ctx, step === 0 ? 'electron energy: about 50 keV' : `electron energy: ${E.toFixed(1)} MeV (${top} MV example)`, X((u0 + u1) / 2), 48, COL.e, 12, 'center', 600);
      const beam = (pts, col) => { lnLine(ctx, pts, 'rgba(75,147,214,.45)', 2); for (let i = 0; i < 7; i++) { const [x, y] = lnAlong(pts, (t * 0.6 + i / 7) % 1); dot(ctx, x, y, 3, col); } };
      if (step === 2) { // straight-through
        const tx = X(470); beam([[X(u1), cy], [tx, cy]], COL.e); ctx.fillStyle = LN.heavy; ctx.fillRect(tx, cy - 20, 8, 40); txt(ctx, 'target', tx + 4, cy - 32, COL.muted, 12);
        [-0.28, 0, 0.28].forEach((a) => wave(ctx, tx + 12, cy, tx + 12 + 110 * s * Math.cos(a), cy + 110 * s * Math.sin(a), 11, 4, t * 14, COL.photon, 1.8));
        txt(ctx, 'X-rays', X(560), cy + 56, COL.photon, 12); txt(ctx, 'straight beam: up to 6 MV', X(520), cy + 82, COL.text, 12, 'center', 600);
      }
      if (step === 3) { // 270 degree bend: right -> up -> left -> down, crossing the incoming beam
        const r = 38 * s, cx = X(500), pts = [[X(u1), cy], [cx, cy]];
        for (let a = 0; a <= 270; a += 6) { const q = (90 - a) * Math.PI / 180; pts.push([cx + r * Math.cos(q), cy - r + r * Math.sin(q)]); }
        const ty = cy + 40; pts.push([cx - r, ty]);
        ellipse(ctx, cx, cy - r, r + 14, r + 14, LN.mw, 'rgba(178,138,216,.12)'); txt(ctx, 'bending magnet', cx, cy - 2 * r - 26, LN.mw, 12);
        beam(pts, COL.e); ctx.fillStyle = LN.heavy; ctx.fillRect(cx - r - 20, ty, 40, 8); txt(ctx, 'target', cx - r + 28, ty + 5, COL.muted, 12, 'left');
        [-0.25, 0, 0.25].forEach((a) => wave(ctx, cx - r, ty + 12, cx - r + 74 * Math.sin(a), ty + 12 + 74 * Math.cos(a), 11, 4, t * 14, COL.photon, 1.8));
        txt(ctx, '270° bend: higher energies', cx + 8, ty + 60, COL.text, 12, 'left', 600);
      }
      txt(ctx, ['The gun injects electrons at about 50 keV', 'Electrons gain energy like a surfer on a wave', 'Short, low-energy linacs: the beam goes straight to the target', 'Long, higher-energy linacs: a magnet bends the beam by about 90° or 270°'][step], w / 2, h - 14, COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 4. Treatment head in photon mode, then electron mode
  lnHead(host) {
    animCanvas(host, 430, (ctx, w, h, t) => {
      const [step] = lnSteps(t, 5, 4), s = Math.min(1, w / 620), cx = w / 2 - 20 * s, X = (u) => cx + u * s, el = step === 4;
      const lab = (str, y, on, col) => { lnLine(ctx, [[X(110), y], [X(126), y]], on ? (col || COL.photon) : '#3a3f46'); txt(ctx, str, X(132), y, on ? (col || COL.photon) : COL.muted, 12, 'left', on ? 700 : 500); };
      const ty = 48, py = 382;
      // incoming electron beam
      lnLine(ctx, [[cx, 12], [cx, el ? 142 : ty]], 'rgba(75,147,214,.5)', 2); for (let i = 0; i < 3; i++) dot(ctx, cx, 12 + ((t * 1.2 + i / 3) % 1) * ((el ? 142 : ty) - 12), 3, COL.e);
      txt(ctx, 'electron beam (~3 mm wide)', X(-14), 18, COL.e, 12, 'right');
      // beam cones: drawn only as far as the component being explained
      const edge = (y) => (y - ty) * 0.2 * s;
      if (!el) {
        const yEnd = [150, 215, 262, py][step];
        lnPoly(ctx, [[cx, ty + 6], [cx - edge(yEnd), yEnd], [cx + edge(yEnd), yEnd]], 'rgba(255,214,0,.15)');
        for (let i = 0; i < 9; i++) { const f = (t * 0.7 + i / 9) % 1, y = ty + 8 + f * (yEnd - ty - 8); dot(ctx, cx + ((i * 4) % 9 / 4 - 1) * edge(y) * 0.92, y, 2.4, COL.photon); }
      } else {
        lnPoly(ctx, [[cx, 146], [cx - 48 * s, py], [cx + 48 * s, py]], 'rgba(75,147,214,.18)');
        for (let i = 0; i < 11; i++) { const f = (t * 0.7 + i / 11) % 1; dot(ctx, cx + ((i * 4) % 11 / 5 - 1) * 46 * s * f, 146 + f * (py - 146), 2.6, COL.e); }
      }
      // target
      const tx = el ? X(48) : cx - 16 * s; ctx.fillStyle = '#c9ced5'; ctx.fillRect(tx, ty, 32 * s, 6);
      lab(el ? 'target moved out' : 'tungsten target', ty + 3, step === 0 || el, el ? COL.e : null);
      // primary collimator
      [-1, 1].forEach((k) => lnPoly(ctx, [[cx + k * 10 * s, 68], [cx + k * 46 * s, 68], [cx + k * 46 * s, 118], [cx + k * 21 * s, 118]], LN.heavy));
      lab('primary collimator (fixed)', 92, step === 0);
      // carousel with flattening filter / scattering foil
      lnLine(ctx, [[X(-90), 146], [X(90), 146]], LN.steel, 2);
      const fx = el ? X(-66) : cx, sx = el ? cx : X(66);
      ctx.beginPath(); ctx.moveTo(fx - 20 * s, 146); ctx.quadraticCurveTo(fx - 6 * s, 142, fx, 126); ctx.quadraticCurveTo(fx + 6 * s, 142, fx + 20 * s, 146); ctx.closePath(); ctx.fillStyle = step === 1 ? COL.amber : '#a88a55'; ctx.fill();
      ctx.fillStyle = el ? COL.e : '#7f8a96'; ctx.fillRect(sx - 18 * s, 141, 36 * s, 4);
      lab(el ? 'scattering foil in the beam' : 'flattening filter in the beam', 144, step === 1 || el, el ? COL.e : COL.amber);
      // ion chambers
      rrect(ctx, X(-52), 180, 104 * s, 8, 2, COL.ok, 'rgba(76,191,134,.3)'); rrect(ctx, X(-52), 191, 104 * s, 8, 2, COL.ok, 'rgba(76,191,134,.3)');
      lab('monitor ion chambers', 190, step === 2, COL.ok);
      if (step === 2) txt(ctx, `${String(Math.floor((t % 4) * 50)).padStart(3, '0')} MU`, X(-64), 190, COL.ok, 16, 'right', 700);
      // jaws + MLC
      const g = (y) => (el ? 58 * s : edge(y));
      [-1, 1].forEach((k) => { ctx.fillStyle = LN.heavy; const a = cx + k * g(236), b = cx + k * (g(236) + 46 * s); ctx.fillRect(Math.min(a, b), 220, 46 * s, 26); const c = cx + k * g(266); ctx.fillStyle = step === 3 ? '#c9ced5' : '#8b939d'; ctx.fillRect(Math.min(c, c + k * 46 * s), 256, 46 * s, 16); });
      lab(el ? 'jaws opened wide' : 'jaws (movable)', 233, step === 3, null); lab('multileaf collimator (MLC)', 264, step === 3);
      // electron applicator
      if (el) { [-1, 1].forEach((k) => { lnLine(ctx, [[cx + k * 70 * s, 282], [cx + k * 56 * s, 356]], COL.e, 3); ctx.fillStyle = COL.e; const a = cx + k * 46 * s, b = cx + k * 64 * s; ctx.fillRect(Math.min(a, b), 354, 18 * s, 5); }); lab('electron applicator (~5 cm from skin)', 340, true, COL.e); }
      // patient surface
      ctx.beginPath(); ctx.moveTo(X(-150), py + 14); ctx.quadraticCurveTo(cx, py - 10, X(150), py + 14); ctx.strokeStyle = BODY_LINE; ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1; txt(ctx, 'patient', X(-150), py - 2, COL.muted, 12);
      // cross-beam profile inset
      const ix = X(-285), iy = 330, iw = 120 * s; lnLine(ctx, [[ix, iy], [ix + iw, iy]], LN.line); txt(ctx, 'intensity across the beam', ix + iw / 2, iy + 14, COL.muted, 11);
      ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, y = step === 0 ? 62 * Math.exp(-u * u * 3) : 40 / (1 + Math.exp((Math.abs(u) - 0.8) * 30)); i ? ctx.lineTo(ix + (i / 40) * iw, iy - y) : ctx.moveTo(ix, iy - y); }
      ctx.strokeStyle = el ? COL.e : COL.photon; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1; txt(ctx, step === 0 ? 'peaked' : 'flat', ix + iw / 2, iy - 74, el ? COL.e : COL.photon, 12, 'center', 700);
      txt(ctx, ['PHOTON MODE: X-rays leave the target mostly forward', 'PHOTON MODE: the filter makes the intensity uniform', 'PHOTON MODE: ion chambers count monitor units (MU)', 'PHOTON MODE: jaws and MLC shape the field', 'ELECTRON MODE: target and filter out, scattering foil in'][step], w / 2, h - 12, el ? COL.e : COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 5. Beam's-eye view: jaws, MLC shaping, then intensity modulation
  lnMlc(host) {
    const N = 16, prof = [0, 0, 0, .34, .55, .68, .76, .8, .82, .8, .74, .64, .48, 0, 0, 0]; // half-width of the target per leaf row
    const off = [0, 0, 0, -.06, -.04, 0, .03, .06, .08, .1, .1, .08, .04, 0, 0, 0];
    const level = (i, u) => { const d = Math.hypot(u * 1.4, (i - 8) / 5); return 0.35 + 0.65 * Math.min(1, d); }; // example modulated intensity: lower in the middle
    animCanvas(host, 350, (ctx, w, h, t) => {
      const [step, p] = lnSteps(t, 4, 4.5), S = Math.min(135, w * 0.3), cx = w / 2, cy = 155, rh = (2 * 125) / N, q = ease(p * 1.6);
      ctx.save(); ctx.beginPath(); ctx.rect(cx - S * 1.5, cy - 137, S * 3, 274); ctx.clip();
      ctx.fillStyle = '#15181c'; ctx.fillRect(cx - S * 1.5, cy - 137, S * 3, 274);
      const jx = S * (step === 0 ? 1.35 - 0.41 * q : 0.94), jy = step === 0 ? 125 - 40 * q : 85;
      const jt = cy - jy - 4, jb = cy + jy + 1;
      if (step < 3) { ctx.fillStyle = 'rgba(255,214,0,.22)'; ctx.fillRect(cx - jx, jt, 2 * jx, jb - jt); }
      // target outline
      const path = () => { ctx.beginPath(); for (let i = 3; i <= 12; i++) { const y = cy - 125 + (i + 0.5) * rh; const x = cx + (off[i] - prof[i]) * S; i === 3 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } for (let i = 12; i >= 3; i--) ctx.lineTo(cx + (off[i] + prof[i]) * S, cy - 125 + (i + 0.5) * rh); ctx.closePath(); };
      // delivered intensity (sliding window)
      const sweep = step === 3 ? -1.05 + 2.1 * ease(p * 1.25) : 0, gap = 0.34;
      if (step === 3) for (let i = 3; i <= 12; i++) for (let k = 0; k < 24; k++) { const u = -1 + (k + 0.5) / 12; if (Math.abs(u - off[i]) > prof[i] + 0.05 || u > sweep) continue; ctx.fillStyle = `rgba(255,214,0,${0.12 + 0.75 * level(i, u - off[i])})`; ctx.fillRect(cx + (u - 1 / 24) * S, cy - 125 + i * rh, S / 12 + 0.6, rh + 0.4); }
      // leaves
      if (step >= 1) for (let i = 0; i < N; i++) {
        const y = cy - 125 + i * rh, open = prof[i] > 0, a = step === 1 ? q : 1;
        let l = open ? off[i] - prof[i] - 0.05 : -0.01, r = open ? off[i] + prof[i] + 0.05 : 0.01;
        if (step === 3 && open) { const c = sweep; const L0 = l, R0 = r; l = Math.max(L0, Math.min(R0, c - gap * level(i, c - off[i]))); r = Math.max(L0, Math.min(R0, c)); }
        l = -1.5 + (l + 1.5) * a; r = 1.5 - (1.5 - r) * a;
        ctx.globalAlpha = step === 3 ? (p > 0.82 ? 0.2 : 0.55) : 1;
        ctx.fillStyle = '#7f8a96'; ctx.strokeStyle = '#2a2f35';
        [[-1.5, l], [r, 1.5]].forEach(([u0, u1]) => { ctx.fillRect(cx + u0 * S, y, (u1 - u0) * S, rh); ctx.strokeRect(cx + u0 * S, y, (u1 - u0) * S, rh); }); ctx.globalAlpha = 1;
      }
      // jaws
      ctx.fillStyle = 'rgba(75,82,91,.92)'; ctx.fillRect(cx - S * 1.5, cy - 137, S * 3, jt - (cy - 137)); ctx.fillRect(cx - S * 1.5, jb, S * 3, 274);
      if (step === 0) { ctx.fillRect(cx - S * 1.5, jt, S * 1.5 - jx, jb - jt); ctx.fillRect(cx + jx, jt, S * 1.5 - jx, jb - jt); }
      txt(ctx, 'jaw', cx, cy - 116, COL.text, 12); txt(ctx, 'jaw', cx, cy + 116, COL.text, 12); if (step === 0) { txt(ctx, 'jaw', cx - S * 1.2, cy, COL.text, 12); txt(ctx, 'jaw', cx + S * 1.2, cy, COL.text, 12); }
      path(); ctx.strokeStyle = `rgb(${TUM})`; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
      if (step < 3) { ctx.fillStyle = `rgba(${TUM},.18)`; ctx.fill(); txt(ctx, 'target', cx, cy, `rgb(${TUM})`, 13, 'center', 700); }
      if (step === 2) for (let i = 4; i <= 6; i++) { const x = cx + (off[i] - prof[i] - 0.05) * S, y = cy - 125 + i * rh; ctx.strokeStyle = COL.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.lineTo(cx + (off[i + 1] - prof[i + 1] - 0.05) * S, y + rh); ctx.stroke(); ctx.lineWidth = 1; }
      ctx.restore(); ctx.strokeStyle = LN.line; ctx.strokeRect(cx - S * 1.5, cy - 137, S * 3, 274);
      txt(ctx, ['Jaws alone: a rectangle, with normal tissue in the corners', 'Each leaf moves on its own to follow the target', 'The leaf edges make small steps along the border', 'IMRT: leaves move during beam-on; brighter = more radiation delivered'][step], w / 2, h - 26, COL.text, 13, 'center', 600);
      txt(ctx, "Beam's-eye view, looking from the source", w / 2, h - 8, COL.muted, 11);
      return step;
    });
  },
  // 6. Front view: isocentre, imaging, gantry rotation
  lnIso(host) {
    animCanvas(host, 415, (ctx, w, h, t) => {
      const [step, p] = lnSteps(t, 4, 5), cx = w / 2, cy = 205, R = Math.min(140, w * 0.3);
      const ang = step === 0 ? 0 : step === 1 ? ease(p * 1.15) * 200 : step === 2 ? [0, 72, 144, 216, 288][Math.min(4, Math.floor(p * 5))] : 0; // gantry angle, degrees
      ellipse(ctx, cx, cy, R + 24, R + 24, '#2f343b', null, 14); // gantry ring path
      // couch, patient and tumour stay still
      rrect(ctx, cx - 74, cy + 30, 148, 8, 3, LN.steel, LN.shell); ellipse(ctx, cx, cy, 66, 32, BODY_LINE, 'rgba(214,170,140,.18)', 2);
      const rot = (a, r, off = 0) => { const q = a * Math.PI / 180; return [cx + r * Math.sin(q) + off * Math.cos(q), cy - r * Math.cos(q) + off * Math.sin(q)]; };
      const unit = (a, r, bw, bh, stroke, fill) => { const [x, y] = rot(a, r); ctx.save(); ctx.translate(x, y); ctx.rotate(a * Math.PI / 180); rrect(ctx, -bw / 2, -bh / 2, bw, bh, 4, stroke, fill); ctx.restore(); };
      const cone = (a, half, col) => { const s0 = rot(a, R - 6), b1 = rot(a + 180, R - 16, half), b2 = rot(a + 180, R - 16, -half); lnPoly(ctx, [s0, b1, b2], col); };
      if (step === 1) cone(ang + 90, 48, 'rgba(76,191,134,.20)');
      if (step === 2) { [0, 72, 144, 216, 288].slice(0, Math.floor(p * 5)).forEach((a) => cone(a, 14, 'rgba(255,214,0,.10)')); cone(ang, 14, 'rgba(255,214,0,.35)'); }
      if (step === 3) cone(ang, 26, 'rgba(255,214,0,.25)');
      unit(ang, R + 10, 58, 36, COL.photon, LN.shell); unit(ang + 180, R - 8, 76, 9, step === 3 ? COL.photon : LN.steel, LN.shell);
      unit(ang + 90, R + 8, 26, 22, LN.kv, LN.shell); unit(ang + 270, R - 8, 70, 9, LN.kv, LN.shell);
      const lb = (a, r, str, col) => { const [x, y] = rot(a, r); txt(ctx, str, x, y, col, 12, 'center', 600); };
      if (step === 0 || step === 3) { lb(0, R + 10, 'MV head', COL.photon); lb(180, R - 24, 'EPID (MV image)', step === 3 ? COL.photon : COL.muted); txt(ctx, 'kV tube', cx + R + 40, cy, LN.kv, 12, 'left', 600); txt(ctx, 'kV panel', cx - R - 40, cy, LN.kv, 12, 'right', 600); }
      if (step === 0) { const c = 'rgba(229,98,92,.8)'; lnLine(ctx, [[cx - R + 14, cy], [cx + R - 14, cy]], c, 1.5); lnLine(ctx, [[cx, cy - R + 36], [cx, cy + 30]], c, 1.5); txt(ctx, 'lasers', cx + 82, cy - 12, COL.p, 12, 'left'); }
      dot(ctx, cx, cy, 6, `rgb(${TUM})`);
      if (step === 1) txt(ctx, `kV imaging: gantry turned ${Math.round(ang)}°`, cx, 12, LN.kv, 13, 'center', 600);
      if (step === 2) txt(ctx, `gantry ${ang}°`, cx, 12, COL.photon, 13, 'center', 600);
      txt(ctx, ['The room lasers cross at the isocentre', 'Cone-beam CT: check the position before treatment', 'From every gantry angle the beam passes through the isocentre', 'The EPID takes an image with the treatment beam'][step], w / 2, h - 12, COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 7. Morning QA panels
  lnQa(host) {
    animCanvas(host, 330, (ctx, w, h, t) => {
      const [step, p] = lnSteps(t, 4, 4.5), pw = Math.min(330, (w - 30) / 2), x0 = w / 2 - pw - 6, ph = 138;
      const names = ['Lasers', 'Output', 'Distance and field size', 'Door interlock'], tol = ['within 2 mm (1.5 mm IMRT, 1 mm SRS/SBRT)', 'within 3% of baseline', 'within 2 mm (field size 1 mm SRS/SBRT)', 'beam must stop'];
      names.forEach((n, i) => {
        const x = x0 + (i % 2) * (pw + 12), y = 6 + Math.floor(i / 2) * (ph + 10), on = i === step, mx = x + pw / 2, my = y + 70;
        const done = i < step || (on && p > 0.7);
        ctx.globalAlpha = on ? 1 : 0.5; rrect(ctx, x, y, pw, ph, 8, on ? COL.photon : LN.line, '#15181c');
        txt(ctx, n, x + 12, y + 16, COL.text, 13, 'left', 700); txt(ctx, done ? '✓ pass' : 'check', x + pw - 12, y + 16, done ? COL.ok : COL.muted, 12, 'right', 700);
        const k = on ? ease(p * 1.6) : i < step ? 1 : 0;
        if (i === 0) { // laser lines settle on the isocentre mark
          lnLine(ctx, [[mx - 60, my], [mx + 60, my]], '#3a3f46'); lnLine(ctx, [[mx, my - 34], [mx, my + 34]], '#3a3f46'); ellipse(ctx, mx, my, 12, 12, COL.ok, null, 1.5, [3, 3]);
          const d = 18 * (1 - k) + 3; lnLine(ctx, [[mx - 60, my + d], [mx + 60, my + d]], COL.p, 2); lnLine(ctx, [[mx - d, my - 34], [mx - d, my + 34]], COL.p, 2);
        } else if (i === 1) { // output gauge from -5% to +5%
          const g = (v) => mx + (v / 5) * (pw * 0.36); ctx.fillStyle = 'rgba(76,191,134,.3)'; ctx.fillRect(g(-3), my - 10, g(3) - g(-3), 20); lnLine(ctx, [[g(-5), my], [g(5), my]], LN.line);
          [-3, 0, 3].forEach((v) => txt(ctx, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%', g(v), my + 24, COL.muted, 11));
          const v = 0.8 + 3 * (1 - k) * Math.sin(t * 7); lnPoly(ctx, [[g(v), my - 8], [g(v) - 7, my - 24], [g(v) + 7, my - 24]], COL.photon);
        } else if (i === 2) { // light field against the 10 x 10 cm template
          ctx.setLineDash([4, 3]); ctx.strokeStyle = COL.ok; ctx.strokeRect(mx - 30, my - 32, 60, 60); ctx.setLineDash([]);
          const d = 30 + 12 * (1 - k); ctx.fillStyle = 'rgba(255,214,0,.25)'; ctx.fillRect(mx - d, my - 2 - d, 2 * d, 2 * d); txt(ctx, '10 × 10 cm', mx + 52, my - 2, COL.muted, 12, 'left');
        } else { // door opens -> beam off
          const open = on && p > 0.35, a = on ? ease((p - 0.35) * 5) : i < step ? 1 : 0, off = open || i < step;
          ctx.strokeStyle = LN.steel; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx - 90, my + 28); ctx.lineTo(mx - 30, my + 28); ctx.moveTo(mx + 20, my + 28); ctx.lineTo(mx + 90, my + 28); ctx.stroke();
          ctx.strokeStyle = COL.amber; ctx.beginPath(); ctx.moveTo(mx - 30, my + 28); ctx.lineTo(mx - 30 + 50 * Math.cos(a * 1.2), my + 28 - 50 * Math.sin(a * 1.2)); ctx.stroke(); ctx.lineWidth = 1;
          dot(ctx, mx + 58, my - 14, 9, off ? '#3a3f46' : COL.p); txt(ctx, off ? 'BEAM OFF' : 'BEAM ON', mx + 58, my + 8, off ? COL.ok : COL.p, 12, 'center', 700);
        }
        txt(ctx, tol[i], mx, y + ph - 14, on ? COL.amber : COL.muted, 12); ctx.globalAlpha = 1;
      });
      txt(ctx, 'Daily checks before the first patient (AAPM TG-142 tolerances)', w / 2, h - 12, COL.text, 13, 'center', 600);
      return step;
    });
  },
});

const RT_LINAC = {
  key: 'L4', title: 'Level 4 - The linear accelerator (linac)', lessons: [
    {
      key: 'ln_machine', title: 'What is a linear accelerator?', anim: 'lnMachine',
      animCap: [
        'Side view. The <b>stand</b> is fixed to the floor. The <b>gantry</b> is the large arm that turns around the patient on a horizontal axis (orange dashed line).',
        'Inside the gantry, the <b>electron gun</b> injects electrons (blue) into the <b>accelerator structure</b>.',
        'In this higher-energy design a <b>bending magnet</b> turns the electron beam down into the <b>treatment head</b>, where it hits a target and makes X-rays (yellow).',
        'The <b>couch</b> moves the patient so that the tumour sits at the <b>isocentre</b> (red dot).',
      ],
      body: [
        'A <b>linear accelerator (linac)</b> uses high-frequency electromagnetic waves (microwaves) to accelerate electrons to high energy along a straight tube (Khan Ch 4, p 42). It is the standard machine for external beam radiotherapy and has largely replaced cobalt-60 units (Khan Ch 4, p 56).',
        'It can treat in two ways: with the <b>electron beam</b> itself for superficial tumours, or with <b>X-rays</b>, made when the electrons hit a target, for deep tumours (Khan Ch 4, p 42).',
        '<b>MV and MeV</b>: photon beams are named in MV because they contain a spectrum of energies. A 6 MV beam comes from electrons of about 6 MeV, and its average photon energy is about one-third of the maximum (Khan Ch 4, p 45). Electron beams are named in MeV.',
        'A typical dual-energy linac has one low and one high photon energy and several electron energies up to 18 or 20 MeV (Khan Ch 17, p 376).',
        'Unlike a cobalt-60 unit, a linac has no radioactive source. The treatment beam exists only while the machine is powered and the beam is on.',
      ],
      quiz: [
        ['What does a linac use to accelerate electrons?', ['Microwaves', 'A radioactive source', 'Ultrasound', 'A 6-million-volt battery'], 0],
        ['Which linac beam is used for a superficial tumour?', ['The electron beam', 'The highest-energy photon beam', 'A gamma beam', 'A neutron beam'], 0],
        ['The average photon energy of a 6 MV beam is about:', ['2 MeV', '6 MeV', '12 MeV', '60 keV'], 0],
      ],
    },
    {
      key: 'ln_power', title: 'From mains power to microwaves', anim: 'lnBlocks',
      animCap: [
        'The <b>power supply</b> feeds DC power to the <b>modulator</b>.',
        'The modulator sends high-voltage pulses to the <b>electron gun</b> and to the <b>magnetron or klystron</b> at the same time.',
        'The magnetron or klystron produces pulsed microwaves (purple), which reach the accelerator structure through the <b>waveguide</b>.',
        'Electrons (blue) are injected at the right moment. In the timing strip all the pulses line up, so the X-ray beam is also pulsed.',
      ],
      body: [
        '<b>Modulator</b>: contains the pulse-forming network (PFN) and a switch tube, the hydrogen thyratron. It makes flat-topped high-voltage pulses a few microseconds long (Khan Ch 4, p 43).',
        '<b>Magnetron</b>: a high-power oscillator that <b>generates</b> microwaves of about 3,000 MHz. It typically gives about 2 MW peak power for low-energy linacs of 6 MV or less (Khan Ch 4, p 44-45).',
        '<b>Klystron</b>: a microwave <b>amplifier</b>. It needs a low-power microwave oscillator to drive it. It costs more but lasts longer, gives higher power, and is preferred as the beam energy approaches 20 MeV or more (Khan Ch 4, p 43, 45).',
        '<b>Pulsed beam</b>: each pulse lasts about 5 µs and the next comes about 5 ms later, so the beam is on for only about 1/1000 of the time (Khan Ch 4, Fig 4.6, p 43; the 1/1000 is calculated from these values).',
        '<b>Supporting parts</b>: a <b>circulator</b> stops reflected microwaves from returning to the magnetron or klystron, and the <b>automatic frequency control (AFC)</b> keeps the microwave frequency matched to the structure (parts listed in Khan Ch 4, p 56). A fault in any part of this chain can stop the beam.',
      ],
      quiz: [
        ['What is the difference between a magnetron and a klystron?', ['A magnetron generates microwaves; a klystron amplifies them', 'A magnetron makes X-rays; a klystron makes electrons', 'A klystron is a magnet; a magnetron is a pump', 'There is no difference'], 0],
        ['Which part sends the high-voltage pulses to the gun and the microwave source?', ['The modulator', 'The flattening filter', 'The couch', 'The multileaf collimator'], 0],
        ['What does the circulator do?', ['Stops reflected microwaves from reaching the microwave source', 'Cools the target', 'Turns the gantry', 'Measures the dose'], 0],
      ],
    },
    {
      key: 'ln_accel', title: 'Accelerating and bending the electrons', anim: 'lnWave',
      animCap: [
        'The gun injects a bunch of electrons (blue) at about 50 keV.',
        'The bunch stays near the crest of the microwave (purple), gains energy in every cavity, and the energy bar fills up.',
        'In low-energy linacs the tube is short, so the electrons go <b>straight</b> to the target.',
        'In higher-energy linacs the tube is long and lies along the gantry. A <b>bending magnet</b> turns the beam towards the patient; a 270° bend is shown.',
      ],
      body: [
        'The <b>accelerator structure</b> is a copper tube divided by copper discs into cavities, under high vacuum. Electrons enter at about 50 keV and gain energy from the electric field of the microwaves, like a surf rider on a wave (Khan Ch 4, p 43-44).',
        '<b>Travelling-wave</b> structures need a terminating ("dummy") load that absorbs the leftover power at the end. <b>Standing-wave</b> structures reflect the wave at both ends and use side coupling cavities; they are more efficient but cost more and need a circulator (Khan Ch 4, p 42).',
        'The electrons leave as a <b>pencil beam about 3 mm wide</b> (Khan Ch 4, p 44).',
        '<b>Straight or bent</b>: linacs up to 6 MV can be short enough to point the tube straight at the patient. Higher-energy tubes are too long, so they lie horizontally or at an angle and the beam is bent, usually by about <b>90° or 270°</b>, using bending magnets and focusing coils (Khan Ch 4, p 44).',
      ],
      quiz: [
        ['Why do higher-energy linacs need a bending magnet?', ['The accelerator tube is too long to point straight at the patient', 'To produce the microwaves', 'To shape the field to the tumour', 'To cool the electrons'], 0],
        ['Electrons enter the accelerator structure with an energy of about:', ['50 keV', '6 MeV', '20 MeV', '1 eV'], 0],
        ['Which design needs a terminating (dummy) load?', ['Travelling wave', 'Standing wave', 'Both always', 'Neither'], 0],
      ],
    },
    {
      key: 'ln_head', title: 'Inside the treatment head', anim: 'lnHead',
      animCap: [
        '<b>Photon mode.</b> Electrons hit the tungsten <b>target</b>. The X-rays go mostly forward, so the intensity is peaked in the middle. The <b>primary collimator</b> limits the beam.',
        'The <b>flattening filter</b>, thickest in the middle, makes the intensity uniform across the field.',
        'The <b>monitor ion chambers</b> measure the beam and count monitor units (MU).',
        'The <b>jaws</b> and the <b>multileaf collimator</b> give the field its final shape.',
        '<b>Electron mode.</b> The target and filter move out, a <b>scattering foil</b> spreads the electron beam, and an <b>applicator</b> collimates it close to the skin.',
      ],
      body: [
        '<b>Target</b>: water-cooled, high-Z material such as tungsten, thick enough to stop the electrons. They produce bremsstrahlung X-rays (Khan Ch 4, p 45). The focal spot is about 2 to 3 mm (Khan Ch 4, p 56).',
        '<b>Flattening filter</b>: a cone-shaped filter, usually lead (Khan Ch 4, p 46). It can keep the beam within ±3% of the central value at 10 cm depth, over the central 80% of the field (Khan Ch 11, p 175).',
        '<b>Flattening-filter-free (FFF) beams</b>: without the filter the dose rate rises by a factor of two or more, so treatment is faster. The profile is peaked, which is acceptable for small fields and IMRT (Khan Ch 11, p 175).',
        '<b>Monitor chambers</b> check dose rate, total dose and field symmetry (Khan Ch 4, p 46). They are commonly calibrated so that <b>1 MU gives 1 cGy</b> at the depth of maximum dose for a 10 × 10 cm field at the reference distance (Khan Ch 9, p 128).',
        '<b>Electron mode</b>: the scattering foil is thin so that few X-rays are made, but a small X-ray contamination always remains (Khan Ch 4, p 45). Electrons scatter in air, so the applicator ends about 5 cm from the skin. It is interlocked with the selected mode and energy (Khan Ch 4, p 47, 56).',
        '<b>Shielding</b>: the head is a thick shell of lead, tungsten or lead-tungsten alloy that limits leakage (Khan Ch 4, p 46).',
      ],
      quiz: [
        ['What is the job of the flattening filter?', ['To make the X-ray intensity uniform across the field', 'To raise the maximum photon energy', 'To shape the field to the tumour', 'To cool the target'], 0],
        ['Which part is moved into the beam in electron mode?', ['The scattering foil', 'The X-ray target', 'The flattening filter', 'The EPID'], 0],
        ['What do the monitor chambers measure?', ['The dose delivered, in monitor units', 'The patient position', 'The microwave frequency', 'The room temperature'], 0],
      ],
    },
    {
      key: 'ln_mlc', title: 'Shaping the beam: jaws and MLC', anim: 'lnMlc',
      animCap: [
        'The four <b>jaws</b> close to a rectangle around the target (red). Normal tissue in the corners is still in the field.',
        'The <b>MLC leaves</b> (grey) slide in from both sides and follow the outline of the target. (The side jaws are not drawn here, so that the leaves can be seen.)',
        'The orange line shows the small steps that the leaves make along the edge.',
        'For <b>IMRT</b> the leaves move while the beam is on. Areas that stay open for longer receive more radiation.',
      ],
      body: [
        '<b>Jaws</b>: two pairs of lead or tungsten blocks that make a rectangular field up to about 40 × 40 cm at 100 cm from the source (Khan Ch 4, p 47). About 1% of the primary beam passes through them (Khan Ch 13, p 237).',
        '<b>Multileaf collimator (MLC)</b>: typically 60 to 80 pairs of tungsten-alloy leaves, each 1 cm wide or less at the isocentre and 6 to 7.5 cm thick, moved independently by motors (Khan Ch 13, p 237).',
        '<b>Leakage</b>: less than 2% passes through a leaf and usually less than 3% between leaves, so the jaws are used as a backup outside the MLC opening (Khan Ch 13, p 237).',
        '<b>Leaf steps</b>: the match to the target depends on leaf width, target shape and collimator angle. The best angle is usually the one where the leaves travel along the narrowest width of the target (Khan Ch 13, p 238). The MLC penumbra is wider than that of the jaws, which matters for small fields and near critical organs (Khan Ch 13, p 238-239).',
        '<b>Light field</b>: a lamp and mirror in the head project the field onto the skin. The light field must match the radiation field, so it is checked often (Khan Ch 4, p 47).',
        'The MLC made 3D conformal radiotherapy and <b>IMRT</b> practical, because field shaping and intensity modulation are automatic (Khan Ch 13, p 239).',
      ],
      quiz: [
        ['What can an MLC do that the jaws alone cannot?', ['Make an irregular field that follows the target', 'Change electrons into photons', 'Make the beam penetrate deeper', 'Measure monitor units'], 0],
        ['Primary beam transmission through an MLC leaf is typically:', ['Less than 2%', 'About 10%', 'About 25%', 'Exactly 0%'], 0],
        ['What does the light field show?', ['Where the radiation field will fall on the skin', 'The dose at the tumour', 'The position of the bending magnet', 'The beam energy'], 0],
      ],
    },
    {
      key: 'ln_iso', title: 'Isocentre, gantry rotation and imaging', anim: 'lnIso',
      animCap: [
        'Front view. The room <b>lasers</b> cross at the <b>isocentre</b>, and the patient is set up to them.',
        'The <b>kV tube and panel</b> (green), mounted at 90° to the treatment beam, turn around the patient to make a <b>cone-beam CT</b>.',
        'The gantry stops at several angles. Every beam passes through the isocentre, so the dose adds up in the tumour.',
        'The <b>EPID</b> opposite the treatment head takes an image with the MV beam itself.',
      ],
      body: [
        '<b>Isocentre</b>: the point where the collimator axis crosses the axis of gantry rotation (Khan Ch 4, p 47). The gantry, collimator and couch all turn around it. On most linacs it is 100 cm from the source.',
        '<b>Why it matters</b>: once the tumour is at the isocentre, the gantry can move to any angle without moving the patient. This is the basis of multi-field, arc and VMAT treatments.',
        '<b>EPID</b> (electronic portal imaging device): a flat amorphous-silicon panel that images the patient with the treatment beam (Khan Ch 12, p 208-209).',
        '<b>kV cone-beam CT</b>: a conventional X-ray tube and flat panel at 90° to the treatment beam. A rotation of 180° or more gives a 3D image with good contrast in treatment-room coordinates (Khan Ch 12, p 209-210).',
        'Images are compared with the planning CT, and the couch is moved to correct the position before treatment. This is <b>image-guided radiotherapy (IGRT)</b> (Khan Ch 25). It is needed most for highly conformal plans, where a small shift can miss the target.',
      ],
      quiz: [
        ['What is the isocentre?', ['The point where the gantry and collimator rotation axes cross', 'The centre of the electron gun', 'The point where the beam enters the skin', 'The centre of the couch top'], 0],
        ['A kV cone-beam CT on a linac is made with:', ['A separate X-ray tube and flat panel at 90° to the treatment beam', 'The electron applicator', 'The room lasers', 'A radioactive source'], 0],
        ['An EPID image is made with:', ['The MV treatment beam', 'Ultrasound', 'The light field', 'Microwaves'], 0],
      ],
    },
    {
      key: 'ln_qa', title: 'Daily checks and safety', anim: 'lnQa',
      animCap: [
        '<b>Lasers</b>: the red lines must cross at the isocentre mark.',
        '<b>Output</b>: the measured dose must stay inside the green band, within 3% of baseline.',
        '<b>Distance indicator and field size</b>: the light field must match the set size.',
        '<b>Door interlock</b>: when the door opens, the beam must stop at once.',
      ],
      body: [
        'A linac is checked <b>daily, monthly and yearly</b>. The usual reference is the AAPM Task Group 142 report, reprinted in Khan Table 17.8 (Khan Ch 17, p 396-398).',
        '<b>Daily</b>: X-ray output within 3%; lasers within 2 mm (1.5 mm for IMRT, 1 mm for SRS/SBRT); distance indicator within 2 mm; collimator size within 2 mm (1 mm for SRS/SBRT); door interlock, audiovisual monitors and beam-on light working (Khan Table 17.8A, p 396).',
        '<b>Monthly</b>: X-ray and electron output within 2%, light and radiation field agreement within 2 mm or 1% on a side, gantry and collimator angles within 1° (Khan Table 17.8B, p 396).',
        '<b>Yearly</b>: full output calibration (TG-51) within 1%, and the radiation and mechanical isocentres within 2 mm of baseline, or 1 mm for SRS/SBRT (Khan Table 17.8C, p 397).',
        '<b>If a check is out of tolerance</b>: do not treat. Tell the medical physicist, who decides when the machine can be used again. Repairs to the high-voltage and microwave parts are for authorised engineers only, because the modulator can hold a dangerous charge after it is switched off.',
        '<b>Neutrons</b>: beams above 10 MV produce some neutrons, which affects the design of the room and the door (Khan Ch 5, p 74; Ch 16, p 358).',
      ],
      quiz: [
        ['The daily X-ray output check should be within:', ['3%', '10%', '15%', '0.01%'], 0],
        ['The door is opened during beam-on. What must happen?', ['The interlock stops the beam', 'The beam continues at half dose', 'The couch moves out', 'Only an alarm sounds'], 0],
        ['The morning output check reads 6% high. What do you do?', ['Do not treat, and call the medical physicist', 'Treat with fewer fractions', 'Ignore it until the monthly check', 'Reduce the field size'], 0],
      ],
    },
  ],
};
RT_LEVELS.push(RT_LINAC);
RT_SOURCES.push(...LN_SOURCES);
