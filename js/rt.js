// wiciCT Learn - Radiotherapy basics (Level 1). Lessons are plain data so new levels can be added step by step.
// Content should be reviewed by a radiation oncologist / medical physicist before teaching use.
'use strict';

const RT_SOURCES = [
  ['Khan FM, Gibbons JP. Khan\'s The Physics of Radiation Therapy, 5th ed. Lippincott Williams & Wilkins, 2014 (ISBN 978-1-4511-8245-3). Primary reference for the physics content.', ''],
  ['IAEA: Radiation Oncology Physics - A Handbook for Teachers and Students (Podgorsak, ed., 2005)', 'https://www.iaea.org/node/40955'],
  ['ICRU Report 83: Prescribing, Recording, and Reporting Intensity-Modulated Photon-Beam Therapy (2010)', 'https://www.icru.org/?p=100'],
  ['AAPM TG-263: Standardizing nomenclatures in radiation oncology (2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7437157'],
];

const VOLUMES_SVG = `<svg viewBox="0 0 320 220" class="rtfig" role="img" aria-label="GTV inside CTV inside PTV, with an organ at risk">
  <ellipse cx="140" cy="110" rx="118" ry="88" fill="rgba(75,147,214,.10)" stroke="#4b93d6" stroke-width="2" stroke-dasharray="7 5"/>
  <ellipse cx="140" cy="110" rx="88" ry="64" fill="rgba(76,191,134,.14)" stroke="#4cbf86" stroke-width="2"/>
  <path d="M110 92c10-22 48-24 62-6s4 42-22 46-48-16-40-40z" fill="rgba(229,98,92,.35)" stroke="#e5625c" stroke-width="2"/>
  <ellipse cx="282" cy="150" rx="26" ry="38" fill="rgba(227,163,61,.25)" stroke="#e3a33d" stroke-width="2"/>
  <text x="140" y="116" fill="#fff" font-size="15" text-anchor="middle" font-weight="600">GTV</text>
  <text x="140" y="164" fill="#4cbf86" font-size="14" text-anchor="middle">CTV</text>
  <text x="140" y="192" fill="#4b93d6" font-size="14" text-anchor="middle">PTV</text>
  <text x="282" y="155" fill="#e3a33d" font-size="13" text-anchor="middle">OAR</text>
</svg>`;

const PATHWAY_SVG = `<svg viewBox="0 0 640 90" class="rtfig wide" role="img" aria-label="Radiotherapy pathway">
  ${['Consult', 'CT simulation', 'Contouring', 'Planning', 'Plan check / QA', 'Treatment + IGRT', 'Follow-up'].map((s, i) =>
    `<g transform="translate(${i * 91},0)"><rect x="2" y="20" width="82" height="46" rx="6" fill="#24282d" stroke="#3a3f46"/>
     <text x="43" y="47" fill="#dfe3e8" font-size="10.5" text-anchor="middle">${s}</text>${i < 6 ? '<path d="M85 43h6" stroke="#e3a33d" stroke-width="2"/>' : ''}</g>`).join('')}
</svg>`;

