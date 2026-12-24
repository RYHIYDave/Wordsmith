# THE WATER'S STROKES for the game (act1/fen_water.gd): a tile of 1024 by 512 that closes on itself: red the level strokes of the dusk, green where weed drifts,
# blue what tears his gold; paint.py's water, without its place. python sea.py <godot/assets/eye_feast>
import numpy as np, sys, zstandard
from scipy import ndimage as ni
r=np.random.default_rng(8); H,W=512,1024; g=lambda s: (lambda a:(a-a.mean())/a.std())(ni.gaussian_filter(r.normal(size=(H,W)),s,mode='wrap'))
o=.50*g((1.1,13))+.62*g((2.4,34))+.60*g((7,80))+.45*g((22,170)); o/=o.std(); o=o*.27; weed=g((5,24))+.35*g((1.2,4)); al=g((1.6,9))
t=np.stack([np.clip(o*.5+.5,0,1),np.clip(weed/6+.5,0,1),np.clip(al/6+.5,0,1)],-1); open(sys.argv[1]+'/sea.bin','wb').write(zstandard.ZstdCompressor(level=19).compress((np.round(t*255).astype(np.uint8)&np.array([248,240,240],np.uint8)).tobytes()))
