## THE UNFINISHED, FLOOR 6'S BOSS (the Quarry, "The Unfinished Cut"), as the game fights it (game/act1_rules/unfinished.ts RULES,
## UF, UF_GAIT, UF_ACTS, blockFly; render/act1_fx/unfinished.ts; game/boss_calls.ts). His doc: "A stone colossus the cult
## half-carved out of the quarry wall and woke with its chanting. It starts fused to the wall and tears itself free".
##   IN THE WALL (where its floor has it: its back in the quarry's far wall, assets/floor6/boss.json `perch`): it does not walk,
##     and nothing moves it; it turns to the hero no further than 0.7 radians from the way it was carved facing; from there it
##     makes its four moves, in its pictures in the wall (`fusedSlam`, ...). It stands and flinches in its own pictures there
##     (`fusedStand`, `fusedReel`), from in front only.
##   TEARING FREE: as its life falls below 85% of it, the rules bring it (list `tearFree`, 3.3 s): its roar, "The Unfinished tears
##     itself free of the wall"; at 1.4 s the wall rips: a hero within 2.6 of it (and not more than half a tile behind it) is
##     struck, x0.8, and knocked back a heavy blow's step; a burst round it, the screen kicked 8. Free, its moves cool as they
##     were in the wall, and it walks after the hero, grinding (0.9 tiles a second, its walk 3 s round, setting off and stopping a
##     second each, standing within 2.0 and off again beyond 2.8), making the same four:
##   THE FIST SLAM, its basic blow (within 2.9 tiles; 2.5 s): at 1.2 s its right fist comes down 2.04 before it, 0.66 to its
##     right, and skids on to 2.4, 0.71: a hero within 1.0 (and half his width) of that line is struck, x1, knocked back 0.7 of a
##     step from the fist; the screen kicked 4.
##   THE HURLED BLOCK (2.9 to 9.5 tiles; 3.2 s, every 7 s, the first 3 s in): "Catch."; torn up out of the floor at 0.85 s; at
##     1.4 s it is aimed where the hero stands (2.5 to 9 tiles off, turned no more than 0.7 radians off the way it faces, brought
##     back from a wall), its shadow there from then; let go at 2.0 s from over its head (1.79 before it, 6.02 tiles up), it
##     flies 0.5 s and 0.04 a tile, and lands: a hero within 1.0 (and half his width) is struck, x1.2, knocked back a step and
##     thrown out from under it; then it lies there 30 s as cover, a block of the floor (four at most: the oldest crumbles), on
##     which the rockslide's boulders break.
##   THE STOMP (within 3.2 tiles; 2.6 s, every 9 s, the first 5 s in): "Be still. Be stone."; its ring of warning round where its
##     right toe will come down (1.03 before it, 0.89 to its right), 2.8 round, from 0.5 s; at 1.3 s a hero within it is struck,
##     x1.3, knocked back a step; the terrace cracked there 7 s; the screen kicked 7.
##   THE ROCKSLIDE, its biggest (within 14 tiles; 3.4 s, every 14 s, the first 8 s in): "The mountain falls with me."; the
##     boulders roll along the floor's x or its y, whichever is more across the way to the hero; at 0.9 s the first wave's lanes
##     are marked through the hero and 6 tiles to either side, at 1.6 s the second's between them and beyond (none through the
##     Unfinished), each from the cliff's foot to where the floor ends; at each blow (1.6 s, 2.16 s) the screen kicked 6, and a
##     wave's boulders drop in off the cliff (0.25 s) and roll 4.6 tiles a second: a hero within 0.62 (and most of his width) is
##     struck once, x0.9, and knocked aside; it breaks where the floor ends, on a wall or on a hurled block.
##   FALLEN, what it threw and sent rolling is done with: its blocks crumble, its boulders break, what was coming does not come.
## Its marks: unfinished_marks.gd.
extends "res://scripts/act1/act1.gd"

const BG := preload("res://scripts/act1/boss_ground.gd")

