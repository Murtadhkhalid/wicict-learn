# wiciCT Learn: project handover (status at v0.10.0, 26 Dec 2026)

Created and developed by Murtadha Khalid.

## 1. What it is
- An iPad web app that teaches **radiology and radiotherapy residents** how to read CT and learn radiotherapy basics.
- Education only. It is not a diagnostic or clinical tool.
- It is a sibling of the wiciDicom desktop viewer but has its own codebase.
- **Live site:** https://murtadhkhalid.github.io/wicict-learn/
- **Repo:** github.com/Murtadhkhalid/wicict-learn (public). The `main` branch root is served by GitHub Pages.
- **Target device:** iPad 9th generation (A13, 3 GB RAM), iPadOS 18.7.8, Safari. It is installed with Share > Add to Home Screen and works offline after the first visit.
- **Language:** English only. Arabic was removed at the owner's request; do not add it back unless asked.

## 2. Decisions taken (and why)
| Decision | Reason |
|---|---|
| Web app (PWA), no native app | Chosen by the owner. No App Store or Xcode needed. |
| No own server; static hosting on GitHub Pages | The owner does not want to run a server. Pages gives free HTTPS, which offline install needs. |
| Single-file HTML over AirDrop: **abandoned** | The iPad Files preview does not run JavaScript (confirmed on the device). |
| Swift Playgrounds wrapper (`wiciCTLearn.swiftpm`): **parked** | Built but never compiled or tested. The plain Safari site was preferred. |
| Normal anatomy only in v1 | Owner's answer. Learners are residents. |
| Only open-licence CT data on the public site | No hospital patient images on a public website, ever. |
| Every RT lesson has an animated drawing + "What you see" description | Owner's request (15 Dec 2026). This applies to all future lessons. |
| Home screen shows "Created and developed by Murtadha Khalid" | Owner's request. Keep it. |

## 3. Modules (home tiles)
1. **CT basics:** HU table, window width and level, presets (soft tissue 400/40, lung 1500/-600, bone 1800/400, liver 150/30, brain 80/40), and a window exercise started from a Start button.
2. **Planes:** axial, coronal and sagittal views with a linked crosshair, orientation labels, scrolling and pinch zoom.
3. **Atlas:** tap a structure to see its name, system and hint. Labels can be shown as an overlay, and the selected structure is highlighted in cyan with the others dimmed.
4. **Quiz:** find, name, plane and window questions. Weak structures come up more often. Results are kept in localStorage.
5. **Contouring practice** (`js/contour.js`):
   - 14 organs at risk: spinal cord, oesophagus, heart, L/R lung, trachea, L/R kidney, liver, spleen, stomach, bladder, thyroid and brain.
   - 3 axial slices per organ. Tools are draw, erase, undo and clear.
   - Score: Dice, plus over- and under-contoured area in cm², shown in green/red/blue. The best score per organ is stored in localStorage `wcl.contour`.
   - The reference is the TotalSegmentator labels, not oncologist contours.
6. **Radiotherapy basics** (`js/rt.js`, `js/rt_physics.js`, `js/rt_anim2.js`). Each lesson has an animation, numbered steps highlighted in sync with it, the text, and a 2-3 question MCQ self-check. Progress is stored in localStorage `wcl.rt`.
   - **Level 1, Radiation physics basics:** the atom; what radiation is (EM spectrum); what "ionising" means; types of radiation and their penetration (alpha, beta, gamma/X, neutrons); X-rays vs gamma (bremsstrahlung); photon interactions (Compton animation); decay and half-life, with mCi/MBq and the half-lives of F-18, Tc-99m, Lu-177, I-131 and Co-60; the inverse square law.
   - **Level 2, Clinical radiotherapy foundations:**

     | Lesson | Animation |
     |---|---|
     | What is RT | cross-fire beams |
     | Types | EBRT, brachytherapy, radionuclide |
     | Biology | OH· radical makes a DNA double-strand break |
     | Dose and fractionation | normal tissue repairs between fractions |
     | Patient pathway | consultation → CT sim → contouring → planning → treatment |
     | Target volumes | GTV → CTV → ITV with breathing → PTV, plus OAR/PRV |
     | Acute vs late effects | timeline |
     | Safety | bunker with maze, door interlock and beam on |

   - **Sources listed in the app:** IAEA Radiation Oncology Physics handbook, ICRU Report 83, AAPM TG-263.
   - **Not yet reviewed** by a radiation oncologist or medical physicist. That review is needed before formal teaching use.
   - **Level 3, Contouring: colon and rectal cancer** (`js/rt_colorectal.js`, added in v0.9.0): 6 lessons with animations, synced steps and MCQs: colon vs rectum and where RT fits; CT simulation and MRI fusion; rectal GTV and standard CTV (mesorectum, presacral, lateral nodes); CTV limits and extra subsites (external iliac, inguinal, ischiorectal fossa, sphincter); PTV, OARs (bowel bag, bladder, femoral heads) and dose; contouring for colon cancer (tumour bed, clips, ITV). Lessons can carry `links: [[label, fn]]` buttons (used to open the sigmoid colon tumour case and contouring practice). Khan is cited for the ICRU volumes, simulation, fusion, beam energy and 3D-CRT; Khan has no contouring anatomy, so the delineation content follows Valentini 2016, the RTOG anorectal atlas (Myerson 2009), the RTOG pelvic normal-tissue atlas (Gay 2012) and QUANTEC small bowel (Kavanagh 2010), listed in the Sources card.
   - **Level 4, The linear accelerator** (`js/rt_linac.js`, added in v0.10.0): 7 lessons with animations, synced steps and MCQs: the whole machine; modulator, magnetron/klystron and waveguide; accelerating structure and bending magnet; treatment head in photon and electron mode; jaws and MLC; isocentre, EPID and kV cone-beam CT; daily QA and safety. Follows Khan Ch 4 (p 42-47, 56), Ch 11 (p 175), Ch 12 (p 208-210), Ch 13 (p 237-239) and Ch 17 (p 396-398, AAPM TG-142 tolerances). Drawings are schematic and vendor-neutral.
   - Contouring practice also offers **Colon (large bowel)** and **Small bowel** (TotalSegmentator labels 20 and 18) since v0.9.0.

