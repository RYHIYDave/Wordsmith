# tools/eye6: number 6's own solid, in the paint of the approved picture (the swamp eye, floor 10)

The paint and its passes are tools/eye3d's (read its README first); the shape is the head of `src/art/eye_bog.ts` as it stood at
bb7432379aa41c06dd171f58e2995a3582ce3eea ("He eats the floor"), pose `gape`.

    export.ts     number 6's head, every slab, tooth and small eye of it, as n6head.json (tsx; `eye_bog.patch` makes his painter say what it builds)
    geo6.py h     head.pkl: his two halves as a thick shell, every slab a lapping flap of hide, gums, teeth, small eyes
    geo7.py h     rest.pkl: tongue and eye, the two arms along the lines traced from number 6's picture, suckers, what hangs
    passes6.py --water new|nov [--fast 1]     passes_<water>.npz (props6.py: the drowned things round him, the runed pillars)
    paint6.py new|nov     painted_<water>.png, 1266 x 585; hero.py lays the Warrior on the stone

Work in a copy outside the repository with tools/eye3d's files beside these: the passes stay outside. h .07 to try, .05 to show.

## In the game (sequence 1, he comes up; `--eyefight=1 --eyeanewintro=1 --placesanew=10`)

    rig6.py h     rig6.pkl: each half built once in its own space, then turned as number 6's painter turned it (open, face, hill)
    bake6.py <raw> <part> <of> [shot ...]     his body's pictures (shots6.py); limbs6.py <raw> his arm and tongue; eyes6.py <raw> <part> <of> [deep] his eye's looks
    pack6.py <raw> <godot/assets/eye_feast> [front] [eye] [eyedeep] [limb]     onto the game's sheets
    film.sh / cut.sh     a sequence filmed from the game, then cut with its sound (a picture's file name is its number in the recording)
    hang.py <raw>     where water drips from him; foot.py, feet.py     where he touches the water, by how far he is open (NEARS in eye_anew.gd)
    meets.py <tells>     WHERE HE MEETS THE WATER AND THE STONE, measured in every picture of a film (film.sh ... --tells=<file>): nothing of him in the stone, nothing sliced by
                         its edge, open water between, nothing of his eye in the water, nothing afloat on him or the stone, nothing out of the picture. Run it on every film, then look
- All his groups are made anew (looms, gape, shut, split, chew, spit, lash, maw, rakel, raker, swallow, melt). What only the drinking used (`bed`, `surge`) is left as it was: the owner skipped that part.
    jam6.py <raw> <part> <of> [name ... | rolls]     what the rake brings: standing across his mouth, rendered with him (`held`, pack6.py), and rolling before the arm (`roll`, tools/eye3d/pack2.py)
    belly_force.py <tells> <which> <force.json>     the force card's points of his eye's blow in his belly
