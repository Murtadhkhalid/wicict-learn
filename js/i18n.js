// wiciCT Learn - interface text
'use strict';
const I18N = {
  en: {
    appSub: 'Learn CT anatomy and radiotherapy basics',
    disclaimer: 'For education only. Not for diagnosis or patient care.',
    m_basics: 'CT basics', m_basics_d: 'Hounsfield units and windowing',
    m_planes: 'Planes & orientation', m_planes_d: 'Axial, coronal, sagittal and the radiological convention',
    m_atlas: 'Anatomy atlas', m_atlas_d: 'Tap any structure to learn its name',
    m_rtbasics: 'Radiotherapy basics', m_rtbasics_d: 'Step-by-step lessons from the very basics, with self-checks',
    m_tumours: 'Tumour cases', m_tumours_d: 'Radiotherapy: find real tumours on CT, then compare with the expert outline',
    m_contour: 'Contouring practice', m_contour_d: 'Radiotherapy: outline organs at risk and get a Dice score',
    m_quiz: 'Quiz', m_quiz_d: 'Find it, name it, plane and window questions',
    case: 'Case', home: 'Home', progress: 'Your progress',
    answered: 'answered', correct: 'correct', weak: 'Needs practice',
    labels: 'Labels', opacity: 'Opacity', all: 'All', search: 'Search structure…', scroll: 'Scroll', wl: 'Window',
    axial: 'Axial', coronal: 'Coronal', sagittal: 'Sagittal', reset: 'Reset',
    tapHint: 'Tap a structure to see its name. Drag up/down to scroll, pinch to zoom.',
    hu: 'HU', width: 'Width', level: 'Level', presets: 'Presets',
    whichWindow: 'Which window is this?', whichPlane: 'Which plane is this?', tapThe: 'Tap the', nameThis: 'Name the highlighted structure',
    next: 'Next', start: 'Start', again: 'Try again', done: 'Finished', score: 'Score',
    q_find: 'Find it', q_name: 'Name it', q_plane: 'Plane', q_window: 'Window', questions: 'Questions', systems: 'Body systems',
    correctMsg: 'Correct', wrongMsg: 'Not quite', youTapped: 'You tapped', nothing: 'no labelled structure', missed: 'Review these',
    loading: 'Loading case…', exercise: 'Exercise', showAnswer: 'Show answer',
    offline: 'Saved for offline use', install: 'To install: Share → Add to Home Screen',
  },
};

// Typical CT window presets (width, level in HU). Values vary between institutions.
const PRESETS = [
  { key: 'soft', en: 'Soft tissue / mediastinum', ww: 400, wl: 40 },
  { key: 'lung', en: 'Lung', ww: 1500, wl: -600 },
  { key: 'bone', en: 'Bone', ww: 1800, wl: 400 },
  { key: 'liver', en: 'Liver', ww: 150, wl: 30 },
  { key: 'brain', en: 'Brain', ww: 80, wl: 40 },
];

const HU_TABLE = [
  ['Air', '-1000'], ['Lung', '-900 to -500'], ['Fat', '-120 to -60'], ['Water / simple fluid', '0 to 20'],
  ['Soft tissue, muscle', '35 to 55'], ['Unenhanced blood', '30 to 45'], ['Liver (unenhanced)', '55 to 65'],
  ['Contrast-filled vessels', '150 to 300+'], ['Cortical bone', '500 to 1900'], ['Metal', '> 2000'],
];
