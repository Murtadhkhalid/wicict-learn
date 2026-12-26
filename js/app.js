// wiciCT Learn - screens: home, CT basics, planes, atlas, quiz
'use strict';
const APP_VERSION = '0.10.0';
const S = {
  caseId: localStorage.getItem('wcl.case') || null,
  cases: [], vol: null, screen: 'home', viewers: [],
  prog: JSON.parse(localStorage.getItem('wcl.progress') || '{"q":0,"c":0,"s":{}}'),
};
const t = (k) => I18N.en[k] || k;
const $ = (sel, el = document) => el.querySelector(sel);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
const nameEl = (id, big = false) => {
  const s = STRUCTURES[id];
  return h('span', { class: 'sname' + (big ? ' big' : '') }, h('span', { class: 'en' }, s.en));
};
const saveProg = () => localStorage.setItem('wcl.progress', JSON.stringify(S.prog));
function record(id, ok) {
  S.prog.q++; if (ok) S.prog.c++;
  if (id) { const r = S.prog.s[id] || (S.prog.s[id] = [0, 0]); r[0]++; if (ok) r[1]++; }
  saveProg();
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------------- shell
function shell(title, body, back = true) {
  S.viewers.forEach((v) => v.ro.disconnect()); S.viewers = [];
  const app = $('#app'); app.innerHTML = '';
  const caseSel = h('select', { class: 'casesel', onchange: (e) => loadCase(e.target.value).then(() => go(S.screen)) },
    S.cases.map((c) => h('option', { value: c.id, selected: c.id === S.caseId }, c.title)));
  app.append(h('header', { class: 'top' },
    back ? h('button', { class: 'btn ghost', onclick: () => go('home') }, '← ' + t('home')) : h('div', { class: 'brand' }, h('img', { src: window.EMBED ? window.EMBED.icon : 'icons/icon-192.png', alt: '' }), h('b', {}, 'wiciCT'), ' Learn'),
    h('div', { class: 'ttl' }, title),
    h('div', { class: 'tr' }, h('label', { class: 'muted' }, t('case')), caseSel
    )),
  h('main', { class: 'main' }, body));
}
function viewer(host, opts) { const v = new SliceViewer(host, opts); S.viewers.push(v); if (S.vol) v.setVolume(S.vol); return v; }
function planeSeg(v, onchange) {
  return h('div', { class: 'seg' }, ['axial', 'coronal', 'sagittal'].map((p) => h('button', {
    class: v.plane === p ? 'on' : '', onclick: (e) => { v.setPlane(p); [...e.target.parentNode.children].forEach((b) => b.classList.toggle('on', b === e.target)); onchange && onchange(p); },
  }, t(p))));
}
function toolSeg(v) {
  return h('div', { class: 'seg' }, [['scroll', t('scroll')], ['wl', t('wl')]].map(([k, l]) => h('button', {
    class: v.tool === k ? 'on' : '', onclick: (e) => { v.tool = k; [...e.target.parentNode.children].forEach((b) => b.classList.toggle('on', b === e.target)); },
  }, l)));
}
function presetBar(v) {
  return h('div', { class: 'presets' }, PRESETS.map((p) => h('button', { class: 'chip', onclick: () => v.setWindow(p.ww, p.wl) }, p.en)));
}
function sliceSlider(v) {
  const r = h('input', { type: 'range', class: 'slider', min: 0, max: S.vol.nSlices(v.plane) - 1, value: v.slice, oninput: (e) => v.setSlice(+e.target.value) });
  const prev = v.onSlice;
  v.onSlice = (s) => { r.max = S.vol.nSlices(v.plane) - 1; r.value = s; prev && prev(s); };
  return r;
}
function go(screen) {
  S.screen = screen;
  ({ home, basics, planes, atlas, quiz, contour, rtbasics, tumours })[screen]();
}

// ---------------- home
function home() {
  const acc = S.prog.q ? Math.round(100 * S.prog.c / S.prog.q) : 0;
  const weak = Object.entries(S.prog.s).filter(([id, [n, c]]) => STRUCTURES[id] && n >= 2 && c / n < 0.6).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0]).slice(0, 8);
  const tile = (k, icon) => h('button', { class: 'tile', onclick: () => go(k) }, h('div', { class: 'ticon', html: icon }), h('div', { class: 'tname' }, t('m_' + k)), h('div', { class: 'tdesc' }, t('m_' + k + '_d')));
  shell('', h('div', { class: 'home' },
    h('h1', {}, h('b', {}, 'wiciCT'), ' Learn'), h('p', { class: 'sub' }, t('appSub')), h('p', { class: 'credit' }, 'Created and developed by ', h('b', {}, 'Murtadha Khalid')),
    h('div', { class: 'tiles' },
      tile('basics', ICONS.basics), tile('planes', ICONS.planes), tile('atlas', ICONS.atlas), tile('quiz', ICONS.quiz), tile('rtbasics', ICONS.rtbasics), tile('contour', ICONS.contour), tile('tumours', ICONS.tumours)),
    h('section', { class: 'card prog' }, h('h3', {}, t('progress')),
      h('div', { class: 'stats' }, h('div', {}, h('b', {}, S.prog.q), ' ', t('answered')), h('div', {}, h('b', {}, acc + '%'), ' ', t('correct'))),
      weak.length ? h('div', {}, h('div', { class: 'muted' }, t('weak')), h('div', { class: 'chips' }, weak.map(([id]) => h('span', { class: 'chip static' }, STRUCTURES[id].en)))) : null),
    h('p', { class: 'disc' }, t('disclaimer')),
    h('p', { class: 'muted small' }, `v${APP_VERSION}`, window.EMBED ? ' · single-file offline version' : [' · ', t('install'), ' · ', h('span', { id: 'offl' }, '')]),
    S.vol && S.vol.meta.source ? h('p', { class: 'muted small', dir: 'ltr' }, 'Case source: ' + S.vol.meta.source) : null,
  ), false);
}

