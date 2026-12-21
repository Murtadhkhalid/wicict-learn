// wiciCT Learn - contouring practice for radiotherapy residents.
// The resident outlines an organ at risk on axial slices; the drawing is compared with the reference label (Dice, over/under area).
'use strict';

// OARs offered (reference = union of these TotalSegmentator labels) and the window used to contour them
const OARS = [
  { key: 'spinalcord', en: 'Spinal cord', ids: [79], win: 'soft' },
  { key: 'esophagus', en: 'Esophagus', ids: [15], win: 'soft' },
  { key: 'heart', en: 'Heart', ids: [51], win: 'soft' },
  { key: 'lung_l', en: 'Left lung', ids: [10, 11], win: 'lung' },
  { key: 'lung_r', en: 'Right lung', ids: [12, 13, 14], win: 'lung' },
  { key: 'trachea', en: 'Trachea', ids: [16], win: 'lung' },
  { key: 'kidney_l', en: 'Left kidney', ids: [3], win: 'soft' },
  { key: 'kidney_r', en: 'Right kidney', ids: [2], win: 'soft' },
  { key: 'liver', en: 'Liver', ids: [5], win: 'soft' },
  { key: 'spleen', en: 'Spleen', ids: [1], win: 'soft' },
  { key: 'stomach', en: 'Stomach', ids: [6], win: 'soft' },
  { key: 'bladder', en: 'Urinary bladder', ids: [21], win: 'soft' },
  { key: 'colon', en: 'Colon (large bowel)', ids: [20], win: 'soft' },
  { key: 'small_bowel', en: 'Small bowel', ids: [18], win: 'soft' },
  { key: 'thyroid', en: 'Thyroid gland', ids: [17], win: 'soft' },
  { key: 'brain', en: 'Brain', ids: [90], win: 'soft' },
];
const SLICES_PER_OAR = 3;

function oarArea(o) { // axial area per slice for the OAR (sum of its labels)
  const n = S.vol.nz, a = new Uint32Array(n);
  for (const id of o.ids) if (S.vol.area[id]) { const ax = S.vol.area[id].axial; for (let z = 0; z < n; z++) a[z] += ax[z]; }
  return a;
}
function pickSlices(o) {
  const a = oarArea(o); const m = Math.max(...a);
  const ok = []; for (let z = 0; z < a.length; z++) if (a[z] >= 0.3 * m && a[z] >= 20) ok.push(z);
  if (!ok.length) return [];
  const f = SLICES_PER_OAR === 1 ? [0.5] : [0.2, 0.5, 0.8];
  return [...new Set(f.map((q) => ok[Math.min(ok.length - 1, Math.floor(q * ok.length))]))];
}

function contour() {
  const avail = OARS.filter((o) => pickSlices(o).length);
  const best = JSON.parse(localStorage.getItem('wcl.contour') || '{}');
  shell(t('m_contour'), h('div', { class: 'quizset card' },
    h('h3', {}, t('m_contour')),
    h('p', { class: 'muted' }, 'Choose an organ at risk. You will outline it on ' + SLICES_PER_OAR + ' axial slices, then see how your contour compares with the reference.'),
    h('div', { class: 'oargrid' }, avail.map((o) => h('button', { class: 'btn oarbtn', onclick: () => runContour(o) },
      h('b', {}, o.en), best[o.key] != null ? h('span', { class: 'muted small' }, `best Dice ${best[o.key].toFixed(2)}`) : h('span', { class: 'muted small' }, '—')))),
    h('p', { class: 'muted small' }, 'Draw with a finger or Apple Pencil. Two fingers zoom and move the image. Reference contours are automatic (TotalSegmentator) on this open case, not a senior radiation oncologist\'s contours.')));
}