## MADE AGAIN (8 Dec 2026, his words: “I need the quarry boss redone.  He looks really bad and his attacks aren't very scary.  I do
## like him throwing the big blocks, and then rolling the boulders down and you have to use the blocks to shield yourself from the
## boulders.”, “I want him to be in the wall as you walk up and tears himself out to start the fight.  And I want it to be cool and
## cinematic”; docs/mockups/unfinished_redo/README.md has every word). Behind `UF2`, OFF until his yes to its films (`--uf2=1` for a
## run). With it on: his pictures are `unfinished2` (art/unfinished2_sculpt.ts, art/unfinished2_moves.ts; tools/unfinished2_bake.sh);
## HE SLEEPS IN THE WALL until the hero comes into his ground, and TEARS HIMSELF OUT TO BEGIN THE FIGHT (his own opening, in place of
## the boss's wait and line: doors.gd `_intro`): the camera drawn over to him, the hero held, the screen kicked at each break; his
## roar and his name as he rises (unfinished_cine.gd); untouchable till he is out; out, he stands a tile and a half from the wall,
## and two slabs of the cliff he broke lie as cover. Free from the first, he makes none of his wall's moves; his four moves are his
## old four made a giant's (UF_2, ACTS_2): every one wound up big and struck in a flash, each landing for crushing harm; his
## boulders come in more lanes, so that the blocks he throws are where to stand.
static var UF2 := true
## HIS OPENING MENDED (two faults found in the films of 20 Dec 2026, docs/audit/2026-12-20/boss-intros/): his line was drawn behind
## his own figure, and his name, called while the screen's writing is put away, did not show until his opening was over. With
## `UNF_INTRO_MENDS` on: his line drawn over his figure (monster.gd say_over) and above his head, clear of his body; his name across
## the screen as he roars (unfinished_cine.gd, the screen's writing put away but for it: hud.gd card_only). ON since 21 Dec 2026,
## at his yes to its film (`--unfintro=0` for a run with his opening as it was). Nothing else of his changes.
static var UNF_INTRO_MENDS := true
## HIS OPENING NOT PLAYED AGAIN ON A RETRY. With this off (as on main till 21 Dec 2026) his whole opening, his tearing out of the wall, plays again
## each time the hero walks back in after falling to him; the shared retry switch of the other bosses (boss_cine.gd
## BOSS_INTROS_ON_RETRY) does not touch him. With `UNF_NO_REPLAY` on: on the game's own retry of him (main.gd _retry_wake, boss_cine.gd
## `again`) he is out of the wall at once, where his tearing out would have set him, and the short opening of a boss plays (his
## line, his name, the wait), nobody held. ON since 21 Dec 2026, at his yes to its film (`--unfnoreplay=0` for a run without it).
static var UNF_NO_REPLAY := true
## (each wave of the rockslide its own number: a boulder of it that strikes the hero is the wave's one blow on him)
static var _wave_n := 0
const REDRAWN := "unfinished2"
const CINE := preload("res://scripts/act1/unfinished_cine.gd")


## The figure he is drawn from, the switch as it is (monsters.gd load_floor).
static func figure_of(figure: String) -> String:
	# (HIS NEW FIGHT, off: unfinished_fight.gd)
	if figure == "unfinished" and load("res://scripts/act1/unfinished_fight.gd").UNFINISHED_FIGHT:
		return "unfinished_fight"
	return REDRAWN if UF2 and figure == "unfinished" else figure


## His numbers, the switch as it is.
static func uf() -> Dictionary:
	return UF_2 if UF2 else UF



