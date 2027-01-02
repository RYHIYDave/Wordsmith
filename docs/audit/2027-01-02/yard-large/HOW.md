# The Axe Grinder: where it stands, for whoever goes on

THE MEASURE is `axe_grinder.png` here (commit 151db4676): every pose is laid beside it at one size. Nothing of step 2 is begun.
NEXT: the motion bare, before any bake: walk, standing (he grinds), Hew, Roll, Sparks, struck, his fall.

## Files
- `src/art/axe_grinder.ts`: him. `AgPose` is all a moment says; `WORKING` is the pose of the picture; `buildAg(pose)` builds the solid, `paintAg(pose, view)` paints it, `floorOf` gives shadow and foot marks for a picture.
  Places are forward, left, up, in dots BEFORE `AG_SIZE` (0.76) makes him smaller as he is painted.
- `tools/axe_grinder_look.ts <out.png> <times> <side,...>`: any of the eight sides (`front frontL back backL toward sideL away side`); `CROP=x0,x1,y0,y1`, `COLS=n`, `FLAT=1` (black shape), `RAW=<prefix>` (cut-outs). All eight take
  about four seconds. It knows only `WORKING`: give it a pose by name or time first.
- `tools/axe_grinder_page.py <raw prefix> <out.png> [check.png]`: the page, with the yard's own floor out of its baked file; `check.png` sets him beside the Headsman and the Stoker.

## What the painter does by itself
- The elbows are found from shoulder and fist (`arm` lengths; `elL`, `elR` say which way each elbow stands out). Shoulder to fist must stay under 71 dots, or the fist leaves the haft.
- His left fist is always on the stone's grip (`gripOf`); his right is `axe.hold` dots down the haft. `laid(...)` lays the axe's edge on a given place of the stone's rim.

## What the motion will need, seen in the code, not yet tried
- ROLL: with `stone: null` the left fist goes to the axe's haft, to the same place as the right one. It needs a place of its own for an empty hand. The stone that rolls away is best a picture by itself (`stoneOf`), so that it can leave him.
- HEW over his head: the canvas (`AG_CANVAS` 300 x 230, foot at 150, 165) is too low for the long axe straight up. The axe has one fist on it; for a chop with both, the left must be free of the stone: decide where the stone is meanwhile.
- `sparks` are the same rays at every moment (`t` is not read yet): they must run with time. The stone turns by `stone.roll`.
- Apron skirt, sash, belt and beard are stiff. The skirt follows pelvis and waist only, so a knee that lifts comes through it; the beard follows the head only, so it goes into the chest when he bends.
- Belt and straps are found anew on his body in each picture (rays onto the trunk): look whether they jump from picture to picture.
- Tones may blink as he moves; paint7 has `still` for a figure that hardly moves and `amid` for the mean of neighbours (art/anew_solid.ts).
- His back bends only through the places of his spine (`pelvis` to `neck`); `turn` turns chest and shoulders' ways, not the shoulders' own places.

## The eight sides of the standing pose
Looked at once, two times enlarged: all hold together. From straight ahead and from behind the stone is narrow. From `side` the axe's head stands right behind his head.

## Still weak in the picture itself
From behind right his right arm is one dark shape; the beard's singed ends are a few dots.
