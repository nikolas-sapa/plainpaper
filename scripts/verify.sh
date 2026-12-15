#!/bin/sh
set -eu
PYTHONPATH=src python3 -m unittest discover -s tests -v
PYTHONPATH=src python3 -m plainpaper.evaluate --out evaluation/results/offline-smoke.json