function runContour(o) {
  const slices = pickSlices(o);
  let k = 0; const results = [];
  const vh = h('div', { class: 'vhost' });
  const panel = h('div', { class: 'card qbox' });
  const head = h('div', { class: 'qhead' });
  const bar = h('div', { class: 'vbar' });
  shell(t('m_contour'), h('div', { class: 'split' }, h('div', { class: 'vcol' }, bar, vh), h('aside', { class: 'side' }, head, panel)));
  const v = viewer(vh, { labels: false });
  const idset = new Set(o.ids);
  let shapes = [], cur = null, mode = 'add', result = null;

  const P = PRESETS.find((p) => p.key === o.win);
  const setBar = () => {
    bar.innerHTML = '';
    bar.append(
      h('div', { class: 'seg' }, [['add', 'Draw'], ['erase', 'Erase']].map(([m, l]) => h('button', { class: mode === m ? 'on' : '', onclick: () => { mode = m; setBar(); } }, l))),
      h('button', { class: 'btn', onclick: () => { shapes.pop(); v.render(); } }, 'Undo'),
      h('button', { class: 'btn', onclick: () => { shapes = []; v.render(); } }, 'Clear'),
      presetBar(v));
  };
  v.tool = 'draw';
  v.onDraw = (ev, p) => {
    if (result) return;
    if (ev === 'start') cur = { mode, pts: [[p.u, p.v]] };
    else if (ev === 'move' && cur) { const l = cur.pts[cur.pts.length - 1]; if (Math.hypot(p.u - l[0], p.v - l[1]) > 0.4) cur.pts.push([p.u, p.v]); }
    else if (ev === 'end' && cur) { if (cur.pts.length > 4) shapes.push(cur); cur = null; }
    else if (ev === 'cancel') cur = null;
    v.render();
  };
  v.post = (ctx, L) => {
    const toS = ([u, vv]) => [L.dx + u * L.sx, L.dy + vv * L.sy];
    if (result) ctx.imageSmoothingEnabled = false, ctx.drawImage(result.canvas, L.dx, L.dy, L.dw, L.dh);
    for (const sh of [...shapes, ...(cur ? [cur] : [])]) {
      ctx.beginPath(); sh.pts.forEach((pt, i) => { const [x, y] = toS(pt); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      if (sh !== cur) ctx.closePath();
      ctx.lineWidth = 2; ctx.setLineDash(sh.mode === 'erase' ? [5, 4] : []);
      ctx.strokeStyle = sh.mode === 'erase' ? '#e5625c' : (result ? '#ffffff' : '#ffd600'); ctx.stroke(); ctx.setLineDash([]);
    }
  };

  const userMask = (g) => {
    const c = document.createElement('canvas'); c.width = g.w; c.height = g.h;
    const x = c.getContext('2d');
    for (const sh of shapes) {
      x.globalCompositeOperation = sh.mode === 'erase' ? 'destination-out' : 'source-over';
      x.fillStyle = '#fff'; x.beginPath(); sh.pts.forEach(([u, vv], i) => (i ? x.lineTo(u, vv) : x.moveTo(u, vv))); x.closePath(); x.fill();
    }
    const d = x.getImageData(0, 0, g.w, g.h).data, m = new Uint8Array(g.w * g.h);
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    return m;
  };
  const score = () => {
    const g = S.vol.geom('axial'), z = v.slice, user = userMask(g);
    const c = document.createElement('canvas'); c.width = g.w; c.height = g.h;
    const cx = c.getContext('2d'), img = cx.createImageData(g.w, g.h);
    let A = 0, B = 0, AB = 0;
    for (let vv = 0, p = 0; vv < g.h; vv++) for (let u = 0; u < g.w; u++, p++) {
      const ref = idset.has(S.vol.lab[S.vol.idx(u, vv, z)]) ? 1 : 0, us = user[p];
      A += us; B += ref; if (us && ref) AB++;
      const q = p * 4;
      if (us && ref) { img.data[q] = 76; img.data[q + 1] = 191; img.data[q + 2] = 134; img.data[q + 3] = 120; }       // agree: green
      else if (us) { img.data[q] = 229; img.data[q + 1] = 98; img.data[q + 2] = 92; img.data[q + 3] = 150; }          // extra: red
      else if (ref) { img.data[q] = 75; img.data[q + 1] = 147; img.data[q + 2] = 214; img.data[q + 3] = 170; }        // missed: blue
    }
    cx.putImageData(img, 0, 0);
    const px = S.vol.sp[0] * S.vol.sp[1] / 100; // cm² per pixel
    return { canvas: c, dice: A + B ? (2 * AB) / (A + B) : 0, over: (A - AB) * px, under: (B - AB) * px, ref: B * px };
  };

  const showSlice = () => {
    shapes = []; cur = null; result = null; mode = 'add'; setBar();
    v.setPlane('axial', false); v.setWindow(P.ww, P.wl); v.zoom = 1; v.panX = v.panY = 0; v.setSlice(slices[k]); v.render();
    head.innerHTML = ''; head.append(h('b', {}, `${o.en}`), h('span', {}, `Slice ${k + 1} / ${slices.length}`));
    panel.innerHTML = '';
    const submit = h('button', { class: 'btn primary', onclick: () => {
      if (!shapes.some((s) => s.mode === 'add')) return;
      result = score(); results.push(result.dice); v.render();
      const verdict = result.dice >= 0.85 ? ['ok', 'Very good agreement'] : result.dice >= 0.7 ? ['', 'Acceptable, check the edges'] : ['bad', 'Large difference, review the anatomy'];
      panel.innerHTML = '';
      panel.append(h('div', { class: 'qtype' }, 'Result'),
        h('div', { class: 'bigscore ' + verdict[0] }, `Dice ${result.dice.toFixed(2)}`),
        h('p', { class: 'fb ' + verdict[0] }, verdict[1]),
        h('table', { class: 'hut' },
          h('tr', {}, h('td', {}, h('i', { class: 'sw', style: 'background:#4cbf86' }), ' Agreement'), h('td', {}, '')),
          h('tr', {}, h('td', {}, h('i', { class: 'sw', style: 'background:#e5625c' }), ' Over-contoured (extra)'), h('td', { class: 'mono' }, `${result.over.toFixed(1)} cm²`)),
          h('tr', {}, h('td', {}, h('i', { class: 'sw', style: 'background:#4b93d6' }), ' Missed'), h('td', { class: 'mono' }, `${result.under.toFixed(1)} cm²`)),
          h('tr', {}, h('td', {}, 'Reference area'), h('td', { class: 'mono' }, `${result.ref.toFixed(1)} cm²`))),
        STRUCTURES[o.ids[0]] && STRUCTURES[o.ids[0]].hint ? h('p', { class: 'hint' }, STRUCTURES[o.ids[0]].hint) : '',
        h('div', { class: 'choices' }, h('button', { class: 'btn primary', onclick: () => { k++; k < slices.length ? showSlice() : finish(); } }, k + 1 < slices.length ? t('next') : 'See summary')));
    } }, 'Check my contour');
    panel.append(h('div', { class: 'qtype' }, 'Contour'), h('p', { class: 'qtext' }, `Outline the ${o.en.toLowerCase()} on this slice`),
      h('p', { class: 'muted' }, 'Draw a closed outline around the organ. Draw again to add more; use Erase to cut away. Dice 1.00 means a perfect match.'),
      h('div', { class: 'choices' }, submit));
  };
  const finish = () => {
    const mean = results.reduce((a, b) => a + b, 0) / results.length;
    const best = JSON.parse(localStorage.getItem('wcl.contour') || '{}');
    if (best[o.key] == null || mean > best[o.key]) best[o.key] = mean;
    localStorage.setItem('wcl.contour', JSON.stringify(best));
    v.onDraw = null; v.tool = 'scroll';
    panel.innerHTML = '';
    panel.append(h('h3', {}, `${o.en}: summary`), h('div', { class: 'bigscore' }, `Mean Dice ${mean.toFixed(2)}`),
      h('div', { class: 'col' }, results.map((d, i) => h('div', { class: 'mono' }, `Slice ${i + 1}: ${d.toFixed(2)}`))),
      h('p', { class: 'muted small' }, 'Small structures (spinal cord, esophagus, thyroid) give lower Dice for the same edge error than large organs.'),
      h('div', { class: 'choices' }, h('button', { class: 'btn primary', onclick: () => runContour(o) }, t('again')), h('button', { class: 'btn', onclick: () => go('contour') }, 'Other organ')));
  };
  showSlice();
}
