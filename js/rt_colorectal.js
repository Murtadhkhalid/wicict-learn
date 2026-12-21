// wiciCT Learn - Radiotherapy Level 3: contouring for colon and rectal cancer.
// Loaded after rt_anim2.js; uses animCanvas, txt, dot, COL, ease (rt_physics.js) and ellipse, rrect, BODY, BODY_LINE, TUM, OARC (rt_anim2.js).
// Physics/ICRU parts cite Khan 5th ed. (2014) by chapter and printed page. Khan has no contouring anatomy, so the
// clinical delineation content follows the published consensus atlases listed in CR_SOURCES.
// Content must be reviewed by a radiation oncologist before teaching use.
'use strict';

const CR_SOURCES = [
  ['Valentini V et al. International consensus guidelines on Clinical Target Volume delineation in rectal cancer. Radiother Oncol 2016;120:195-201', 'https://pubmed.ncbi.nlm.nih.gov/27528121/'],
  ['Myerson RJ et al. Elective clinical target volumes for conformal therapy in anorectal cancer: an RTOG consensus panel contouring atlas. Int J Radiat Oncol Biol Phys 2009;74:824-830', 'https://pubmed.ncbi.nlm.nih.gov/19117696/'],
  ['Gay HA et al. Pelvic normal tissue contouring guidelines for radiation therapy: an RTOG consensus panel atlas. Int J Radiat Oncol Biol Phys 2012;83:e353-e362', 'https://pubmed.ncbi.nlm.nih.gov/22483697/'],
  ['Kavanagh BD et al. Radiation dose-volume effects in the stomach and small bowel (QUANTEC). Int J Radiat Oncol Biol Phys 2010;76(3 Suppl):S101-S107', 'https://pubmed.ncbi.nlm.nih.gov/20171503/'],
];
const KHAN_CR = 'Khan 5th ed.';

// ---------- small drawing helpers for this level
function crPath(ctx, pts, upto) { // draw a polyline up to fraction upto (0..1) of its points
  const n = Math.max(2, Math.round(pts.length * upto));
  ctx.beginPath(); for (let i = 0; i < Math.min(n, pts.length); i++) { const [x, y] = pts[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
}
function crBlob(ctx, cx, cy, rx, ry, wob, ph, stroke, fill, lw = 2, dash) { // irregular closed outline
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2, r = 1 + wob * Math.sin(a * 3 + ph) + wob * 0.6 * Math.sin(a * 5 - ph);
    const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.setLineDash(dash || []); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; }
}
const CR = { ctv: '#4cbf86', ptv: '#4b93d6', bowel: '#e3a33d', bone: '#c9c2b4', vesA: '#d0605a', vesV: '#5b7fd0', fascia: '#b28ad8', mri: '#8fa3b8' };

// ---------- the axial pelvis drawing shared by lessons 3 and 5 (patient right on screen left, anterior up)
function crAxialBase(ctx, cx, cy, s) {
  ellipse(ctx, cx, cy, 175 * s, 105 * s, BODY_LINE, BODY); // body
  // sacrum (posterior) and femoral heads (lateral)
  ctx.beginPath(); ctx.ellipse(cx, cy + 90 * s, 52 * s, 22 * s, 0, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(201,194,180,.35)'; ctx.fill(); ctx.strokeStyle = CR.bone; ctx.stroke();
  txt(ctx, 'sacrum', cx, cy + 82 * s, CR.bone, 10);
  [-1, 1].forEach((k) => { ellipse(ctx, cx + k * 128 * s, cy + 5 * s, 24 * s, 24 * s, CR.bone, 'rgba(201,194,180,.3)'); });
  txt(ctx, 'femoral head', cx - 128 * s, cy + 40 * s, CR.bone, 10);
  // bladder (anterior), rectum (centre-posterior)
  ellipse(ctx, cx, cy - 52 * s, 46 * s, 30 * s, '#d9c96a', 'rgba(217,201,106,.15)');
  txt(ctx, 'bladder', cx, cy - 52 * s, '#d9c96a', 10);
  ellipse(ctx, cx, cy + 22 * s, 20 * s, 18 * s, '#a58f7a', 'rgba(165,143,122,.35)', 2);
  // internal iliac (posterolateral) and obturator (anterolateral, at the pelvic side wall) vessels
  [-1, 1].forEach((k) => {
    dot(ctx, cx + k * 70 * s, cy + 48 * s, 4.5 * s, CR.vesA); dot(ctx, cx + k * 78 * s, cy + 54 * s, 5 * s, CR.vesV);
    dot(ctx, cx + k * 96 * s, cy - 12 * s, 3.5 * s, CR.vesA); dot(ctx, cx + k * 99 * s, cy - 4 * s, 4 * s, CR.vesV);
  });
}
function crRectumTumour(ctx, cx, cy, s, t) {
  ctx.beginPath(); ctx.arc(cx, cy + 22 * s, 20 * s, Math.PI * 0.55, Math.PI * 1.55); ctx.lineWidth = 9 * s;
  ctx.strokeStyle = `rgba(${TUM},${0.75 + 0.2 * Math.sin(t * 3)})`; ctx.stroke(); ctx.lineWidth = 1;
}
// mesorectum outline (inside the mesorectal fascia) and lateral node compartments
function crMeso(ctx, cx, cy, s, stroke, fill, dash) { crBlob(ctx, cx, cy + 28 * s, 44 * s, 36 * s, 0.04, 0.6, stroke, fill, 2, dash); }
function crLateral(ctx, cx, cy, s, k, stroke, fill) {
  ctx.beginPath();
  ctx.moveTo(cx + k * 46 * s, cy + 46 * s); ctx.lineTo(cx + k * 60 * s, cy - 4 * s); ctx.lineTo(cx + k * 86 * s, cy - 26 * s); ctx.lineTo(cx + k * 104 * s, cy - 16 * s);
  ctx.lineTo(cx + k * 100 * s, cy + 40 * s); ctx.lineTo(cx + k * 86 * s, cy + 68 * s); ctx.lineTo(cx + k * 54 * s, cy + 70 * s); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1; }
}
function crPresacral(ctx, cx, cy, s, stroke, fill) {
  ctx.beginPath(); ctx.moveTo(cx - 36 * s, cy + 58 * s); ctx.quadraticCurveTo(cx, cy + 70 * s, cx + 36 * s, cy + 58 * s);
  ctx.lineTo(cx + 46 * s, cy + 76 * s); ctx.quadraticCurveTo(cx, cy + 58 * s, cx - 46 * s, cy + 76 * s); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1; }
}