// ---------------- CT basics
const BASICS_TEXT = {
  en: [
    ['What a CT pixel means', 'Each pixel stores the X-ray attenuation of that tissue in Hounsfield units (HU). By definition water is 0 HU and a vacuum is -1000 HU; air attenuates almost nothing, so it is about -1000 HU. Tap the image to read the HU value under your finger.'],
    ['Why we use windows', 'A CT holds about 4000 HU levels, but the eye sees only about 100 grey shades. A window shows a chosen range of HU. Width (W) is how many HU are spread from black to white. Level (L) is the HU in the middle of the range. Everything below the range is black and everything above it is white.'],
    ['Narrow vs wide', 'A narrow window (liver W150) makes small density differences visible. A wide window (lung W1500, bone W1800) shows a large range, such as air and lung or cortical and medullary bone.'],
    ['Try it', 'Pick a preset, then switch to Window mode and drag. Left/right changes the width, up/down changes the level. Find the liver, the fat and the bones in each preset.'],
  ],
};
function basics() {
  const vh = h('div', { class: 'vhost' });
  const huBox = h('div', { class: 'hubox' }, '—');
  const wIn = h('input', { type: 'range', min: 1, max: 4000, value: 400, oninput: () => v.setWindow(+wIn.value, +lIn.value) });
  const lIn = h('input', { type: 'range', min: -1000, max: 1500, value: 40, oninput: () => v.setWindow(+wIn.value, +lIn.value) });
  const wlTxt = h('span', { class: 'mono' });
  const ex = h('div', { class: 'exercise' });
  const side = h('aside', { class: 'side' },
    h('div', { class: 'card' }, h('h3', {}, t('presets')), null, h('div', { id: 'pb' }),
      h('div', { class: 'row' }, h('label', {}, t('width')), wIn), h('div', { class: 'row' }, h('label', {}, t('level')), lIn), wlTxt),
    h('div', { class: 'card' }, h('h3', {}, t('hu')), huBox,
      h('table', { class: 'hut' }, HU_TABLE.map(([en, v]) => h('tr', {}, h('td', {}, en), h('td', { class: 'mono', dir: 'ltr' }, v))))),
    ...BASICS_TEXT.en.map(([a, b]) => h('div', { class: 'card lesson' }, h('h3', {}, a), h('p', {}, b))),
    h('div', { class: 'card' }, h('h3', {}, t('exercise') + ': ' + t('whichWindow')), ex));
  shell(t('m_basics'), h('div', { class: 'split' }, h('div', { class: 'vcol' }, h('div', { class: 'vbar', id: 'vbar' }), vh, h('div', { id: 'sl' })), side));
  const v = viewer(vh, { labels: false });
  v.onWL = (ww, wl) => { wIn.value = ww; lIn.value = wl; wlTxt.textContent = `W ${Math.round(ww)} / L ${Math.round(wl)}`; };
  v.onTap = (p) => { v.marker = { u: p.u, v: p.v }; v.render(); huBox.innerHTML = ''; huBox.append(h('b', { class: 'mono', dir: 'ltr' }, `${p.hu} HU`), p.label && STRUCTURES[p.label] ? h('span', {}, ' · ', nameEl(p.label)) : ''); };
  $('#pb').append(presetBar(v));
  $('#vbar').append(planeSeg(v), toolSeg(v));
  $('#sl').append(sliceSlider(v));
  v.setWindow(400, 40);
  ex.append(h('p', { class: 'muted' }, 'The exercise applies a window to the image; you name which one.'),
    h('button', { class: 'btn primary', onclick: () => windowExercise(ex, v) }, t('start')));
}
function windowExercise(box, v) {
  const p = pick(PRESETS);
  box.innerHTML = '';
  const fb = h('div', { class: 'fb' });
  const choices = shuffle([p, ...shuffle(PRESETS.filter((x) => x !== p)).slice(0, 3)]);
  box.append(h('p', { class: 'muted' }, 'A window has been applied to the image. Which one?'),
    h('div', { class: 'choices' }, choices.map((c) => h('button', { class: 'btn', onclick: (e) => {
      const ok = c === p; record(null, ok);
      e.target.classList.add(ok ? 'ok' : 'bad');
      fb.textContent = (ok ? t('correctMsg') : t('wrongMsg')) + ` - ${p.en}: W ${p.ww} / L ${p.wl}`;
      fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    } }, c.en))), fb,
    h('button', { class: 'btn primary', onclick: () => windowExercise(box, v) }, t('next')));
  v.setWindow(p.ww, p.wl);
}