## (UF_GAIT)
const GAIT := {"pace": 0.9, "cycle": 3.0, "setOff": 1.0, "halt": 1.0, "stopAt": 2.0, "slack": 0.8, "trueBack": false}
## (MADE AGAIN: his own gait, on his walk's pictures: 1.45 tiles a second, his walk 2 s round, setting off and halting in 0.6 s (his
## word, 8 Dec 2026, of 0.9 tiles a second: “And his walk is too slow”); he stands a little further off)
const GAIT_2 := {"pace": 1.45, "cycle": 2.0, "setOff": 0.6, "halt": 0.6, "stopAt": 2.3, "slack": 1.0, "trueBack": false}
## (UF: its numbers, the pictures' own where they are; tiles before it and to its left)
const UF := {
	"freeAt": 0.85, "turn": 0.7,
	"slam": {"fist": [2.04, -0.66], "skid": [2.4, -0.71], "r": 1.0},
	"stomp": {"at": [1.03, -0.89], "r": 2.8, "warnFrom": 0.5, "cracks": 7.0},
	"hurl": {"tear": 0.85, "aim": 1.4, "from": [1.79, 0.0, 6.02], "least": 2.5, "most": 9.0, "wide": 0.7, "r": 1.0, "lies": 30.0, "blocks": 4, "crumble": 0.6, "half": 0.62},
	"slide": {"hits": [1.6, 2.16], "laid": [0.9, 1.6], "apart": 3.0, "waves": [[0, -2, 2], [-1, 1, -3, 3]], "speed": 4.6, "r": 0.62, "drop": 0.25, "back": 18.0, "far": 26.0, "burst": 0.6, "clear": 2.6},
	"tear": {"r": 2.6},
}
## (MADE AGAIN, `UF2`: his numbers on his new pictures' beats, art/unfinished2_moves.ts: the fist down 1.94 tiles before him and
## 1.22 to his right at 1.30; the stomp's foot 1.12 before him, 1.02 to his right, at 1.30, its ring wider; the block let go of
## from over his head, 1.94 before him and 5.0 up, at 2.0; the boulders in denser lanes and quicker; tearing out of the wall: at
## 3.86 he crashes down onto his fist, 1.5 tiles out from the wall, what is within 2.8 of it thrown back (no harm: the hero is held
## while he tears out), his pictures 5.7 s; two slabs of the cliff thrown out as cover, 2.4 tiles before him and 2.2 to either side)
const UF_2 := {
	"freeAt": 0.0, "turn": 0.0,
	## (his reach, his word of 8 Dec 2026 again, “And the aoes are still to small”: the slam 3.2 tiles, the stomp 5.5, its warning from
	## the moment his knee starts up so that it can be run from)
	"slam": {"fist": [2.09, -1.28], "skid": [2.4, -1.32], "r": 3.2, "warnFrom": 0.45},
	"stomp": {"at": [1.17, -1.02], "r": 5.5, "warnFrom": 0.3, "cracks": 7.0},
	## HIS BLOWS' WEIGHT (his word, 8 Dec 2026: “He’s what, 30ft tall, weighs as much as a building, yet he throws these little baby
	## punches into the ground with a tiny little crack AOE.  Give him so fucking oomph.  He’s unleashing his rage upon the player and
	## the ground.  He’s hitting the mountain hard enough to cause an avalanche.  Show me how strong he is.”): where each comes down, a
	## crater as wide as it reaches, the quake rolling out, chunks of the terrace flung high (`chunks`), the screen kicked (`kick`),
	## the game held a tenth of a second (the art rulebook's Movement 7); and THE AVALANCHE: rocks shaken off the quarry's cliffs coming
	## down round the hero (`rocks`), each its shadow first (`warn` s), falling the last `drop` s from `sky` game pixels up, striking
	## within `r` tiles; the first where he stands, the rest within `near` tiles of him.
	"quake": {"slam": {"chunks": 7, "kick": 13.0, "rocks": 3}, "stomp": {"chunks": 10, "kick": 16.0, "rocks": 5}, "fist": {"chunks": 9, "kick": 15.0, "rocks": 0}, "lasts": 7.0, "hold": 0.1, "reach": {"slam": 3.2, "stomp": 5.5, "fist": 3.6}},
	"fall": {"warn": 0.95, "drop": 0.42, "sky": 340.0, "r": 1.3, "dmg": 0.7, "near": 2.8, "first": 0.35, "gap": 0.24},
	"hurl": {"tear": 0.85, "aim": 1.5, "from": [2.9, -1.1, 5.6], "least": 4.0, "most": 10.0, "wide": 0.8, "r": 1.4, "lies": 30.0, "blocks": 5, "crumble": 0.6, "half": 0.62},
	## THE ROCKSLIDE'S WAVES, WHOLE LINES (his word, 8 Dec 2026: “I want more rocks rolling down the hill after the two handed slam.
	## Like full lines of them so the only place that’s safe is behind a block he’s thrown.”): two waves, each a boulder every `apart`
	## tile across, `lines` to either side of the hero: no gap anywhere but behind a block lying on the floor (a boulder breaks on one)
	## and by his own body (`clear`); he makes it only while a block lies there to shelter behind. His fists strike `fistR` round.
	"slide": {"fist": [2.35, 0.0], "fistR": 3.6, "fistDmg": 3.0, "hits": [1.85, 2.5], "laid": [1.1, 1.85], "apart": 1.0, "lines": 14, "speed": 5.0, "r": 0.62, "drop": 0.25, "back": 18.0, "far": 26.0, "burst": 0.6, "clear": 1.5},
	"tear": {"r": 2.8, "step": 1.5, "lands": 3.86, "beats": [0.5, 0.85, 1.15, 1.45, 1.85, 2.42, 3.0, 3.22, 3.62, 3.86, 4.85], "kicks": [2, 2, 3, 3, 6, 7, 6, 9, 6, 12, 8], "slabs": [[2.4, -2.2], [2.4, 2.2]]},
}
## (his acts made again: a giant's, slow to come and crushing where they land; his opening, which his rules bring as the hero comes into
## his ground; no moves of the wall's)
## (HIS BLOWS' WEIGHT on a hero, his profile's (check_boss_profile.gd PROFILE "giant": his fist slam his basic blow, 35% of a whole
## hero; his stomp his heaviest, 50%; no move with what it shakes down past four fifths at the top of his roll, the gameplay
## rulebook's rule 3): the slam 2.9, the stomp 4.6, a rock off the cliffs 0.7, measured by `--only=bossprofile --boss=unfinished`)
## (HIS OWN TIMES, his word, 8 Dec 2026: “Redo means redo, not reuse”: art/unfinished2_moves.ts SLAM_WARP and the rest: each wind-up
## longer than the old boss's, each blow as quick, the weight after it held longer; his waits his own)
const ACTS_2 := [
	{"id": "unfinished:slam", "clip": "attack", "long": 2.75, "hit": 1.5, "dmg": 2.9, "cooldown": 0.0, "first": 0.0, "after": 1.0, "near": 0.0, "far": 3.0},
	{"id": "unfinished:hurl", "clip": "hurl", "long": 3.3, "hit": 2.0, "dmg": 3.0, "cooldown": 7.5, "first": 1.6, "after": 0.7, "near": 3.8, "far": 10.5},
	{"id": "unfinished:stomp", "clip": "stomp", "long": 2.85, "hit": 1.5, "dmg": 4.6, "cooldown": 8.0, "first": 4.0, "after": 1.0, "near": 0.0, "far": 3.6},
	{"id": "unfinished:rockslide", "clip": "rockslide", "long": 3.85, "hit": 1.85, "dmg": 2.2, "cooldown": 12.0, "first": 7.0, "after": 0.9, "near": 0.0, "far": 14.0},
	{"id": "unfinished:tear", "clip": "tearFree", "long": 5.7, "hit": 3.86, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 0.0, "forced": true},
]
## (UF_ACTS: free, and the same in the wall; tearing free, which the rules bring)
const ACTS := [
	{"id": "unfinished:slam", "clip": "attack", "long": 2.5, "hit": 1.2, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 0.0, "far": 2.9},
	{"id": "unfinished:slamWall", "clip": "fusedSlam", "long": 2.5, "hit": 1.2, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 0.0, "far": 2.9},
	{"id": "unfinished:hurl", "clip": "hurl", "long": 3.2, "hit": 2.0, "dmg": 1.2, "cooldown": 7.0, "first": 3.0, "after": 0.6, "near": 2.9, "far": 9.5},
	{"id": "unfinished:hurlWall", "clip": "fusedHurl", "long": 3.2, "hit": 2.0, "dmg": 1.2, "cooldown": 7.0, "first": 3.0, "after": 0.6, "near": 2.9, "far": 9.5},
	{"id": "unfinished:stomp", "clip": "stomp", "long": 2.6, "hit": 1.3, "dmg": 1.3, "cooldown": 9.0, "first": 5.0, "after": 0.7, "near": 0.0, "far": 3.2},
	{"id": "unfinished:stompWall", "clip": "fusedStomp", "long": 2.6, "hit": 1.3, "dmg": 1.3, "cooldown": 9.0, "first": 5.0, "after": 0.7, "near": 0.0, "far": 3.2},
	{"id": "unfinished:rockslide", "clip": "rockslide", "long": 3.4, "hit": 1.6, "dmg": 0.9, "cooldown": 14.0, "first": 8.0, "after": 0.8, "near": 0.0, "far": 14.0},
	{"id": "unfinished:rockslideWall", "clip": "fusedRockslide", "long": 3.4, "hit": 1.6, "dmg": 0.9, "cooldown": 14.0, "first": 8.0, "after": 0.8, "near": 0.0, "far": 14.0},
	{"id": "unfinished:tear", "clip": "tearFree", "long": 3.3, "hit": 1.4, "dmg": 0.8, "cooldown": 0.0, "first": 0.0, "after": 0.6, "near": 0.0, "far": 0.0, "forced": true},
]
## (game/boss_calls.ts BOSS_CALL_LINES.unfinished, BOSS_CALLS: a line over it as it begins a big move, never two within 5 s)
const CALLS := {
	"unfinished:hurl": "Catch.", "unfinished:stomp": "Be still. Be stone.", "unfinished:rockslide": "The mountain falls with me.", "unfinished:tear": "Tear me free!",
	"unfinished:hurlWall": "Catch.", "unfinished:stompWall": "Be still. Be stone.", "unfinished:rockslideWall": "The mountain falls with me.",
}
const CALL_GAP := 5.0
const SAY_FOR := 1.8
## (defs.ts MSG.foe)
const FOE := Color("#ff8a3a")
## (render/act1_fx/unfinished.ts UF_FUSED_CLIPS: its pictures while it is one with the wall)
const FUSED := {"stand": "fusedStand", "reel": "fusedReel"}