const RT_LEVELS = [{
  key: 'L1', title: 'Level 1 - Foundations', lessons: [
    {
      key: 'what', title: 'What is radiotherapy?',
      body: [
        'Radiotherapy uses ionising radiation to kill or control cancer cells while sparing normal tissue as much as possible. It is one of the three main cancer treatments, with surgery and systemic therapy (chemotherapy, immunotherapy, targeted drugs).',
        'Treatment intent: <b>curative (radical)</b> aims to eradicate the tumour; <b>palliative</b> aims to relieve symptoms such as pain, bleeding or compression, usually with fewer, shorter courses.',
        'Timing with other treatments: <b>neoadjuvant</b> = before surgery, <b>adjuvant</b> = after surgery, <b>concurrent chemoradiotherapy</b> = chemotherapy given during the radiotherapy course, <b>definitive</b> = radiotherapy as the main treatment.',
      ],
      quiz: [
        ['Radiotherapy given after surgery to reduce the risk of recurrence is called:', ['Adjuvant', 'Neoadjuvant', 'Palliative', 'Definitive'], 0],
        ['A short course to relieve pain from a bone metastasis has which intent?', ['Palliative', 'Curative', 'Adjuvant', 'Prophylactic only'], 0],
      ],
    },
    {
      key: 'types', title: 'Types of radiotherapy',
      body: [
        '<b>External beam radiotherapy (EBRT)</b>: the beam comes from outside the body. Most treatments use megavoltage (MV) photons from a linear accelerator (linac). Electrons treat superficial targets. Protons and other particles are used in specialised centres.',
        '<b>Brachytherapy</b>: a sealed radioactive source is placed inside or next to the tumour (for example cervix, prostate). Dose falls off very steeply with distance, so the target gets a high dose and nearby tissue much less.',
        '<b>Radionuclide (molecular) therapy</b>: an unsealed radiopharmaceutical is given by injection or mouth and is taken up by the target, for example I-131 for thyroid cancer or Lu-177 PSMA / Lu-177 DOTATATE.',
      ],
      quiz: [
        ['Most external beam treatments are delivered with:', ['MV photons from a linac', 'kV X-rays from a CT scanner', 'Gamma rays from I-131', 'Ultrasound'], 0],
        ['Placing a sealed source inside the cervix is:', ['Brachytherapy', 'EBRT', 'Radionuclide therapy', 'Proton therapy'], 0],
      ],
    },
    {
      key: 'biology', title: 'How radiation kills cells',
      body: [
        'Radiation damages DNA. The most important lesion is the <b>double-strand break</b>. For photons most of the damage is <b>indirect</b>: radiation ionises water and the free radicals (mainly OH·) damage DNA. Cells usually die when they try to divide (mitotic catastrophe), so tumours often shrink over weeks, not hours.',
        'Normal tissue usually repairs sublethal damage better than tumour between fractions. Splitting the dose into many small <b>fractions</b> uses this difference.',
        'The <b>4 Rs of radiobiology</b> explain why fractionation works: <b>Repair</b> (normal tissue recovers between fractions), <b>Reoxygenation</b> (hypoxic, resistant tumour cells become oxygenated and more sensitive), <b>Redistribution</b> (cells move into sensitive cell-cycle phases), <b>Repopulation</b> (surviving cells divide, so long gaps in treatment are harmful). A fifth R, <b>Radiosensitivity</b>, is often added.',
      ],
      quiz: [
        ['The most important lethal DNA lesion is the:', ['Double-strand break', 'Single-strand break', 'Base damage', 'Cross-link with protein'], 0],
        ['Why are unplanned gaps in a radical course harmful?', ['Tumour repopulation', 'Less reoxygenation of normal tissue', 'Dose rate increases', 'Better repair of tumour'], 0],
      ],
    },
    {
      key: 'dose', title: 'Dose, the Gray and fractionation',
      body: [
        'Absorbed dose is energy absorbed per mass: <b>1 Gray (Gy) = 1 joule per kilogram</b>. 1 Gy = 100 cGy (older notes use "rad"; 1 cGy = 1 rad).',
        'A prescription always states <b>total dose, number of fractions and dose per fraction</b>, for example 60 Gy in 30 fractions = 2 Gy per fraction, usually 5 fractions per week.',
        '<b>Conventional fractionation</b> = 1.8 to 2 Gy per fraction. <b>Hypofractionation</b> = larger doses per fraction in fewer sessions (for example breast or prostate schedules). <b>SBRT / SABR</b> = very high doses per fraction (about 6 to 30 Gy) in five or fewer fractions to small, well-defined targets (up to about 5 cm), with strict immobilisation, motion management and image guidance.',
        'Common palliative schedules include 8 Gy in 1 fraction, 20 Gy in 5 fractions and 30 Gy in 10 fractions. The total dose alone does not describe the biological effect: 8 Gy once and 8 Gy as 4 × 2 Gy act very differently.',
      ],
      quiz: [
        ['1 Gy equals:', ['1 J/kg', '1 J/g', '100 J/kg', '1 rad'], 0],
        ['66 Gy in 33 fractions is how much per fraction?', ['2 Gy', '1.8 Gy', '3 Gy', '6.6 Gy'], 0],
      ],
    },
    {
      key: 'pathway', title: 'The patient pathway',
      fig: PATHWAY_SVG,
      body: [
        '<b>Consultation</b>: diagnosis, staging, intent and consent.',
        '<b>CT simulation</b>: the patient is scanned in the exact treatment position with immobilisation (mask for head and neck, vacuum bag, knee rest) and reference marks or tattoos. Contrast or 4D-CT (for breathing motion) may be used.',
        '<b>Contouring</b>: the oncologist outlines the targets and the organs at risk on the planning CT. This is where accurate CT anatomy matters most.',
        '<b>Planning</b>: physicists and dosimetrists design the beams (3D-CRT, IMRT or VMAT) to cover the target and respect the dose limits of the organs at risk. The plan is reviewed and checked (QA) before treatment.',
        '<b>Treatment</b>: daily set-up with <b>image guidance (IGRT)</b>, for example cone-beam CT, to match the patient to the plan. The patient is reviewed weekly during treatment, then followed up.',
      ],
      quiz: [
        ['Why is the planning CT done in the treatment position with immobilisation?', ['So the plan matches how the patient lies every day', 'To reduce CT dose', 'Because diagnostic CT has no contrast', 'To measure the tumour SUV'], 0],
        ['Daily cone-beam CT before a fraction is an example of:', ['IGRT', 'Brachytherapy', 'Simulation', 'Dosimetry audit'], 0],
      ],
    },
    {
      key: 'volumes', title: 'Target volumes: GTV, CTV, PTV',
      fig: VOLUMES_SVG,
      body: [
        '<b>GTV (gross tumour volume)</b>: the tumour you can see or feel, on imaging or examination.',
        '<b>CTV (clinical target volume)</b>: GTV plus the tissue that may contain microscopic disease (for example a margin around the tumour or nodal regions). It is an anatomical, clinical decision.',
        '<b>ITV (internal target volume)</b>: CTV plus an internal margin for internal physiological motion (such as breathing) and changes in the size, shape and position of the CTV (often assessed with 4D-CT).',
        '<b>PTV (planning target volume)</b>: CTV with the internal margin plus a set-up margin for patient movement and set-up uncertainty, so the CTV gets the planned dose every day. The two margins are combined, not simply added.',
        '<b>OAR (organ at risk)</b>: normal tissue whose tolerance may limit the dose, for example spinal cord, lungs, heart, kidneys, rectum. A <b>PRV</b> (planning organ-at-risk volume) adds a margin to a critical OAR such as the spinal cord.',
        'These definitions come from the ICRU reports (50, 62 and 83). Practise outlining OARs in the Contouring practice module.',
      ],
      quiz: [
        ['Which volume includes possible microscopic spread?', ['CTV', 'GTV', 'PTV', 'PRV'], 0],
        ['The margin for daily set-up error is added to make the:', ['PTV', 'CTV', 'GTV', 'OAR'], 0],
        ['A margin added around the spinal cord creates a:', ['PRV', 'ITV', 'CTV', 'GTV'], 0],
      ],
    },
    {
      key: 'effects', title: 'Side effects: acute and late',
      body: [
        'Side effects happen only in the treated area (plus general fatigue).',
        '<b>Acute effects</b> appear during treatment or within about 90 days, in tissues whose cells divide quickly: skin reaction, mucositis, diarrhoea, oesophagitis, low blood counts. They usually heal.',
        '<b>Late effects</b> appear months to years later, in slowly renewing tissues: fibrosis, strictures, dry mouth, damage to vessels, nerves or the spinal cord. They are often permanent, which is why organ-at-risk dose limits are mostly set to avoid late effects.',
      ],
      quiz: [
        ['Mucositis during week 3 of head and neck radiotherapy is a:', ['Acute effect', 'Late effect', 'Stochastic effect only', 'Planning error'], 0],
        ['OAR dose limits are mainly designed to avoid:', ['Serious late effects', 'Skin redness', 'Fatigue', 'Hair loss in the treated area'], 0],
      ],
    },
    {
      key: 'safety', title: 'Radiation safety in the department',
      body: [
        'Staff exposure is kept <b>As Low As Reasonably Achievable (ALARA)</b> using <b>time, distance and shielding</b>.',
        'Linacs are inside shielded bunkers with a maze and interlocked door. <b>Nobody except the patient stays in the room during beam-on</b>; the patient is watched on camera and can talk by intercom.',
        'Brachytherapy sources and radionuclide therapy patients need extra precautions (source handling, contamination control, patient isolation and discharge rules) set by the physicist and radiation protection officer.',
        'Every treatment is checked independently: correct patient (two identifiers), correct site, correct plan. Report any error or near miss so the system can learn from it.',
      ],
      quiz: [
        ['The three basic principles of radiation protection are:', ['Time, distance, shielding', 'Dose, fraction, volume', 'Filter, collimator, wedge', 'GTV, CTV, PTV'], 0],
        ['During beam-on in a linac bunker:', ['Only the patient is in the room', 'One nurse may stay behind the patient', 'The door may stay open for short fields', 'The physicist stands at the gantry'], 0],
      ],
    },
  ],
}];

