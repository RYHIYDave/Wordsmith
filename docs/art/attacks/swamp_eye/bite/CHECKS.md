# The swamp eye bites through the floor, and his jaws jam on a wreck: CHECKS

**The cards** (`CARD.txt`, the whole output, unedited): two bites out of one film of the game (`force_1.json`, `force_2.json`), and the shutting of his jaws when the wreck that held them open
gives (`force_3.json`, `force_4.json`, out of the film the owner is shown). Class `NEW`, kind `bite`, an enemy's: its first attack sets the bar; what is judged is its timing and its honesty.

THE SECOND LOOK (the standard's section 7): done by the main chat, which did not draw it; its message of 25 December 2026, about 16:26: PASS, gone through "picture by picture beside the cards:
fully wound, the body goes with the blow, it lands on the picture it strikes, it stays stuck, nobody could miss what is coming". (Whoever drew it had run the card before.)

## 2.1 to 2.5, the plan

**2.1 The move.** Number 6's own (`he_fights.mp4`, 16.5 to 23 s jammed, 27 to 29.5 s the bite). Its times, harm and rules are number 6's and unchanged (`godot/scripts/act1/eye_feast.gd` BITE:
warned 0.90 s, his teeth meet 0.20 s after; JAM: held 5.00 s, it cracks 0.95 s before the end). Changed in the rules, so that nobody stands in him: while he is jammed his place does not
hold, and who stands there as he comes up is thrown clear.

**2.2 The real action and the target.** A great fish that comes up under what lies on the ice: it knocks from below, harder and harder, breaks through round it, hangs wide open for a breath,
and its jaws go to. The target: the piece of the floor on which the hero stands, or the nearest where one is left (number 6's rule); the paving there leaps with every knock and stands up.
- READY: under the stone. WIND-UP: nine knocks, less and less far apart; the floor bursts; up through it, narrow, in four pictures, opening in the fifth. TOP: wide open round the piece, three
  pictures. STRIKE and CONTACT: to, in one picture. FOLLOW-THROUGH: he grinds twice, stone out of his teeth. RECOVERY: he draws himself in and goes down through the hole he made.
- On a wreck: his jaws strike it in the fourth picture and spring back; it holds them open. He gives back and comes down on it harder, twice, wrenching to one side and the other with the
  groans one hears; the stone between his teeth gives first; then the wood cracks, he throws himself from side to side, and it breaks: to, in one picture.

**2.3 Its class and its measure.** `NEW`, `bite`: none yet.

**2.4 Exceptions.** None.

**2.5 What it replaces.** Nothing in the players' game: number 6 was only ever shown to the owner in a film. (`made`: `new`.)

## Where its numbers are taken

- What strikes is his greater half: the weapon is its crown, the chest the middle between his halves, half way up, out of the very poses his pictures were made from (`tools/eye6/bite_force.py`,
  `shots6.py` `maw`, `rig6.py`), picture by picture from the game's own tells. H as for his arm and his spit: his shut head as it stands, 302.9 dots.
- While he is under the stone he is not seen: there he is where the paving says he is, his crown at its under side, falling back from every knock, less and less far as it stands up over him.
- The game's answer (`eye_feast_boss.gd`): as his teeth meet held 0.1 s (`hold_for`), kicked 18 (`by2["bites"]`); where a wreck stops him held 0.1 s, kicked 10 (`by2["clamps"]`), as the
  floor bursts under it 15 (`by2["jams"]`); who stood there is thrown to whole stone in 0.42 s, 70 high (`eye_feast.gd` `_throw`).
- He fits the hole he makes: `tools/eye6/mawfit.py` (dots of him in the stone by picture and by how far he is lifted, at each of the places he bites).
- His stone is no box any more, and what he bites out of it goes by whole setts (`godot/scripts/act1/eye_stone.gd`): `force_1.json` and `force_2.json` are the first two bites of the film
  made on it (`docs/audit/2026-12-25/swamp-eye/6_he_bites_the_floor.mp4`); how he comes up, shuts and goes down is as it was on the old one.
- Water and stone: `tools/eye6/meets.py` on every picture of the film he is shown; its numbers stand in the commit that carries the film.
