#!/usr/bin/env python3
# THE MOUNTAIN'S GIANT CENTIPEDE, BLUE AND YELLOW: the jungle's sheets (one byte a dot) read through another list of colours; no picture is painted for it.  jungle_centipede_colours.py <godot/assets/junglefolk>
# Its list, centipede-mountain.png, is jungle-pal.png but for plates, legs, and head with feelers (nine tones each, the deepest first; the number is the byte in the sheets). To be run again when jungle-pal.png is baked anew.
import sys
from PIL import Image
NEW = {199: '22 30 52 | 28 38 64 | 36 50 80 | 48 66 102 | 62 86 128 | 84 112 156 | 114 144 184 | 152 180 210 | 204 222 238',
       208: '84 54 14 | 116 78 14 | 150 104 16 | 182 132 20 | 210 160 28 | 232 186 40 | 246 208 70 | 252 228 122 | 255 246 196',
       217: '76 44 14 | 104 62 14 | 136 84 14 | 166 108 16 | 194 134 20 | 218 162 28 | 238 188 44 | 248 210 86 | 255 234 150'}
im = Image.open(f'{sys.argv[1]}/jungle-pal.png').convert('RGBA'); assert im.size == (256, 1) and im.getpixel((199, 0))[:3] == (0x1d, 0x38, 0x38) and im.getpixel((217, 0))[:3] == (0x4a, 0x12, 0x1a)
for at, tones in NEW.items():
    for k, t in enumerate(tones.split('|')): im.putpixel((at + k, 0), (*map(int, t.split()), 255))
im.save(f'{sys.argv[1]}/centipede-mountain.png')
