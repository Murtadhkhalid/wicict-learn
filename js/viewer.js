// wiciCT Learn - volume loading and the touch slice viewer.
'use strict';

function b64ToBytes(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function fetchGz(url) {
  // single-file build: data is embedded as base64 gzip in window.EMBED
  if (window.EMBED && window.EMBED.files[url]) {
    const bytes = b64ToBytes(window.EMBED.files[url]);
    delete window.EMBED.files[url]; // free the text copy (iPad memory)
    const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(ds).arrayBuffer());
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const ds = r.body.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(ds).arrayBuffer());
}

class Volume {
  static async load(base) {
    const meta = window.EMBED ? window.EMBED.meta[base] : await (await fetch(`${base}/case.json`)).json();
    const [ctB, labB] = await Promise.all([fetchGz(`${base}/ct.bin.gz`), fetchGz(`${base}/labels.bin.gz`)]);
    const v = new Volume();
    v.meta = meta;
    [v.nx, v.ny, v.nz] = meta.dims;
    v.sp = meta.spacing;
    v.ct = new Int16Array(ctB.buffer, ctB.byteOffset, ctB.byteLength / 2);
    v.lab = labB;
    if (v.ct.length !== v.nx * v.ny * v.nz || v.lab.length !== v.ct.length) throw new Error('Case files do not match case.json dims');
    v.indexAreas();
    return v;
  }
  idx(x, y, z) { return (z * this.ny + y) * this.nx + x; }
  // per-structure slice areas in each plane, used to pick good slices for teaching and quizzes
  indexAreas() {
    const { nx, ny, nz, lab } = this;
    this.area = {};
    const get = (id) => this.area[id] || (this.area[id] = { axial: new Uint32Array(nz), coronal: new Uint32Array(ny), sagittal: new Uint32Array(nx), total: 0 });
    let i = 0;
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) {
      const l = lab[i];
      if (!l) continue;
      const a = get(l);
      a.axial[z]++; a.coronal[y]++; a.sagittal[x]++; a.total++;
    }
    this.present = Object.keys(this.area).map(Number).filter((id) => this.area[id].total >= 30 && STRUCTURES[id]).sort((a, b) => a - b);
  }
  nSlices(plane) { return plane === 'axial' ? this.nz : plane === 'coronal' ? this.ny : this.nx; }
  // slice index with the largest cross-section of a structure; with random=true, any slice with >= 60% of the max
  bestSlice(id, plane, random = false) {
    const arr = this.area[id][plane];
    let m = 0, mi = 0;
    for (let k = 0; k < arr.length; k++) if (arr[k] > m) { m = arr[k]; mi = k; }
    if (!random) return mi;
    const ok = [];
    for (let k = 0; k < arr.length; k++) if (arr[k] >= 0.6 * m) ok.push(k);
    return ok[Math.floor(Math.random() * ok.length)];
  }
  maxArea(id, plane) { return Math.max(...this.area[id][plane]); }
  // 2D geometry of a plane: width/height in voxels and pixel size in mm
  geom(plane) {
    const { nx, ny, nz, sp } = this;
    if (plane === 'axial') return { w: nx, h: ny, pw: sp[0], ph: sp[1] };
    if (plane === 'coronal') return { w: nx, h: nz, pw: sp[0], ph: sp[2] };
    return { w: ny, h: nz, pw: sp[1], ph: sp[2] };
  }
  // map 2D slice pixel (u,v) of a plane at slice s to voxel (x,y,z). Coronal/sagittal: superior at top. Sagittal: anterior on the left.
  voxel(plane, s, u, v) {
    if (plane === 'axial') return [u, v, s];
    if (plane === 'coronal') return [u, s, this.nz - 1 - v];
    return [s, u, this.nz - 1 - v];
  }
  // position of voxel (x,y,z) on a plane as (u,v), and its slice index
  project(plane, x, y, z) {
    if (plane === 'axial') return { s: z, u: x, v: y };
    if (plane === 'coronal') return { s: y, u: x, v: this.nz - 1 - z };
    return { s: x, u: y, v: this.nz - 1 - z };
  }
}

const ORIENT = { axial: ['R', 'L', 'A', 'P'], coronal: ['R', 'L', 'S', 'I'], sagittal: ['A', 'P', 'S', 'I'] }; // left, right, top, bottom