// ---------------- planes
const PLANES_TEXT = {
  en: [
    ['Three planes', 'Axial slices cut the body like bread, from feet to head. Coronal slices are viewed from the front. Sagittal slices are viewed from the side. Tap any view to move the crosshair; the other two views follow.'],
    ['Radiological convention', 'Axial images are viewed as if you stand at the patient\'s feet looking up while they lie on their back. So the patient\'s RIGHT is on the LEFT of the screen, and anterior is at the top. Coronal images also show the patient\'s right on the screen left.'],
    ['Sagittal', 'Anterior is on the left of the screen and superior is at the top.'],
    ['Check yourself', 'Find the liver on the axial view: it should be on the screen LEFT (patient right). Find the aorta: it sits slightly left of the spine, which is screen right.'],
  ],
};
function planes() {
  const hosts = ['axial', 'coronal', 'sagittal'].map(() => h('div', { class: 'vhost' }));
  const lbl = h('div', { class: 'card lesson' });
  const ex = h('div', { class: 'exercise' });
  shell(t('m_planes'), h('div', { class: 'split' },
    h('div', { class: 'tri' }, ['axial', 'coronal', 'sagittal'].map((p, i) => h('div', { class: 'cell' }, h('div', { class: 'cap' }, t(p)), hosts[i]))),
    h('aside', { class: 'side' }, lbl, ...PLANES_TEXT.en.map(([a, b]) => h('div', { class: 'card lesson' }, h('h3', {}, a), h('p', {}, b))),
      h('div', { class: 'card' }, h('h3', {}, t('exercise') + ': ' + t('whichPlane')), ex))));
  const vs = ['axial', 'coronal', 'sagittal'].map((p, i) => viewer(hosts[i], { plane: p, labels: false, info: true }));
  const c = [S.vol.nx >> 1, S.vol.ny >> 1, S.vol.nz >> 1];
  const setCross = (xyz) => {
    vs.forEach((v) => { v.cross = xyz; v.slice = S.vol.project(v.plane, ...xyz).s; v.render(); });
    const l = S.vol.lab[S.vol.idx(...xyz)];
    lbl.innerHTML = ''; lbl.append(h('h3', {}, 'At the crosshair'), l && STRUCTURES[l] ? nameEl(l, true) : h('span', { class: 'muted' }, '—'));
  };
  vs.forEach((v) => {
    v.onTap = (p) => setCross([p.x, p.y, p.z]);
    v.onSlice = () => { const cur = vs[0].cross || c; const xyz = [...cur]; const k = { axial: 2, coronal: 1, sagittal: 0 }[v.plane]; xyz[k] = k === 2 ? v.slice : v.slice; setCross(xyz); };
  });
  setCross(c);
  planeExercise(ex);
}
function planeExercise(box) {
  box.innerHTML = '';
  const host = h('div', { class: 'vhost small' });
  const fb = h('div', { class: 'fb' });
  const p = pick(['axial', 'coronal', 'sagittal']);
  box.append(host, h('div', { class: 'choices' }, ['axial', 'coronal', 'sagittal'].map((c) => h('button', { class: 'btn', onclick: (e) => {
    const ok = c === p; record(null, ok); e.target.classList.add(ok ? 'ok' : 'bad');
    fb.textContent = ok ? t('correctMsg') : `${t('wrongMsg')} - ${t(p)}`; fb.className = 'fb ' + (ok ? 'ok' : 'bad'); v.showOrient = true; v.render();
  } }, t(c)))), fb, h('button', { class: 'btn primary', onclick: () => planeExercise(box) }, t('next')));
  const v = viewer(host, { plane: p, labels: false, info: false, orient: false });
  v.setWindow(400, 40);
  v.setSlice(Math.floor(S.vol.nSlices(p) * (0.35 + Math.random() * 0.3)));
}

