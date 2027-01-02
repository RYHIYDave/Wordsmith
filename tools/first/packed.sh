#!/bin/bash
# THE GAME AS THE APP HAS IT, PACKED, with these heroes in the list (godot/scripts/first/first.gd IN), to try them from:   tools/first/packed.sh <dir> mage,spellslinger     ("" nobody)
#   a copy of this tree beside it (pictures as links), the list set, the export filters written, the sheets and lists packed as a build machine does (INK_LEVEL=5: quick, a little larger), then one .pck:
#   <dir>/game.pck.   Then:  tools/first/packed_run.sh <dir> <out> [the game's own flags]     and how large it is:  python3 tools/how_big.py <dir>/game.pck --by
set -e; D=$(realpath -m "$1"); WHO=$2; ROOT=$(realpath "$(dirname "$0")/../.."); [ -e "$D" ] && [ ! -e "$D/.packed" ] && { echo "not one of mine: $D"; exit 1; }
rm -rf "$D"; mkdir -p "$D"; touch "$D/.packed"
# (what git knows and no more; .godot for itself: Godot writes in it)
mkdir "$D/t"; cp -al "$ROOT/godot" "$D/t/godot" ; rm -rf "$D/t/godot/.godot"; cp -a "$ROOT/godot/.godot" "$D/t/godot/.godot"; cp -r "$ROOT/tools" "$D/t/tools"
for f in scripts export_presets.cfg project.godot; do rm -rf "$D/t/godot/$f"; cp -a "$ROOT/godot/$f" "$D/t/godot/$f"; done
cd "$D/t"; IN=$(echo "$WHO" | sed 's/[a-z]\+/"&"/g;s/,/, /g'); sed -i "s/^const IN: Array\[String\] = .*/const IN: Array[String] = [$IN]/" godot/scripts/first/first.gd; grep '^const IN' godot/scripts/first/first.gd
# LEAN=1: THE RELEASE'S TREE: the folders of the heroes not in the list are not there at all, as on main
[ -n "$LEAN" ] && for f in godot/assets/first/*/; do f=$(basename "$f"); case ",$WHO," in *",${f%%_*},"*) ;; *) echo "left out: $f"; rm -rf "godot/assets/first/$f";; esac; done
python3 tools/old_files.py; python3 tools/waiting_files.py
# (whoever is shown without his colours is named on the log: GREYWATCH)
cp tools/grey_watch.gd godot/scripts/; grep -q '^\[autoload\]' godot/project.godot && sed -i 's/^\[autoload\]$/[autoload]\nGreyWatch="*res:\/\/scripts\/grey_watch.gd"/' godot/project.godot || printf '\n[autoload]\nGreyWatch="*res://scripts/grey_watch.gd"\n' >> godot/project.godot
mkdir -p "$ROOT/.ink-cache"; ln -s "$ROOT/.ink-cache" .ink-cache
CI=1 INK_LEVEL=${INK_LEVEL:-5} python3 tools/pack_pictures.py --build | tail -6
godot --headless --path godot --import > "$D/import.log" 2>&1
# TREE=1: no .pck, which takes ten minutes: the packed tree itself is kept and run, <dir>/t/godot (what the export filters leave out is still in it)
[ -n "$TREE" ] && { echo "the packed tree: $D/t/godot"; exit 0; }
godot --headless --path godot --export-pack "${PRESET:-Windows Desktop}" "$D/game.pck" > "$D/export.log" 2>&1 || true
grep -E "SCRIPT ERROR|^ERROR" "$D/export.log" | sort | uniq -c | head -5; rm -rf "$D/t"; ls -la "$D/game.pck"
