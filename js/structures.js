// wiciCT Learn - structure names for the TotalSegmentator 'total' label set (ids 1-117).
'use strict';
const SYSTEMS = {
  digestive:   { en: 'Digestive',   hue: 28 },
  urinary:     { en: 'Urinary',   hue: 52 },
  respiratory: { en: 'Respiratory',  hue: 195 },
  vascular:    { en: 'Heart & vessels',  hue: 0 },
  skeletal:    { en: 'Bones',          hue: 45 },
  muscle:      { en: 'Muscles',         hue: 330 },
  nervous:     { en: 'Nervous system',   hue: 275 },
  endocrine:   { en: 'Glands',           hue: 140 },
  reproductive:{ en: 'Reproductive', hue: 300 },
};

const SIDE_EN = { left: 'Left', right: 'Right' };

// [id, key, en, system, hint]
const BASE = [
  [1, 'spleen', 'Spleen', 'digestive', 'Left upper quadrant, posterior to the stomach, under the left hemidiaphragm.'],
  [2, 'kidney_right', 'Right kidney', 'urinary', 'Retroperitoneal; usually lower than the left kidney because of the liver.'],
  [3, 'kidney_left', 'Left kidney', 'urinary', 'Retroperitoneal, lateral to the psoas; hilum faces medially.'],
  [4, 'gallbladder', 'Gallbladder', 'digestive', 'Fluid density (0-20 HU) in the fossa on the undersurface of the liver.'],
  [5, 'liver', 'Liver', 'digestive', 'Largest solid organ, right upper quadrant. Use a soft-tissue or liver window.'],
  [6, 'stomach', 'Stomach', 'digestive', 'Left upper abdomen, often with air or fluid; anterior to the pancreas.'],
  [7, 'pancreas', 'Pancreas', 'digestive', 'Lies across the spine behind the stomach; the splenic vein runs along its back.'],
  [8, 'adrenal_gland_right', 'Right adrenal gland', 'endocrine', 'Thin limbs above the right kidney, directly behind the IVC.'],
  [9, 'adrenal_gland_left', 'Left adrenal gland', 'endocrine', 'Lambda or Y shape anteromedial to the upper pole of the left kidney.'],
  [10, 'lung_upper_lobe_left', 'Left upper lobe', 'respiratory', 'Includes the lingula; separated from the lower lobe by the oblique fissure.'],
  [11, 'lung_lower_lobe_left', 'Left lower lobe', 'respiratory', 'Posterior and inferior to the left oblique fissure.'],
  [12, 'lung_upper_lobe_right', 'Right upper lobe', 'respiratory', 'Above the horizontal fissure and in front of the oblique fissure.'],
  [13, 'lung_middle_lobe_right', 'Right middle lobe', 'respiratory', 'Between the horizontal and oblique fissures, anterior, next to the heart.'],
  [14, 'lung_lower_lobe_right', 'Right lower lobe', 'respiratory', 'Posterior and inferior to the right oblique fissure.'],
  [15, 'esophagus', 'Esophagus', 'digestive', 'Behind the trachea and left atrium, right of the descending aorta.'],
  [16, 'trachea', 'Trachea', 'respiratory', 'Air-filled tube in the midline, anterior to the esophagus.'],
  [17, 'thyroid_gland', 'Thyroid gland', 'endocrine', 'Bright (iodine-rich) gland around the trachea in the lower neck.'],
  [18, 'small_bowel', 'Small bowel', 'digestive', 'Central loops (jejunum left upper, ileum right lower).'],
  [19, 'duodenum', 'Duodenum', 'digestive', 'C-shaped loop around the head of the pancreas.'],
  [20, 'colon', 'Colon', 'digestive', 'Frames the abdomen; contains air and stool.'],
  [21, 'urinary_bladder', 'Urinary bladder', 'urinary', 'Fluid-filled, midline pelvis behind the pubic symphysis.'],
  [22, 'prostate', 'Prostate', 'reproductive', 'Below the bladder, behind the symphysis, in front of the rectum.'],
  [23, 'kidney_cyst_left', 'Left kidney cyst', 'urinary', 'Simple cysts are water density (0-20 HU).'],
  [24, 'kidney_cyst_right', 'Right kidney cyst', 'urinary', 'Simple cysts are water density (0-20 HU).'],
  [25, 'sacrum', 'Sacrum', 'skeletal', 'Triangular bone between the two iliac bones.'],
  [26, 'vertebrae_S1', 'S1 vertebra', 'skeletal', ''],
  [51, 'heart', 'Heart', 'vascular', ''],
  [52, 'aorta', 'Aorta', 'vascular', 'Round vessel left-anterior to the spine in the abdomen; bifurcates around L4.'],
  [53, 'pulmonary_vein', 'Pulmonary veins', 'vascular', 'Drain into the left atrium.'],
  [54, 'brachiocephalic_trunk', 'Brachiocephalic trunk', 'vascular', 'First branch of the aortic arch, on the right.'],
  [61, 'atrial_appendage_left', 'Left atrial appendage', 'vascular', ''],
  [62, 'superior_vena_cava', 'Superior vena cava', 'vascular', 'Right of the ascending aorta.'],
  [63, 'inferior_vena_cava', 'Inferior vena cava', 'vascular', 'Right of the aorta, anterior-right of the spine.'],
  [64, 'portal_vein_and_splenic_vein', 'Portal and splenic vein', 'vascular', 'Splenic vein runs behind the pancreas and joins the SMV to form the portal vein.'],
  [79, 'spinal_cord', 'Spinal cord', 'nervous', 'Inside the spinal canal; ends at about L1-L2.'],
  [90, 'brain', 'Brain', 'nervous', ''],
  [91, 'skull', 'Skull', 'skeletal', ''],
  [116, 'sternum', 'Sternum', 'skeletal', ''],
  [117, 'costal_cartilages', 'Costal cartilages', 'skeletal', 'Connect the anterior ribs to the sternum.'],
];

