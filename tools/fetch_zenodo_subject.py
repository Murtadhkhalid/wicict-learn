# Download one TotalSegmentator v2.0.1 subject (e.g. s1304) from Zenodo by parallel byte-range requests.
# Usage: python3 fetch_zenodo_subject.py s1304   -> /tmp/tsdata/s1304/ (ct.nii.gz + segmentations/*.nii.gz)
# Needs: requests, remotezip
import sys, os, struct, zlib, time, requests
from concurrent.futures import ThreadPoolExecutor
from remotezip import RemoteZip
url="https://zenodo.org/records/10047292/files/Totalsegmentator_dataset_v201.zip?download=1"
k=sys.argv[1]
infos=[i for i in RemoteZip(url).infolist() if i.filename.startswith(k+'/') and i.filename.endswith('.nii.gz')]
def get(i):
    p='/tmp/tsdata/'+i.filename
    if os.path.exists(p): return 1
    for a in range(6):
        try:
            s=i.header_offset; e=s+30+len(i.filename)+200+i.compress_size
            r=requests.get(url, headers={'Range':f'bytes={s}-{e}'}, timeout=120); r.raise_for_status(); b=r.content
            fnl, exl = struct.unpack('<HH', b[26:30]); d=b[30+fnl+exl:30+fnl+exl+i.compress_size]
            data = d if i.compress_type==0 else zlib.decompressobj(-15).decompress(d)
            os.makedirs(os.path.dirname(p), exist_ok=True); open(p+'.part','wb').write(data); os.rename(p+'.part',p); return 1
        except Exception as ex: time.sleep(3*(a+1))
    return 0
with ThreadPoolExecutor(6) as ex: ok=sum(ex.map(get, infos))
print(k, ok, '/', len(infos), flush=True)
