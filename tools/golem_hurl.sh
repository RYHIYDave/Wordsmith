#!/usr/bin/env bash
# THE OSSUARY GOLEM'S HURL CHECKED (godot/scripts/check_golem_hurl.gd), its five parts side by side: tools/golem_hurl.sh <work folder>
w=$(realpath -m "$1"); mkdir -p "$w"
for k in 1 stands straight middling quick; do
  XDG_DATA_HOME="$w/data_$k" timeout 400 godot --headless --path godot --fixed-fps 30 -- --only=picked --kind=golem --hurl=$k --floor="${2:-4}" --placesanew=all --shots="$w/$k" --phone=1266x585 --touch=1 > "$w/$k.log" 2>&1 &
done
wait
grep -hE "SCRIPT ERROR|  at: |^  ok|^  NO|HITS|GOLEM HURL" "$w"/{1,stands,straight,middling,quick}.log | cut -c1-260
