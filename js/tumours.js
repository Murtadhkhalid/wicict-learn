// wiciCT Learn - Tumour cases: real CT scans with an expert tumour outline, for learning to SEE tumours on CT.
// Data: Medical Segmentation Decathlon (CC BY-SA 4.0). Case files are built by tools/make_tumour_case.py.
// Loaded after rt_anim2.js and before app.js. Uses h(), shell(), t(), PRESETS, Volume, SliceViewer, animCanvas, txt.
'use strict';

const TUM_SOURCE = 'Medical Segmentation Decathlon (Simpson et al. 2019; Antonelli et al. 2022), CC BY-SA 4.0, http://medicaldecathlon.com. Cropped around the tumour and resampled for the iPad.';
const KHAN = 'Khan FM, Gibbons JP. Khan’s The Physics of Radiation Therapy, 5th ed. 2014';

// Teaching text per case. Measured numbers (size, HU) come from tumours/index.json, built from the expert label.
const TUM_TEXT = {
  'lung-nodule': {
    site: 'Lung', title: 'Peripheral lung nodule', preset: 'Lung', alt: 'Soft tissue',
    clue: 'Use the lung window. Scroll up and down: a vessel continues from slice to slice as a tube, but a nodule appears, grows and disappears like a ball.',
    findings: [
      'A round, solid soft-tissue nodule in the <b>left upper lung</b>, surrounded by aerated lung (screen right = patient left).',
      'It does not touch the mediastinum or the chest wall: it is surrounded by lung on all sides.',
      'On the soft-tissue window it is easy to miss, because the lung around it is black; the lung window shows it best.',
    ],
    rt: [
      'A small, well-defined, peripheral tumour like this is the classic setting for <b>stereotactic body radiation therapy (SBRT)</b>: very high dose per fraction (6 to 30 Gy) in five fractions or fewer, for well-circumscribed tumours of about 5 cm or less (Khan, Ch. 22.1, p. 467).',
      'Lung tumours move with breathing. Motion is usually measured with a <b>4D CT</b>; the maximum intensity projection (MIP) shows the full path of the tumour and is used to draw the internal target volume (ITV) (Khan, Ch. 22.2 B, pp. 469–470).',
    ],
    quiz: [
      ['Which window shows this nodule best?', ['Lung window (W1500 / L-600)', 'Brain window (W80 / L40)', 'Liver window (W150 / L30)', 'Bone window (W1800 / L400)'], 0],
      ['While scrolling, how do you tell a nodule from a vessel seen end-on?', ['A nodule appears and disappears over a few slices; a vessel continues as a tube and branches', 'A nodule is always brighter than any vessel', 'Vessels are only seen on the bone window', 'There is no way to tell on CT'], 0],
      ['Why is this tumour a typical SBRT target?', ['It is small (about 5 cm or less), well defined and peripheral', 'It invades the mediastinum', 'It is larger than 10 cm', 'It is in the brain'], 0],
    ],
  },
  'lung-mass': {
    site: 'Lung', title: 'Large lung mass', preset: 'Lung', alt: 'Soft tissue',
    clue: 'Compare the two lungs on the lung window first, then switch to the soft-tissue window to see where the mass meets the mediastinum and chest wall.',
    findings: [
      'A large soft-tissue mass in the <b>anterior left upper chest</b>, abutting the anterior chest wall and the left side of the mediastinum.',
      'Its mean density is close to soft tissue (about 0 HU on this scan), not lung (about −800 HU).',
      'On the soft-tissue window the border between tumour, mediastinal fat and vessels is easier to judge; on the lung window the border with aerated lung is clearer. Use both.',
    ],
    rt: [
      'A bulky tumour touching the mediastinum is too large for SBRT; such tumours are usually treated with conventionally fractionated radiotherapy, often with chemotherapy, using 3D-CRT, IMRT or VMAT.',
      'The GTV is the visible tumour. Margins are then added for microscopic spread (CTV), internal motion (ITV) and set-up error (PTV) (Khan, Ch. 11.8 A, pp. 189–190). Organs at risk here include the spinal cord, oesophagus, heart and the remaining lung.',
      'This is a diagnostic scan. A planning CT is taken in the treatment position on a flat couch top, because diagnostic scans on a curved table have limited use for planning (Khan, Ch. 12.1, p. 198).',
    ],
    quiz: [
      ['To judge where the mass meets mediastinal fat and vessels, which window helps most?', ['Soft tissue (W400 / L40)', 'Lung (W1500 / L-600)', 'Bone (W1800 / L400)', 'No window, use the HU number only'], 0],
      ['The GTV is defined as…', ['The gross demonstrable extent and location of the tumour', 'The tumour plus a margin for set-up error', 'All tissue that receives 50% of the dose', 'The organ at risk plus a margin'], 0],
      ['Which margin accounts for breathing motion of the CTV?', ['Internal margin, giving the ITV', 'Set-up margin only', 'The PRV margin', 'No margin is needed in the lung'], 0],
    ],
  },
  'liver-lesion': {
    site: 'Liver', title: 'Liver lesion', preset: 'Liver', alt: 'Soft tissue',
    clue: 'Use the narrow liver window. A lesion that is darker (hypodense) than the enhancing liver stands out; on a wide window it can almost vanish.',
    findings: [
      'A large, rounded <b>hypodense</b> (darker than liver) lesion in the anterior liver, to the right of the midline (screen left).',
      'Its mean density is about 50 HU, against roughly 100 HU or more for the enhancing liver around it. Look at the coronal view too: the lesion reaches the lower edge of the liver.',
            'The data set does not state whether it is a primary liver cancer or a metastasis; CT appearance alone cannot always tell, and the clinical history matters.',
    ],
    rt: [
      'Liver tumours are one of the main extracranial SBRT sites (Khan, Ch. 22.1, p. 467). The healthy liver volume that must be spared is a key planning limit.',
      'The liver moves with breathing, so motion management (abdominal compression, breath hold or gating) and image guidance are used (Khan, Ch. 22.2 B, pp. 468–470).',
      'Lesions are often seen best in one contrast phase only, so contouring is usually done with the diagnostic contrast scans or MRI registered to the planning CT.',
    ],
    quiz: [
      ['Why is a narrow liver window (W150 / L30) useful here?', ['Small differences in density between lesion and liver become visible', 'It shows the lung nodules better', 'It makes bone detail sharper', 'It removes noise from the image'], 0],
      ['"Hypodense" means the lesion is…', ['Darker than the surrounding liver on CT', 'Brighter than the surrounding liver', 'The same density as bone', 'Full of air'], 0],
    ],
  },
  'pancreas-tumour': {
    site: 'Pancreas', title: 'Pancreatic tumour', preset: 'Soft tissue', alt: 'Liver',
    clue: 'Follow the pancreas from the head (next to the duodenum) to the tail (near the spleen). Look for a part that is darker than the rest of the enhancing gland.',
    findings: [
      'A rounded <b>hypodense</b> mass in the <b>head of the pancreas</b>, darker than the enhancing pancreatic tissue (green outline).',
      'It lies next to the duodenum, in front of the inferior vena cava and close to the superior mesenteric vessels.',
      'Its mean density is low (about 14 HU), so it may be partly cystic. The data set includes several pancreatic tumour types and does not state which one this is.',
    ],
    rt: [
      'Pancreatic cancer is treated with chemoradiotherapy or SBRT in selected patients (Khan, Ch. 22.1, p. 467 lists the pancreas among SBRT sites).',
      'The duodenum, stomach and small bowel lie very close and limit the dose; this is why the tumour and these organs must be outlined carefully.',
      'The pancreas moves with breathing like the liver, so motion management is needed (Khan, Ch. 22.2 B, pp. 468–470).',
    ],
    quiz: [
      ['Which organs most often limit the radiotherapy dose to a pancreatic tumour?', ['Duodenum, stomach and small bowel', 'Lens and optic nerves', 'Bladder and rectum', 'Thyroid and larynx'], 0],
      ['Which part of the pancreas lies in the curve of the duodenum?', ['The head', 'The tail', 'The body', 'None, the pancreas does not touch the duodenum'], 0],
    ],
  },
  'pelvic-bowel': {
    site: 'Pelvis', title: 'Sigmoid colon tumour', preset: 'Soft tissue', alt: 'Bone',
    clue: 'Start between the iliac wings and follow the bowel loops one by one. A normal colon wall is thin; a tumour makes a thick, irregular segment with a narrow lumen.',
    findings: [
      'An irregular, <b>thick-walled segment of sigmoid colon</b> in the mid pelvis, in front of the sacrum, at the level of the iliac wings.',
      'The wall is thick over several centimetres and the lumen is narrowed. Compare it with the thin wall of the normal bowel loops around it.',
      'Scroll and use the coronal view: the tumour follows the curve of the bowel loop, so it looks different on every slice.',
    ],
    rt: [
      'Colon cancer is rarely treated with radiotherapy, because the bowel moves and surgery is the main treatment. <b>Rectal cancer</b>, lower in the pelvis, is very often treated with pre-operative radiotherapy or chemoradiotherapy. Rectal tumours are staged with MRI, and CT is used for planning.',
      'This case trains the key skill for pelvic radiotherapy: telling a tumour from normal bowel on CT. Bowel, bladder and femoral heads are the organs at risk in the pelvis.',
      'Bowel and bladder filling change from day to day, so a bladder-filling protocol and image guidance are used to keep the target in the field.',
    ],
    quiz: [
      ['What does a bowel tumour usually look like on CT?', ['A segment of thick, irregular wall that narrows the lumen', 'A thin wall with air inside', 'A bright calcified ring', 'Fluid outside the bowel only'], 0],
      ['Which bowel cancer is commonly treated with radiotherapy?', ['Rectal cancer', 'Sigmoid colon cancer', 'Transverse colon cancer', 'None, bowel is never irradiated'], 0],
    ],
  },
  'lung-rll-mass': {
    site: 'Lung', title: 'Round mass in the right lung', preset: 'Lung', alt: 'Soft tissue',
    clue: 'Lung window first. Scroll from the top of the slab down and compare right with left: one lung has a round soft-tissue ball in it.',
    findings: [
      'A round, well-defined soft-tissue mass in the <b>posterior right lung</b> (screen left), at the level of the main bronchi.',
      'Its edge is smooth and lobulated, and it reaches the pleura at the back. Its density is soft tissue (about 0 HU).',
      'On the coronal view it is a ball in the mid zone of the right lung.',
    ],
    rt: [
      'At about 4.5 to 5 cm, this tumour is at the upper size limit for SBRT, which is used for well-circumscribed tumours of about 5 cm or less (Khan, Ch. 22.1, p. 467). Larger or node-positive tumours get conventional fractionation, often with chemotherapy.',
      'A mass that touches the pleura or chest wall raises the question of chest wall dose; ribs and chest wall are organs at risk in SBRT for peripheral tumours.',
      'Posterior and lower lung tumours often move several millimetres with breathing; motion is measured with 4D CT and the ITV is drawn on the MIP (Khan, Ch. 22.2 B, pp. 469\u2013470).',
    ],
    quiz: [
      ['About how large can a lung tumour be for SBRT?', ['About 5 cm or less', 'Up to 15 cm', 'Any size, if the patient agrees', 'Only below 5 mm'], 0],
      ['On which 4D CT data set is the ITV usually drawn?', ['The maximum intensity projection (MIP)', 'The minimum intensity projection', 'The bone-window reconstruction', 'A single breath-hold phase only'], 0],
    ],
  },
  'lung-hilar': {
    site: 'Lung', title: 'Central tumour near the right hilum', preset: 'Lung', alt: 'Soft tissue',
    clue: 'This tumour is not a neat ball. Follow the right bronchi and vessels out from the hilum and look for the irregular mass behind them, next to the spine.',
    findings: [
      'An <b>irregular, spiculated mass</b> in the medial right lower lung, next to the right hilum and the spine.',
      'Its edge sends strands into the lung. The outline includes some aerated lung between the strands, which is why its mean density is low (about \u2212340 HU).',
      'Use the soft-tissue window to separate the tumour from the hilar vessels and the oesophagus; this is the hardest part of drawing a central GTV.',
    ],
    rt: [
      'A tumour close to the main bronchi, oesophagus or heart is called <b>central</b>. In central tumours very high doses per fraction can injure these structures, so the fractionation is often more cautious than for peripheral tumours.',
      'The GTV includes the visible tumour only; lung collapse or inflammation next to it should not be drawn as tumour. Contrast CT and PET help to separate them.',
      'Organs at risk here are the bronchi, oesophagus, spinal cord, heart and the rest of the lung. The PRV concept adds a margin around an organ at risk (Khan, Ch. 11.8 A.5, p. 190).',
    ],
    quiz: [
      ['Why is this tumour harder to outline than the round nodule?', ['Its edge is irregular and it touches the hilar vessels and airway', 'It is smaller than 5 mm', 'It is only visible on the bone window', 'It moves only on MRI'], 0],
      ['The PRV is\u2026', ['An organ at risk plus a margin for its motion and set-up error', 'The tumour plus all lymph nodes', 'The volume that receives 50% of the dose', 'The same as the GTV'], 0],
    ],
  },
  'lung-apex': {
    site: 'Lung', title: 'Tumour at the lung apex', preset: 'Lung', alt: 'Soft tissue',
    clue: 'Go to the top of the chest, above the aortic arch. Compare the two lung apices: one of them has a mass sitting on the back of the apex, next to the spine.',
    findings: [
      'An irregular mass in the <b>posterior apex of the right lung</b> (screen left), next to the vertebral body and the back of the upper ribs.',
      'On the coronal view it reaches high into the apex. Part of the outline is spiculated lung, so the mean density is low (about \u2212370 HU).',
      'Switch to the soft-tissue and bone windows and check the ribs and vertebra next to it. Tumours in this region that grow into the chest wall are called superior sulcus (Pancoast) tumours; this data set does not give the stage.',
    ],
    rt: [
      'Apical tumours lie close to the <b>brachial plexus</b> and the <b>spinal cord</b>. Both are serial organs at risk with strict dose limits, so they are outlined carefully on the planning CT.',
      'Apical tumours move little with breathing compared with lower-lobe tumours (Khan, Ch. 22.2 B, p. 470: motion is most significant in the lower lobes).',
      'Superior sulcus tumours are often treated with chemoradiotherapy before surgery; the planning CT must cover the whole apex and the neck base.',
    ],
    quiz: [
      ['Which organs at risk are next to a lung apex tumour?', ['Brachial plexus and spinal cord', 'Bladder and rectum', 'Lens and cochlea', 'Kidneys and liver'], 0],
      ['Where is breathing motion of lung tumours usually largest?', ['In the lower lobes', 'At the apex', 'It is the same everywhere', 'Lung tumours never move'], 0],
    ],
  },
  'liver-right': {
    site: 'Liver', title: 'Lesion in the right liver lobe', preset: 'Liver', alt: 'Soft tissue',
    clue: 'Use the liver window and look at the lower right lobe, near the right kidney. A darker, rounded area inside the bright liver is the lesion.',
    findings: [
      'A rounded <b>hypodense</b> lesion in the <b>lower right lobe of the liver</b>, just in front of the right kidney.',
      'The liver around it enhances brightly, so the lesion is very clear on this scan. Its mean density is about 64 HU.',
      'This data set is from patients with primary or metastatic liver tumours and does not state the type of this one.',
    ],
    rt: [
      'The right kidney, duodenum and bowel lie close to the lower right liver and can limit the dose. The volume of healthy liver that stays below a dose threshold is one of the main limits in liver SBRT.',
      'The liver moves with breathing, mostly up and down (S-I). Compare how far the lesion extends on the coronal view, and remember that motion adds to this (Khan, Ch. 22.2 B, pp. 468\u2013470).',
      'Image guidance for liver tumours often uses implanted markers or the liver outline, because the tumour itself may not be visible on cone-beam CT.',
    ],
    quiz: [
      ['In which direction does the liver move most with breathing?', ['Superior-inferior (up and down)', 'Left-right', 'It does not move', 'Anterior only'], 0],
      ['Why are markers often used to guide liver SBRT?', ['The tumour may not be visible on cone-beam CT', 'Markers reduce the dose to the kidney', 'Markers replace the planning CT', 'They are needed for MRI only'], 0],
    ],
  },
};

