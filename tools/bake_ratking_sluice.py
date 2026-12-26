# The sheet tools/bake_ratking_sluice.ts made, as a picture of one byte a dot: python3 tools/bake_ratking_sluice.py godot/assets/ratking_pile
import json, os, sys
from PIL import Image
d = sys.argv[1]; J = json.load(open(d + '/sluice.json')); Image.frombytes('L', (J['w'], J['h']), open(d + '/sluice.raw', 'rb').read()).save(d + '/sluice.png', optimize=True); os.remove(d + '/sluice.raw')