function rtProgress() { return JSON.parse(localStorage.getItem('wcl.rt') || '{}'); }

function rtbasics() {
  const prog = rtProgress();
  shell(t('m_rtbasics'), h('div', { class: 'home rt' },
    h('h2', {}, 'Radiotherapy basics'),
    h('p', { class: 'muted' }, 'Short lessons with a self-check after each one. More levels will be added step by step.'),
    RT_LEVELS.map((lv) => h('section', { class: 'card' }, h('h3', {}, lv.title),
      h('div', { class: 'col' }, lv.lessons.map((ls, i) => {
        const p = prog[ls.key];
        return h('button', { class: 'srow', onclick: () => rtLesson(lv, i) },
          h('span', { class: 'lnum' + (p && p.done ? ' done' : '') }, p && p.done ? '✓' : String(i + 1)),
          h('span', { class: 'sname' }, h('span', { class: 'en' }, ls.title)),
          p ? h('span', { class: 'muted small', style: 'margin-inline-start:auto' }, `${p.score}/${p.of}`) : '');
      })))),
    h('section', { class: 'card' }, h('h3', {}, 'Sources'), h('ul', { class: 'src' }, RT_SOURCES.map(([n, u]) => h('li', {}, u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, n) : n)))),
    h('p', { class: 'disc' }, 'For education only. Follow your department protocols for clinical decisions.')));
}

