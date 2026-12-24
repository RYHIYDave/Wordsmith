"""THE MOTH PAINTED ANEW: HER WINGS' SKIN (godot/scripts/act3/moth_anew_rig.gd shows them, bent and lit).
  python3 tools/moth_anew_wings.py            -> godot/assets/act3/moth_anew/wing_fore.png, wing_hind.png
A wing is a skin on a fan of dark veins: near the body scale over scale like roof slates, outward fewer and fewer, till at the rim there is only a thin
skin the sky shines through; torn there, a few rags left. No colours in these files, only what a place on the wing IS:
  R how much lighter or darker than its light says (128: neither; 18 a tone); G the eye: 0 none, else how near its middle the whole scale lies (it opens
  scale by scale); B how much of the sky shines through; A 0 no wing, 190 skin, 255 vein (dying, only the veins are left).
"""
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 3
OUT = 'godot/assets/act3/moth_anew/'
# (shares of the wing's length: x out along its leading edge, y back across it)
FORE = [(.03,-.03),(.18,-.062),(.4,-.085),(.62,-.085),(.82,-.062),(.95,-.022),(1.03,.045),(1.0,.085),(.95,.105),(.945,.16),(.925,.22),(.885,.30),(.83,.37),
        (.765,.43),(.69,.475),(.59,.49),(.47,.455),(.34,.385),(.21,.28),(.1,.165),(.03,.075)]
HIND = [(.03,-.03),(.25,-.055),(.5,-.05),(.72,-.01),(.86,.07),(.94,.18),(.975,.32),(.955,.47),(.885,.61),(.775,.73),(.625,.82),(.465,.87),(.32,.86),(.2,.78),(.12,.63),(.06,.43),(.02,.2)]

def spline(p, k=14):
    n, out = len(p), []
    for i in range(n):
        a, b, c, d = p[i-1], p[i], p[(i+1) % n], p[(i+2) % n]
        for j in range(k):
            u = j / k
            out.append(tuple(.5*(2*b[m]+(c[m]-a[m])*u+(2*a[m]-5*b[m]+4*c[m]-d[m])*u*u+(3*b[m]-a[m]-3*c[m]+d[m])*u**3) for m in (0, 1)))
    return out

