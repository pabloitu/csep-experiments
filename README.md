# csep-experiments

CSEP forecasting experiments run with [floatCSEP](https://github.com/cseptesting/floatcsep) and
[pyCSEP](https://github.com/cseptesting/pycsep), one folder per experiment. Each folder holds the
experiment definition (config, models, tests, input data); forecasts are fetched from where they
are published and results are rebuilt locally.

The dashboards of the experiments are published at https://pabloitu.github.io/csep-experiments/

| folder | experiment | forecasts |
|---|---|---|
| `italy-td` | Italy time-dependent, pseudo-prospective 2010-2021, M4+ (daily, catalog-based; preliminary) | vetas, fletas, petai, etes, inlabru_td, simpletas2_hom, simpletas2_nonhom |
| `italy-2010` | Italy 2010 ten-year experiment (time-independent, gridded) | 19 models of Schorlemmer et al. (2010) |
| `relm` | RELM models, prospective 2011-2020, M4.95+ (time-independent, gridded) | HKJ, NEOKINEMA |
| `nz-ti` | New Zealand long-term models, 2011-2020, M4.95+ (time-independent, gridded) | PPE, SUP |
| `california-td` | California next-day forecasts, Jan-Mar 2017, M3.95+ (time-dependent, gridded; forecasts from Zenodo 10.5281/zenodo.15076187 via `convert.py`) | ETAS_DR, ETASSYN_DR, GSF_ANISO, JANUS_TV |
| ESHM20 | ESHM13 and ESHM20 source models, Europe 2015-2022, M4.9+ (time-independent, gridded); lives in [pabloitu/testing_eshm20](https://github.com/pabloitu/testing_eshm20), dashboard on its own Pages site | 24 branches |

## Run

```bash
pip install "floatcsep>=0.6.1"
cd italy-td
floatcsep run config.yml
floatcsep export config.yml -o ../site/italy-td   # static dashboard
floatcsep serve config.yml                         # or view it locally
```