var _clock := 0.0
var _last_call := -1000.0


func gait() -> Dictionary:
	return GAIT_2 if UF2 else GAIT


func acts() -> Array:
	return ACTS_2 if UF2 else ACTS


## Is it still one with the wall? (Monster.form 0)
func in_wall() -> bool:
	return int(a1.get("form", 1)) == 0


## An act's move, whether made in the wall or free ("slam", "hurl", "stomp", "rockslide", "tear").
static func move_of(a: Dictionary) -> String:
	return str(a["id"]).trim_prefix("unfinished:").trim_suffix("Wall")


static func wall_act(a: Dictionary) -> bool:
	return str(a["id"]).ends_with("Wall")


## (spawned: where its floor has it, its back in the wall: one with it, facing out; anywhere else, free from the first)
func spawned(m) -> void:
	var g := BG.of(m.mgr.map.depth if m.mgr != null and m.mgr.map != null else 0)
	var p = g.get("perch")
	if p != null and m.world.distance_to(Vector2(p["x"], p["y"])) < 0.2:
		a1 = {"form": 0, "bfx": float(p["fx"]), "bfy": float(p["fy"]), "hx": m.world.x, "hy": m.world.y}
		m.face = Vector2(p["fx"], p["fy"])
	else:
		a1 = {"form": 1, "bfx": m.face.x, "bfy": m.face.y}


## Turned toward the hero; in the wall, no further than its picture there allows.
func _turn_to_hero(m, hero) -> void:
	var d: Vector2 = hero.world - m.world
	if d.length() < 0.01:
		return
	var ang := atan2(d.y, d.x)
	if in_wall():
		var base := atan2(float(a1["bfy"]), float(a1["bfx"]))
		var off := wrapf(ang - base, -PI, PI)
		ang = base + clampf(off, -float(uf()["turn"]), float(uf()["turn"]))
	m.face = Vector2(cos(ang), sin(ang))


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	if wall_act(a) != in_wall():
		return false
	# (MADE AGAIN: the rockslide's whole lines only while a block lies on the floor to shelter behind)
	if UF2 and move_of(a) == "rockslide":
		return _blocks_lying(m) > 0
	return true


## How many of his blocks lie on the floor now, whole (not crumbling): the slabs he tore out of the cliff and those he threw.
func _blocks_lying(m) -> int:
	var n := 0
	var H: Dictionary = uf()["hurl"]
	for q in m.mgr.perils.list:
		if q["kind"] == "a1" and q["a1"] == "unfinished:block" and int(q["done"]) != 0 and float(q["dur"]) - float(q["t"]) > float(H["crumble"]) * 2.0:
			n += 1
	return n


func forced(m) -> int:
	# (made again: he tears himself out as the hero comes into his ground, his opening: cine_intro)
	if UF2:
		return ACTS_2.size() - 1 if in_wall() and a1.get("called", false) else -1
	if in_wall() and m.life < m.max_life * float(UF["freeAt"]):
		return ACTS.size() - 1
	return -1