function rtLesson(lv, i) {
  const ls = lv.lessons[i];
  const quizBox = h('div', {});
  const animBox = ls.anim ? h('div', { class: 'figbox anim' }) : '';
  shell(t('m_rtbasics'), h('div', { class: 'home rt' },
    h('div', { class: 'muted small' }, `${lv.title} · Lesson ${i + 1} of ${lv.lessons.length}`),
    h('h2', {}, ls.title),
    ls.fig && !ls.anim ? h('div', { class: 'figbox', html: ls.fig }) : '',
    animBox,
    h('section', { class: 'card lessonbody' }, ls.body.map((b) => h('p', { html: b }))),
    ls.key === 'volumes' ? h('button', { class: 'btn', onclick: () => go('contour') }, 'Open contouring practice') : '',
    ls.links ? h('div', { class: 'choices' }, ls.links.map(([l, f]) => h('button', { class: 'btn', onclick: f }, l))) : '',
    h('section', { class: 'card' }, h('h3', {}, 'Check yourself'), quizBox),
    h('div', { class: 'choices' },
      i > 0 ? h('button', { class: 'btn', onclick: () => rtLesson(lv, i - 1) }, '← Previous') : '',
      h('button', { class: 'btn', onclick: () => go('rtbasics') }, 'All lessons'),
      i + 1 < lv.lessons.length ? h('button', { class: 'btn primary', onclick: () => rtLesson(lv, i + 1) }, 'Next lesson →') : '')));
  document.querySelector('main.main').scrollTop = 0;
  if (animBox && typeof ANIM !== 'undefined' && ANIM[ls.anim]) {
    ANIM[ls.anim](animBox);
    if (ls.animCap) animBox.append(h('div', { class: 'animcap' }, h('div', { class: 'capt' }, 'What you see in the animation'), h('ol', {}, ls.animCap.map((c) => h('li', { html: c })))));
  }
  let answered = 0, score = 0;
  ls.quiz.forEach(([q, opts, ans]) => {
    const order = shuffle(opts.map((o, k) => k));
    const fb = h('div', { class: 'fb' });
    const row = h('div', { class: 'choices col' }, order.map((k) => h('button', { class: 'btn', onclick: (e) => {
      if (row.dataset.done) return; row.dataset.done = 1; answered++;
      const ok = k === ans; if (ok) score++;
      e.currentTarget.classList.add(ok ? 'ok' : 'bad');
      if (!ok) [...row.children][order.indexOf(ans)].classList.add('ok');
      fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? 'Correct' : 'Not quite - the correct answer is highlighted';
      if (answered === ls.quiz.length) {
        const p = rtProgress(); p[ls.key] = { done: score === ls.quiz.length || (p[ls.key] && p[ls.key].done), score, of: ls.quiz.length };
        localStorage.setItem('wcl.rt', JSON.stringify(p));
      }
    } }, opts[k])));
    quizBox.append(h('p', { class: 'qtext' }, q), row, fb);
  });
}
