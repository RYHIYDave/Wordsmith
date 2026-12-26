# cutb.sh <run> <first> <last> <hit> <out> [crf]: the film and, after it, the blow beside its measure
cd /tmp/claude-0/s/578955384881/scratchpad; R=$1; A=$2; B=$3; H=$4; O=$5; Q=${6:-21}; venv/bin/python beside.py $R $A $B $H $R/cut
t(){ python3 -c "print($1)"; }
ffmpeg -v error -y -i $R/s.avi -vn -af "atrim=start=$(t $A/30):duration=$(t "($B-$A+1)/30"),asetpts=PTS-STARTPTS,afade=t=out:st=$(t "($B-$A+1)/30-.35"):d=0.35" $R/a1.wav; ffmpeg -v error -y -i $R/s.avi -vn -af "atrim=start=$(t "($H-22)/30"):duration=$(t 67/30),asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st=$(t 67/30-.4):d=0.4" $R/a2.wav
printf "file a1.wav\nfile a2.wav\n" > $R/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $R/l.txt $R/a.wav
I=$(ffmpeg -hide_banner -i $R/a.wav -af loudnorm=I=-17:TP=-1.5:LRA=14:print_format=json -f null - 2>&1 | tail -12); g(){ echo "$I"|grep $1|grep -o '[-0-9.]*'|tail -1; }
ffmpeg -v error -y -framerate 30 -i $R/cut/%05d.jpg -i $R/a.wav -af "loudnorm=I=-17:TP=-1.5:LRA=14:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):linear=true,volume=${V:-0.0}dB" -c:v libx264 -crf $Q -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O; ls -la $O; ffmpeg -hide_banner -i $O -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:|Duration" | tail -3