// PTV: draw the CTV pieces grown by margin m on an offscreen canvas, then paint it as a blue band behind nothing else
function crPtvHalo(ctx, cx, cy, s, m) {
  const c = ctx.canvas, off = crPtvHalo.c || (crPtvHalo.c = document.createElement('canvas'));
  if (off.width !== c.width || off.height !== c.height) { off.width = c.width; off.height = c.height; }
  const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); o.setTransform(ctx.getTransform());
  o.lineJoin = 'round'; o.lineWidth = 2 * m + 0.01;
  const paint = () => { o.fillStyle = '#4b93d6'; o.strokeStyle = '#4b93d6'; o.fill(); o.stroke(); };
  o.beginPath(); o.ellipse(cx, cy + 28 * s, 44 * s * 1.04, 36 * s * 1.04, 0, 0, Math.PI * 2); paint();
  [-1, 1].forEach((k) => { crLateral(o, cx, cy, s, k, null, null); paint(); });
  crPresacral(o, cx, cy, s, null, null); paint();
  // inner cut-out keeps only the margin band, so the CTV stays visible
  o.globalCompositeOperation = 'destination-out'; o.lineWidth = 0.01;
  o.beginPath(); o.ellipse(cx, cy + 28 * s, 44 * s * 1.04, 36 * s * 1.04, 0, 0, Math.PI * 2); o.fill();
  [-1, 1].forEach((k) => { crLateral(o, cx, cy, s, k, null, null); o.fill(); }); crPresacral(o, cx, cy, s, null, null); o.fill();
  o.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.35; ctx.drawImage(off, 0, 0); ctx.restore();
}

