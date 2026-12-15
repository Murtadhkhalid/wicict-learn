#!/usr/bin/env python3
"""Combine TotalSegmentator per-structure masks (segmentations/*.nii.gz) into one multilabel map with 'total' ids.
Usage: python3 combine_masks.py <subject_dir_with_segmentations> <out_seg.nii.gz>"""
import os, sys
import nibabel as nib
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from ts_classes import TOTAL
src, out = sys.argv[1], sys.argv[2]
ref = None
lab = None
for i, name in TOTAL.items():
    p = os.path.join(src, 'segmentations', name + '.nii.gz')
    if not os.path.exists(p):
        continue
    m = nib.load(p)
    if lab is None:
        ref = m; lab = np.zeros(m.shape, np.uint8)
    lab[np.asanyarray(m.dataobj) > 0] = i
nib.save(nib.Nifti1Image(lab, ref.affine), out)
print(out, lab.shape, len(np.unique(lab)) - 1, 'structures')
