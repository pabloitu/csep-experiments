"""Writes the daily forecasts of a next-day database hdf5 (Zenodo 10.5281/zenodo.15076187)
as a floatCSEP forecast collection: models/<name>/forecasts/<name>_<day>_<day+1>.dat

usage: python convert.py <file.hdf5> <name> <start YYYY-MM-DD> <end YYYY-MM-DD>
"""
import re
import sys
from datetime import datetime, timedelta
from pathlib import Path

import h5py
import numpy as np

src, name, start, end = sys.argv[1:5]
start, end = datetime.fromisoformat(start), datetime.fromisoformat(end)
out = Path(__file__).parent / "models" / name / "forecasts"
out.mkdir(parents=True, exist_ok=True)

n = 0
with h5py.File(src) as f:
    for y in f:
        for m in f[y]:
            for key in f[y][m]:
                mo, d, yr = map(int, re.search(r"(\d{1,2})_(\d{1,2})_(\d{4})", key).groups())
                day = datetime(yr, mo, d)
                if start <= day < end:
                    nxt = day + timedelta(days=1)
                    fn = out / f"{name}_{day:%Y-%m-%d}_{nxt:%Y-%m-%d}.dat"
                    np.savetxt(fn, f[y][m][key][:], fmt="%.2f %.2f %.2f %.2f %.1f %.1f %.2f %.2f %.6e %d")
                    n += 1
print(name, n, "days")
