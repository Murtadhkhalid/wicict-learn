#!/usr/bin/env python3
"""wiciCT Learn - build an iPad teaching case from a CT and its TotalSegmentator 'total' label map.

Usage:
  python3 make_case.py --ct ct.nii.gz --seg seg.nii.gz --out web/cases/<id> --id <id> \
      --title "Chest-abdomen CT" [--spacing 1.5] [--max-dim 256] [--source "..."]

--ct may also be a DICOM folder (needs SimpleITK). --seg is the multilabel output of
  TotalSegmentator -i <ct> -o seg.nii.gz --ml        (task 'total', Apache-2.0)

Output (all orientation work is done here so the iPad only displays):
  case.json      metadata, dims, spacing, structures present (+ voxel count, centroid)
  ct.bin.gz      int16 HU, order [z][row][col]
  labels.bin.gz  uint8 label ids, same order
Display convention baked in: col 0 = patient RIGHT (radiological), row 0 = ANTERIOR, z 0 = most INFERIOR.

Education only. Only use anonymised data that you are allowed to use for teaching.
"""
import argparse
import gzip
import json
import os

import numpy as np


def load_nifti(path, is_label):
    import nibabel as nib
    img = nib.as_closest_canonical(nib.load(path))  # RAS+: x->patient Right, y->Anterior, z->Superior
    arr = np.asanyarray(img.dataobj)
    arr = arr.astype(np.uint8 if is_label else np.float32)
    return arr, np.array(img.header.get_zooms()[:3], dtype=float)


def load_dicom_dir(path):
    import SimpleITK as sitk
    r = sitk.ImageSeriesReader()
    r.SetFileNames(r.GetGDCMSeriesFileNames(path))
    img = sitk.DICOMOrient(r.Execute(), "LPS")  # sitk LPS: x->Left, y->Posterior, z->Superior
    arr = sitk.GetArrayFromImage(img).transpose(2, 1, 0).astype(np.float32)  # -> (x, y, z) LPS
    arr = arr[::-1, ::-1, :]  # -> RAS
    return arr, np.array(img.GetSpacing(), dtype=float)


def crop_body(ct, seg, sp, margin_mm=6):
    """Bounding box of the patient's body (largest connected soft-tissue/bone object), which drops the table."""
    from scipy import ndimage as ndi
    body = ct > -400
    body = ndi.binary_opening(body, iterations=2)
    lab, n = ndi.label(body)
    if n:
        sizes = ndi.sum(body, lab, range(1, n + 1))
        body = lab == (int(np.argmax(sizes)) + 1)
    body |= seg > 0
    idx = np.nonzero(body)
    lo = [max(0, int(i.min() - margin_mm / s)) for i, s in zip(idx, sp)]
    hi = [min(n_, int(i.max() + margin_mm / s) + 1) for i, s, n_ in zip(idx, sp, ct.shape)]
    sl = tuple(slice(l, h) for l, h in zip(lo, hi))
    print("crop", ct.shape, "->", ct[sl].shape)
    return ct[sl], seg[sl]


def resample(arr, spacing, target, order):
    from scipy.ndimage import zoom
    f = spacing / target
    if np.allclose(f, 1.0, atol=1e-3):
        return arr
    return zoom(arr, f, order=order, mode="nearest", grid_mode=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ct", required=True)
    ap.add_argument("--seg", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--id", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--region", default="chest-abdomen")
    ap.add_argument("--spacing", type=float, default=0.0, help="isotropic output spacing in mm (0 = keep, made isotropic at the finest axis)")
    ap.add_argument("--max-dim", type=int, default=256, help="cap in-plane size for iPad memory")
    ap.add_argument("--source", default="")
    ap.add_argument("--air-clip", type=float, default=-950, help="HU below this become -1000 (air noise, shrinks the file; lung tissue is above it)")
    ap.add_argument("--crop-body", action="store_true", help="crop away air and the scanner table around the body")
    a = ap.parse_args()

    if os.path.isdir(a.ct):
        ct, sp = load_dicom_dir(a.ct)
    else:
        ct, sp = load_nifti(a.ct, False)
    seg, sp2 = load_nifti(a.seg, True)
    if ct.shape != seg.shape:
        raise SystemExit(f"CT {ct.shape} and label map {seg.shape} differ - run TotalSegmentator on this exact CT")

    if a.crop_body:
        ct, seg = crop_body(ct, seg, sp)
    target = a.spacing or float(sp.min())
    fov = np.array(ct.shape[:2]) * sp[:2]
    target = max(target, float(fov.max() / a.max_dim))  # keep in-plane <= max-dim
    tgt = np.array([target] * 3)
    ct = resample(ct, sp, tgt, 1)
    seg = resample(seg, sp, tgt, 0)

    # RAS (x,y,z) -> display (z, row, col): col 0 = patient right, row 0 = anterior
    ct = np.ascontiguousarray(ct[::-1, ::-1, :].transpose(2, 1, 0))
    seg = np.ascontiguousarray(seg[::-1, ::-1, :].transpose(2, 1, 0))
    ct = np.clip(np.rint(ct), -1024, 3071).astype("<i2")
    ct[ct < a.air_clip] = -1000
    seg = seg.astype(np.uint8)
    nz, ny, nx = ct.shape

    structs = {}
    ids, counts = np.unique(seg, return_counts=True)
    for i, c in zip(ids, counts):
        if i == 0 or c < 20:
            continue
        zz, yy, xx = np.nonzero(seg == i)
        structs[int(i)] = {"voxels": int(c), "centroid": [int(np.median(xx)), int(np.median(yy)), int(np.median(zz))],
                           "zrange": [int(zz.min()), int(zz.max())]}

    os.makedirs(a.out, exist_ok=True)
    with gzip.open(os.path.join(a.out, "ct.bin.gz"), "wb", compresslevel=6) as f:
        f.write(ct.tobytes())
    with gzip.open(os.path.join(a.out, "labels.bin.gz"), "wb", compresslevel=6) as f:
        f.write(seg.tobytes())
    meta = {"id": a.id, "title": a.title, "region": a.region,
            "dims": [nx, ny, nz], "spacing": [target] * 3, "orientation": "col=R->L, row=A->P, z=I->S",
            "labelset": "totalsegmentator-total-v2", "structures": structs, "source": a.source,
            "note": "Normal anatomy teaching case. Labels produced automatically; reviewed by: (fill in)"}
    with open(os.path.join(a.out, "case.json"), "w") as f:
        json.dump(meta, f, indent=1)
    print(f"{a.id}: {nx}x{ny}x{nz} @ {target:.2f} mm, {len(structs)} structures -> {a.out}")


if __name__ == "__main__":
    main()