## 4. Teaching cases (in `cases/`)
| id | Content | Size |
|---|---|---|
| wb-s1304 | Head to pelvis, arterial phase, 1.5 mm, 330x245x546, 114 structures | ~29 MB ct.bin.gz |
| wb-s1371 | Neck to thigh, 1.5 mm, 312x228x525, 108 structures | ~31 MB ct.bin.gz |

- **Source:** TotalSegmentator dataset v2.0.1, CC BY 4.0, Wasserthal et al. (https://zenodo.org/records/10047292). The data has been cropped to the body, and air below -950 HU set to -1000.
- **Case package format:** `case.json` (meta), `ct.bin.gz` (int16 HU), `labels.bin.gz` (uint8, TotalSegmentator "total" ids).
  - Array order is [z][row][col]: col 0 = patient right, row 0 = anterior, z 0 = inferior.
  - Files are decoded in the browser with DecompressionStream.

## 4b. Tumour cases (in `tumours/`, v0.7.0, upgraded in v0.8.0)
- Home tile **Tumour cases** (`js/tumours.js`): an intro lesson (animation + synced steps + MCQ) and 9 real CT cases. In each case the learner scrolls and taps to find the tumour (hit = within 5 mm), then reveals the expert outline (GTV, red), the organ of origin (green, where labelled) and an illustrative 3D margin of 5/10/15 mm. Each case has findings, RT relevance with Khan chapter/page citations, and an MCQ. Progress: localStorage `wcl.tum`.
- **Source:** Medical Segmentation Decathlon, CC BY-SA 4.0 (http://medicaldecathlon.com, Antonelli et al. Nat Commun 2022). Labels are expert research tumour labels on diagnostic CT, not RT planning contours. The ShareAlike licence applies to the case files in `tumours/`.

  | id | MSD source (source slice) | Tumour (measured from label) |
  |---|---|---|
  | lung-nodule | Task06_Lung lung_062 (1.25 mm) | 5 cm³, 24 mm, left upper lung |
  | lung-rll-mass | Task06_Lung lung_014 (0.62 mm) | 32 cm³, 47 mm, posterior right lung |
  | lung-hilar | Task06_Lung lung_022 (0.62 mm) | 59 cm³, irregular, next to right hilum |
  | lung-apex | Task06_Lung lung_031 (1.25 mm) | 71 cm³, posterior right apex |
  | lung-mass | Task06_Lung lung_064 (1.24 mm) | 90 cm³, 74 mm, anterior left upper chest |
  | liver-lesion | Task03_Liver liver_82 (0.8 mm) | 45 cm³, hypodense, anterior liver |
  | liver-right | Task08_HepaticVessel hepaticvessel_424 (1.5 mm) | 31 cm³, hypodense, lower right lobe |
  | pancreas-tumour | Task07_Pancreas pancreas_070 (2.5 mm) | 40 cm³, pancreatic head |
  | pelvic-bowel | Task10_Colon colon_185 (1.5 mm) | 17 cm³, sigmoid colon |
- Built at about 0.9-1.1 mm pixels and 2 mm slices (pancreas 2.5 mm): `--max-dim 384 --inplane 0.9 --zspacing 2`. 37 MB in total.
- **Offline:** tumour files are NOT pre-cached at install (to keep the install small). Each case is cached the first time it is opened, and the list has a "Save all cases for offline use" button. They live in their own cache `wcl-tumours-2` (TCACHE in `sw.js`, TUM_CACHE_NAME in `js/tumours.js`), which survives app updates. **Change both names when any file in `tumours/` changes.**
- **Package format:** `tumours/index.json` holds dims, spacing, byte size and measured stats; each case folder has `ct.bin.gz` (int16 HU, rounded to even values, air outside the body = -1000) and `mask.bin.gz` (uint8: 1 = tumour, 2 = organ). Same array order as the anatomy cases. Only a slab of about ±2-3.5 cm around the tumour is kept. Built with `tools/make_tumour_case.py`. The MSD tar files on `msd-for-monai.s3-us-west-2.amazonaws.com` are uncompressed, so single cases can be fetched with HTTP range requests.
- **Not available yet:** head and neck, brain, breast, prostate, cervix, oesophagus. These need TCIA RT collections (with RTSTRUCT GTVs, licence to be checked per collection); TCIA was not reachable from the build environment.

## 5. Code map
- `index.html`: loads the scripts in this order: structures.js, i18n.js, viewer.js, contour.js, rt.js, rt_physics.js, rt_anim2.js, rt_colorectal.js, rt_linac.js, tumours.js, app.js. A `window.onerror` handler shows errors on screen.
- `js/structures.js`: label id → {key, en, sys, hint, rgb}, plus systems and the paired and base lists.
- `js/i18n.js`: UI strings (English), window presets and the HU table.
- `js/viewer.js`: the `Volume` class (load, area index, best slice, geometry) and the `SliceViewer` canvas (scroll, W/L, pinch, label overlay, highlight, crosshair, draw hooks).
- `js/app.js`: screens (home, basics, planes, atlas, quiz, contour, rtbasics), the `h()` DOM helper and `APP_VERSION`. Use '' instead of null inside `.append()`.
- `js/rt.js`: `RT_LEVELS` data, the lesson list and the lesson page. A lesson is `{key, title, fig?, anim?, animCap?, body:[html], quiz:[[q, options, correctIndex]]}`. The correct option is always index 0; options are shuffled on screen.
- `js/rt_physics.js`: the `animCanvas` helper (handles DPR and stops when the page changes; `draw()` returns a step index to highlight a caption line), the `ANIM` drawings, and the physics level, inserted as Level 1.
- `js/rt_anim2.js`: Level 2 animations, attached to lessons by key so saved progress keys do not change.
- `sw.js`: cache-first service worker. **Bump `VERSION` on every update**, together with `APP_VERSION` in app.js. Users must close and reopen the app (sometimes twice) to get updates.
- `tools/`:
  - `make_case.py` builds a case from a CT plus TotalSegmentator labels (`--crop-body --air-clip --spacing --max-dim`).
  - `combine_masks.py` and `ts_classes.py` merge per-organ masks into one label map.
  - `fetch_zenodo_subject.py` downloads one dataset subject by byte range. The full Zenodo zip download is unreliable.
  - `build_single.py` builds a one-file HTML version: `python3 tools/build_single.py . out.html`.

## 6. How to add a lesson level
1. Create a new `js/rt_<topic>.js` that pushes `{key, title, lessons:[...]}` into `RT_LEVELS`. Give each lesson an `anim` (an entry in `ANIM`) and an `animCap` list.
2. Add the script to `index.html`, the `SHELL` list in `sw.js`, and `tools/build_single.py`.
3. Bump the versions, test at 1080x810 (both orientations), then push to `main`. GitHub Pages deploys in about 1 minute.

## 7. Testing done so far
- Every version was tested in desktop Chrome (Playwright) at the iPad 9th-gen viewport (1080x810, touch, DPR 2) with no console errors.
- Contouring was tested by tracing the liver automatically: Dice 0.95.
- **Not tested:** a real iPad in Safari, or Apple Pencil.

## 8. Open items and ideas
- Content review of the RT lessons by an oncologist or physicist.
- More levels, for example beam basics (PDD, build-up, MV vs kV), treatment techniques (3D-CRT, IMRT, VMAT, SBRT), OAR dose limits, and nuclear medicine therapy (Lu-177, I-131).
- More open cases (head and neck detail, female pelvis).
- Optional import of anonymised RTSTRUCT contours as references. This needs institutional approval and must never be put on the public site.