## (MADE AGAIN: doors.gd `_intro`) The hero has come into his ground: he tears himself out of the wall, his opening in place of the
## boss's wait and line. True if it is his (the switch on, and he is still in the wall).
func cine_intro(m) -> bool:
	if not UF2 or not in_wall() or m.dead:
		return false
	# (UNF_NO_REPLAY on, and this the game's own retry of him: out of the wall at once, where his tearing out would have set him,
	# and the short opening of a boss (his line, his name, the wait), nobody held; off, as today: his whole opening again)
	if UNF_NO_REPLAY and load("res://scripts/boss_cine.gd").again.has(str(m.kind)):
		_torn_out(m, m.mgr.hero)
		return false
	a1["called"] = true
	return true


## (monsters.gd _staged) Whether his waking begins his opening: then he wakes without his roar, which is kept for the end of it
## (`_tearing`). On the game's own retry of him he is out of the wall already, and wakes with it.
func opens(m) -> bool:
	return UF2 and in_wall() and not m.dead and not (UNF_NO_REPLAY and load("res://scripts/boss_cine.gd").again.has(str(m.kind)))


## (UNF_NO_REPLAY on: main.gd _retry_wake) Laid again for the game's own retry of him: out of the wall at once, where his tearing out
## set him, as `_torn_out` leaves him (his two slabs by his feet), so that he is never seen in the wall and then out of it.
func retry_out(m) -> void:
	if not UF2 or not UNF_NO_REPLAY or not in_wall() or m.dead:
		return
	_torn_out(m, m.mgr.hero)


## (MADE AGAIN) Held still where the wall holds him, facing as he was carved, while he sleeps: not turned to the hero (monster.gd's
## wait), so that his picture in the wall is never turned or flipped.
func held_still(_m) -> bool:
	return UF2 and in_wall()


## (MADE AGAIN) Nothing reaches him in the wall, nor as he tears out of it.
func reachable(_m) -> bool:
	if not UF2:
		return true
	return not in_wall()


## Would its rules have it make an act now (as BossRules.pickAct would choose one)?
func _any_ready(m, dist: float, hero) -> bool:
	if forced(m) >= 0:
		return true
	if UF2:
		return false
	if m._cd > 0.0 or cds.size() != ACTS.size() or not hero.alive:
		return false
	var los: bool = dist < 16.0 and m.sees_hero(hero)
	for i in ACTS.size():
		var a: Dictionary = ACTS[i]
		if not a.get("forced", false) and cds[i] <= 0.0 and dist >= float(a["near"]) and dist <= float(a["far"]) and can(m, a, dist, los) and los:
			return true
	return false


func tick(m, dt: float, dist: float, hero) -> bool:
	_clock += dt
	# FREE, it goes as the bosses go; IN THE WALL it stands where it is, turning only as far as the wall lets it, until one of its
	# acts is to be made (then the runner makes it)
	if not in_wall():
		return false
	# (nothing moves it from the wall: bodies kept apart, and out of the hero, by moving them; it is put back)
	var held := Vector2(a1["hx"], a1["hy"])
	if m.world != held:
		m.world = held
	if m.state == "act":
		return false
	# (never set off: the wall holds it)
	if mode != "stand":
		mode = "stand"
	# (made again: asleep in the wall he does nothing, faces as he was carved, till the hero comes into his ground)
	if UF2:
		m.face = Vector2(float(a1["bfx"]), float(a1["bfy"]))
		if forced(m) >= 0:
			return false
		m.state = "chase"
		return true
	if cds.size() != ACTS.size():
		cds = []
		for a in ACTS:
			cds.append(float(a["first"]) * randf_range(0.7, 1.2))
	if _any_ready(m, dist, hero):
		return false
	m.state = "chase"
	gt += dt
	for k in cds.size():
		cds[k] -= dt
	_turn_to_hero(m, hero)
	return true


