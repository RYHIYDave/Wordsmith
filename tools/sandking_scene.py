"""The raw pictures of tools/sandking_scene.ts cut to what is on them: python3 tools/sandking_scene.py <dir>"""
import glob, json, sys
from PIL import Image
for f in sorted(glob.glob(sys.argv[1] + '/*.raw')):
    j = json.load(open(f[:-3] + 'json'))
    im = Image.frombytes('RGBA', (j['w'], j['h']), open(f, 'rb').read()).crop(j['box'])
    im.save(f[:-3] + 'png')
    j['off'] = [j['box'][0] - j['ax'], j['box'][1] - j['ay']]
    json.dump(j, open(f[:-3] + 'json', 'w'))