// Intro lesson: animation + numbered steps + MCQ (owner rule for every RT lesson)
const TUM_INTRO = {
  key: 'tum-intro', title: 'How to find a tumour on CT',
  animCap: [
    'Soft-tissue window: the lungs are black and a small lung nodule is hidden in the black.',
    'Lung window: the nodule appears as a white spot in the grey lung.',
    'Scroll through the slices: the vessel continues as a tube, but the nodule appears and disappears like a ball.',
    'Outline the visible tumour: this is the GTV (gross tumour volume).',
    'Add margins: CTV for microscopic spread, then PTV for motion and set-up error.',
  ],
  body: [
    'Every tumour search follows the same order: <b>choose the right window</b>, <b>scroll through all slices</b>, <b>compare left with right and with normal anatomy</b>, then <b>check the other two planes</b>.',
    'Window choice matters: lung tumours are seen on the lung window, liver lesions on a narrow liver window, and bowel or pancreas tumours on the soft-tissue window. A CT number is a measure of X-ray attenuation, with water at 0 HU and air at −1000 HU (Khan, Ch. 12.1, p. 198).',
    'What you outline in these cases is the <b>GTV</b>, the gross demonstrable extent of the tumour. The CTV adds tissue with presumed microscopic tumour, the ITV adds internal motion, and the PTV adds set-up uncertainty (Khan, Ch. 11.8 A, pp. 189–190).',
    'In each case: first try to tap the tumour without help, then reveal the expert outline and compare. The outlines are expert research labels on diagnostic scans, not treatment-planning contours.',
  ],
  quiz: [
    ['What is the first step when looking for a lung nodule?', ['Set the lung window', 'Set the bone window', 'Measure the HU of the liver', 'Draw the PTV'], 0],
    ['A round density appears on 4 slices and then disappears; a tube next to it continues and branches. Which is the nodule?', ['The round density that appears and disappears', 'The tube that continues and branches', 'Both are vessels', 'Neither, nodules are only seen on MRI'], 0],
    ['Which volume contains only the visible tumour?', ['GTV', 'CTV', 'PTV', 'PRV'], 0],
  ],
};