class SliceViewer {
  constructor(host, opts = {}) {
    this.host = host;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'vcanvas';
    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.img = document.createElement('canvas');
    this.ovl = document.createElement('canvas');
    this.plane = opts.plane || 'axial';
    this.ww = 400; this.wl = 40;
    this.labels = opts.labels ?? false;
    this.opacity = 0.45;
    this.visible = null;      // Set of structure ids, null = all
    this.highlight = null;    // one structure id drawn strongly (others dimmed or hidden)
    this.highlightOnly = false;
    this.tool = 'scroll';     // 'scroll' | 'wl'
    this.zoom = 1; this.panX = 0; this.panY = 0;
    this.cross = null;        // {x,y,z} crosshair voxel (planes lesson)
    this.marker = null;       // {u,v,color} tap marker
    this.showInfo = opts.info ?? true;
    this.showOrient = opts.orient ?? true;
    this.onTap = null; this.onSlice = null; this.onWL = null;
    this.slice = 0;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.bindPointers();
  }
  setVolume(vol) { this.vol = vol; this.slice = Math.floor(vol.nSlices(this.plane) / 2); this.zoom = 1; this.panX = this.panY = 0; this.render(); }
  setPlane(p, keepPos = true) {
    if (!this.vol) { this.plane = p; return; }
    let pos = null;
    if (keepPos) pos = this.cross || this.centreVoxel();
    this.plane = p; this.zoom = 1; this.panX = this.panY = 0;
    this.slice = pos ? this.vol.project(p, ...pos).s : Math.floor(this.vol.nSlices(p) / 2);
    this.render(); this.onSlice && this.onSlice(this.slice);
  }
  centreVoxel() { const g = this.vol.geom(this.plane); return this.vol.voxel(this.plane, this.slice, g.w >> 1, g.h >> 1); }
  setSlice(s) {
    const n = this.vol.nSlices(this.plane);
    s = Math.max(0, Math.min(n - 1, Math.round(s)));
    if (s === this.slice) return;
    this.slice = s; this.render(); this.onSlice && this.onSlice(s);
  }
  setWindow(ww, wl) { this.ww = Math.max(1, ww); this.wl = wl; this.render(); this.onWL && this.onWL(this.ww, this.wl); }
  resize() {
    const r = this.host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width < 2 || r.height < 2) return;
    this.cw = r.width; this.ch = r.height;
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
    this.canvas.style.width = r.width + 'px'; this.canvas.style.height = r.height + 'px';
    this.dpr = dpr;
    this.render();
  }
  // screen transform: fit plane into the canvas keeping mm aspect
  layout() {
    const g = this.vol.geom(this.plane);
    const mmW = g.w * g.pw, mmH = g.h * g.ph;
    const fit = Math.min(this.cw / mmW, this.ch / mmH) * 0.96 * this.zoom;
    const dw = mmW * fit, dh = mmH * fit;
    return { g, dx: (this.cw - dw) / 2 + this.panX, dy: (this.ch - dh) / 2 + this.panY, dw, dh, sx: dw / g.w, sy: dh / g.h };
  }
  screenToPixel(cx, cy) {
    const L = this.layout();
    const u = Math.floor((cx - L.dx) / L.sx), v = Math.floor((cy - L.dy) / L.sy);
    if (u < 0 || v < 0 || u >= L.g.w || v >= L.g.h) return null;
    return { u, v };
  }
  screenToPixelF(cx, cy) { const L = this.layout(); return { u: (cx - L.dx) / L.sx, v: (cy - L.dy) / L.sy }; }
  pixelToScreen(u, v) { const L = this.layout(); return { x: L.dx + (u + 0.5) * L.sx, y: L.dy + (v + 0.5) * L.sy }; }
  sample(u, v) {
    const [x, y, z] = this.vol.voxel(this.plane, this.slice, u, v);
    const i = this.vol.idx(x, y, z);
    return { x, y, z, hu: this.vol.ct[i], label: this.vol.lab[i] };
  }
  render() {
    if (!this.vol || !this.cw) return;
    const vol = this.vol, g = vol.geom(this.plane);
    if (this.img.width !== g.w || this.img.height !== g.h) { this.img.width = this.ovl.width = g.w; this.img.height = this.ovl.height = g.h; }
    const ictx = this.img.getContext('2d'), octx = this.ovl.getContext('2d');
    const id = ictx.createImageData(g.w, g.h), od = octx.createImageData(g.w, g.h);
    const lo = this.wl - this.ww / 2, scale = 255 / this.ww;
    const labs = new Uint8Array(g.w * g.h);
    let p = 0;
    for (let v = 0; v < g.h; v++) for (let u = 0; u < g.w; u++, p++) {
      const [x, y, z] = vol.voxel(this.plane, this.slice, u, v);
      const i = (z * vol.ny + y) * vol.nx + x;
      let c = (vol.ct[i] - lo) * scale;
      c = c < 0 ? 0 : c > 255 ? 255 : c;
      const q = p * 4;
      id.data[q] = id.data[q + 1] = id.data[q + 2] = c; id.data[q + 3] = 255;
      labs[p] = vol.lab[i];
    }
    ictx.putImageData(id, 0, 0);
    const drawLabels = this.labels || this.highlight;
    if (drawLabels) {
      const a = Math.round(this.opacity * 255);
      for (let v = 0; v < g.h; v++) for (let u = 0; u < g.w; u++) {
        const pp = v * g.w + u, l = labs[pp];
        if (!l || !STRUCTURES[l]) continue;
        const isH = this.highlight === l;
        if (this.highlightOnly && !isH) continue;
        if (!isH && (!this.labels || (this.visible && !this.visible.has(l)))) continue;
        const edge = (u === 0 || labs[pp - 1] !== l) || (u === g.w - 1 || labs[pp + 1] !== l) || (v === 0 || labs[pp - g.w] !== l) || (v === g.h - 1 || labs[pp + g.w] !== l);
        const rgb = isH ? [0, 229, 255] : STRUCTURES[l].rgb, q = pp * 4;
        od.data[q] = rgb[0]; od.data[q + 1] = rgb[1]; od.data[q + 2] = rgb[2];
        // when one structure is selected, the others fade so it stands out
        const dim = this.highlight && !isH ? 0.35 : 1;
        od.data[q + 3] = Math.round((edge ? 255 : isH ? Math.max(a, 120) : a) * dim);
      }
    }
    octx.putImageData(od, 0, 0);

    const ctx = this.ctx, dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, this.cw, this.ch);
    const L = this.layout();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.img, L.dx, L.dy, L.dw, L.dh);
    if (drawLabels) { ctx.imageSmoothingEnabled = false; ctx.drawImage(this.ovl, L.dx, L.dy, L.dw, L.dh); }
    if (this.cross) {
      const pr = vol.project(this.plane, ...this.cross), s = this.pixelToScreen(pr.u, pr.v);
      ctx.strokeStyle = 'rgba(75,200,255,.75)'; ctx.lineWidth = 1; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(L.dx, s.y); ctx.lineTo(L.dx + L.dw, s.y); ctx.moveTo(s.x, L.dy); ctx.lineTo(s.x, L.dy + L.dh); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (this.marker) {
      const s = this.pixelToScreen(this.marker.u, this.marker.v);
      ctx.strokeStyle = this.marker.color || '#ffd600'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.font = '600 15px -apple-system, "SF Pro Text", "Segoe UI", sans-serif';
    if (this.post) this.post(ctx, L);
    if (this.showOrient) {
      const o = ORIENT[this.plane];
      ctx.fillStyle = '#e3a33d'; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left'; ctx.fillText(o[0], 8, this.ch / 2);
      ctx.textAlign = 'right'; ctx.fillText(o[1], this.cw - 8, this.ch / 2);
      ctx.textAlign = 'center'; ctx.fillText(o[2], this.cw / 2, 14); ctx.fillText(o[3], this.cw / 2, this.ch - 14);
    }
    if (this.showInfo) {
      ctx.font = '12px -apple-system, "SF Pro Text", "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(223,227,232,.85)'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(`${this.plane[0].toUpperCase()}${this.plane.slice(1)}  ${this.slice + 1}/${vol.nSlices(this.plane)}`, 10, 8);
      ctx.textAlign = 'right';
      ctx.fillText(`W ${Math.round(this.ww)}  L ${Math.round(this.wl)}`, this.cw - 10, 8);
    }
  }
  bindPointers() {
    const c = this.canvas, pts = new Map();
    let start = null, pinch = null, accum = 0;
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (pts.size === 1) {
        start = { x: e.offsetX, y: e.offsetY, t: performance.now(), slice: this.slice, ww: this.ww, wl: this.wl, moved: false }; accum = 0;
        if (this.tool === 'draw' && this.onDraw && this.vol) { start.drawing = true; this.onDraw('start', this.screenToPixelF(e.offsetX, e.offsetY)); }
      }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, zoom: this.zoom, panX: this.panX, panY: this.panY };
        if (start) { start.moved = true; if (start.drawing) { start.drawing = false; this.onDraw('cancel'); } }
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !this.vol) return;
      pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        this.zoom = Math.max(1, Math.min(8, pinch.zoom * d / pinch.d));
        this.panX = pinch.panX + (cx - pinch.cx); this.panY = pinch.panY + (cy - pinch.cy);
        if (this.zoom === 1) { this.panX = this.panY = 0; }
        this.render();
        return;
      }
      if (!start) return;
      if (start.drawing) { start.moved = true; this.onDraw('move', this.screenToPixelF(e.offsetX, e.offsetY)); return; }
      const dx = e.offsetX - start.x, dy = e.offsetY - start.y;
      if (!start.moved && Math.hypot(dx, dy) > 8) start.moved = true;
      if (!start.moved) return;
      if (this.tool === 'wl') this.setWindow(start.ww + dx * 4, start.wl - dy * 2);
      else if (this.tool === 'scroll' || this.tool === 'scrollonly') {
        // one finger up/down = scroll slices (about 6 px per slice)
        const n = this.vol.nSlices(this.plane), step = Math.max(3, Math.min(8, this.ch / n));
        this.setSlice(start.slice - dy / step);
      }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0 && start) {
        if (start.drawing) { this.onDraw('end'); start = null; return; }
        if (!start.moved && performance.now() - start.t < 500 && this.onTap && this.vol) {
          const px = this.screenToPixel(e.offsetX, e.offsetY);
          if (px) this.onTap({ ...px, ...this.sample(px.u, px.v) });
        }
        start = null;
      }
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('wheel', (e) => { e.preventDefault(); if (!this.vol) return; accum += e.deltaY; const k = Math.trunc(accum / 40); if (k) { accum -= k * 40; this.setSlice(this.slice - k); } }, { passive: false });
  }
}
