#!/usr/bin/env python3
"""wiciCT Learn - build a small tumour teaching case from a CT and an expert tumour label map.

Made for the Medical Segmentation Decathlon CT tasks (CC BY-SA 4.0, http://medicaldecathlon.com):
  Task06_Lung (1 = cancer), Task07_Pancreas (1 = pancreas, 2 = tumour),
  Task03_Liver (1 = liver, 2 = tumour), Task08_HepaticVessel (1 = vessel, 2 = tumour),
  Task10_Colon (1 = colon cancer).

Usage:
  python3 make_tumour_case.py --ct lung_062.nii.gz --seg lung_062_label.nii.gz --tumour 1 \
      --out tumours/lung-nodule --id lung-nodule [--organ 1] [--zmargin 50] [--inplane 1.0]

Output (same orientation as make_case.py: col 0 = patient RIGHT, row 0 = ANTERIOR, z 0 = INFERIOR):
  ct.bin.gz    int16 HU [z][row][col]; air outside the body set to -1000, HU rounded to even values
               (invisible on screen, about 15 % smaller files)
  mask.bin.gz  uint8: 1 = tumour (expert label), 2 = organ of origin (if --organ), 0 = other
  stats.json   measured tumour volume, extents and mean HU, merged by hand into tumours/index.json
Only the slab around the tumour (+-zmargin mm) is kept so each case stays a few MB for offline iPads.
Education only. Never use hospital patient data for the public site.
"""
import argparse
import gzip
import json
import os

import numpy as np


def load(path, label):
    import nibabel as nib
    img = nib.as_closest_canonical(nib.load(path))  # RAS+
    a = np.asanyarray(img.dataobj)
    a = a.astype(np.uint8) if label else a.astype(np.float32)
    return a, np.array(img.header.get_zooms()[:3], dtype=float)


def body_mask(ct):
    """Largest soft-tissue object per slice with holes filled: removes the table and air noise."""
    from scipy import ndimage as ndi
    out = np.zeros(ct.shape, bool)
    for k in range(ct.shape[2]):
        b = ndi.binary_opening(ct[:, :, k] > -400, iterations=2)
        lab, n = ndi.label(b)
        if not n:
            continue
        sizes = ndi.sum(b, lab, range(1, n + 1))
        b = lab == (int(np.argmax(sizes)) + 1)
        out[:, :, k] = ndi.binary_fill_holes(ndi.binary_dilation(b, iterations=2))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ct", required=True)
    ap.add_argument("--seg", required=True)
    ap.add_argument("--tumour", type=int, required=True, help="label value of the tumour")
    ap.add_argument("--organ", type=int, default=0, help="label value of the organ of origin (0 = none)")
    ap.add_argument("--out", required=True)
    ap.add_argument("--id", required=True)
    ap.add_argument("--zmargin", type=float, default=50, help="mm kept above and below the tumour")
    ap.add_argument("--inplane", type=float, default=1.0, help="in-plane pixel size in mm")
    ap.add_argument("--zspacing", type=float, default=2.5, help="slice spacing in mm (never finer than the source)")
    ap.add_argument("--max-dim", type=int, default=320)
    ap.add_argument("--hu-step", type=int, default=2, help="round HU to this step (smaller files; 2-4 HU is below CT noise)")
    a = ap.parse_args()
    from scipy.ndimage import zoom

    ct, sp = load(a.ct, False)
    seg, _ = load(a.seg, True)
    assert ct.shape == seg.shape, (ct.shape, seg.shape)
    tum = seg == a.tumour
    zz = np.nonzero(tum.any((0, 1)))[0]
    m = int(round(a.zmargin / sp[2]))
    z0, z1 = max(0, zz.min() - m), min(ct.shape[2], zz.max() + m + 1)
    ct, seg = ct[:, :, z0:z1], seg[:, :, z0:z1]
    body = body_mask(ct)
    ct[~body] = -1000
    idx = np.nonzero(body.any(2))
    pad = 4
    sl = (slice(max(0, idx[0].min() - pad), idx[0].max() + pad + 1), slice(max(0, idx[1].min() - pad), idx[1].max() + pad + 1))
    ct, seg = ct[sl], seg[sl]

    mask = np.zeros(seg.shape, np.uint8)
    if a.organ:
        mask[seg == a.organ] = 2
    mask[seg == a.tumour] = 1
    inp = max(a.inplane, float(max(ct.shape[0] * sp[0], ct.shape[1] * sp[1]) / a.max_dim))
    zs = max(a.zspacing, float(sp[2]))
    tgt = np.array([inp, inp, zs])
    f = sp / tgt
    ct = zoom(ct, f, order=1, mode="nearest", grid_mode=True)
    # resample each label as a soft mask so thin tumours survive downsampling
    tm = zoom((mask == 1).astype(np.float32), f, order=1, mode="nearest", grid_mode=True) >= 0.5
    om = zoom((mask == 2).astype(np.float32), f, order=1, mode="nearest", grid_mode=True) >= 0.5
    mask = np.zeros(ct.shape, np.uint8)
    mask[om] = 2
    mask[tm] = 1

    ct = np.ascontiguousarray(ct[::-1, ::-1, :].transpose(2, 1, 0))
    mask = np.ascontiguousarray(mask[::-1, ::-1, :].transpose(2, 1, 0))
    ct = np.clip(np.rint(ct / a.hu_step) * a.hu_step, -1024, 3070).astype("<i2")
    ct[ct < -950] = -1000
    nz, ny, nx = ct.shape

    t = mask == 1
    z, y, x = np.nonzero(t)
    vox = tgt[0] * tgt[1] * tgt[2]
    stats = {
        "dims": [nx, ny, nz], "spacing": [round(float(tgt[0]), 3), round(float(tgt[1]), 3), round(float(tgt[2]), 3)],
        "tumour_cc": round(float(t.sum() * vox / 1000), 1),
        "extent_mm": {"RL": round(float((x.max() - x.min() + 1) * tgt[0])), "AP": round(float((y.max() - y.min() + 1) * tgt[1])),
                      "SI": round(float((z.max() - z.min() + 1) * tgt[2]))},
        "mean_hu": int(round(float(ct[t].mean()))),
        "best_axial": int(np.argmax(t.sum((1, 2)))),
        "centroid": [int(np.median(x)), int(np.median(y)), int(np.median(z))],
    }
    os.makedirs(a.out, exist_ok=True)
    with gzip.open(os.path.join(a.out, "ct.bin.gz"), "wb", compresslevel=9) as fh:
        fh.write(ct.tobytes())
    with gzip.open(os.path.join(a.out, "mask.bin.gz"), "wb", compresslevel=9) as fh:
        fh.write(mask.tobytes())
    with open(os.path.join(a.out, "stats.json"), "w") as fh:
        json.dump(stats, fh, indent=1)
    sz = sum(os.path.getsize(os.path.join(a.out, f)) for f in ("ct.bin.gz", "mask.bin.gz"))
    print(a.id, stats, f"{sz / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
