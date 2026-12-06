#!/bin/bash
# forecasts from Zenodo 10.5281/zenodo.7086053; drops cell (177.4, -44.9), outside pyCSEP's nz_csep_region
cd "$(dirname "$0")/models"
for f in nz5yrppe_c nz5yrsup_c; do
  curl -sL --retry 5 "https://zenodo.org/records/7086053/files/$f.dat?download=1" | awk '!($1==177.4 && $3==-44.9)' > $f.dat
done
