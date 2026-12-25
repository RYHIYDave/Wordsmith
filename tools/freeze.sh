#!/bin/bash
# A frozen copy of the Godot game to measure with while its scripts are being worked on: tools/freeze.sh <dir>. The scripts are copied, all else (the pictures,
# the sounds, the import) is only pointed at: a few megabytes, a second. (New art or a new class_name wants an import first.)
D=$(realpath -m "$1"); cd "$(dirname "$0")/../godot" || exit 1; mkdir -p "$D"
rsync -a --delete scripts "$D/" 2>/dev/null || { rm -rf "$D/scripts"; cp -r scripts "$D/"; }
for f in * .godot; do [ "$f" = scripts ] || [ -e "$D/$f" ] || ln -s "$PWD/$f" "$D/$f"; done