ANIM.tumIntro = function (host) {
  animCanvas(host, 280, (ctx, w, h, tt) => {
    const T = 16, t = tt % T, step = t < 3 ? 0 : t < 6 ? 1 : t < 10 ? 2 : t < 13 ? 3 : 4;
    const cx = w / 2, cy = h / 2 + 6, rx = Math.min(w * 0.36, 210), ry = 100;
    const lungWin = step >= 1;
    // body
    ctx.fillStyle = '#8a8a8a'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    // lungs: black on soft-tissue window, dark grey on lung window
    ctx.fillStyle = lungWin ? '#3b3b3b' : '#000';
    [[-1, 0], [1, 0]].forEach(([s]) => { ctx.beginPath(); ctx.ellipse(cx + s * rx * 0.45, cy - 6, rx * 0.36, ry * 0.72, 0, 0, Math.PI * 2); ctx.fill(); });
    // mediastinum + spine
    ctx.fillStyle = lungWin ? '#d8d8d8' : '#a9a9a9'; ctx.beginPath(); ctx.ellipse(cx, cy - 10, rx * 0.12, ry * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.arc(cx, cy + ry * 0.68, 14, 0, Math.PI * 2); ctx.fill();
    // slice position while scrolling (step 2): 0..1..0
    const sc = step === 2 ? Math.sin(((t - 6) / 4) * Math.PI) : step < 2 ? 0.8 : 1;
    const nx = cx + rx * 0.52, ny = cy - 22;
    // vessel: a tube seen in cross-section that drifts across slices (always present)
    const vx = cx - rx * 0.4 + (step === 2 ? sc * 18 : 18), vy = cy + 8;
    ctx.fillStyle = lungWin ? '#e6e6e6' : '#000'; ctx.beginPath(); ctx.arc(vx, vy, 5, 0, Math.PI * 2); ctx.fill();
    // nodule: a sphere, so its cross-section grows and shrinks with slice position
    const nr = 15 * Math.sqrt(Math.max(0, 1 - Math.pow((1 - sc) * 1.6, 2)));
    if (nr > 0.5) { ctx.fillStyle = lungWin ? '#f0f0f0' : '#000'; ctx.beginPath(); ctx.arc(nx, ny, nr, 0, Math.PI * 2); ctx.fill(); }
    if (step >= 3) { // GTV
      const k = step === 3 ? ease((t - 10) / 1.5) : 1;
      ctx.strokeStyle = '#e5625c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(nx, ny, 16, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
      txt(ctx, 'GTV', nx, ny - 26, '#e5625c', 12, 'center', 700);
    }
    if (step === 4) {
      const k = ease((t - 13) / 1.2);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#e3a33d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(nx, ny, 16 + 9 * k, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#4b93d6'; ctx.beginPath(); ctx.arc(nx, ny, 16 + 18 * k, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      txt(ctx, 'CTV', nx + 40, ny + 30, '#e3a33d', 12, 'left', 700);
      txt(ctx, 'PTV', nx + 40, ny + 46, '#4b93d6', 12, 'left', 700);
    }
    // labels
    txt(ctx, lungWin ? 'Lung window  W1500 / L−600' : 'Soft-tissue window  W400 / L40', 12, 16, COL.amber, 13, 'left', 600);
    if (step === 2) {
      txt(ctx, 'Scrolling… slice ' + Math.round(10 + sc * 6), w - 12, 16, COL.muted, 12, 'right');
      txt(ctx, 'vessel', vx, vy + 18, COL.muted, 11);
      txt(ctx, 'nodule', nx, ny + 28, COL.muted, 11);
    }
    txt(ctx, 'R', 10, cy, COL.amber, 13, 'left', 700); txt(ctx, 'L', w - 10, cy, COL.amber, 13, 'right', 700);
    return step;
  });
};

// ---------------- data loading
let TUM_INDEX = null;
const TUM_CACHE = { id: null, vol: null, ptv: null };
async function tumIndex() {
  if (!TUM_INDEX) TUM_INDEX = window.EMBED && window.EMBED.tumours ? window.EMBED.tumours : await (await fetch('tumours/index.json')).json();
  return TUM_INDEX;
}
async function tumLoad(c) {
  if (TUM_CACHE.id === c.id) return TUM_CACHE.vol;
  TUM_CACHE.vol = null; TUM_CACHE.id = null; // free the previous case first (iPad memory)
  const base = `tumours/${c.id}`;
  const [ctB, mB] = await Promise.all([fetchGz(`${base}/ct.bin.gz`), fetchGz(`${base}/mask.bin.gz`)]);
  const v = new Volume();
  v.meta = { source: TUM_SOURCE, ...c };
  [v.nx, v.ny, v.nz] = c.dims; v.sp = c.spacing;
  v.ct = new Int16Array(ctB.buffer, ctB.byteOffset, ctB.byteLength / 2);
  v.lab = mB; // 1 = tumour, 2 = organ of origin
  if (v.ct.length !== v.nx * v.ny * v.nz || v.lab.length !== v.ct.length) throw new Error('Tumour case files do not match index.json dims');
  v.indexAreas();
  TUM_CACHE.id = c.id; TUM_CACHE.vol = v; TUM_CACHE.margin = {};
  return v;
}
// 3D expansion of the tumour by an ellipsoidal margin (mm), cached per margin. Returns Uint8Array (1 = inside GTV+margin).
function tumExpand(vol, mm) {
  if (TUM_CACHE.margin[mm]) return TUM_CACHE.margin[mm];
  const { nx, ny, nz, lab } = vol, [sx, sy, sz] = vol.sp, out = new Uint8Array(lab.length);
  const rx = Math.floor(mm / sx), ry = Math.floor(mm / sy), rz = Math.floor(mm / sz);
  const offs = [];
  for (let dz = -rz; dz <= rz; dz++) for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    if ((dx * sx) ** 2 + (dy * sy) ** 2 + (dz * sz) ** 2 <= mm * mm) offs.push([dx, dy, dz]);
  }
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const i = (z * ny + y) * nx + x;
    if (lab[i] !== 1) continue;
    out[i] = 1;
    // only surface voxels need to be expanded
    if (x > 0 && x < nx - 1 && y > 0 && y < ny - 1 && z > 0 && z < nz - 1 && lab[i - 1] === 1 && lab[i + 1] === 1 && lab[i - nx] === 1 && lab[i + nx] === 1 && lab[i - nx * ny] === 1 && lab[i + nx * ny] === 1) continue;
    for (const [dx, dy, dz] of offs) {
      const X = x + dx, Y = y + dy, Z = z + dz;
      if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
      out[(Z * ny + Y) * nx + X] = 1;
    }
  }
  TUM_CACHE.margin[mm] = out;
  return out;
}
// draw outlines of mask values on the current slice of a SliceViewer (used as viewer.post)
function tumOutline(v, layers) {
  const vol = v.vol, g = vol.geom(v.plane), L = v.layout();
  const c = v._tumC || (v._tumC = document.createElement('canvas'));
  if (c.width !== g.w || c.height !== g.h) { c.width = g.w; c.height = g.h; }
  const cx = c.getContext('2d'), id = cx.createImageData(g.w, g.h);
  for (const { arr, val, rgb, fill } of layers) {
    const m = new Uint8Array(g.w * g.h);
    let p = 0;
    for (let yy = 0; yy < g.h; yy++) for (let xx = 0; xx < g.w; xx++, p++) { const [x, y, z] = vol.voxel(v.plane, v.slice, xx, yy); m[p] = arr[vol.idx(x, y, z)] === val ? 1 : 0; }
    p = 0;
    for (let yy = 0; yy < g.h; yy++) for (let xx = 0; xx < g.w; xx++, p++) {
      if (!m[p]) continue;
      const edge = xx === 0 || yy === 0 || xx === g.w - 1 || yy === g.h - 1 || !m[p - 1] || !m[p + 1] || !m[p - g.w] || !m[p + g.w];
      if (!edge && !fill) continue;
      const q = p * 4;
      id.data[q] = rgb[0]; id.data[q + 1] = rgb[1]; id.data[q + 2] = rgb[2]; id.data[q + 3] = edge ? 255 : fill;
    }
  }
  cx.putImageData(id, 0, 0);
  const ctx = v.ctx; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, L.dx, L.dy, L.dw, L.dh);
}

