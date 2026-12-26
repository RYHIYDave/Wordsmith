#!/usr/bin/env python3
"""THE VOICES LEVELLED (his pick, 13 Dec 2026, by pop-up: "Levelled voices (Recommended)", "Every speaker at one loudness, as in the
second sample."): every speaker's lines (the six heroes, godot/assets/voices/hero; the armourer, the mystic, the wordsmith, the
stranger, godot/assets/voices/town) brought to one loudness by ONE plain gain per speaker, the same for all his files, so that a
speaker's own lines keep their differences. No limiter: the target is the loudest at which no file passes -1 dBFS.
  The measure: EBU R128 integrated loudness (LUFS) over all a speaker's files joined with 0.4 s gaps: how loud speech sounds,
  its silences gated out; a peak or a plain RMS would follow a speaker's loudest syllable or his pauses instead.
  The target: -22.5 LUFS (at -20, the sample's, the Warrior's loudest file would pass 0 dBFS with his +9.9 dB).
  Each file decoded, the gain applied, and encoded once again as the voice tool writes them (Vorbis q2, 24 kHz, mono); the gain
  measured again after it, and corrected once from the original files (the encoder moves a speaker by up to 1.1 dB).
usage: python3 tools/voices_level.py <gains.json>   (from the repository's root; gains as {speaker: dB}, the ones used below)
"""
import json, subprocess, glob, re, os, sys
GAINS = {'brawler': 5.8, 'mage': -0.1, 'ranger': -2.7, 'tinkerer': 7.2, 'warlock': 0.1, 'warrior': 7.3,
         'armourer': 12.5, 'mystic': 4.2, 'stranger': 2.7, 'wordsmith': 4.8}
gains = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else GAINS
for d in ['hero', 'town']:
    for f in sorted(glob.glob(f'godot/assets/voices/{d}/*.ogg')):
        s = re.sub(r'_\d+\.ogg$', '', os.path.basename(f))
        tmp = f + '.tmp.ogg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'volume={gains[s]}dB', '-c:a', 'libvorbis', '-q:a', '2',
                        '-ar', '24000', '-ac', '1', tmp], check=True)
        os.replace(tmp, f)