// ---------------- atlas
function atlas() {
  const vh = h('div', { class: 'vhost' });
  const info = h('div', { class: 'card info' }, h('p', { class: 'muted' }, t('tapHint')));
  const list = h('div', { class: 'slist' });
  const sysOn = new Set(Object.keys(SYSTEMS));
  const search = h('input', { type: 'search', placeholder: t('search'), oninput: () => fill() });
  const chips = h('div', { class: 'chips' });
  const op = h('input', { type: 'range', min: 0, max: 100, value: 45, oninput: () => { v.opacity = op.value / 100; v.render(); } });
  const lab = h('input', { type: 'checkbox', checked: true, onchange: () => { v.labels = lab.checked; v.render(); } });
  shell(t('m_atlas'), h('div', { class: 'split' },
    h('div', { class: 'vcol' }, h('div', { class: 'vbar', id: 'vbar' }), vh, h('div', { id: 'sl' })),
    h('aside', { class: 'side' }, info,
      h('div', { class: 'card' }, h('div', { class: 'row' }, h('label', {}, lab, ' ', t('labels')), h('label', {}, t('opacity')), op), chips),
      h('div', { class: 'card grow' }, search, list))));
  const v = viewer(vh, { labels: true });
  v.setWindow(400, 40);
  const present = S.vol.present;
  const systemsHere = [...new Set(present.map((id) => STRUCTURES[id].sys))];
  const applyVis = () => { v.visible = new Set(present.filter((id) => sysOn.has(STRUCTURES[id].sys))); v.render(); fill(); };
  chips.append(...systemsHere.map((s) => h('button', { class: 'chip on', style: `--c:hsl(${SYSTEMS[s].hue} 70% 55%)`, onclick: (e) => {
    sysOn.has(s) ? sysOn.delete(s) : sysOn.add(s); e.target.classList.toggle('on', sysOn.has(s)); applyVis();
  } }, SYSTEMS[s].en)));
  const show = (id) => {
    const s = STRUCTURES[id];
    info.innerHTML = '';
    info.append(nameEl(id, true), h('div', { class: 'muted' }, SYSTEMS[s.sys].en), s.hint ? h('p', { class: 'hint' }, s.hint) : '');
    [...list.children].forEach((r) => r.classList.toggle('on', +r.dataset.id === id));
  };
  const fill = () => {
    const q = search.value.trim().toLowerCase();
    list.innerHTML = '';
    for (const id of present) {
      const s = STRUCTURES[id];
      if (!sysOn.has(s.sys)) continue;
      if (q && !s.en.toLowerCase().includes(q) ) continue;
      list.append(h('button', { class: 'srow', 'data-id': id, onclick: () => {
        if (S.vol.maxArea(id, v.plane) < 5) { const best = ['axial', 'coronal', 'sagittal'].sort((a, b) => S.vol.maxArea(id, b) - S.vol.maxArea(id, a))[0]; v.setPlane(best, false); resetBar(); }
        v.setSlice(S.vol.bestSlice(id, v.plane)); v.highlight = id; v.render(); show(id);
      } }, h('i', { style: `background:rgb(${s.rgb})` }), nameEl(id)));
    }
  };
  const resetBar = () => { $('#vbar').innerHTML = ''; $('#vbar').append(planeSeg(v), toolSeg(v), presetBar(v)); };
  v.onTap = (p) => {
    v.marker = { u: p.u, v: p.v };
    if (p.label && STRUCTURES[p.label]) { v.highlight = p.label; show(p.label); }
    else { v.highlight = null; info.innerHTML = ''; info.append(h('div', { class: 'muted' }, `${t('nothing')} · `, h('span', { class: 'mono', dir: 'ltr' }, `${p.hu} HU`))); }
    v.render();
  };
  resetBar();
  $('#sl').append(sliceSlider(v));
  applyVis();
}