// Tumour case files are cached on first open (and by "Save all"), in their own cache that survives app updates.
// Keep TUM_CACHE_NAME equal to TCACHE in sw.js; change both when any file in tumours/ changes.
const TUM_CACHE_NAME = 'wcl-tumours-2';
const tumFiles = (c) => [`tumours/${c.id}/ct.bin.gz`, `tumours/${c.id}/mask.bin.gz`];
async function tumIsSaved(c) {
  if (window.EMBED || !('caches' in window)) return true;
  try { const ch = await caches.open(TUM_CACHE_NAME); for (const f of tumFiles(c)) if (!(await ch.match(f))) return false; return true; } catch (e) { return false; }
}
async function tumSaveAll(idx, btn) {
  btn.disabled = true;
  let done = 0;
  try {
    const ch = await caches.open(TUM_CACHE_NAME);
    for (const c of idx) {
      for (const f of tumFiles(c)) if (!(await ch.match(f))) { const r = await fetch(f); if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); await ch.put(f, r); }
      done++; btn.textContent = `Saving\u2026 ${done} / ${idx.length}`;
    }
    btn.textContent = 'All cases saved for offline use';
  } catch (e) {
    btn.disabled = false; btn.textContent = `Saving stopped (${e.message}). Tap to try again.`;
  }
  document.querySelectorAll('[data-tumsaved]').forEach(async (el) => { el.textContent = (await tumIsSaved(idx.find((c) => c.id === el.dataset.tumsaved))) ? 'offline \u2713' : ''; });
}

