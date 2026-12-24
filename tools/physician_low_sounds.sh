#!/bin/bash
# The game's own sounds that are heard darker in the Physician's fight (docs/audit/2026-12-24/sounds/physician/HOW.md on the sound track's branch): each take of
# <from> through a low-pass, as ph_<name>_<n>.mp3. A sound played slower has its edge lower by as much: the filter is set that much higher. tools/physician_low_sounds.sh
cd "$(dirname "$0")/../godot/assets/sound"
while read -r name from hz pitch; do
  f=$(python3 -c "print(round($hz/$pitch))")
  for i in 1 2 3 4 5 6 7 8 9; do [ -f "${from}_$i.mp3" ] || break; ffmpeg -nostdin -v error -y -i "${from}_$i.mp3" -af "lowpass=f=$f:poles=2" -c:a libmp3lame -b:a 128k "ph_${name}_$i.mp3"; done
done <<T
found bell_muffled 2000 0.8
strap rake 2800 0.9
hiss order_hurt 2800 0.8
crit crit 5000 1
wrong break_glass 4000 0.8
wake patient_rise 2800 1
dark f3_chains 2800 0.8
scream patient_scream 3400 1
gone hushed_death 3400 1
jar vial 3000 0.8
latch leech 3000 1
fed leech 3000 0.7
tread colossus_bile_splash 3000 1.3
held chain_snap 2800 0.7
sheet gust 2800 0.6
out smoke_puff 2800 0.6
T