// paired structures [firstId, keyBase, en, system, rightFirst]
const PAIRED = [
  [55, 'subclavian_artery', 'subclavian artery', 'vascular', true],
  [57, 'common_carotid_artery', 'common carotid artery', 'vascular', true],
  [59, 'brachiocephalic_vein', 'brachiocephalic vein', 'vascular', false],
  [65, 'iliac_artery', 'common iliac artery', 'vascular', false],
  [67, 'iliac_vena', 'common iliac vein', 'vascular', false],
  [69, 'humerus', 'humerus', 'skeletal', false],
  [71, 'scapula', 'scapula', 'skeletal', false],
  [73, 'clavicula', 'clavicle', 'skeletal', false],
  [75, 'femur', 'femur', 'skeletal', false],
  [77, 'hip', 'hip bone', 'skeletal', false],
  [80, 'gluteus_maximus', 'gluteus maximus', 'muscle', false],
  [82, 'gluteus_medius', 'gluteus medius', 'muscle', false],
  [84, 'gluteus_minimus', 'gluteus minimus', 'muscle', false],
  [86, 'autochthon', 'erector spinae (autochthonous) muscles', 'muscle', false],
  [88, 'iliopsoas', 'iliopsoas', 'muscle', false],
];
const PAIRED_HINT = {
  iliopsoas: 'Muscle alongside the lumbar spine, continuing into the pelvis and thigh.',
  autochthon: 'Paraspinal muscles behind the transverse processes.',
  femur: 'Femoral head sits in the acetabulum of the hip bone.',
  hip: 'Ilium, ischium and pubis together form the hip (innominate) bone.',
  iliac_artery: 'Aorta divides into the common iliac arteries at about L4.',
  iliac_vena: 'Common iliac veins join at about L5 to form the IVC (right of the aorta).',
};

const STRUCTURES = {};
(function build() {
  for (const [id, key, en, sys, hint] of BASE) STRUCTURES[id] = { id, key, en, sys, hint };
  for (const [id, base, en, sys, rightFirst] of PAIRED) {
    const sides = rightFirst ? ['right', 'left'] : ['left', 'right'];
    sides.forEach((s, i) => {
      STRUCTURES[id + i] = { id: id + i, key: `${base}_${s}`, en: `${SIDE_EN[s]} ${en}`, sys, hint: PAIRED_HINT[base] || '' };
    });
  }
  // vertebrae 27..50 = L5..L1, T12..T1, C7..C1
  const vert = [];
  for (let i = 5; i >= 1; i--) vert.push(['L', i]);
  for (let i = 12; i >= 1; i--) vert.push(['T', i]);
  for (let i = 7; i >= 1; i--) vert.push(['C', i]);
  vert.forEach(([r, n], k) => {
    const id = 27 + k;
    STRUCTURES[id] = { id, key: `vertebrae_${r}${n}`, en: `${r}${n} vertebra`, sys: 'skeletal',
      hint: r === 'L' ? 'Count up from the sacrum, or down from the last rib-bearing vertebra (T12).' : r === 'T' ? 'Thoracic vertebrae carry ribs.' : '' };
  });
  // ribs 92..103 left 1..12, 104..115 right 1..12
  for (const [start, s] of [[92, 'left'], [104, 'right']]) {
    for (let n = 1; n <= 12; n++) {
      const id = start + n - 1;
      STRUCTURES[id] = { id, key: `rib_${s}_${n}`, en: `${SIDE_EN[s]} rib ${n}`, sys: 'skeletal',
        hint: 'Count ribs from the first rib under the clavicle, or follow a rib to its vertebra.' };
    }
  }
  // colours: hue by system, spread lightness/hue a little by id so neighbours differ
  for (const id in STRUCTURES) {
    const s = STRUCTURES[id], h = SYSTEMS[s.sys].hue;
    const j = (id * 47) % 7;
    const hue = (h + (j - 3) * 9 + 360) % 360, light = 48 + (id * 13) % 22;
    s.rgb = hslToRgb(hue / 360, 0.78, light / 100);
  }
  // distinct colours for the most important abdominal organs
  const fixed = { 5: [176, 92, 60], 1: [154, 72, 190], 7: [236, 200, 70], 2: [230, 170, 60], 3: [230, 170, 60], 6: [255, 140, 110],
    52: [230, 50, 50], 63: [70, 110, 230], 64: [90, 170, 240], 4: [80, 200, 120], 21: [240, 230, 110], 18: [255, 170, 150], 20: [200, 150, 90] };
  for (const k in fixed) if (STRUCTURES[k]) STRUCTURES[k].rgb = fixed[k];
})();

function hslToRgb(h, s, l) {
  const f = (n) => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