// ---------------- screens
function tumProgress() { return JSON.parse(localStorage.getItem('wcl.tum') || '{}'); }
function tumSave(id, patch) { const p = tumProgress(); p[id] = { ...(p[id] || {}), ...patch }; localStorage.setItem('wcl.tum', JSON.stringify(p)); }

async function tumours() {
  let idx;
  try { idx = await tumIndex(); } catch (e) { shell(t('m_tumours'), h('div', { class: 'card' }, 'Could not load the tumour cases: ' + e.message)); return; }
  const prog = tumProgress(), ip = prog[TUM_INTRO.key];
  shell(t('m_tumours'), h('div', { class: 'home rt' },
    h('h2', {}, 'Tumour cases'),
    h('p', { class: 'muted' }, 'Real CT scans of patients with cancer, with the tumour outlined by experts. Find the tumour yourself first, then reveal the outline and read why it matters for radiotherapy.'),
    h('section', { class: 'card' }, h('h3', {}, 'Start here'),
      h('button', { class: 'srow', onclick: tumIntro },
        h('span', { class: 'lnum' + (ip && ip.done ? ' done' : '') }, ip && ip.done ? '✓' : 'i'),
        h('span', { class: 'sname' }, h('span', { class: 'en' }, TUM_INTRO.title)),
        ip && ip.of ? h('span', { class: 'muted small', style: 'margin-inline-start:auto' }, `${ip.score}/${ip.of}`) : '')),
    h('section', { class: 'card' }, h('h3', {}, 'Cases'),
      h('div', { class: 'col' }, idx.map((c, i) => {
        const tx = TUM_TEXT[c.id] || { site: '', title: c.id }, p = prog[c.id] || {};
        return h('button', { class: 'srow', onclick: () => tumCase(c) },
          h('span', { class: 'lnum' + (p.done ? ' done' : '') }, p.done ? '✓' : String(i + 1)),
          h('span', { class: 'sname' }, h('span', { class: 'en' }, tx.title), h('span', { class: 'muted small' }, `  ${tx.site} · ${c.extent_mm ? Math.max(c.extent_mm.RL, c.extent_mm.AP, c.extent_mm.SI) + ' mm' : ''}`)),
          h('span', { class: 'muted small', style: 'margin-inline-start:auto' }, p.of ? `${p.score}/${p.of}  ` : '', h('span', { 'data-tumsaved': c.id, class: 'ok' }, '')));
      })),
      window.EMBED ? '' : h('div', { class: 'choices' }, h('button', { class: 'btn', onclick: (e) => tumSaveAll(idx, e.currentTarget) },
        `Save all cases for offline use (${Math.round(idx.reduce((a, c) => a + (c.bytes || 0), 0) / 1e6)} MB)`)),
      window.EMBED ? '' : h('p', { class: 'muted small' }, 'Each case downloads the first time you open it and then works offline. Use the button to save all of them at once on Wi-Fi.')),
    h('section', { class: 'card' }, h('h3', {}, 'Sources'), h('ul', { class: 'src' },
      h('li', {}, 'CT and tumour labels: ', h('a', { href: 'http://medicaldecathlon.com', target: '_blank', rel: 'noopener' }, 'Medical Segmentation Decathlon'), ' (CC BY-SA 4.0). Antonelli M et al. Nat Commun 2022;13:4128.'),
      h('li', {}, KHAN + '. Chapter and page are given in each case.'))),
    h('p', { class: 'disc' }, 'For education only. These are research labels on diagnostic scans, not treatment-planning contours. Follow your department protocols for clinical decisions.')));
  document.querySelectorAll('[data-tumsaved]').forEach(async (el) => { if (await tumIsSaved(idx.find((c) => c.id === el.dataset.tumsaved))) el.textContent = 'offline \u2713'; });
}

