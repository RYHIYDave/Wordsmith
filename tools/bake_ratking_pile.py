# The sheet tools/bake_ratking_pile.ts made, as a picture of one byte a dot: python3 tools/bake_ratking_pile.py godot/assets/ratking_pile
import json, os, sys
from PIL import Image
d = sys.argv[1]; J = json.load(open(d + '/pile.json')); Image.frombytes('L', (J['w'], J['h']), open(d + '/pile.raw', 'rb').read()).save(d + '/pile.png', optimize=True); os.remove(d + '/pile.raw')
