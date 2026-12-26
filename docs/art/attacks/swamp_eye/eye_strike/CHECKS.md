# The swamp eye's eye strikes on its tongue: CHECKS

**The card** (`CARD.txt`, the whole output, unedited; `node tools/force_card.mjs force_1.json force_2.json`): the two strikes of the film the owner is shown, one to each side. PASS, 20 of 20
each; the body alone PASS, 14 of 14; at the line 0.

| | to the left | to the right | the bar |
|---|---|---|---|
| the strike's path, of his height | 2.41 | 2.64 | 1.34 |
| its fastest step | 0.88 | 0.88 | 0.46 |
| the body with it | 0.44 | 0.44 | 0.24 |
| the strike, pictures | 4 | 4 | 4 |
| the blur behind it | 1.22 | 1.35 | 0.75 |
| the burst where it lands | 2.05 | 1.91 | 1.55 |

THE SECOND LOOK (the standard's section 7): done by the main chat, which did not draw it; its message of 25 December 2026, about 16:26: PASS, gone through "picture by picture beside the cards:
fully wound, the body goes with the blow, it lands on the picture it strikes, it stays stuck, nobody could miss what is coming". (Whoever drew it had run the card before.)

## 2.1 to 2.5, the plan

**2.1 The move.** Number 6's own (`he_fights.mp4`, 30 to 35 s and 54 to 59 s): he comes up, his eye goes out over the stone on its tongue and strikes where the hero stands; it is stuck,
and while it is one strikes it. Its times, reach and harm are number 6's and unchanged (`godot/scripts/act1/eye_feast.gd` EYE: up 0.50 s, tears open 0.45, climbs 0.45, looks 0.85, draws back
0.38, strikes 0.13, stuck 1.70, home 0.40; who is within 1.35 tiles is struck). Changed in the rules, so that nothing of him goes through anything: it lands where all of it finds stone,
clear of the edges, the holes, what he spat and the obelisk at the near edge (`goes_in`: at most 1.19 tiles from where the hero stands, so that he who stands still is struck all the same).

**2.2 The real action and the target.** A flail: a heavy head on a limb as thick as a man, drawn back over the crown of him who swings it, then all of him thrown forward under it, the limb over
first and the head last. The target: the hero (62 of the picture's dots tall) where he stands or runs to; its shade on the stone shows the place.
- READY: open, the eye on its bowed tongue, looking for him. WIND-UP: his jaws draw together and rear back, the tongue a drawn bow, the eye high over his crown, shaking. TOP: held there.
- STRIKE: he is thrown wide open and forward; the eye goes up and over to the side it strikes at, and down: 4 pictures. CONTACT: in the paving to its lids. BURIED: 1.70 s; he hangs in his own
  tongue, pulls, gives, pulls, gives, pulls it out. RECOVERY: drawn home, his jaws shut over it, he goes under.

**2.3 Its class and its measure.** `BOSS`: the Foreman's roughing-out smash, third sweep.

**2.4 Exceptions.** None.

**2.5 What it replaces.** Nothing in the players' game: number 6 was only ever shown to the owner in a film. (`made`: `new`.)

## Where its numbers are taken

- The weapon is the middle of his eye, the chest the middle between his halves, half way up, out of the very poses his pictures were made from (`tools/eye6/lash_force.py`, `shots6.py` `lash` and
  `spit`, `rig6.py`), picture by picture from the game's own tells. H as for his arm: his shut head as it stands, 302.9 dots.
- The blur: the eye drawn out behind it along the way it came, in its own colours (`eye_feast_draw.gd` `_swiped`), 0.060 s of its way. The burst: how far the setts and stones it throws up reach
  from side to side, from the game (`check_eye_feast.gd` `flown`): 620 and 580 dots 0.28 s after it lands, over 900 at their widest.
- The game's answer (`eye_feast_boss.gd`): held 0.1 s (`hold_for`), kicked 17 (`by2["eyeStrikes"]`); the hero thrown 1.4 tiles, 28 game px (`eye_feast.gd` `_eye`).
- His tongue clear of his jaws and of his teeth: `tools/eye6/tongue_film.py`, joint by joint in every picture of a film. Water and stone: `tools/eye6/meets.py`. Their numbers stand in the
  commit that carries the film.
