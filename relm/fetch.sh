#!/bin/bash
# forecasts from Zenodo 10.5281/zenodo.7086053
cd "$(dirname "$0")/models"
for f in helmstetter_et_al.hkj.aftershock-fromXML.dat bird_liu.neokinema-fromXML.dat; do
  curl -sL --retry 5 -o $f "https://zenodo.org/records/7086053/files/$f?download=1"
done
