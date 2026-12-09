#!/usr/bin/env bash
# Lambda@Edge handler is index.handler — zip must contain index.js (not help-wiki-origin-host-edge.js).
set -euo pipefail
cd "$(dirname "$0")"
cp help-wiki-origin-host-edge.js index.js
zip -j help-wiki-origin-host-edge.zip index.js
echo "Built help-wiki-origin-host-edge.zip (index.js)"