// ---------------- quiz
function quiz() {
  const types = new Set(JSON.parse(localStorage.getItem('wcl.qtypes') || '["find","name","plane","window"]'));
  const sysOn = new Set(Object.keys(SYSTEMS));
  let count = 10;
  const present = S.vol.present.filter((id) => S.vol.area[id].total >= 60);
  const systemsHere = [...new Set(present.map((id) => STRUCTURES[id].sys))];
  const tog = (set, k, e) => { set.has(k) ? set.delete(k) : set.add(k); e.target.classList.toggle('on', set.has(k)); };
  shell(t('m_quiz'), h('div', { class: 'quizset card' },
    h('h3', {}, t('m_quiz')),
    h('div', { class: 'chips' }, ['find', 'name', 'plane', 'window'].map((k) => h('button', { class: 'chip' + (types.has(k) ? ' on' : ''), onclick: (e) => tog(types, k, e) }, t('q_' + k)))),
    h('h4', {}, t('systems')),
    h('div', { class: 'chips' }, systemsHere.map((s) => h('button', { class: 'chip on', onclick: (e) => tog(sysOn, s, e) }, SYSTEMS[s].en))),
    h('h4', {}, t('questions')),
    h('div', { class: 'seg' }, [10, 20, 30].map((n) => h('button', { class: n === count ? 'on' : '', onclick: (e) => { count = n; [...e.target.parentNode.children].forEach((b) => b.classList.toggle('on', b === e.target)); } }, n))),
    h('div', {}, h('button', { class: 'btn primary big', onclick: () => {
      if (!types.size) return;
      localStorage.setItem('wcl.qtypes', JSON.stringify([...types]));
      const pool = present.filter((id) => sysOn.has(STRUCTURES[id].sys));
      runQuiz([...types], pool.length ? pool : present, count);
    } }, t('start')))));
}
function weightedPick(pool) {
  // structures answered wrongly before come up more often
  const w = pool.map((id) => { const r = S.prog.s[id]; return r ? 1 + 3 * (1 - r[1] / r[0]) : 1.5; });
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x <= 0) return pool[i]; }
  return pool[pool.length - 1];
}
function runQuiz(types, pool, total) {
  let n = 0, score = 0; const missed = new Set();
  const vh = h('div', { class: 'vhost' });
  const qbox = h('div', { class: 'card qbox' });
  const head = h('div', { class: 'qhead' });
  shell(t('m_quiz'), h('div', { class: 'split' }, h('div', { class: 'vcol' }, vh), h('aside', { class: 'side' }, head, qbox)));
  const v = viewer(vh, { labels: false });
  const nextQ = () => {
    if (n >= total) return finish();
    n++;
    head.innerHTML = ''; head.append(h('b', {}, `${n} / ${total}`), h('span', {}, `${t('score')}: ${score}`));
    v.highlight = null; v.highlightOnly = false; v.labels = false; v.marker = null; v.onTap = null; v.tool = 'scroll'; v.showOrient = true;
    const type = pick(types);
    qbox.innerHTML = '';
    const fb = h('div', { class: 'fb' });
    const nextBtn = h('button', { class: 'btn primary', disabled: true, onclick: nextQ }, t('next'));
    let answered = false;
    const finishQ = (ok, id) => { if (answered) return; answered = true; if (ok) score++; else if (id) missed.add(id); record(id, ok); nextBtn.disabled = false; head.lastChild.textContent = `${t('score')}: ${score}`; };
    const goodPlane = (id) => shuffle(['axial', 'coronal', 'sagittal']).find((p) => S.vol.maxArea(id, p) >= 40) || ['axial', 'coronal', 'sagittal'].sort((a, b) => S.vol.maxArea(id, b) - S.vol.maxArea(id, a))[0];
    if (type === 'find' || type === 'name') {
      const id = weightedPick(pool), s = STRUCTURES[id], plane = goodPlane(id);
      v.setPlane(plane, false); v.setWindow(400, 40); v.setSlice(S.vol.bestSlice(id, plane, true));
      if (type === 'find') {
        qbox.append(h('div', { class: 'qtype' }, t('q_find')), h('p', { class: 'qtext' }, t('tapThe') + ' '), nameEl(id, true), fb, nextBtn);
        v.onTap = (p) => {
          if (answered) return;
          // tolerance: accept a tap within 1 voxel of the structure edge
          let ok = p.label === id;
          if (!ok) for (let du = -1; du <= 1 && !ok; du++) for (let dv = -1; dv <= 1 && !ok; dv++) { const g = S.vol.geom(v.plane); const uu = p.u + du, vv = p.v + dv; if (uu >= 0 && vv >= 0 && uu < g.w && vv < g.h && v.sample(uu, vv).label === id) ok = true; }
          v.marker = { u: p.u, v: p.v, color: ok ? '#4cbf86' : '#e5625c' };
          v.highlight = id; v.highlightOnly = true; v.render();
          fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = '';
          fb.append(ok ? t('correctMsg') : `${t('wrongMsg')}. ${t('youTapped')}: `, !ok ? (p.label && STRUCTURES[p.label] ? nameEl(p.label) : t('nothing')) : '', s.hint ? h('p', { class: 'hint', dir: 'ltr' }, s.hint) : '');
          finishQ(ok, id);
        };
      } else {
        v.highlight = id; v.highlightOnly = true; v.render();
        const same = pool.filter((x) => x !== id && STRUCTURES[x].sys === s.sys), other = pool.filter((x) => x !== id && STRUCTURES[x].sys !== s.sys);
        const opts = shuffle([id, ...shuffle(same).slice(0, 2), ...shuffle(other)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4));
        qbox.append(h('div', { class: 'qtype' }, t('q_name')), h('p', { class: 'qtext' }, t('nameThis')),
          h('div', { class: 'choices col' }, opts.map((o) => h('button', { class: 'btn', onclick: (e) => {
            if (answered) return; const ok = o === id;
            e.currentTarget.classList.add(ok ? 'ok' : 'bad');
            if (!ok) [...e.currentTarget.parentNode.children][opts.indexOf(id)].classList.add('ok');
            fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = ''; fb.append(ok ? t('correctMsg') : t('wrongMsg'), s.hint ? h('p', { class: 'hint', dir: 'ltr' }, s.hint) : '');
            finishQ(ok, id);
          } }, nameEl(o)))), fb, nextBtn);
      }
    } else if (type === 'plane') {
      const p = pick(['axial', 'coronal', 'sagittal']);
      v.setPlane(p, false); v.setWindow(400, 40); v.showOrient = false;
      v.setSlice(Math.floor(S.vol.nSlices(p) * (0.3 + Math.random() * 0.4))); v.render();
      qbox.append(h('div', { class: 'qtype' }, t('q_plane')), h('p', { class: 'qtext' }, t('whichPlane')),
        h('div', { class: 'choices' }, ['axial', 'coronal', 'sagittal'].map((c) => h('button', { class: 'btn', onclick: (e) => {
          if (answered) return; const ok = c === p; e.currentTarget.classList.add(ok ? 'ok' : 'bad');
          fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? t('correctMsg') : `${t('wrongMsg')} - ${t(p)}`; v.showOrient = true; v.render(); finishQ(ok, null);
        } }, t(c)))), fb, nextBtn);
    } else {
      const p = pick(PRESETS);
      v.setPlane(pick(['axial', 'coronal']), false); v.setSlice(Math.floor(S.vol.nSlices(v.plane) * (0.3 + Math.random() * 0.4))); v.setWindow(p.ww, p.wl);
      const opts = shuffle([p, ...shuffle(PRESETS.filter((x) => x !== p)).slice(0, 3)]);
      qbox.append(h('div', { class: 'qtype' }, t('q_window')), h('p', { class: 'qtext' }, t('whichWindow')),
        h('div', { class: 'choices col' }, opts.map((c) => h('button', { class: 'btn', onclick: (e) => {
          if (answered) return; const ok = c === p; e.currentTarget.classList.add(ok ? 'ok' : 'bad');
          fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = `${ok ? t('correctMsg') : t('wrongMsg')} - W ${p.ww} / L ${p.wl}`; finishQ(ok, null);
        } }, c.en))), fb, nextBtn);
    }
  };
  const finish = () => {
    qbox.innerHTML = '';
    qbox.append(h('h3', {}, t('done')), h('div', { class: 'bigscore' }, `${score} / ${total}`),
      missed.size ? h('div', {}, h('div', { class: 'muted' }, t('missed')), h('div', { class: 'col' }, [...missed].map((id) => nameEl(id)))) : '',
      h('div', { class: 'choices' }, h('button', { class: 'btn primary', onclick: () => go('quiz') }, t('again')), h('button', { class: 'btn', onclick: () => go('home') }, t('home'))));
  };
  nextQ();
}