func start(m, a: Dictionary, hero) -> void:
	# (in the wall, turned no further than the wall lets it; and its left as its picture then has it)
	if in_wall():
		_turn_to_hero(m, hero)
		act["hand"] = hand_of(GAIT["trueBack"], m.face, m.art)
	var mv := move_of(a)
	if mv == "tear" and UF2:
		# (his opening: facing as he was carved; the camera drawn over to him, the hero held, his roar, his name: unfinished_cine.gd)
		m.face = Vector2(float(a1["bfx"]), float(a1["bfy"]))
		act["hand"] = hand_of(GAIT["trueBack"], m.face, m.art)
		CINE.begin(m, hero, float(a["long"]))
	elif mv == "tear":
		sound(m, "boss_roar", 1.0)
		if m.mgr.loot != null:
			m.mgr.loot.say("%s tears itself free of the wall" % m.title, FOE)
	elif mv == "rockslide":
		sound(m, "boss_roar", 0.6)
		# (the boulders roll along the floor's y, or its x, as they are painted: of the two, the one more across the way to the
		# hero, so that they come across between it and him, not through it)
		var u: Vector2 = hero.world - m.world
		act["a"] = 1 if absf(u.x) > absf(u.y) else 0
		if UF2:
			# (made again: where his clasped fists will come down, marked while they are swung up over his head: unfinished_marks.gd)
			peril(m, "unfinished:smash", m.world, {"dur": 1e9})
	elif mv == "stomp":
		# (its ring of warning on the floor, while its knee is up: unfinished_marks.gd)
		peril(m, "unfinished:stomp", m.world, {"dur": 1e9})
	elif mv == "slam" and UF2:
		# (made again: where his fist will come down, marked while it is wound up: unfinished_marks.gd)
		peril(m, "unfinished:fist", m.world, {"dur": 1e9})
	# (MADE AGAIN, painted from all eight sides, never mirrored: his right is always his right; his move's sheets, from the side he is
	# seen from, asked for as it begins: baked_figure.gd `want`)
	if UF2 and m.art != null and m.art.sides == 8:
		act["hand"] = 1
		if m.art.lazy:
			m.art.want(str(a["clip"]), m.art.side_of(m.face.x, m.face.y, true)[0])
	# (THE BOSSES CALL OUT THEIR BIG MOVES: the line over it)
	if mv == "tear" and UF2:
		pass
	elif CALLS.has(a["id"]) and _clock - _last_call >= CALL_GAP:
		_last_call = _clock
		m.call_line(CALLS[a["id"]], SAY_FOR)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var h: Vector2 = hero.world
	match move_of(a):
		"slam":
			if not crossed(t0, t1, a["hit"]):
				return
			# (its fist comes down and skids on: what is within reach of where it goes is struck)
			var S: Dictionary = uf()["slam"]
			var r := rel(m, hero)
			var f := Vector2(S["fist"][0], S["fist"][1])
			var s := Vector2(S["skid"][0], S["skid"][1])
			var k := clamp01((r - f).dot(s - f) / (s - f).length_squared())
			if r.distance_to(f + (s - f) * k) <= float(S["r"]) + HERO_R * 0.5:
				blow(m, hero, a["dmg"])
				knock(hero, beside(m.world, m.face, act["hand"], f.x, f.y), 0.7)
			if UF2:
				_impact(m, hero, beside(m.world, m.face, act["hand"], f.x, f.y), "slam")
			else:
				hero.kick(4.0)
			sound(m, "slam", 0.8)
		"stomp":
			if not crossed(t0, t1, a["hit"]):
				return
			var S: Dictionary = uf()["stomp"]
			var c := beside(m.world, m.face, act["hand"], S["at"][0], S["at"][1])
			if h.distance_to(c) <= float(S["r"]) + HERO_R * 0.5:
				blow(m, hero, a["dmg"])
				knock(hero, c, 1.0)
			if UF2:
				_impact(m, hero, c, "stomp")
			else:
				peril(m, "unfinished:cracks", c, {"dur": S["cracks"]})
				hero.kick(7.0)
			sound(m, "slam", 1.0)
		"hurl":
			var H: Dictionary = uf()["hurl"]
			if crossed(t0, t1, H["tear"]):
				# (the block torn up out of the floor before it)
				hero.kick(2.0)
				sound(m, "slam", 0.4)
			if crossed(t0, t1, H["aim"]):
				# (where it will come down: its shadow is there from now)
				var to := _aim_of(m, hero)
				var from := beside(m.world, m.face, act["hand"], H["from"][0], H["from"][1])
				var lands: float = float(a["hit"]) - float(H["aim"]) + block_fly(to.distance_to(from))
				peril(m, "unfinished:block", to, {"t": 0.0, "hit": lands, "dur": lands + float(H["lies"]), "dmg": m._roll() * float(a["dmg"]), "a": from.x, "b": from.y, "c": float(a["hit"]) - float(H["aim"]), "d": 0})
			if crossed(t0, t1, a["hit"]):
				sound(m, "swing", 1.0)
		"rockslide":
			var S: Dictionary = uf()["slide"]
			var way := Vector2(0, 1) if int(act["a"]) == 1 else Vector2(1, 0)
			for w in 2:
				var T: float = S["laid"][w]
				if crossed(t0, t1, T):
					_lay_lanes(m, hero, w, way, float(S["hits"][w]) - T, m._roll() * float(a["dmg"]))
			for T in S["hits"]:
				if crossed(t0, t1, T):
					if UF2 and T == S["hits"][0]:
						# (made again: his clasped fists come down on the terrace before him: what is under them struck, the crater, the quake)
						var fp := beside(m.world, m.face, act["hand"], S["fist"][0], S["fist"][1])
						if h.distance_to(fp) <= float(S["fistR"]) + HERO_R * 0.5:
							blow(m, hero, S["fistDmg"])
							knock(hero, fp, 1.0)
						_impact(m, hero, fp, "fist")
					else:
						hero.kick(6.0)
					sound(m, "slam", 1.0)
		"tear":
			if UF2:
				_tearing(m, a, t0, t1, hero)
				return
			if not crossed(t0, t1, a["hit"]):
				return
			# (it rips free with a lunge: the wall's stone breaks away behind it, and what is before it is thrown back)
			var r := rel(m, hero)
			if r.length() <= float(uf()["tear"]["r"]) and r.x > -0.5:
				blow(m, hero, a["dmg"])
				knock(hero, m.world, 1.0)
			m._tell({"t": "burst", "x": m.world.x, "y": m.world.y, "r": uf()["tear"]["r"], "el": "phys", "style": "shock"})
			hero.kick(8.0)
			sound(m, "explode", 0.9)


