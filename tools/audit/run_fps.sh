#!/bin/bash
# AUDIT ONLY: the frame-rate scene (godot/scripts/audit/audit_fps.gd) at 30, 60 and 120 frames a second for the given classes.
cd "$(dirname "$0")/../.."
for c in "$@"; do for f in 30 60 120; do WS_TIMEOUT=900 tools/audit/run_one.sh fps${f}_$c $c $f --only=audit_fps; done; done
