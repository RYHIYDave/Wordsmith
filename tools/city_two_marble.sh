#!/bin/bash
# THE KEEPER'S SOUNDS, marble on stone, out of the game's own files (nothing generated): slowed, their brightness taken off, a deep blow under them.
#   bash tools/city_two_marble.sh   -> godot/assets/sound/marble_{aggro,hurt,death,heave,slam}_{1,2}.mp3
cd "$(dirname "$0")/../godot/assets/sound" || exit 1
m() {
  ffmpeg -v error -y "${@:2}" -ar 44100 -ac 1 /tmp/marble.wav
  # (so low in pitch they carry: their loudest is well under the slam of the game)
  local top; top=$(ffmpeg -i /tmp/marble.wav -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')
  ffmpeg -v error -y -i /tmp/marble.wav -af "volume=$(awk "BEGIN{print -7.5-($top)}")dB" -b:a 96k -map_metadata -1 "$1.mp3"; rm /tmp/marble.wav
}
low() { echo "aresample=44100,asetrate=44100*$1,aresample=44100,lowpass=f=$2,lowpass=f=$2"; }
for t in 1 2; do
  # (he wakes: a block shifted on its bed; struck: a dull knock; down: blocks coming down; the haul: a low grate; the blow: the head on the paving)
  m marble_aggro_$t -i atkStone_$t.mp3 -af "$(low 0.68 480),afade=t=out:st=0.7:d=0.4,atrim=0:1.1,volume=2.0"
  m marble_hurt_$t -i golemPunch_$t.mp3 -i step_stone_$((t * 2 - 1)).mp3 -filter_complex "[0]$(low 0.86 420),volume=1.1[a];[1]$(low 0.7 900),volume=1.6[b];[a][b]amix=2:normalize=0,atrim=0:0.45,afade=t=out:st=0.25:d=0.2"
  m marble_death_$t -i golem_boulder_$t.mp3 -i atkStone_$((3 - t)).mp3 -filter_complex "[0]atrim=0:1.4,volume=0.9[a];[1]$(low 0.66 800),volume=1.5[b];[a][b]amix=2:normalize=0,atrim=0:1.4,afade=t=out:st=0.9:d=0.5"
  m marble_heave_$t -i atkStone_$t.mp3 -af "$(low 0.6 480),atrim=0:0.9,afade=t=in:d=0.08,afade=t=out:st=0.5:d=0.4,volume=2.0"
  m marble_slam_$t -i golem_hammer_$t.mp3 -i atkStone_$t.mp3 -filter_complex "[0]$(low 0.84 900),volume=1.1[a];[1]$(low 0.8 1100),adelay=30,volume=0.9[b];[a][b]amix=2:normalize=0,atrim=0:1.2,afade=t=out:st=0.7:d=0.5"
done
