#!/usr/bin/env bash
set -euo pipefail

CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence directory}"
RUNTIME_DIR="${RUNTIME_DIR:?RUNTIME_DIR is required for the worker browser helper}"
[[ "$CAPTURE_URL" =~ ^https?:// ]] || { echo "CAPTURE_URL must be an HTTP(S) URL" >&2; exit 1; }
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
CAPTURE_READY_SELECTOR="canvas" CAPTURE_START_SELECTOR="#play" CAPTURE_STRICT=1 \
  /usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