Object.assign(ANIM, {
  // 1. Large bowel frame: mobile colon vs fixed rectum in its mesorectum
  crBowel(host) {
    animCanvas(host, 320, (ctx, w, h, t) => {
      t = Math.max(0, t); // the first frame time can be slightly before t0
      const T = 14, p = (t % T) / T, step = Math.min(3, Math.floor(p * 4)), q = ease((p * 4) % 1 * 1.4);
      const cx = w / 2, sc = Math.min(1, w / 620), X = (u) => cx + u * 230 * sc, Y = (v) => 22 + v * 260;
      const wob = (i) => (step >= 1 ? Math.sin(t * 2 + i * 0.4) * 4 : 0);
      // colon centre-line: caecum (patient right = screen left) -> ascending -> transverse -> descending -> sigmoid
      const colon = [];
      for (let i = 0; i <= 20; i++) colon.push([X(-0.82), Y(0.78 - i * 0.026)]);                      // ascending
      for (let i = 0; i <= 30; i++) colon.push([X(-0.82 + i * 0.055), Y(0.26 - 0.08 * Math.sin(i / 30 * Math.PI)) ]); // transverse (sags)
      for (let i = 0; i <= 20; i++) colon.push([X(0.83), Y(0.24 + i * 0.024)]);                       // descending
      for (let i = 0; i <= 24; i++) { const a = i / 24; colon.push([X(0.83 - a * 0.83 + 0.25 * Math.sin(a * Math.PI)), Y(0.72 + 0.08 * a + 0.1 * Math.sin(a * Math.PI))]); } // sigmoid loop
      const pts = colon.map(([x, y], i) => [x + wob(i), y + wob(i + 7) * 0.6]);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      crPath(ctx, pts, step === 0 ? q : 1); ctx.strokeStyle = 'rgba(165,143,122,.85)'; ctx.lineWidth = 16 * sc; ctx.stroke();
      ctx.lineWidth = 1;
      // rectum: fixed, in the pelvis, wrapped in mesorectal fat and fascia
      const rTop = Y(0.80), rBot = Y(1.0), rx = X(0);
      if (step >= 2) { ctx.beginPath(); ctx.ellipse(rx, (rTop + rBot) / 2 + 4, 26 * sc, (rBot - rTop) / 2 + 8, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(227,163,61,.18)'; ctx.fill(); ctx.setLineDash([5, 4]); ctx.strokeStyle = CR.fascia; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; }
      ctx.beginPath(); ctx.moveTo(rx, rTop); ctx.lineTo(rx, rBot); ctx.strokeStyle = step >= 2 ? `rgb(${TUM})` : 'rgba(165,143,122,.85)'; ctx.lineWidth = 16 * sc; ctx.stroke(); ctx.lineWidth = 1; ctx.lineCap = 'butt';
      // labels
      txt(ctx, 'R', 16, 16, COL.muted, 12, 'left', 700); txt(ctx, 'L', w - 16, 16, COL.muted, 12, 'right', 700);
      txt(ctx, 'caecum', X(-0.82), Y(0.85), COL.muted, 11); txt(ctx, 'ascending', X(-0.82) - 14, Y(0.52), COL.muted, 11, 'right');
      txt(ctx, 'transverse colon', X(0), Y(0.36), COL.muted, 11); txt(ctx, 'descending', X(0.83) + 14, Y(0.48), COL.muted, 11, 'left');
      txt(ctx, 'sigmoid', X(0.42), Y(0.66), COL.muted, 11);
      if (step >= 1) txt(ctx, 'colon on a mesentery moves with breathing, peristalsis and filling', cx, Y(0.06), COL.amber, 12, 'center', 600);
      if (step >= 2) { txt(ctx, 'rectum', rx - 34 * sc, (rTop + rBot) / 2 - 8, `rgb(${TUM})`, 12, 'right', 700); txt(ctx, 'in mesorectal fat + fascia', rx - 34 * sc, (rTop + rBot) / 2 + 8, CR.fascia, 11, 'right'); }
      if (step >= 3) txt(ctx, 'Rectal cancer: radiotherapy often used  ·  Colon cancer: selected cases only', cx, h - 12, COL.text, 12, 'center', 600);
      return step;
    });
  },
  // 2. Simulation: full bladder pushes small bowel up; MRI fused to the planning CT (sagittal sketch)
  crSim(host) {
    animCanvas(host, 320, (ctx, w, h, t) => {
      t = Math.max(0, t); // the first frame time can be slightly before t0
      const T = 13, p = (t % T) / T, step = Math.min(3, Math.floor(p * 4)), q = ease((p * 4) % 1 * 1.5);
      const sc = Math.min(1, w / 600), ox = w / 2 - 250 * sc, oy = 30, X = (u) => ox + u * sc, Y = (v) => oy + v * sc * 0.95;
      // sagittal body outline: anterior = left, posterior = right, head up
      ctx.beginPath(); ctx.moveTo(X(120), Y(0)); ctx.quadraticCurveTo(X(90), Y(150), X(150), Y(270)); ctx.lineTo(X(370), Y(270)); ctx.quadraticCurveTo(X(400), Y(140), X(380), Y(0)); ctx.closePath();
      ctx.fillStyle = BODY; ctx.fill(); ctx.strokeStyle = BODY_LINE; ctx.stroke();
      txt(ctx, 'anterior', X(70), Y(14), COL.muted, 11); txt(ctx, 'posterior', X(430), Y(14), COL.muted, 11);
      // sacrum curve
      ctx.beginPath(); ctx.moveTo(X(330), Y(40)); ctx.quadraticCurveTo(X(370), Y(150), X(320), Y(240)); ctx.lineWidth = 9 * sc; ctx.strokeStyle = 'rgba(201,194,180,.6)'; ctx.stroke(); ctx.lineWidth = 1;
      txt(ctx, 'sacrum', X(380), Y(150), CR.bone, 11, 'left');
      // rectum with tumour
      ctx.beginPath(); ctx.moveTo(X(290), Y(90)); ctx.quadraticCurveTo(X(315), Y(170), X(270), Y(255)); ctx.lineWidth = 14 * sc; ctx.strokeStyle = 'rgba(165,143,122,.8)'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(300), Y(165)); ctx.quadraticCurveTo(X(305), Y(195), X(290), Y(220)); ctx.strokeStyle = `rgb(${TUM})`; ctx.stroke(); ctx.lineWidth = 1;
      // bladder fills during step 1
      const fill = step === 0 ? 0.25 : step === 1 ? 0.25 + 0.75 * q : 1;
      ellipse(ctx, X(185), Y(225 - 40 * fill), (30 + 40 * fill) * sc, (18 + 32 * fill) * sc, '#d9c96a', 'rgba(217,201,106,.2)', 1.5);
      txt(ctx, 'bladder', X(185), Y(225 - 40 * fill), '#d9c96a', 11);
      // small bowel loops: low in the pelvis when the bladder is empty, pushed up when full
      const lift = fill * 115;
      for (let i = 0; i < 9; i++) { const bx = X(150 + (i % 3) * 45 + Math.sin(t + i) * 3), by = Y(70 + Math.floor(i / 3) * 34 + 60 - lift + Math.cos(t * 1.3 + i) * 3); ellipse(ctx, bx, by, 15 * sc, 11 * sc, CR.bowel, 'rgba(227,163,61,.12)'); }
      txt(ctx, 'small bowel', X(105), Y(60 + 60 - lift), CR.bowel, 11, 'right');
      // treatment field (pelvis)
      ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(255,214,0,.7)'; ctx.strokeRect(X(165), Y(130), 175 * sc, 135 * sc * 0.95); ctx.setLineDash([]);
      if (step >= 2) { // MRI fusion overlay slides in
        const a = step === 2 ? q : 1; ctx.globalAlpha = 0.5 * a;
        ctx.fillStyle = 'rgba(143,163,184,.25)'; ctx.fillRect(X(220 + (1 - a) * 160), Y(140), 120 * sc, 110 * sc);
        ctx.strokeStyle = CR.mri; for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(X(220 + (1 - a) * 160) + k * 30 * sc, Y(140)); ctx.lineTo(X(220 + (1 - a) * 160) + k * 30 * sc, Y(140) + 110 * sc); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      if (step >= 3) { dot(ctx, X(262), Y(262), 4, '#fff'); txt(ctx, 'anal marker', X(250), Y(262), '#fff', 11, 'right'); }
      const lab = [['Yellow dashed box = pelvic treatment field. Empty bladder: bowel in the field', COL.photon], ['Full bladder pushes the small bowel up, out of the field', '#d9c96a'], ['MRI (T2) fused to the planning CT', CR.mri], ['Anal marker shows the anal verge', '#fff']][step];
      txt(ctx, lab[0], w / 2, h - 10, lab[1], 13, 'center', 600);
      return step;
    });
  },
  // 3. Axial pelvis: GTV, mesorectum, presacral space, lateral nodes = standard rectal CTV
  crAxial(host) {
    animCanvas(host, 320, (ctx, w, h, t) => {
      t = Math.max(0, t); // the first frame time can be slightly before t0
      const T = 15, p = (t % T) / T, step = Math.min(4, Math.floor(p * 5)), s = Math.min(1.25, w / 420), cx = w / 2, cy = 150;
      crAxialBase(ctx, cx, cy, s);
      if (step >= 4) [-1, 1].forEach((k) => crLateral(ctx, cx, cy, s, k, CR.ctv, 'rgba(76,191,134,.18)'));
      if (step >= 3) crPresacral(ctx, cx, cy, s, CR.ctv, 'rgba(76,191,134,.25)');
      if (step >= 2) crMeso(ctx, cx, cy, s, CR.ctv, 'rgba(76,191,134,.18)');
      if (step >= 0) crMeso(ctx, cx, cy, s, CR.fascia, null, [5, 4]);
      if (step >= 1) crRectumTumour(ctx, cx, cy, s, t);
      txt(ctx, 'R', 16, 16, COL.muted, 12, 'left', 700); txt(ctx, 'L', w - 16, 16, COL.muted, 12, 'right', 700); txt(ctx, 'anterior', cx, 14, COL.muted, 11);
      const lab = [['mesorectal fascia (dashed) around the rectum', CR.fascia], ['GTV: thick tumour wall', `rgb(${TUM})`], ['CTV: whole mesorectum out to its fascia', CR.ctv], ['+ presacral space in front of the sacrum', CR.ctv], ['+ lateral nodes: internal iliac and obturator', CR.ctv]][step];
      txt(ctx, lab[0], cx, h - 14, lab[1], 13, 'center', 600);
      if (step >= 4) { txt(ctx, 'obturator', cx + 116 * s, cy - 24 * s, CR.ctv, 10, 'left'); txt(ctx, 'internal iliac', cx + 100 * s, cy + 70 * s, CR.ctv, 10, 'left'); }
      return step;
    });
  },
  // 4. Sagittal: cranial and caudal limits, and the subsites added for selected tumours
  crSag(host) {
    animCanvas(host, 360, (ctx, w, h, t) => {
      t = Math.max(0, t); // the first frame time can be slightly before t0
      const T = 15, p = (t % T) / T, step = Math.min(4, Math.floor(p * 5)), sc = Math.min(1, w / 560), ox = w / 2 - 230 * sc, oy = 18;
      const X = (u) => ox + u * sc, Y = (v) => oy + v * sc;
      ctx.beginPath(); ctx.moveTo(X(110), Y(0)); ctx.quadraticCurveTo(X(80), Y(170), X(140), Y(300)); ctx.lineTo(X(400), Y(300)); ctx.quadraticCurveTo(X(430), Y(150), X(410), Y(0)); ctx.closePath();
      ctx.fillStyle = BODY; ctx.fill(); ctx.strokeStyle = BODY_LINE; ctx.stroke();
      // lumbar spine + sacrum
      for (let k = 0; k < 3; k++) rrect(ctx, X(330), Y(8 + k * 26), 40 * sc, 20 * sc, 3, CR.bone, 'rgba(201,194,180,.3)');
      ctx.beginPath(); ctx.moveTo(X(340), Y(88)); ctx.quadraticCurveTo(X(390), Y(180), X(340), Y(262)); ctx.lineWidth = 11 * sc; ctx.strokeStyle = 'rgba(201,194,180,.55)'; ctx.stroke(); ctx.lineWidth = 1;
      txt(ctx, 'L5', X(392), Y(70), CR.bone, 10, 'left'); txt(ctx, 'sacrum', X(392), Y(170), CR.bone, 11, 'left');
      // bladder/prostate anterior, pelvic floor, anal canal
      ellipse(ctx, X(190), Y(200), 42 * sc, 32 * sc, '#d9c96a', 'rgba(217,201,106,.15)'); txt(ctx, 'bladder', X(190), Y(200), '#d9c96a', 10);
      ellipse(ctx, X(225), Y(245), 16 * sc, 13 * sc, '#c3a0d8', 'rgba(195,160,216,.2)'); txt(ctx, 'prostate / vagina', X(204), Y(262), '#c3a0d8', 10, 'right');
      ctx.beginPath(); ctx.moveTo(X(250), Y(268)); ctx.lineTo(X(330), Y(250)); ctx.lineWidth = 3; ctx.strokeStyle = '#9a6a6a'; ctx.stroke(); ctx.lineWidth = 1;
      txt(ctx, 'levator ani (pelvic floor)', X(345), Y(278), '#c08a8a', 10, 'left');
      // rectum and anal canal
      ctx.beginPath(); ctx.moveTo(X(300), Y(105)); ctx.quadraticCurveTo(X(330), Y(190), X(285), Y(262)); ctx.lineTo(X(270), Y(298)); ctx.lineWidth = 13 * sc; ctx.strokeStyle = 'rgba(165,143,122,.85)'; ctx.stroke(); ctx.lineWidth = 1;
      txt(ctx, 'anal verge', X(262), Y(296), COL.muted, 10, 'right');
      // CTV: mesorectum + presacral + internal iliac, from the common iliac bifurcation to the pelvic floor
      const top = step >= 2 ? Y(88) : Y(130), bot = Y(262);
      if (step >= 1) {
        const grow = step === 1 ? ease((p * 5) % 1 * 1.5) : 1, b = Y(180) + (bot - Y(180)) * grow;
        ctx.beginPath(); ctx.moveTo(X(282), top); ctx.quadraticCurveTo(X(300), (top + b) / 2, X(258), b); ctx.lineTo(X(318), b); ctx.quadraticCurveTo(X(372), (top + b) / 2, X(338), top); ctx.closePath();
        ctx.fillStyle = 'rgba(76,191,134,.18)'; ctx.fill(); ctx.strokeStyle = CR.ctv; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      }
      if (step >= 3) { // external iliac nodes when the tumour invades anterior organs
        crBlob(ctx, X(200), Y(140), 34 * sc, 50 * sc, 0.05, 1, CR.ctv, 'rgba(76,191,134,.12)', 2, [6, 4]); txt(ctx, 'external iliac', X(160), Y(96), CR.ctv, 11, 'right', 600);
      }
      if (step >= 4) { // ischiorectal fossa / sphincter / inguinal for very low tumours
        crBlob(ctx, X(290), Y(285), 34 * sc, 14 * sc, 0.06, 2, CR.ctv, 'rgba(76,191,134,.12)', 2, [6, 4]); txt(ctx, 'ischiorectal fossa + sphincter', X(330), Y(296), CR.ctv, 10, 'left');
        crBlob(ctx, X(140), Y(292), 18 * sc, 10 * sc, 0.06, 2, CR.ctv, 'rgba(76,191,134,.12)', 2, [6, 4]); txt(ctx, 'inguinal', X(116), Y(292), CR.ctv, 10, 'right');
      }
      // tumour (anterior wall invasion shown from step 3)
      ctx.beginPath(); ctx.moveTo(X(312), Y(170)); ctx.quadraticCurveTo(X(318), Y(200), X(300), Y(228)); ctx.lineWidth = 15 * sc; ctx.strokeStyle = `rgb(${TUM})`; ctx.stroke(); ctx.lineWidth = 1;
      if (step >= 3) { crBlob(ctx, X(258), Y(220), 14 * sc, 10 * sc, 0.1, t, `rgb(${TUM})`, `rgba(${TUM},.5)`, 1.5); }
      if (step >= 4) { ctx.beginPath(); ctx.moveTo(X(286), Y(262)); ctx.lineTo(X(276), Y(290)); ctx.lineWidth = 12 * sc; ctx.strokeStyle = `rgb(${TUM})`; ctx.stroke(); ctx.lineWidth = 1; }
      if (step >= 2) { ctx.setLineDash([4, 4]); ctx.strokeStyle = COL.amber; ctx.beginPath(); ctx.moveTo(X(120), Y(88)); ctx.lineTo(X(420), Y(88)); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'common iliac bifurcation (about sacral promontory)', X(118), Y(80), COL.amber, 10, 'left'); }
      const lab = ['GTV: the rectal tumour', 'Mesorectum down to the pelvic floor', 'Cranial limit: common iliac bifurcation', 'cT4 into an anterior organ: add external iliac nodes', 'Tumour in the anal canal / sphincters: add more subsites'][step];
      txt(ctx, lab, w / 2, h - 10, COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 5. PTV expansion, organs at risk and an IMRT dose wash that avoids the bowel bag
  crPtv(host) {
    animCanvas(host, 320, (ctx, w, h, t) => {
      t = Math.max(0, t); // the first frame time can be slightly before t0
      const T = 13, p = (t % T) / T, step = Math.min(3, Math.floor(p * 4)), q = ease((p * 4) % 1 * 1.5), s = Math.min(1.25, w / 420), cx = w / 2, cy = 150;
      crAxialBase(ctx, cx, cy, s);
      if (step >= 2) { // bowel bag anterior and above the target, bladder and femoral heads as OARs
        ctx.beginPath(); ctx.moveTo(cx - 140 * s, cy - 45 * s); ctx.quadraticCurveTo(cx, cy - 151 * s, cx + 140 * s, cy - 45 * s); ctx.quadraticCurveTo(cx, cy - 127 * s, cx - 140 * s, cy - 45 * s);
        ctx.fillStyle = 'rgba(227,163,61,.18)'; ctx.fill(); ctx.strokeStyle = CR.bowel; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
        txt(ctx, 'bowel bag', cx, cy - 116 * s, CR.bowel, 11, 'center', 700);
        [-1, 1].forEach((k) => ellipse(ctx, cx + k * 128 * s, cy + 5 * s, 24 * s, 24 * s, OARC, null, 2));
      }
      if (step >= 3) { // dose wash: concave around the bladder/bowel
        const g = ctx.createRadialGradient(cx, cy + 25 * s, 10, cx, cy + 25 * s, 120 * s);
        g.addColorStop(0, 'rgba(229,98,92,.45)'); g.addColorStop(0.6, 'rgba(255,214,0,.22)'); g.addColorStop(1, 'rgba(75,147,214,0)');
        ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy + 22 * s, 118 * s, 62 * s, 0, 0, Math.PI * 2); ctx.clip();
        ctx.beginPath(); ctx.ellipse(cx, cy - 52 * s, 50 * s, 34 * s, 0, 0, Math.PI * 2); ctx.rect(cx + 200 * s, cy - 200 * s, -400 * s, 400 * s); ctx.fillStyle = g; ctx.fill('evenodd'); ctx.restore();
      }
      crMeso(ctx, cx, cy, s, CR.ctv, 'rgba(76,191,134,.12)'); crPresacral(ctx, cx, cy, s, CR.ctv, null);
      [-1, 1].forEach((k) => crLateral(ctx, cx, cy, s, k, CR.ctv, 'rgba(76,191,134,.1)'));
      crRectumTumour(ctx, cx, cy, s, t);
      if (step >= 1) { // PTV = the CTV grown by a uniform margin (drawn offscreen, then outlined in blue)
        const m = (step === 1 ? q : 1) * 9 * s;
        crPtvHalo(ctx, cx, cy, s, m);
        txt(ctx, 'PTV', cx + 112 * s, cy + 74 * s, CR.ptv, 12, 'left', 700);
      }
      const lab = ['CTV (green) drawn by the oncologist', 'PTV = CTV + margin for set-up error and motion', 'OARs: bowel bag, bladder, femoral heads', 'IMRT/VMAT shapes the high dose around the PTV and away from bowel'][step];
      txt(ctx, lab, cx, h - 14, COL.text, 13, 'center', 600);
      return step;
    });
  },
  // 6. Colon: the tumour bed moves; clips, 4D-CT and an ITV
  crColon(host) {
    animCanvas(host, 310, (ctx, w, h, t) => {
      t = Math.max(0, t); // the first frame time can be slightly before t0
      const T = 12, p = (t % T) / T, step = Math.min(3, Math.floor(p * 4)), cx = w / 2, cy = 140;
      const dy = step >= 1 ? Math.sin(t * 2.2) * 14 : 0, dx = step >= 1 ? Math.sin(t * 0.9) * 6 : 0;
      ellipse(ctx, cx, cy, Math.min(240, w * 0.4), 100, BODY_LINE, BODY);
      // small bowel loops around (dose-limiting)
      for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 70 + (i % 3) * 14; ellipse(ctx, cx + Math.cos(a) * r * 1.4 + Math.sin(t + i) * 3, cy + Math.sin(a) * r * 0.75, 14, 10, CR.bowel, 'rgba(227,163,61,.1)'); }
      txt(ctx, 'orange loops = small bowel (organ at risk)', cx, cy + 112, CR.bowel, 11);
      if (step >= 3) { ellipse(ctx, cx - 20, cy, 58, 38 + 14, '#b28ad8', 'rgba(178,138,216,.10)', 2, [6, 5]); txt(ctx, 'ITV', cx + 44, cy - 44, '#b28ad8', 12, 'left', 700); }
      // tumour bed + surgical clips, moving with breathing
      crBlob(ctx, cx - 20 + dx, cy + dy, 40, 26, 0.08, 1, `rgb(${TUM})`, `rgba(${TUM},.35)`, 2);
      txt(ctx, step === 0 ? 'T4 colon tumour / tumour bed' : 'tumour bed', cx - 20 + dx, cy + dy, '#fff', 11, 'center', 600);
      if (step >= 1) txt(ctx, '↕ breathing + peristalsis move the target', cx, 18, '#b28ad8', 12, 'center', 600);
      if (step >= 2) [[-48, -14], [-30, 22], [6, -22], [12, 16]].forEach(([x, y]) => { ctx.save(); ctx.translate(cx - 20 + dx + x, cy + dy + y); ctx.rotate(0.6); ctx.fillStyle = '#e8eef5'; ctx.fillRect(-5, -1.5, 10, 3); ctx.restore(); });
      if (step >= 2) txt(ctx, 'white marks = surgical clips around the tumour bed', cx, cy + 130, '#e8eef5', 11);
      const lab = ['Colon radiotherapy targets a T4 tumour, a close margin or a recurrence', 'The colon moves, so a single CT phase is not enough', 'Clips and pre-operative imaging help find the tumour bed', 'ITV covers the whole range of motion seen on 4D-CT'][step];
      txt(ctx, lab, cx, h - 12, COL.text, 13, 'center', 600);
      return step;
    });
  },
});

const RT_COLORECTAL = {
  key: 'L3cr', title: 'Level 3 - Contouring: colon and rectal cancer', lessons: [
    {
      key: 'cr_role', title: 'Colon or rectum: where radiotherapy fits', anim: 'crBowel',
      animCap: [
        'The large bowel is drawn as seen from the front (patient right on the left of the screen): caecum, ascending, transverse, descending and sigmoid colon.',
        'The transverse and sigmoid colon hang on a mesentery and move with breathing, peristalsis and bowel filling.',
        'The <b>rectum</b> (red) sits low in the pelvis and is fixed, wrapped in its own fat (the <b>mesorectum</b>) and the <b>mesorectal fascia</b> (dashed purple).',
        'Because the rectum is fixed and local recurrence in the pelvis is the main risk, radiotherapy is used often in rectal cancer and only in selected colon cancers.',
      ],
      body: [
        '<b>Rectal cancer</b> is one of the most common indications for pelvic radiotherapy. Pre-operative (neoadjuvant) radiotherapy or chemoradiotherapy is used for many locally advanced tumours, for example cT3-T4, node-positive, or tumours close to the mesorectal fascia on MRI. Common schedules are <b>short-course 25 Gy in 5 fractions</b> and <b>long-course 45-50.4 Gy in 25-28 fractions</b> with a fluoropyrimidine. Total neoadjuvant therapy (chemotherapy and radiotherapy before surgery) is increasingly used. The choice is made by the multidisciplinary team using current guidelines (ESMO, NCCN).',
        '<b>Colon cancer</b> is treated mainly with surgery and chemotherapy. Radiotherapy is reserved for selected cases: a T4 tumour fixed to or invading a structure that cannot be removed easily, a close or positive margin after resection, a local recurrence, or palliation of bleeding or pain. The evidence is limited (mostly retrospective series; the randomised Intergroup 0130 trial closed early because of poor accrual).',
        'The two sites differ for contouring. The rectum is <b>fixed in the pelvis</b> and its lymphatic drainage is predictable (mesorectum, presacral and lateral pelvic nodes), so standard consensus CTVs exist. Most of the colon is <b>mobile</b>, sits among small bowel loops and has no standard elective CTV; the volume is designed case by case.',
        'Where the rectum starts matters for treatment: an international Delphi consensus (D\'Souza et al., Ann Surg 2019) defines the start of the rectum on imaging by the <b>sigmoid take-off</b>, the point where the sigmoid mesentery ends. Tumours above it are treated as sigmoid colon cancers.',
      ],
      quiz: [
        ['Which bowel cancer most often receives pre-operative radiotherapy?', ['Locally advanced rectal cancer', 'Early caecal cancer', 'Transverse colon cancer', 'All colon cancers after surgery'], 0],
        ['Why is radiotherapy used less in colon cancer than in rectal cancer?', ['The colon moves among small bowel loops and surgery controls most tumours', 'Colon cancer cells are resistant to radiation', 'The colon cannot be seen on CT', 'Chemotherapy cannot be combined with radiotherapy'], 0],
        ['A common short-course pre-operative schedule for rectal cancer is:', ['25 Gy in 5 fractions', '8 Gy in 1 fraction', '70 Gy in 35 fractions', '60 Gy in 3 fractions'], 0],
      ],
    },
    {
      key: 'cr_sim', title: 'CT simulation and MRI fusion for rectal cancer', anim: 'crSim',
      animCap: [
        'Sagittal sketch of the pelvis: anterior on the left. The rectal tumour is the red segment in front of the sacrum. The yellow dashed box is the pelvic treatment field.',
        'With a <b>comfortably full bladder</b> the small bowel loops (orange) are pushed up and out of the pelvic field. An empty bladder lets them fall into it.',
        'The staging <b>MRI (T2)</b> is fused to the planning CT. MRI shows the tumour, the mesorectal fascia and suspicious nodes better than CT.',
        'A radio-opaque <b>anal marker</b> shows the anal verge on the planning CT, so the distance from the tumour to the anus can be measured.',
      ],
      body: [
        '<b>Position</b>: supine or prone, the same every day, with knee and foot supports or a pelvic board. Prone on a <b>belly board</b> lets the small bowel fall forward out of the pelvis and is preferred in some departments. Khan notes that the couch section under the patient affects skin dose and set-up for four-field pelvic treatment (Khan Ch 12, p 229).',
        '<b>Bladder protocol</b>: ask the patient to drink a set volume before the scan and before every fraction. A full bladder pushes small bowel up and keeps the anatomy reproducible. Rectal filling also changes the position of the upper mesorectum, so a consistent bowel routine helps.',
        '<b>Scan</b>: from the upper lumbar spine to well below the anal verge, with thin slices (about 2-3 mm). IV contrast helps you see the pelvic vessels, which guide the nodal CTV. An anal marker shows the anal verge.',
        '<b>Image fusion</b>: the staging MRI defines the tumour, the mesorectal fascia, extramural venous invasion and lateral nodes. MRI and PET signals are not related to electron density, so they are fused to the planning CT for geometry, and the dose is calculated on the CT (Khan Ch 12, p 231). Register on the pelvic bones first, then check the match locally at the tumour, because rectal and bladder filling differ between scans. A CT simulator with flat couch, lasers and immobilisation is the standard (Khan Ch 12, p 206).',
      ],
      quiz: [
        ['Why is a comfortably full bladder used for rectal radiotherapy?', ['It pushes small bowel out of the pelvic field and makes set-up reproducible', 'It increases the dose to the tumour', 'It is needed for IV contrast', 'It moves the rectum out of the field'], 0],
        ['Why is the dose calculated on the CT and not on the fused MRI?', ['CT numbers relate to electron density; MRI signal does not', 'MRI has lower resolution than CT', 'MRI cannot show the rectum', 'MRI images are always distorted'], 0],
        ['What does an anal marker on the planning CT show?', ['The anal verge, to measure the tumour distance and set the lower border', 'The tumour centre', 'The position of the bladder', 'The isocentre'], 0],
      ],
    },
    {
      key: 'cr_ctv', title: 'Rectal cancer: GTV and the standard CTV', anim: 'crAxial',
      animCap: [
        'Axial slice of the mid pelvis (anterior at the top, patient right on the left): bladder, rectum, sacrum, femoral heads, internal iliac and obturator vessels. The dashed purple line is the <b>mesorectal fascia</b>.',
        '<b>GTV</b> (red): the thickened tumour wall of the rectum, drawn from the fused MRI and the CT.',
        '<b>Mesorectum</b> (green): all the fat around the rectum out to the mesorectal fascia, because it holds the first lymph nodes and tumour deposits.',
        '<b>Presacral space</b>: the thin space between the mesorectum and the front of the sacrum.',
        '<b>Lateral lymph nodes</b>: the internal iliac and obturator regions out to the pelvic side wall. Mesorectum + presacral + lateral nodes is the standard CTV for locally advanced rectal cancer.',
      ],
      body: [
        '<b>GTV</b>: the primary tumour and any involved lymph nodes, using the staging MRI, endoscopy (distance from the anal verge) and the planning CT. On CT the tumour is a segment of thick, irregular rectal wall; include the whole wall at those levels. Name it with a standard name such as GTVp and GTVn (AAPM TG-263).',
        '<b>CTV</b> (ICRU: the GTV plus tissue with presumed microscopic disease; Khan Ch 11, p 189). For rectal cancer the 2016 international consensus (Valentini et al.) builds the CTV from anatomical <b>subsites</b>: mesorectum, presacral space, lateral lymph nodes (internal iliac and obturator), external iliac nodes, inguinal nodes, ischiorectal fossa and sphincter complex. Subsites are chosen by tumour stage and position.',
        '<b>Standard CTV</b> for a locally advanced rectal tumour: <b>mesorectum + presacral space + lateral lymph nodes</b>. The mesorectum is outlined to the mesorectal fascia. The lateral nodes are contoured as a compartment around the internal iliac and obturator vessels out to the pelvic side-wall muscles (piriformis, obturator internus); use the vessels as a guide, not as the only target.',
        '<b>Do not include</b> bone, muscle, bladder, prostate, vagina or bowel that is not at risk. Draw on the axial slices and check the shape on coronal and sagittal views. Khan stresses that target delineation needs clinical judgement and cannot be fully automated (Khan Ch 19, p 417).',
        'Check every boundary against the consensus tables (Valentini 2016; RTOG anorectal atlas, Myerson 2009) and your department protocol.',
      ],
      quiz: [
        ['Which three subsites form the standard CTV in locally advanced rectal cancer?', ['Mesorectum, presacral space and lateral lymph nodes', 'Rectum, bladder and prostate', 'External iliac, inguinal and para-aortic nodes', 'Sigmoid colon, small bowel and sacrum'], 0],
        ['The mesorectal CTV is outlined out to:', ['The mesorectal fascia', 'The skin', 'The femoral heads', '5 mm around the rectal wall only'], 0],
        ['The lateral lymph node CTV covers the region of the:', ['Internal iliac and obturator vessels', 'Renal vessels', 'External carotid artery', 'Femoral vessels in the thigh'], 0],
      ],
    },
    {
      key: 'cr_extent', title: 'Rectal cancer: CTV limits and extra subsites', anim: 'crSag',
      animCap: [
        'Sagittal sketch: lumbar spine and sacrum posteriorly, bladder and prostate or vagina anteriorly, pelvic floor (levator ani) and anal verge below. The red segment is the tumour.',
        'The mesorectal CTV (green) runs down to the pelvic floor.',
        'The <b>cranial limit</b> of the pelvic CTV is usually the bifurcation of the common iliac artery, at about the sacral promontory.',
        'If the tumour invades an anterior organ (bladder, prostate, seminal vesicles, vagina, uterus), the <b>external iliac nodes</b> are added.',
        'If the tumour reaches the anal canal or the sphincters, the <b>ischiorectal fossa and sphincter complex</b> and, for disease close to the anal verge, the <b>inguinal nodes</b> may be added.',
      ],
      body: [
        '<b>Cranial limit</b>: in the consensus guideline the internal iliac and presacral subsites extend up to the <b>bifurcation of the common iliac artery</b> into the internal and external iliac arteries, usually at about the sacral promontory (Valentini 2016). The RTOG atlas sets the top of the mesorectal CTV at the rectosigmoid junction or 2 cm above the top of the gross tumour, whichever is higher (Myerson 2009).',
        '<b>Caudal limit</b>: the lateral node and mesorectal subsites go down to the pelvic floor, where the levator ani inserts into the external sphincter. For low tumours the CTV extends at least about 2 cm below the GTV. Check the table in the guideline for upper-third tumours, where some protocols allow a higher lower border.',
        '<b>External iliac nodes</b>: add them when the tumour invades an anterior pelvic organ (bladder, prostate, seminal vesicles, vagina, cervix or uterus), because these organs drain to the external iliac chain.',
        '<b>Inguinal nodes</b> are rarely involved in rectal cancer. The anal canal drains to the inguinal nodes, so they are considered when the tumour extends into the anal canal or lies very close to the anal verge (protocols differ, for example within 2 cm of the verge). The <b>ischiorectal fossa</b> and <b>sphincter complex</b> are added when the tumour invades the levator ani, the sphincters or the fat beside them.',
        'Every added subsite brings more small bowel, bladder or skin into the field, so add subsites only when the stage and MRI findings call for them.',
      ],
      quiz: [
        ['The cranial limit of the standard pelvic CTV in rectal cancer is usually the:', ['Bifurcation of the common iliac artery (about the sacral promontory)', 'Renal hilum', 'Top of the femoral heads', 'Lower border of the pubic symphysis'], 0],
        ['A rectal tumour invades the prostate (cT4b). Which subsite is added?', ['External iliac nodes', 'Para-aortic nodes', 'Supraclavicular nodes', 'Nothing; the prostate is an OAR only'], 0],
        ['When are the inguinal nodes considered for a rectal tumour?', ['When it extends into the anal canal or is very close to the anal verge', 'In every rectal cancer', 'Only for upper-third tumours', 'Never'], 0],
      ],
    },
    {
      key: 'cr_ptv', title: 'PTV, organs at risk and dose for pelvic radiotherapy', anim: 'crPtv',
      animCap: [
        'The CTV (green) is the mesorectum, presacral space and lateral nodes around the rectal tumour.',
        'The <b>PTV</b> (blue band) is the CTV grown by a uniform margin for set-up error and internal motion.',
        'The organs at risk are outlined: the <b>bowel bag</b> (orange) above and in front of the target, the bladder and the femoral heads (green rings).',
        'With IMRT or VMAT the high-dose region (red-yellow) follows the PTV and bends away from the bladder and bowel bag.',
      ],
      body: [
        '<b>PTV</b>: the CTV plus an internal margin (motion and filling of rectum and bladder) and a set-up margin. ICRU says these two margins are combined, not simply added (Khan Ch 11, p 189-190). Each department sets the margin from its own immobilisation and image-guidance data; pelvic margins in the order of 7-10 mm are commonly used. The upper anterior mesorectum moves most because of rectal and bladder filling.',
        '<b>Organs at risk</b> (RTOG pelvic normal-tissue atlas, Gay 2012): the <b>bowel bag</b> (the peritoneal space that holds small and large bowel loops, outlined on every slice of the PTV and a few centimetres above it), or individual small-bowel loops; the <b>bladder</b>; the <b>femoral heads</b>; and the external genitalia. Use TG-263 names such as BowelBag, Bowel_Small, Bladder, Femur_Head_L, Femur_Head_R.',
        '<b>Small-bowel limits</b> from QUANTEC (Kavanagh 2010, conventional fractionation): individual loops V15 Gy < 120 cm³, or the whole peritoneal space V45 Gy < 195 cm³. Department protocols and trials may use other values.',
        '<b>Technique</b>: the classic plan is a three-field (posterior and two laterals) or four-field box. The pelvis is thick, and Khan shows that 10 MV or higher gives better dose uniformity and spares subcutaneous tissue for thicknesses of 20 cm or more (Khan Ch 11, p 180; multiple-field plans p 183-184). IMRT or VMAT can lower the bowel and bladder dose further, but only if the targets and OARs are contoured accurately, because the dose-volume histograms come straight from the contours (Khan Ch 19, p 417).',
      ],
      quiz: [
        ['The bowel bag is mainly used to limit dose to:', ['Small bowel and colon loops in the peritoneal space', 'The rectal tumour', 'The femoral heads', 'The spinal cord'], 0],
        ['QUANTEC suggests the peritoneal space (bowel bag) V45 Gy should be below about:', ['195 cm³', '19.5 cm³', '1950 cm³', '45 cm³'], 0],
        ['Why do IMRT and VMAT need careful contouring of the bowel bag?', ['The optimiser shapes the dose only around the structures that are contoured', 'They deliver dose only to bone', 'They do not use CT images', 'They use electrons instead of photons'], 0],
      ],
    },
    {
      key: 'cr_colon', title: 'Contouring for colon cancer', anim: 'crColon',
      animCap: [
        'A colon tumour or tumour bed (red) lies among small bowel loops (orange), which limit the dose.',
        'The colon moves with breathing and peristalsis, so its position on one CT phase is not where it is all the time.',
        'Surgical clips (white) and the pre-operative CT or PET help to find the tumour bed after surgery.',
        'An <b>ITV</b> (purple dashed) covers the whole range of motion seen on 4D-CT or repeated scans. The PTV is then added around it.',
      ],
      body: [
        '<b>Indications</b> (decided by the multidisciplinary team): pre-operative treatment of a T4 tumour fixed to the abdominal or pelvic wall or an organ, post-operative treatment of the tumour bed after a close or positive margin, a local recurrence, or palliation of bleeding or pain. Doses reported for adjuvant or neoadjuvant treatment are about 45-50 Gy in 25-28 fractions, with a fluoropyrimidine in selected patients.',
        '<b>GTV</b>: the tumour on contrast CT, with PET/CT if available. After surgery there is no GTV; outline the <b>tumour bed</b> using the pre-operative imaging, the operation note and the surgical clips (Khan Ch 11, p 189: the tumour bed may replace the GTV).',
        '<b>CTV</b>: the tumour or tumour bed with a margin chosen by the oncologist, including the area of the close or positive margin. There is no consensus atlas for elective nodal CTVs in colon cancer; regional nodes are usually removed at surgery, and the volume is kept as small as possible because the surrounding small bowel limits the dose.',
        '<b>Motion</b>: the colon moves with breathing (especially the hepatic and splenic flexures under the diaphragm), peristalsis and bowel filling. Use 4D-CT or several scans to build an <b>ITV</b> (Khan Ch 11, p 189), then add the set-up margin to make the PTV. Daily image guidance is important.',
        '<b>Organs at risk</b> depend on the site: small bowel (usually dose-limiting), stomach, duodenum, kidneys, liver, spinal cord, bladder and femoral heads in the pelvis.',
        'Practise: open the sigmoid colon tumour case to find a bowel tumour on CT, and use Contouring practice to outline the colon, small bowel and bladder.',
      ],
      links: [
        ['Open the sigmoid colon tumour case', async () => { const idx = await tumIndex(); const c = idx.find((x) => x.id === 'pelvic-bowel'); c ? tumCase(c) : go('tumours'); }],
        ['Open contouring practice', () => go('contour')],
      ],
      quiz: [
        ['After a colon resection there is no GTV. What is outlined instead?', ['The tumour bed, using pre-operative imaging and surgical clips', 'The whole abdomen', 'The para-aortic nodes only', 'Nothing; post-operative colon radiotherapy is not planned'], 0],
        ['Why is an ITV often used for a colon target?', ['The colon moves with breathing and peristalsis', 'The colon has no blood supply', 'It lowers the prescription dose', 'It replaces image guidance'], 0],
        ['Which organ usually limits the dose in colon radiotherapy?', ['Small bowel', 'Lens', 'Thyroid', 'Brachial plexus'], 0],
      ],
    },
  ],
};
RT_LEVELS.push(RT_COLORECTAL);
RT_SOURCES.push(...CR_SOURCES);