func end(m, a: Dictionary, hero) -> void:
	if move_of(a) != "tear":
		return
	if UF2:
		_torn_out(m, hero)
		return
	# (free: and its moves cooling as they were in the wall)
	a1["form"] = 1
	for i in ACTS.size():
		if not wall_act(ACTS[i]):
			continue
		var want: String = str(ACTS[i]["id"]).trim_suffix("Wall")
		for j in ACTS.size():
			if ACTS[j]["id"] == want:
				cds[j] = cds[i]


## (MADE AGAIN) TEARING OUT OF THE WALL, moment by moment: the hero held where he stands; the screen kicked at each of its beats,
## the stone heard breaking; his line; his own roar, once, as his name stands across the screen; as he crashes down out of it,
## what is within reach of where he lands thrown back (held, the hero takes no harm of it).
func _tearing(m, a: Dictionary, t0: float, t1: float, hero) -> void:
	var T: Dictionary = UF_2["tear"]
	hero.held = maxf(hero.held, 0.25)
	var beats: Array = T["beats"]
	for k in beats.size():
		if crossed(t0, t1, float(beats[k])):
			hero.kick(float(T["kicks"][k]))
			if k >= 5:
				sound(m, "slam", 0.6 + 0.04 * float(T["kicks"][k]))
	if crossed(t0, t1, 1.85):
		var lines: Array = preload("res://scripts/doors.gd").LINES.get("unfinished", [])
		if not lines.is_empty():
			m.call_line(lines.pick_random(), 1.9)
			# (MENDED: over his figure, and above the top of his picture as it is now)
			if UNF_INTRO_MENDS:
				m.say_over = true
				var top: float = m._sprite.position.y + m._sprite.offset.y * m._sprite.scale.y
				m._said_lift = maxf(m.SAY_LIFT, -top / 2.0 + 6.0)
	if crossed(t0, t1, float(T["lands"])):
		var at: Vector2 = m.world + m.face * float(T["step"])
		if hero.world.distance_to(at) <= float(T["r"]):
			knock(hero, at, 1.0)
		m._tell({"t": "burst", "x": at.x, "y": at.y, "r": T["r"], "el": "phys", "style": "shock"})
		sound(m, "explode", 0.9)
	# (MENDED: his name called a second sooner, so that it comes up (hud.gd NAME_AT, 1 s) as he roars, and is up 3 s as before)
	if UNF_INTRO_MENDS and crossed(t0, t1, 3.85):
		CINE.name_card(m, 4.0)
	# (his own roar, the one time it is heard here, as his name stands)
	if crossed(t0, t1, 4.85):
		sound(m, "unfinished_roar", 1.0)
		if not UNF_INTRO_MENDS:
			CINE.name_card(m, 3.0)
	var _a := a


## (MADE AGAIN) Out of the wall: standing a tile and a half out from where he slept (his last picture there, his first here); two
## slabs of the cliff he broke lying as cover; free; his first move a moment off.
func _torn_out(m, hero) -> void:
	var T: Dictionary = UF_2["tear"]
	var f: Vector2 = m.face
	m.world += f * float(T["step"])
	a1["form"] = 1
	a1.erase("called")
	# (MENDED: his lines from here on as they always were)
	if UNF_INTRO_MENDS:
		m.say_over = false
	var side := Vector2(-f.y, f.x)
	for s in T["slabs"]:
		var to: Vector2 = m.world + f * (float(s[0]) - float(T["step"])) + side * float(s[1])
		if not _walk_at(m, to):
			continue
		peril(m, "unfinished:block", to, {"t": 0.0, "hit": 0.02, "dur": 0.02 + float(UF_2["hurl"]["lies"]), "dmg": 0.0, "a": to.x, "b": to.y, "c": 0.0, "d": 0})
	cds = []
	for x in ACTS_2:
		cds.append(maxf(1.2, float(x["first"])) * randf_range(0.8, 1.1))
	m._cd = 1.0
	CINE.finish(m, hero)


## (died) What it threw and sent rolling is done with: its blocks crumble, its boulders break, what was coming does not come.
func died(m) -> void:
	for p in m.mgr.perils.list:
		if p["kind"] != "a1" or p.get("src") != m or not str(p["a1"]).begins_with("unfinished:"):
			continue
		if p["a1"] == "unfinished:block":
			p["dur"] = minf(float(p["dur"]), float(p["t"]) + float(uf()["hurl"]["crumble"])) if int(p["done"]) != 0 else float(p["t"])
		elif p["a1"] == "unfinished:lane":
			if float(p["t"]) < float(p["hit"]):
				p["dur"] = p["t"]
			elif int(p["done"]) != 2:
				p["done"] = 2
				p["hit"] = p["t"]
				p["dur"] = float(p["t"]) + float(uf()["slide"]["burst"])


## (render/act1_fx/unfinished.ts sprite) STILL ONE WITH THE WALL: its stand there, and struck there (its moves there are its acts'
## own pictures), from in front only.
func shown(m) -> Dictionary:
	if not in_wall() or m.state == "act" or m.dead:
		return {}
	# (made again: asleep in the wall, breathing faintly, the fire in him embers)
	if UF2 and m.art.has(FUSED["stand"]):
		var k: int = m.art.count(0, FUSED["stand"])
		return {"list": FUSED["stand"], "i": floori(m._anim_t * m.art.fps(FUSED["stand"])) % k}
	if not m.art.has(FUSED["stand"]):
		return {}
	if m.frozen_t > 0.0:
		return {"list": FUSED["stand"], "i": 0}
	if m.art.has(FUSED["reel"]) and m.struck_t < m.art.length(FUSED["reel"]):
		return {"list": FUSED["reel"], "i": floori(m.struck_t * m.art.fps(FUSED["reel"]))}
	var n: int = m.art.count(0, FUSED["stand"])
	return {"list": FUSED["stand"], "i": floori(m._anim_t * m.art.fps(FUSED["stand"])) % n}