function tumQuiz(box, quiz, onDone) {
  let answered = 0, score = 0;
  quiz.forEach(([q, opts, ans]) => {
    const order = shuffle(opts.map((o, k) => k));
    const fb = h('div', { class: 'fb' });
    const row = h('div', { class: 'choices col' }, order.map((k) => h('button', { class: 'btn', onclick: (e) => {
      if (row.dataset.done) return; row.dataset.done = 1; answered++;
      const ok = k === ans; if (ok) score++;
      e.currentTarget.classList.add(ok ? 'ok' : 'bad');
      if (!ok) [...row.children][order.indexOf(ans)].classList.add('ok');
      fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? 'Correct' : 'Not quite - the correct answer is highlighted';
      if (answered === quiz.length) onDone(score, quiz.length);
    } }, opts[k])));
    box.append(h('p', { class: 'qtext' }, q), row, fb);
  });
}

function tumIntro() {
  const ls = TUM_INTRO, quizBox = h('div', {}), animBox = h('div', { class: 'figbox anim' });
  shell(t('m_tumours'), h('div', { class: 'home rt' },
    h('div', { class: 'muted small' }, 'Tumour cases · Introduction'),
    h('h2', {}, ls.title), animBox,
    h('section', { class: 'card lessonbody' }, ls.body.map((b) => h('p', { html: b }))),
    h('section', { class: 'card' }, h('h3', {}, 'Check yourself'), quizBox),
    h('div', { class: 'choices' }, h('button', { class: 'btn', onclick: () => go('tumours') }, 'All cases'),
      h('button', { class: 'btn primary', onclick: async () => tumCase((await tumIndex())[0]) }, 'First case →'))));
  document.querySelector('main.main').scrollTop = 0;
  ANIM.tumIntro(animBox);
  animBox.append(h('div', { class: 'animcap' }, h('div', { class: 'capt' }, 'What you see in the animation'), h('ol', {}, ls.animCap.map((c) => h('li', { html: c })))));
  tumQuiz(quizBox, ls.quiz, (score, of) => { const p = tumProgress()[ls.key] || {}; tumSave(ls.key, { score, of, done: score === of || !!p.done }); });
}

