# wiciCT Learn (v0.4.0)
Created and developed by Murtadha Khalid.

iPad web app that teaches residents how to read CT: HU and windowing, planes and orientation, a labelled normal-anatomy atlas, a quiz, contouring practice and radiotherapy basics lessons.
Education only, not for diagnosis.

## Folders
- web/     the app (static files). Serve over HTTPS; on the iPad open it in Safari, then Share > Add to Home Screen. After the first visit it works offline.
- See DEVELOPMENT.md for the full handover and code map.
- tools/make_case.py   turns a CT (NIfTI or DICOM folder) + TotalSegmentator `total` label map into a teaching case under web/cases/<id>/, then add the case to web/cases/index.json and bump VERSION in web/sw.js.

## Add a case (on the Mac)
    TotalSegmentator -i ct.nii.gz -o seg.nii.gz --ml
    python3 tools/make_case.py --ct ct.nii.gz --seg seg.nii.gz --out web/cases/chest01 --id chest01 --title "Chest CT" --spacing 1.5
Needs: python3, numpy, scipy, nibabel (SimpleITK for DICOM input). A physician should check the labels before the case is used.

## Test locally
    cd web && python3 -m http.server 8000   (then http://localhost:8000 in a browser; offline install needs HTTPS)

## Licences
Cases: TotalSegmentator dataset v2.0.1 subjects s1304 (head to pelvis) and s1371 (neck to thigh), CC BY 4.0, Wasserthal et al., zenodo.org/records/10047292. Cropped to the body, air below -950 HU set to -1000.
TotalSegmentator dataset v2.0.1: CC BY 4.0 (zenodo.org/records/10047292) - credit it in the app if used.
Window presets are typical values; they vary between institutions.

## Single file for AirDrop (no server)
    python3 tools/build_single.py web wiciCT-Learn.html
AirDrop the HTML to the iPad, save to Files, open it in an app that runs local HTML with JavaScript (e.g. WorldWideWeb by Iconfactory).

## Use on iPad
Open the GitHub Pages link in Safari, then Share > Add to Home Screen. Open it once while online; after that it works offline.