# --- its sums (game/act1_rules/unfinished.ts) ---

## blockFly: how long a hurled block is in the air, thrown `d` tiles.
static func block_fly(d: float) -> float:
	return 0.5 + 0.04 * d


## aimOf: where the block it holds will come down: where the hero stands, as near and far as it can throw, as far round as it
## turns, on the floor.
func _aim_of(m, hero) -> Vector2:
	var H: Dictionary = uf()["hurl"]
	var d: Vector2 = hero.world - m.world
	var face := atan2(m.face.y, m.face.x)
	var ang := face + clampf(wrapf(atan2(d.y, d.x) - face, -PI, PI), -float(H["wide"]), float(H["wide"]))
	var far := clampf(d.length(), float(H["least"]), float(H["most"]))
	# (short of a wall: brought back toward it till it is on the floor)
	while far > float(H["least"]) and not _walk_at(m, m.world + Vector2(cos(ang), sin(ang)) * far):
		far -= 0.25
	return m.world + Vector2(cos(ang), sin(ang)) * far


static func _walk_at(m, p: Vector2) -> bool:
	return m.mgr.map.walkable(floori(p.x), floori(p.y))


## (MADE AGAIN) One of his blows coming down at `at`: the crater, the quake, the chunks flung (unfinished_marks.gd), the screen kicked,
## the game held; and the avalanche it shakes off the cliffs.
func _impact(m, hero, at: Vector2, size: String) -> void:
	var Q: Dictionary = UF_2["quake"]
	var k: Dictionary = Q[size]
	peril(m, "unfinished:quake", at, {"dur": Q["lasts"], "size": size, "n": k["chunks"], "seed": randi() % 1000})
	hero.kick(float(k["kick"]))
	if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
		m.mgr.fx.hold_for(float(Q["hold"]))
	sound(m, "explode", 0.7)
	_avalanche(m, hero, int(k["rocks"]))


## THE AVALANCHE: `n` rocks shaken off the quarry's cliffs, coming down round the hero, the first where he stands.
func _avalanche(m, hero, n: int) -> void:
	var F: Dictionary = UF_2["fall"]
	var placed: Array[Vector2] = []
	for i in n:
		var at: Vector2 = hero.world
		if i > 0:
			for _try in 12:
				var an := randf() * TAU
				var q: Vector2 = hero.world + Vector2(cos(an), sin(an)) * randf_range(0.9, float(F["near"]))
				if not _walk_at(m, q):
					continue
				var apart := true
				for o in placed:
					if o.distance_to(q) < 1.3:
						apart = false
				if apart:
					at = q
					break
		if not _walk_at(m, at):
			continue
		placed.append(at)
		var delay: float = float(F["first"]) + float(F["gap"]) * i
		peril(m, "unfinished:fall", at, {"t": -delay, "hit": F["warn"], "dur": float(F["warn"]) + 1.6, "dmg": m._roll() * float(F["dmg"]), "seed": randi() % 1000})


## layLanes: THE ROCKSLIDE'S LANES of one wave, laid along `way` on the floor, each its boulder coming down `at` seconds from now.
func _lay_lanes(m, hero, wave: int, way: Vector2, at: float, dmg: float) -> void:
	var S: Dictionary = uf()["slide"]
	var e := Vector2(-way.y, way.x)
	var ks: Array = []
	if S.has("lines"):
		for k in range(-int(S["lines"]), int(S["lines"]) + 1):
			ks.append(k)
	else:
		ks = S["waves"][wave]
	_wave_n += 1
	for k in ks:
		var p: Vector2 = hero.world + e * (float(k) * float(S["apart"]))
		# (no lane through the Unfinished itself)
		if absf((m.world - p).dot(e)) < float(S["clear"]):
			continue
		# (a lane whose middle is not on the floor is looked for a little up and down its way)
		if not _walk_at(m, p):
			var found := false
			var s := 0.5
			while s <= 8.0 and not found:
				for sg in [-1.0, 1.0]:
					if _walk_at(m, p + way * s * sg):
						p += way * s * sg
						found = true
						break
				s += 0.5
			if not found:
				continue
		# (from the cliff's foot up its way, to where the floor ends down it)
		var back := 0.0
		while back < float(S["back"]) and _walk_at(m, p - way * (back + 0.25)):
			back += 0.25
		var st := p - way * back
		var long := 0.0
		while long < float(S["far"]) and _walk_at(m, st + way * (long + 0.25)):
			long += 0.25
		if long < 3.0:
			continue
		peril(m, "unfinished:lane", st, {"fx": way.x, "fy": way.y, "t": 0.0, "hit": at, "dur": at + long / float(S["speed"]) + float(S["drop"]) + 1.0, "dmg": dmg, "a": st.x, "b": st.y, "c": long, "d": 0.0, "w": _wave_n, "k": int(k)})