async function tumCase(c) {
  $('#app').innerHTML = `<div class="loading">${t('loading')}</div>`;
  let vol;
  try { vol = await tumLoad(c); } catch (e) {
    shell(t('m_tumours'), h('div', { class: 'card' }, h('p', {}, navigator.onLine === false ? 'This case is not saved on this iPad yet. Connect to the internet once and open it again; after that it works offline.' : 'Could not load this case: ' + e.message),
      h('button', { class: 'btn', onclick: () => go('tumours') }, 'All cases')));
    return;
  }
  // make sure the files are in the offline cache even if the service worker was not active yet (first visit)
  if (!window.EMBED && 'caches' in window) caches.open(TUM_CACHE_NAME).then(async (ch) => { for (const f of tumFiles(c)) if (!(await ch.match(f))) { const r = await fetch(f); if (r.ok) await ch.put(f, r); } }).catch(() => {});
  const tx = TUM_TEXT[c.id], idx = TUM_INDEX, ci = idx.findIndex((x) => x.id === c.id);
  const vh = h('div', { class: 'vhost' });
  const fb = h('div', { class: 'fb' });
  const findBox = h('div', {}), revealBox = h('div', { class: 'card tumreveal', style: 'display:none' }), quizBox = h('div', {});
  let reveal = false, margin = 0, found = false, tries = 0;
  const mmax = Math.max(c.extent_mm.RL, c.extent_mm.AP, c.extent_mm.SI);
  const organ = c.organ ? h('label', { class: 'legchk' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { showOrgan = e.target.checked; v.render(); } }), ' ' + c.organ) : '';
  let showOrgan = true;
  const marginSeg = h('div', { class: 'seg' }, [0, 5, 10, 15].map((m) => h('button', { class: m === 0 ? 'on' : '', onclick: (e) => {
    margin = m; [...e.currentTarget.parentNode.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); v.render();
  } }, m ? `+${m} mm` : 'GTV only')));
  revealBox.append(
    h('div', { class: 'legrow' }, h('span', { class: 'legend', style: 'color:#e5625c' }, '■ GTV (expert tumour label)'), organ ? h('span', { class: 'legend', style: 'color:#4cbf86' }, '■ ', organ) : ''),
    h('div', { class: 'muted small' }, 'Illustrative margin around the GTV (3D):'), marginSeg,
    h('p', { class: 'muted small' }, 'A uniform margin is shown only to see how volumes grow. Real CTV and PTV margins depend on the tumour type, motion management and your department’s protocol (Khan, Ch. 11.8 A, pp. 189–191).'));
  shell(t('m_tumours'), h('div', { class: 'split' },
    h('div', { class: 'vcol' }, h('div', { class: 'vbar', id: 'vbar' }), vh, h('div', { id: 'sl' })),
    h('aside', { class: 'side' },
      h('div', { class: 'card' }, h('div', { class: 'muted small' }, `Case ${ci + 1} of ${idx.length} · ${tx.site}`), h('h3', {}, tx.title),
        h('p', { class: 'hint' }, tx.clue), findBox, fb,
        h('div', { class: 'choices' },
          h('button', { class: 'btn', id: 'revbtn', onclick: () => doReveal(!reveal) }, 'Show tumour outline'),
          h('button', { class: 'btn', onclick: () => { v.setPlane(v.plane, false); v.setSlice(vol.bestSlice(1, v.plane)); } }, 'Go to tumour'))),
      revealBox,
      h('div', { class: 'card lesson' }, h('h3', {}, 'What the scan shows'),
        h('ul', {}, (tx.findings || []).map((f) => h('li', { html: f }))),
        h('p', { class: 'muted small' }, `Measured from the expert label: about ${c.tumour_cc} cm³; extent ${c.extent_mm.RL} (R-L) × ${c.extent_mm.AP} (A-P) × ${c.extent_mm.SI} (S-I) mm; mean ${c.mean_hu} HU.`)),
      h('div', { class: 'card lesson' }, h('h3', {}, 'Why it matters for radiotherapy'), tx.rt.map((r) => h('p', { html: r }))),
      h('div', { class: 'card' }, h('h3', {}, 'Check yourself'), quizBox),
      h('div', { class: 'card' }, h('p', { class: 'muted small' }, 'Source: ' + TUM_SOURCE),
        h('div', { class: 'choices' },
          h('button', { class: 'btn', onclick: () => go('tumours') }, 'All cases'),
          ci + 1 < idx.length ? h('button', { class: 'btn primary', onclick: () => tumCase(idx[ci + 1]) }, 'Next case →') : '')))));
  const v = new SliceViewer(vh, { labels: false });
  S.viewers.push(v);
  v.setVolume(vol);
  const pre = PRESETS.find((p) => p.en === tx.preset) || PRESETS[0];
  v.setWindow(pre.ww, pre.wl);
  // start a few slices away from the tumour's largest cross-section so the learner has to scroll and search
  const best = vol.bestSlice(1, 'axial'), zr = vol.area[1].axial;
  let z0 = best; while (z0 > 0 && zr[z0 - 1] > 0) z0--;
  v.setSlice(Math.max(0, z0 - Math.round(15 / vol.sp[2])));
  v.post = () => {
    if (!reveal) return;
    const layers = [];
    if (showOrgan && c.organ) layers.push({ arr: vol.lab, val: 2, rgb: [76, 191, 134], fill: 0 });
    if (margin) layers.push({ arr: tumExpand(vol, margin), val: 1, rgb: [75, 147, 214], fill: 0 });
    layers.push({ arr: vol.lab, val: 1, rgb: [229, 98, 92], fill: 70 });
    tumOutline(v, layers);
  };
  const doReveal = (on) => {
    reveal = on; revealBox.style.display = on ? '' : 'none';
    $('#revbtn').textContent = on ? 'Hide tumour outline' : 'Show tumour outline';
    v.render();
  };
  // find-the-tumour exercise: a tap counts if it is within 5 mm of the tumour on the shown slice
  findBox.append(h('p', { class: 'qtext' }, `Find the tumour: scroll, choose a window, then tap on it. (Largest size about ${mmax} mm.)`));
  v.onTap = (p) => {
    if (reveal && found) return;
    const g = vol.geom(v.plane), r = 5, ru = Math.ceil(r / g.pw), rv = Math.ceil(r / g.ph);
    let ok = false;
    for (let du = -ru; du <= ru && !ok; du++) for (let dv = -rv; dv <= rv && !ok; dv++) {
      const uu = p.u + du, vv = p.v + dv;
      if (uu < 0 || vv < 0 || uu >= g.w || vv >= g.h || (du * g.pw) ** 2 + (dv * g.ph) ** 2 > r * r) continue;
      if (v.sample(uu, vv).label === 1) ok = true;
    }
    tries++;
    v.marker = { u: p.u, v: p.v, color: ok ? '#4cbf86' : '#e5625c' };
    fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    fb.textContent = ok ? `Found it (${p.hu} HU here). Now show the outline and compare it with what you saw.` : `Not the tumour (${p.hu} HU here). ${tries >= 3 ? 'Tip: press "Go to tumour".' : 'Keep scrolling and try again.'}`;
    if (ok && !found) { found = true; tumSave(c.id, { found: true }); }
    v.render();
  };
  $('#vbar').append(planeSeg(v), toolSeg(v), presetBar(v));
  // own slider: sliceSlider() in app.js reads the anatomy case, not this volume
  const sl = h('input', { type: 'range', class: 'slider', min: 0, max: vol.nSlices(v.plane) - 1, value: v.slice, oninput: (e) => v.setSlice(+e.target.value) });
  v.onSlice = (s) => { sl.max = vol.nSlices(v.plane) - 1; sl.value = s; };
  $('#sl').append(sl);
  tumQuiz(quizBox, tx.quiz, (score, of) => { const p = tumProgress()[c.id] || {}; tumSave(c.id, { score, of, done: score === of || !!p.done }); });
}
