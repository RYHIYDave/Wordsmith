#!/bin/bash
# Art-monsters audit: one sheet a boss: 12 frames through his fight and 8 of the 6 s after he falls, the middle of the screen at full size.
F=$1; k=$2; T=$(mktemp -d)
ls $F/$k/frames_on/f*.png | awk -v n=$(ls $F/$k/frames_on/f*.png | wc -l) 'BEGIN{s=int(n/12); if(s<1)s=1} NR%s==1' | head -12 | xargs -I{} cp {} $T/
i=0; for g in $(ls $F/$k/frames_on/g*.png 2>/dev/null | awk 'NR%4==1' | head -8); do cp $g $T/h$(printf %04d $i).png; i=$((i+1)); done
CROP=1 python3 "$(dirname "$0")/film_sheet.py" $T $F/sheets/$k.jpg 20 0; rm -rf $T