const ICONS = {
  tumours: '<svg viewBox="0 0 48 48" fill="none" stroke-width="2"><ellipse cx="24" cy="25" rx="18" ry="13" stroke="#9aa2ac"/><ellipse cx="16" cy="24" rx="6" ry="8" fill="#3b3f46" stroke="none"/><ellipse cx="32" cy="24" rx="6" ry="8" fill="#3b3f46" stroke="none"/><circle cx="33" cy="21" r="3" fill="#dfe3e8" stroke="none"/><circle cx="33" cy="21" r="5.5" stroke="#e5625c"/></svg>',
  rtbasics: '<svg viewBox="0 0 48 48" fill="none" stroke-width="2.2"><path d="M8 40V18l16-10 16 10v22z" stroke="#9aa2ac"/><path d="M24 14v12" stroke="#e3a33d"/><path d="M18 22l6 6 6-6" stroke="#e3a33d"/><ellipse cx="24" cy="34" rx="7" ry="4" stroke="#4b93d6"/><circle cx="24" cy="34" r="1.8" fill="#e5625c" stroke="none"/></svg>',
  contour: '<svg viewBox="0 0 48 48" fill="none" stroke-width="2.5"><path d="M14 30c-4-8 2-18 11-18s13 8 10 15-9 9-14 8" stroke="#ffd600" stroke-linecap="round"/><path d="M30 36l8 8" stroke="#e3a33d" stroke-linecap="round"/><circle cx="24" cy="24" r="5" fill="#4cbf86" stroke="none"/></svg>',
  basics: '<svg viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect x="6" y="18" width="36" height="12" rx="2" fill="url(#g)" stroke="#4b93d6"/><path d="M16 14v20M32 14v20" stroke="#e3a33d" stroke-width="2"/></svg>',
  planes: '<svg viewBox="0 0 48 48" fill="none" stroke="#4b93d6" stroke-width="2"><path d="M8 30l16-8 16 8-16 8z"/><path d="M24 6v32" stroke="#e3a33d"/><path d="M10 14h28v14" stroke="#4cbf86"/></svg>',
  atlas: '<svg viewBox="0 0 48 48" fill="none" stroke-width="2"><ellipse cx="24" cy="25" rx="16" ry="13" stroke="#9aa2ac"/><path d="M12 22c4-6 10-6 12-2s-6 8-10 6" fill="#b05c3c" stroke="#d77"/><circle cx="31" cy="27" r="4" fill="#4b93d6" stroke="none"/><path d="M36 10l6-4" stroke="#e3a33d"/></svg>',
  quiz: '<svg viewBox="0 0 48 48" fill="none" stroke-width="2.5"><circle cx="24" cy="24" r="16" stroke="#4b93d6"/><path d="M19 19a5 5 0 1 1 7 4.6c-1.4.7-2 1.6-2 3.2" stroke="#e3a33d" stroke-linecap="round"/><circle cx="24" cy="33" r="1.6" fill="#e3a33d" stroke="none"/></svg>',
};

// ---------------- boot
async function loadCase(id) {
  const c = S.cases.find((x) => x.id === id) || S.cases[0];
  S.caseId = c.id; localStorage.setItem('wcl.case', c.id);
  $('#app').innerHTML = `<div class="loading">${t('loading')}</div>`;
  S.vol = await Volume.load(`cases/${c.id}`);
}
async function boot() {
  try {
    S.cases = window.EMBED ? window.EMBED.cases : await (await fetch('cases/index.json')).json();
    await loadCase(S.caseId);
    go('home');
  } catch (e) {
    $('#app').innerHTML = `<div class="loading err">Could not load: ${e.message}</div>`;
    console.error(e);
  }
  if (!window.EMBED && 'serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { const o = $('#offl'); if (o) o.textContent = t('offline'); }).catch((e) => console.warn('SW', e));
  }
}
document.addEventListener('gesturestart', (e) => e.preventDefault());
boot();