def wing(name, L, outline, box, eye, veins, seed, plate=0):
    """`plate`: for her entrance, so many times as large and in her colours (its alpha how far a dot is from the wing's edge, as the entrance reads it)."""
    R = np.random.RandomState(seed)
    SS = 3 if not plate else 3 * plate / 1.2
    x0, y0, x1, y1 = box
    k = 1.2 * L * SS                       # dots a share
    W, H = [int(round((b - a) * 1.2 * L / 4) * 4) for a, b in ((x0, x1), (y0, y1))]
    if plate: W, H, SS = int((x1-x0)*L*plate), int((y1-y0)*L*plate), 1.2*L*3/(1.2*L)*1.0; k = L*plate*3; SS = 3 * plate / 1.2
    px = lambda p: ((p[0] - x0) * k, (p[1] - y0) * k)
    size = (W * 3, H * 3)
    rim = spline(outline)
    root = (0.0, 0.04)
    # --- its veins: from the root, bowed, each to its own place on the rim, forked on the way
    runs, main = [], []
    for ang, bow, fork in veins:
        a = math.radians(ang)
        far = max((q for q in rim), key=lambda q: math.cos(math.atan2(q[1]-root[1], q[0]-root[0]) - a) * 100 - 0 * q[0])
        d = math.hypot(far[0]-root[0], far[1]-root[1])
        n = (-(far[1]-root[1])/d, (far[0]-root[0])/d)
        P = [(root[0]+(far[0]-root[0])*u + n[0]*bow*math.sin(math.pi*u), root[1]+(far[1]-root[1])*u + n[1]*bow*math.sin(math.pi*u)) for u in np.linspace(0, 1.0, 26)]
        runs.append((P, 0.0, 1.0)); main.append(P)
        if fork:
            s = int(26 * fork)
            b = P[s]
            for sg in (-1, 1):
                e = min(rim, key=lambda q: abs(math.atan2(q[1]-root[1], q[0]-root[0]) - (a + sg*math.radians(5.2))) + (0 if q[0]*q[0]+q[1]*q[1] > .3 else 9))
                runs.append(([(b[0]+(e[0]-b[0])*u, b[1]+(e[1]-b[1])*u + sg*.012*math.sin(math.pi*u)) for u in np.linspace(0, 1, 12)], fork, 1.0))
    vein = Image.new('L', size, 0)
    dv = ImageDraw.Draw(vein)
    for P, u0, u1 in runs:
        for i in range(len(P)-1):
            u = u0 + (u1-u0) * i / (len(P)-1)
            w = (6.6 * (1-u)**1.3 + 2.3) * SS
            a, b = px(P[i]), px(P[i+1])
            dv.line([a, b], fill=255, width=max(1, int(w)))
            dv.ellipse([b[0]-w/2, b[1]-w/2, b[0]+w/2, b[1]+w/2], fill=255)
    # (the strong rib along its leading edge)
    top = [q for q in rim if q[1] < .05 and q[0] > .02 and (q[1] < .0 or q[0] > .9)]
    top.sort()
    for i in range(len(top)-1):
        u = i/len(top); w = (9.5*(1-u)+2.6)*SS
        a, b = [px((q[0], q[1]+.010*(1-u)+.004)) for q in top[i:i+2]]
        dv.line([a, b], fill=255, width=int(w)); dv.ellipse([b[0]-w/2, b[1]-w/2, b[0]+w/2, b[1]+w/2], fill=255)
    # (thin cross veins, few, out where the skin is bare)
    for j in range(len(main)-1):
        P, Q = main[j], main[j+1]
        for u in (.55 + .1*R.rand(), .74 + .1*R.rand()):
            a, b = px(P[int(u*(len(P)-1))]), px(Q[int((u+.03)*(len(Q)-1))])
            if math.hypot(a[0]-b[0], a[1]-b[1]) < .2*k: dv.line([a, b], fill=255, width=int(1.7*SS))
    # --- its shape: torn between the veins, notches, holes, a few rags left hanging
    mask = Image.new('L', size, 0)
    dm = ImageDraw.Draw(mask)
    c = (.45, .2) if name == 'fore' else (.42, .36)
    pts = []
    for i, (x, y) in enumerate(rim):
        r = math.hypot(x-root[0], y-root[1])
        out = min(1, max(0, (r-.45)/.3)) * (1 if y > .0 else .15)
        cut = .010*abs(math.sin(i*.45+seed))**.6 + .008*R.rand()
        pts.append((x+(c[0]-x)*cut*out*2.2, y+(c[1]-y)*cut*out*2.2))
    dm.polygon([px(p) for p in pts], fill=255)
    far = [q for q in rim if math.hypot(q[0], q[1]) > .55 and q[1] > .08]
    for i in range(11 if name == 'fore' else 13):
        q = far[int(R.rand()*len(far))]
        d = .05 + .13*R.rand()**1.6
        w = .008 + .016*R.rand()
        v = (root[0]-q[0], root[1]-q[1]); l = math.hypot(*v); v = (v[0]/l, v[1]/l); n = (-v[1], v[0])
        z = [(q[0]-v[0]*.05+n[0]*w*1.5, q[1]-v[1]*.05+n[1]*w*1.5)]
        for u in (.25, .5, .75): z.append((q[0]+v[0]*d*u+n[0]*w*(1-u)*(.6+.8*R.rand()), q[1]+v[1]*d*u+n[1]*w*(1-u)*(.6+.8*R.rand())))
        z.append((q[0]+v[0]*d, q[1]+v[1]*d))
        for u in (.75, .5, .25): z.append((q[0]+v[0]*d*u-n[0]*w*(1-u)*(.6+.8*R.rand()), q[1]+v[1]*d*u-n[1]*w*(1-u)*(.6+.8*R.rand())))
        z.append((q[0]-v[0]*.05-n[0]*w*1.5, q[1]-v[1]*.05-n[1]*w*1.5))
        dm.polygon([px(p) for p in z], fill=0)
    for i in range(9):   # (holes, out in the thin skin)
        q = far[int(R.rand()*len(far))]
        u = .72 + .18*R.rand()
        o = (root[0]+(q[0]-root[0])*u, root[1]+(q[1]-root[1])*u)
        r = .009 + .013*R.rand()
        if math.hypot(o[0]-eye[0], o[1]-eye[1]) < eye[2]*1.5: continue
        dm.polygon([px((o[0]+math.cos(a)*r*(.6+.8*R.rand())*1.5, o[1]+math.sin(a)*r*(.6+.8*R.rand()))) for a in np.arange(0, 6.2, .7)], fill=0)
    M = np.asarray(mask) > 0
    # (a vein goes on over a tear: a splinter of it stands out alone; never past the rim by more than a hair)
    whole = Image.new('L', size, 0); ImageDraw.Draw(whole).polygon([px((x*1.012, y*1.012)) for x, y in rim], fill=255)
    V = (np.asarray(vein) > 0) & (np.asarray(whole) > 0)
    # --- its skin: thinner and thinner outward, cupped between the veins
    yy, xx = np.mgrid[0:size[1], 0:size[0]]
    X, Y = xx/k + x0, yy/k + y0
    rr = np.hypot(X-root[0], Y-root[1])
    ang = np.degrees(np.arctan2(Y-root[1], X-root[0]))
    # (how far out of the way to the rim that lies that way)
    ra = np.array([math.degrees(math.atan2(y-root[1], x-root[0])) for x, y in rim]); rd = np.array([math.hypot(x-root[0], y-root[1]) for x, y in rim])
    bins = np.linspace(-60, 130, 191); reach = np.zeros(191)
    for a, d in zip(ra, rd):
        i = int(np.clip(round(a+60), 0, 190)); reach[max(0, i-2):i+3] = np.maximum(reach[max(0, i-2):i+3], d)
    reach[reach == 0] = 1
    share = rr / np.interp(ang, bins, reach)
    noise = np.asarray(Image.fromarray((R.rand(H//10+2, W//10+2)*255).astype('uint8')).resize(size, Image.BICUBIC)).astype(float)/255
    tone = 128 - 8 + (noise-.5)*30
    clear = np.clip((share + (noise-.5)*.22 - .50)/.34, 0, 1)**1.1 * 225
    T = Image.fromarray(np.clip(tone, 0, 255).astype('uint8')); C = Image.fromarray(clear.astype('uint8')); G = Image.new('L', size, 0)
    dT, dC, dG = ImageDraw.Draw(T), ImageDraw.Draw(C), ImageDraw.Draw(G)
    # --- its scales, slate on slate: laid from the rim inward, so that each lies over the root of the one further out
    ex, ey, er = eye
    items = []
    r = 1.02
    while r > .05:
        ln = (.066 + .020*min(1, r*1.5)) * (300 / L)**.35
        step = ln * .47
        da = math.degrees(ln*.64 / r)
        a = -14 + da*R.rand()
        while a < 104:
            aa = a + (R.rand()-.5)*da*.35; q = (root[0]+math.cos(math.radians(aa))*r, root[1]+math.sin(math.radians(aa))*r)
            sh = r / np.interp(aa, bins, reach)
            items.append((r, q, aa, ln*(.85+.35*R.rand()), sh))
            a += da
        r -= step
    # (round the eye they turn aside: a whorl, laid in from its edge)
    items = [i for i in items if math.hypot(i[1][0]-ex, i[1][1]-ey) > er*.98]
    ring = 1.12; whorl = []
    while ring > .04:
        n = max(5, int(2*math.pi*ring*er/(.026*(300/L)**.35)))
        for j in range(n):
            t = (j + .5*(int(ring*50) % 2))/n*2*math.pi + ring*2.2
            whorl.append((ring, t))
        ring -= .115
    def scale(q, a, ln, wd, dt, thin, field=0):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        tooth = [.93+.14*R.rand(), .8+.1*R.rand(), 1.0+.12*R.rand(), .82+.1*R.rand(), .92+.12*R.rand()]
        sh = [(-.45, .16), (.1, .42), (.62, .5), (tooth[0], .36), (tooth[1], .2), (tooth[2], 0), (tooth[3], -.2), (tooth[4], -.36), (.62, -.5), (.1, -.42), (-.45, -.16)]
        P = [px((q[0]+ca*u*ln-sa*v*wd, q[1]+sa*u*ln+ca*v*wd)) for u, v in sh]
        off = [(x+1.1*SS, y+1.3*SS) for x, y in P]
        dT.polygon(off, fill=int(128-34+dt*.4))              # (its shade on the one under it)
        dT.polygon(P, fill=int(np.clip(128+dt, 8, 250)))
        # (its own ridge: one side a little darker; its worn end pale)
        dT.polygon([P[0], P[5], P[6], P[7], P[8], P[9], P[10]], fill=int(np.clip(128+dt-11, 8, 250)))
        dT.line(P[3:8], fill=int(np.clip(128+dt+24, 8, 250)), width=int(1.2*SS))
        dC.polygon(P, fill=int(thin))
        dG.polygon(P, fill=int(field))
    for r, q, a, ln, sh in items:
        if sh > 1.03: continue
        keep = 1 if sh < .60 else max(.05, 1-(sh-.60)/.26)
        if R.rand() > keep: continue
        wob = sh + .035*math.sin(math.radians(a)*7+seed) + .02*math.sin(math.radians(a)*17)
        # HER PATTERN: dark at the root, a pale crooked band, dark again, a second thin pale one: bone on ash
        dt = -16 if wob < .24 else 40 if wob < .335 else -2 if wob < .53 else 34 if wob < .595 else -24 if wob < .74 else 0
        dt += (R.rand()-.5)*30
        scale(q, a, ln, ln*.74, dt, 0 if sh < .62 else 60*R.rand())
    for ring, t in whorl:
        q = (ex+math.cos(t)*ring*er, ey+math.sin(t)*ring*er)
        dt = [6, -12, 6, -14, 4, -18, -6, -20, -16, -26][min(9, int((1.12-ring)/.115))] + (R.rand()-.5)*20
        scale(q, math.degrees(t)+58, er*.36, er*.25, dt, 0, 60+int(190*(1-ring/1.12)))
    # --- together, brought down to size
    T, C, G = np.asarray(T).astype(float), np.asarray(C).astype(float), np.asarray(G).astype(float)
    covered = np.asarray(Image.fromarray(((share < .5)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9*SS))).astype(float)/255
    vis = V & (G == 0)
    # (a vein stands up under the scales near the body; bare and black further out)
    near = np.asarray(Image.fromarray((V*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.2*SS))).astype(float)/255
    T = np.where(vis, T*(covered*.75) + (128-62)*(1-covered*.75), T - 22*near*(1-covered))
    C = np.where(V, 0, C*(1-.5*near))
    A = np.where(vis, 255, np.where(M, 190, 0))
    out = np.stack([T, G, C, A], -1)
    # (what is off the wing takes its neighbours' tone, so that nothing bleeds in at the edge)
    im = Image.fromarray(np.clip(out, 0, 255).astype('uint8'), 'RGBA')
    ch = [c.resize((W, H), Image.BOX) for c in im.split()]
    ch[1] = im.split()[1].resize((W, H), Image.NEAREST)
    im = Image.merge('RGBA', ch)
    if plate:
        q = np.asarray(im).astype(float)
        ramp = np.array([[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in ('#0c0a18', '#181526', '#2a2536', '#443e4b', '#666067', '#8e8787', '#bab3ad', '#dad1c7')], float)
        t = np.clip(np.floor(4.0 + (q[..., 0]-128)/19 + q[..., 2]/255*1.2), 0, 7).astype(int)
        on = q[..., 3] > 92
        col = ramp[np.where(q[..., 3] > 225, 1, t)] * (1 - .55*(q[..., 2:3]/255)*(q[..., 3:] < 225))
        col = col*.35 + col.mean(-1, keepdims=True)*.65*np.array([1.0, .985, .97])   # (the night behind her there is blue enough)
        far = np.zeros(on.shape); left = on.copy()
        for d in range(1, int(26*plate)):     # (how far in from the edge)
            far[left] = d
            left = left & np.roll(left, 1, 0) & np.roll(left, -1, 0) & np.roll(left, 1, 1) & np.roll(left, -1, 1)
        a = np.where(on, np.clip(far/(.1*L*plate)*255, 1, 255), 0)
        im = Image.fromarray(np.dstack([col, a]).astype('uint8'), 'RGBA')
        im.save(f'{OUT}plate_{name}.png', optimize=True)
        print('plate', name, W, H, 'root', -x0*L*plate, -y0*L*plate, 'long', L*plate)
        return im
    im.save(f'{OUT}wing_{name}.png', optimize=True)
    print(name, W, H, 'box', box, 'eye', eye)
    return im

for big in (0, 2):
    wing('fore', 372, FORE, (-.03, -.12, 1.07, .53), (.665, .185, .098), [(-4.5,-.02,0),(0,-.025,.62),(7,-.02,.55),(14,.0,.6),(22,.012,.55),(30,.02,.6),(39,.025,.62),(49,.02,0),(60,.01,0)], 11, big)
    wing('hind', 276, HIND, (-.03, -.09, 1.02, .92), (.56, .40, .150), [(-1,-.03,0),(9,-.02,.6),(20,-.01,.55),(31,.0,.6),(43,.01,.55),(55,.015,.6),(66,.02,.6),(77,.02,0),(88,.01,0)], 23, big)
