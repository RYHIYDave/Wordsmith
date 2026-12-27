## THE CENSOR'S FIGHT WITH THE SCULPTURES (floor 15's boss; `--censorbusts=1`, off; it goes on top of act2/censor_fight.gd, whose every rule holds where nothing here says otherwise). The
## busts are things now (act2/censor_busts.gd): they stand in everybody's way, his brush breaks them, and only a whole one keeps the Hush off or opens its eyes.
##   HIS PLAIN STROKE is a third of what he does at the most, never more than two of them between two great moves, and from the second act on SEVEN TILES long; what stands in it breaks
##     (`_meets`, `landed`), with a jolt in his arms; at a great one it ends.
##   A GREAT MOVE EVERY FIVE SECONDS at the least (`_choose`).
##   HE ROLLS A COLOSSAL HEAD (cens:rolls), the first of all, and twice at the least before his third act: he goes behind one of the four, sets his brush against its temple and leans all he weighs into it; it
##     rocks, and rocks, and goes: off its block, onto the floor, and across the whole hall at the hero (act2/censor_busts.gd tip). Its sign is itself, tipping, and its shade before it.
##   SMALL HEADS FLY (cens:heads): he glides behind a group; ink runs down over their faces, they tremble, dust trickles, his brush goes far back, low; then one flat sweep out of all of him, and
##     three or four heads come at the hero in a fan, bouncing, each leaving a lane of ink; they crack the flags they land on, and break on a wall, a column or another bust, and break
##     that too. Against one who keeps off, oftener.
##   THE CROSS (cens:cross) is A CROSS OF THE WHOLE FLOOR: at the wall's foot he drives his brush into the stone, and rides his own stroke from one side of the hall to the other; the ink
##     stands up behind him like a wake for a second, then falls, and lies. Then once more, across it, through where the hero is by then.
##   HE STEALS YOUR WORD (cens:take): he comes at the hero, strikes his brush across the weapon, and the light is wiped off it like wet paint; the brush burns with that word's own fire; ONE great stroke of
##     it across the hall; and it is spent, and the light runs back. Under six seconds, all of it. (`_steals`; the thread, the badge and the light over half the hall are gone: censor_fight.gd has them yet.)
##   HE GIVES THEM BODIES (cens:bodies), from his first act on and again each time the last of them has been broken for six seconds, in light and dark: act2/censor_bodies.gd. He is over one of them in a moment, draws
##     his brush over it, and the ink runs down it and stands up; two at a time, three in his third act.
##   LIGHT AND DARK GO BACK AND FORTH, all through the fight, whatever act it is (`_sky`; the wish of his owner: more of it): the first dark ten to fifteen seconds in, each dark and each light eight seconds. He paints the day out
##     with two strokes that strike at the hero too (cens:dusk; once, as his second act begins, the long way, up over the rows: cens:light). THE DARK IS HIS: the flood, the way through his ink; and one head always
##     opens its eyes: on the floor in its look no ink of his reaches the hero, and he himself is blind in it. Then that head burns the day free (`_dawn`). BY DAY he rolls the colossal head, rides the cross, wipes the word
##     off the weapon, hushes the hall.
extends "res://scripts/act2/censor_fight.gd"

const Busts := preload("res://scripts/act2/censor_busts.gd")
const Bodies := preload("res://scripts/act2/censor_bodies.gd")
const Dull := preload("res://scripts/act2/censor_dull.gd")
const SCULPT_ACTS := [
	{"id": "cens:stroke", "clip": "attack", "long": 1.5, "hit": 0.8, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 4.4},
	{"id": "cens:cross", "clip": "brace", "long": 60.0, "hit": 0.7, "dmg": 1.15, "cooldown": 13.0, "first": 3.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:take", "clip": "walk", "long": 60.0, "hit": 0.58, "dmg": 1.2, "cooldown": 18.0, "first": 8.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:hush", "clip": "hush", "long": 2.2, "hit": 1.06, "dmg": 0.0, "cooldown": 14.0, "first": 4.0, "after": 0.0, "near": 0.0, "far": 14.0},
	{"id": "cens:light", "clip": "walk", "long": 60.0, "hit": 0.1, "dmg": 0.9, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:out", "clip": "self", "long": 60.0, "hit": 0.8, "dmg": 1.15, "cooldown": 13.0, "first": 6.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:blind", "clip": "cover", "long": 2.8, "hit": 0.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:paint", "clip": "walk", "long": 60.0, "hit": 0.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:flood", "clip": "flood", "long": 3.6, "hit": 2.1, "dmg": 1.4, "cooldown": 13.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 14.0},
	{"id": "cens:heads", "clip": "sweep", "long": 60.0, "hit": 1.04, "dmg": 1.12, "cooldown": 8.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:bodies", "clip": "fling", "long": 1.7, "hit": 0.38, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:rolls", "clip": "lean", "long": 60.0, "hit": 1.62, "dmg": 1.12, "cooldown": 15.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
	{"id": "cens:dusk", "clip": "cross", "long": 60.0, "hit": 0.6, "dmg": 0.9, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0},
]
const I_CROSS := 1
const I_TAKE := 2
const I_HUSH2 := 3
const I_HEADS := 9
const I_BODIES := 10
const I_ROLLS := 11
const I_DUSK := 12
## Which great moves he has by day, and which in the dark (the one that has waited longest comes first, `_choose`); so long each takes about, seconds: none is begun that would last far into the next change.
const BY_DAY := [11, 9, 1, 3, 2]
const BY_NIGHT := [8, 5, 9]
const LASTS := {1: 5.2, 2: 4.2, 3: 2.6, 5: 4.2, 8: 3.8, 9: 3.4, 11: 4.0}
const LONGER := 7.0
## (`told`: so long before the heads are at the hero their lanes are fixed, and told, from near and from far, but never less than `aim` before they fly; `gap`: so far apart they go by where the hero is. Fixed as the brush goes back, 1.04 s before, no head and no ride met
## the measuring hand once in 76: what is aimed at where he stood a second ago is a show and no move)
const ROLL := {"goes": 11.5, "behind": 1.7, "sweep": 1.95, "hit": 1.04, "told": 0.74, "aim": [0.24, 0.42], "gap": 2.0, "speed": 12.0, "far": 14.0, "most": 3, "brush": 3.3, "round": 100.0}
## A COLOSSAL HEAD: how fast he goes to it; how far behind it he stands as he sets the brush to it; so long the lean is; till when it may still be turned after the hero, degrees a second; from how near and how far.
const TIP := {"goes": 11.5, "behind": 2.02, "long": 2.3, "aims": 1.24, "turns": 26.0, "near": 3.0, "far": 15.0, "best": 5.6}
## (so far behind it his feet are, second by second: they slide back as he heaves, the brush stays where it is set; as it goes he is left where he stands)
const FEET := [[0.0, 2.02], [0.34, 2.02], [0.5, 1.84], [0.62, 2.36], [0.84, 1.94], [0.98, 2.54], [1.25, 2.6]]
## How fast the heads fly at one who stands `d` tiles off him: the further, the faster, so that they are there about as soon after their lanes are told as from near (at one speed for all
## he had more than a second for it from eight tiles off, and they met the middling hand twice in 34).
static func flies(d: float) -> float:
	return clampf((d - 1.7) / 0.47, float(ROLL["speed"]), 18.0)
const RIDE := {"goes": 16.0, "warn": 0.8, "hit": 0.7, "fast": 24.0, "half": 0.76, "rim": 10.4, "first": 1.2, "again": 1.75, "lies": 5.5, "stays": 0.34}
const HOLD_AGAIN := 6.0

## (measured: check_ratking_deadly.gd --boss=censor --censorbusts=1; his life so many times his kind's, his blows so much of theirs)
static var MINE := {"life": 2.45, "harm": 1.45}
## So many whole heads he leaves on the floor's columns till his second act, in it so many till the bodies have stood up once, and from then on so many: there is light in the hall's middle too in his
## third act, not at its walls alone. What he throws then he sweeps up from what lies broken.
const LEAVES := 7
const LEAVES2 := 5
const LEAVES3 := 3
## WHO FIGHTS HIM UP CLOSE (seen at his elbow within so many seconds) has him near: the heads come from a group close by, and the ride from wall to wall is not so often.
const AT_HIS_ELBOW := 12.0

var jolt := 0.0
## (whether something of the hero's fight is to be done a moment from now: [when, what])
var _late: Array = []
var _between := 0
var _held_was := -99.0
var _roll := {}
var _tip := {}
var _ride_by := {}
var _lane2 := {}
## (the checks: each act as it began, and each great blow as it falls: [seconds, which])
var log_: Array = []
var blows_: Array = []
var stuck_ := 0
## (how many of his plain strokes he has begun, and of all; which great move was the last)
var _plains := 0
var _all := 0
var _last_great := 0
## (when the hero was at his elbow last; whether the bodies have stood up in this fight)
var _elbow := -99.0
var _raised := false
var _coming := 0.0
## (when he was last struck by a hero who stood near, how often since then by one who stood far off; and whether he has one before him who KEEPS OFF: so far does he then stay from him)
## (who fights up close by his trade is given all of that time: his fire burns on while he is away, and that is no shot)
const KEEPS_OFF := 16.0
const UP_CLOSE := ["warrior", "brawler", "assassin", "gladiator", "cleric"]
const OFF := 6.9
var _near_hit := 0.0
var _far_hits := 0
var _far_hit := 0.0
var _life_seen := INF
var _keeps_off := false
## How long he stands before one who fights him up close, after a great move (0: he has not to).
var _breath := 0.0
## (the checks: HEADS ROLL from behind this group alone)
var only_group := -1
## (the same: this colossal head alone, 5 to 8)
var only_head := -1


func acts() -> Array:
	return SCULPT_ACTS


func spawned(m) -> void:
	LIFE = MINE["life"]
	HARM = MINE["harm"]
	super(m)
	next = I_ROLLS
	rest = 0.45
	# (whoever comes in is one who fights up close, till he has kept off for a while: so there is a moment to strike him from the first great move on)
	_elbow = clock
	_near_hit = clock
	_far_hits = 0
	_life_seen = INF
	Bodies.counted = {}
	_back_at = -1.0
	_due = randf_range(SKY["first"][0], SKY["first"][1])
	tale = {"out": [], "back": [], "rose": [], "woke": []}
	if Busts.here():
		Busts.live.m = m
		Busts.live.again()


func begun(m) -> void:
	super(m)


## ONE OF THE SCULPTURES' OWN SOUNDS (docs/audit/2026-12-26/sounds/censor_busts/HOW.md), as loud as it was made, `db` more; never more than two of his begun in a second (say).
func stone(m, name: String, db := 0.0, light_ := false) -> void:
	_said = _said.filter(func(t): return clock - t < 1.0)
	if _said.size() >= (1 if light_ else 2):
		return
	_said.append(clock)
	heard.append([snappedf(clock, 0.01), name, db, "Censor"])
	m.mgr.sfx.play(name, db)


func later(sec: float, what: Callable) -> void:
	_late.append([clock + sec, what])


## (a check that films: called before each step of his, his dice thrown anew there: the monsters of the floor before him in the list take from the same ones, asleep, each by a clock of its own)
static var film_dice := Callable()
func step(m, dt: float, hero) -> void:
	if film_dice.is_valid():
		film_dice.call()
	if Busts.here() and Busts.live.m != m:
		Busts.live.m = m
	jolt = maxf(0.0, jolt - dt)
	if act != null:
		act["rate"] = 0.08 if jolt > 0.0 else 1.0
	var due := _late.filter(func(q): return clock >= float(q[0]))
	if not due.is_empty():
		_late = _late.filter(func(q): return clock < float(q[0]))
		for q in due:
			(q[1] as Callable).call()
	if not m.mgr.perils.list.any(func(p): return p.get("a1") == "sculp:floor" and p.get("src") == m):
		peril(m, "sculp:floor", m.world, {"dur": 1e18, "done": 1})
	if _since_blind == 0 and clock - _blind_was < 14.0:
		_blind_cd = maxf(_blind_cd, 0.2)
	# (who has not struck him from near for so long KEEPS OFF, sooner one who has shot him five times from afar: to him he does not come so close, nor stand before him; heads and strokes reach him where he is)
	if m.life < _life_seen - 0.5:
		var from: float = m.world.distance_to(hero.world)
		if from < 2.6:
			_near_hit = clock
			_far_hits = 0
		elif from > 4.0 and clock - _far_hit > 0.25:
			_far_hit = clock
			_far_hits += 1
	_life_seen = m.life
	_keeps_off = clock - _near_hit > (5.0 if _far_hits >= 5 and not str(hero.cls) in UP_CLOSE else KEEPS_OFF)
	# (AFTER A GREAT MOVE HE COMES BACK TO THE HERO, fast, till he is before him again: there is his moment to be struck)
	if act == null and not hid and hero.alive:
		var off: float = m.world.distance_to(hero.world)
		_pace = PACE * (1.0 + 1.9 * clampf((off - (OFF if _keeps_off else 3.2)) / 1.6, 0.0, 1.0))
		# (to one who fights him up close he comes first; and there he stands before him and draws breath, `_breath`: so there is a moment after each great move in which he is struck)
		if _breath > 0.0 and off > 2.7 and _coming < 1.9 and clock - _elbow < AT_HIS_ELBOW and not _keeps_off:
			_coming += dt
			rest = maxf(rest, _breath + dt)
	else:
		_coming = 0.0
	if m.world.distance_to(hero.world) < 2.4:
		_elbow = clock
	if Busts.here():
		_sky(m, dt, hero)
	super(m, dt, hero)
	if Busts.here():
		_swept(m)


## WHERE THE HAIR OF HIS BRUSH IS while it goes quick (tools/censor_swing_bake.ts, from his sculpt): WHAT STANDS THERE IS STRUCK BY IT, wherever the ink runs. So no swing of his passes a bust.
static var _swing = null
var _swung := ["", 0.0]
static func swing() -> Dictionary:
	if _swing == null:
		_swing = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/fx/censor_swing.json"))
	return _swing


## `q`: one moment of it, in the hall: [the hair's root, its tip] (each: where, how high), as he is drawn (he is seen from eight sides).
static func hair_at(m, q: Array) -> Array:
	var f := Vector2.from_angle(roundf(m.face.angle() / (PI / 4.0)) * PI / 4.0)
	var l := Vector2(f.y, -f.x)
	var a: Vector2 = m.world + f * float(q[1]) + l * float(q[2])
	var b: Vector2 = m.world + f * float(q[4]) + l * float(q[5])
	return [Vector3(a.x, a.y, q[3]), Vector3(b.x, b.y, q[6])]


## WHAT IS SEEN ON A BUST HAS STRUCK IT, and nothing else has: whether a place of his brush or of its ink, `z` up over `w`, `thick` dots, is drawn on the bust's own picture, and is about as
## deep in the hall as it. (Before, whatever stood up to a tile beyond the brush broke, and however high the brush went over it: in the Hush four of them burst with nothing near them.)
const DEEP := 1.3
static func on_it(b: Dictionary, w: Vector2, z: float, thick: float) -> bool:
	if w.distance_to(b["at"]) > (DEEP if not b["great"] else 1.0):
		return false
	var s: Sprite2D = b["node"]
	var p := Iso.to_screen(w.x, w.y) - Vector2(0, z * 39.2) - Iso.to_screen(b["at"].x, b["at"].y)
	return Rect2(s.offset + Vector2(4, 3), s.region_rect.size - Vector2(8, 5)).grow(thick).has_point(p)


func _swept(m) -> void:
	var l: String = m._list
	var t: float = m._anim_t
	var was: float = float(_swung[1]) if _swung[0] == l and float(_swung[1]) <= t else t - 0.034
	_swung = [l, t]
	# (he draws it OVER those who are to have bodies, and breaks none of them)
	if act == null or hid or m.dead or high > 0.3 or int(act["i"]) == I_BODIES or not swing().has(l):
		return
	var out: Array = act["roll"].get("who", []) if int(act["i"]) == I_HEADS and act.has("roll") else []
	var by := str(SCULPT_ACTS[int(act["i"])]["id"])
	var those: Array = Busts.live.list.filter(func(b): return int(b["is"]) != Busts.BROKE and not out.has(b) and clock - float(b.get("met", -9.0)) >= 0.9 and m.world.distance_to(b["at"]) < 5.6)
	# (the hair itself, from its root to its tip; as he only draws back, no more than what it goes right through)
	var blow: float = float(SCULPT_ACTS[int(act["i"])]["hit"]) - 0.12
	var before := Vector2.INF
	for q in swing()[l]:
		if float(q[0]) <= was or float(q[0]) > t:
			continue
		var H := hair_at(m, q)
		var e := Vector2(H[1].x, H[1].y)
		var way: Vector2 = (e - before) if before != Vector2.INF and before.distance_to(e) < 1.0 else Vector2.ZERO
		before = e
		for b in those:
			if clock - float(b.get("met", -9.0)) < 0.9:
				continue
			for i in 5:
				var v: Vector3 = H[0].lerp(H[1], i / 4.0)
				var through: bool = Vector2(v.x, v.y).distance_to(b["at"]) < float(b["r"]) + 0.28 and v.z < (float(b["z"]) + 0.5 if int(b["is"]) == Busts.WHOLE else float(b["h"]) + 0.6)
				if through or (float(q[0]) > blow and on_it(b, Vector2(v.x, v.y), v.z, 6.0)):
					b["met"] = clock
					_breaks(b, way.normalized() * 0.8 + (e - m.world).normalized() * 0.6, 1.0, by)
					break
	# (the ink that has flown off it, as it is drawn in this picture)
	for q in swing()["ink"].get(l, []):
		if float(q[0]) <= was or float(q[0]) > t:
			continue
		for i in range(1, q.size(), 3):
			var v: Vector3 = hair_at(m, [0.0, q[i], q[i + 1], q[i + 2], 0.0, 0.0, 0.0])[0]
			for b in those:
				if clock - float(b.get("met", -9.0)) >= 0.9 and not b["great"] and on_it(b, Vector2(v.x, v.y), v.z, 3.0):
					b["met"] = clock
					_breaks(b, (Vector2(v.x, v.y) - m.world).normalized(), 1.0, by)


func _cut(m, hero, kick: float) -> void:
	super(m, hero, kick)
	_great()


func _great() -> void:
	if act != null and int(act["i"]) != 0:
		blows_.append([snappedf(clock, 0.01), str(SCULPT_ACTS[int(act["i"])]["id"])])
		_since_blind += 1


## (in his third act he is not blinded twice running: first he has struck one great blow. It was blind, a face painted shut, blind again, for eighteen seconds)
var _since_blind := 1
var _blind_was := -99.0
func start_act(m, A: Array, i: int, hero) -> void:
	if i == I_BLIND:
		_since_blind = 0
		_blind_was = clock
		_finds = false
	if i in [I_CROSS, I_TAKE, I_HUSH2, I_OUT, I_FLOOD, I_HEADS, I_BODIES, I_LIGHT, I_ROLLS, I_DUSK, 0]:
		_all += 1
		if i == 0:
			_plains += 1
		else:
			_last_great = i
	log_.append([snappedf(clock, 0.1), str(A[i]["id"]), phase, snappedf(m.life / maxf(1.0, m.max_life), 0.01), snappedf(m.world.distance_to(hero.world), 0.1)])
	super(m, A, i, hero)


# --- what comes next ---

func _choose(m, hero) -> void:
	next = 0
	if not Busts.here():
		super(m, hero)
		return
	# (he paints no face shut any more: its look is gone with the dark, in a few seconds, and he hurried through the hall for it for six)
	# (so long yet till the light changes)
	var left := _left()
	# (never more than two of his plain strokes between two great moves; mostly one, often none; and never more than a third of all he does)
	var full: bool = (_plains + 1) * 3 > _all + 1
	if plain >= _between or full:
		var best := -1
		var most := -INF
		# (in the last moment of the dark what is his by day already: the light is there before its blow)
		var dark: bool = light.night and _dawns < 0.0 and left > 1.3
		for i in (BY_NIGHT if dark else BY_DAY):
			# (if his plain ones are used up he does not wait for a great one: whichever comes soonest, but never the same twice)
			# (nor the ride in the first day: it would last past the first dark)
			if i == I_CROSS and nights == 0:
				continue
			if cds[i] > (6.0 if full and i != _last_great else 0.0) or (left < float(LASTS[i]) * (0.8 if i == I_CROSS else 0.5) and (dark or not light.night) and _dawns < 0.0) or not _may(m, i, hero):
				continue
			# (what has waited longest; the heads against one who keeps off)
			var k: float = -cds[i] + randf() * 2.5
			if i == I_HEADS and (hero.world.distance_to(m.world) > 5.0 or _off > 0.5):
				k += 14.0 if _keeps_off else 7.0
			if i == I_TAKE:
				k += 1.0
			# (THE COLOSSAL HEADS: twice at the least before his third act)
			if i == I_ROLLS:
				k += 20.0 if phase < 3 and Busts.live.rolled < 2 else 4.0
			# (the longest of all: it is begun only where a day has room for it, so it comes first there: mostly in the third)
			if i == I_CROSS:
				k += 4.0
			# (what is his in the dark alone)
			if i in [I_FLOOD, I_OUT] and i != _last_great:
				k += 8.0
			if k > most:
				most = k
				best = i
		if best >= 0:
			next = best
	if next == 0:
		plain += 1
	else:
		plain = 0
		var r := randf()
		_between = 0 if r < (0.85 if _keeps_off else 0.65) else (1 if r < 0.97 else 2)
		# (after a long one the next follows at once)
		if next in [I_CROSS, I_LIGHT]:
			_between = 0


func _may(m, i: int, hero) -> bool:
	if i == I_HEADS:
		_roll = _roll_from(m, hero)
		return not _roll.is_empty()
	if i == I_ROLLS:
		_tip = _tip_from(m, hero)
		return not _tip.is_empty()
	# (the ride: only while a lane is free. Beside one of the great ones there is none, and he set out and gave it up in the same breath)
	if i == I_CROSS and Busts.here():
		_ride_by = _lane_through(m, hero, m.world, Vector2.ZERO)
		if _ride_by.is_empty():
			return false
	if i == I_BODIES:
		return _bodies(m).is_empty() and _to_raise(m, hero).size() >= 2
	# (the flood: only while one looks, for its look is the one dry place; and he makes it in the middle of his hall)
	if i == I_FLOOD:
		return light.night and hero.world.distance_to(FLOOD_AT) < 13.0 and light.beams.any(func(b): return float(b["shut"]) < 0.0)
	# (he turns once round with the brush at the end of his arm, and what stands there would be gone before the Hush comes to who hid behind it)
	if i == I_HUSH2 and Busts.here() and Busts.live.standing(-1, Busts.WHOLE).any(func(b): return (b["at"] as Vector2).distance_to(m.world) < 3.7):
		return false
	return super(m, i, hero)


func _any_far(i: int) -> bool:
	return i == I_CROSS


func soon() -> Array:
	var out: Array = super()
	match next:
		I_CROSS:
			out = ["brace", "ride"]
		I_HEADS:
			out = ["sweep"]
		I_ROLLS:
			out = ["lean"]
		I_TAKE:
			out = ["take", "attack"]
	# (what comes by the clock and not by his choice)
	if Busts.here():
		if not light.night and _left() < 1.6:
			out.append("cross")
		if clock - _fell > _till_more - 1.6:
			out.append("fling")
		if light.night and not light.beams.is_empty() and _blind_cd < 1.0:
			out.append("cover")
	return out


func start(m, a: Dictionary, hero) -> void:
	super(m, a, hero)
	match str(a["id"]):
		"cens:heads":
			if _roll.is_empty():
				_roll = _roll_from(m, hero)
			act["roll"] = _roll
			_roll = {}
			if act["roll"].is_empty():
				act["t"] = float(a["long"])
				return
			for b in act["roll"]["who"]:
				b["ink_in"] = 1.1
				b["ink_to"] = 0.9
				b["shake"] = 0.4
				b["held"] = true
			act["cracked"] = 0
		"cens:cross":
			act["lane"] = _lane_through(m, hero, m.world, Vector2.ZERO)
			if act["lane"].is_empty():
				act["lane"] = _ride_by
			_ride_by = {}
			act["n"] = 0
		"cens:rolls":
			if _tip.is_empty():
				_tip = _tip_from(m, hero)
			act["tip"] = _tip
			_tip = {}
			if act["tip"].is_empty():
				act["t"] = float(a["long"])


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	# (NONE OF HIS MOVES LASTS FOR EVER: the longest takes ten seconds; whatever holds him up, after fifteen it is over, and he is on the floor)
	act["all"] = float(act.get("all", 0.0)) + dt
	if float(act["all"]) > 15.0:
		stuck_ += 1
		act["t"] = a["long"]
		high = 0.0
		if hid:
			_there(m)
		m.world = _free_by(m, m.world if m.world.x > 24.0 else Vector2(25.4, m.world.y))
		return
	match str(a["id"]):
		"cens:heads":
			_heads_roll(m, a, dt * float(act.get("rate", 1.0)), hero)
		"cens:cross":
			_riding(m, a, dt * float(act.get("rate", 1.0)), hero)
		"cens:bodies":
			_giving(m, a, t0, t1, hero)
		"cens:rolls":
			_tips(m, a, dt * float(act.get("rate", 1.0)), hero)
		"cens:take":
			_steals(m, a, dt * float(act.get("rate", 1.0)), hero)
		"cens:dusk":
			_dusk(m, a, dt * float(act.get("rate", 1.0)), hero)
		"cens:blind":
			# (HE COVERS HIS EYES: in his third act for all of it, before that he has them free again sooner. The middle of it is one picture)
			if crossed(t0, t1, float(COVERS["at"])):
				act["t"] += float(COVERS["less"][phase - 1])
		_:
			if str(a["id"]) in ["cens:hush", "cens:flood"] and crossed(t0, t1, a["hit"]):
				_great()
			if str(a["id"]) == "cens:light" and int(act["ph"]) == 2 and Busts.here():
				_down_at_once(m, a, dt, hero)
				return
			var was: float = light.shafts.reduce(func(x, y): return x + float(y), 0.0)
			super(m, a, t0, t1, dt, hero)
			if str(a["id"]) == "cens:light" and Busts.here():
				# (with every shaft that goes the hall is a step nearer to its own dark: else it was blacker for a moment than in the dark itself)
				light.half = 1.0 - light.shafts.reduce(func(x, y): return x + float(y), 0.0) / Light.SHAFTS
			if act != null and str(a["id"]) == "cens:light" and light.night and Busts.here() and not act.has("out"):
				act["out"] = true
				_went_out()
			if str(a["id"]) == "cens:light" and light.shafts.reduce(func(x, y): return x + float(y), 0.0) < was:
				_great()


## (his third act is the one that is worth seeing longest: a face's look has him struck double in it)
func _phases() -> Array:
	return [0.7, 0.43]


func _stroke_long() -> float:
	return LONGER if phase >= 2 else super()


func end(m, a: Dictionary, hero) -> void:
	# (blind and at his painting he has done no harm for six seconds: a great one now, and at once)
	if str(a["id"]) == "cens:paint":
		_between = 0
	super(m, a, hero)
	_logged()
	var id := str(a["id"])
	var at_once := false
	for b in (Busts.live.list if Busts.here() else []):
		b.erase("held")
	if id == "cens:heads" and _keeps_off:
		# (his answer to one who keeps off: to him about every second great move of his is this one)
		cds[I_HEADS] = minf(cds[I_HEADS], 2.0)
	if id == "cens:bodies":
		_raised = true
		if light.night and _left() > 2.6 and _last_out != nights:
			# (they come while he is gone)
			next = I_OUT
			cds[I_OUT] = 0.0
		elif next == 0:
			# (they come, and so does he)
			_between = 0
			_choose(m, hero)
		rest = 0.15
	elif id in ["cens:light", "cens:dusk"] and Busts.here() and (_eyes_due or _finds):
		# (HIS THIRD ACT BEGINS: the faces open their eyes, and the first look is on him before he has begun anything)
		next = 0
		rest = 1.6
		_finds = true
		at_once = true
	elif id in ["cens:light", "cens:dusk"] and Busts.here():
		# (and in the dark the next at once)
		next = _in_the_dark(m, hero)
		_at_once = next
		rest = 0.0
		plain = 0
		at_once = true
	elif id == "cens:cross" and (clock - _elbow > AT_HIS_ELBOW or _keeps_off or randf() < 0.4) and _may(m, I_HEADS, hero):
		# (and heads roll now and then right on the cross, always for one who keeps off: he has just thrown himself out of its way)
		next = I_HEADS
		rest = 0.1
		plain = 0
		at_once = true
	elif id in ["cens:blind", "cens:paint"]:
		# (he has been struck long enough: all the ink of the hall to him)
		rest = 0.15
	elif next != 0 and id != "cens:stroke":
		# (between two great ones he is there to be struck)
		rest = randf_range(0.5, 0.85)
	_breath = randf_range(0.85, 1.1) if id in ["cens:heads", "cens:cross", "cens:hush", "cens:out", "cens:flood", "cens:light"] and not at_once else 0.0
	if id == "cens:rolls":
		# (nothing else of his while it rolls)
		rest = maxf(rest, 0.6)
	if id == "cens:out":
		_last_out = nights
	if _breath > 0.0 and clock - _elbow < AT_HIS_ELBOW and not _keeps_off:
		rest = _breath


## THE LIGHT IS OUT, AND HE DOES NOT WALK ABOUT IN THE DARK (he did, five and a half seconds, his back turned for some of it): a moment up there, the brush still where his last stroke left it; then down off the rows in
## a quarter of a second, his mask to the hero, the ink flying up where he comes to the floor; and there and then his next great move begins (`_in_the_dark`), wherever the hero is.
const DOWN := {"waits": 0.2, "fast": 17.0, "x": 24.6}
## (the checks: when it went dark)
var dark_ := -1.0
var _at_once := -1
func _down_at_once(m, a: Dictionary, dt: float, hero) -> void:
	if not act.has("down"):
		act["down"] = _free_by(m, Vector2(float(DOWN["x"]), clampf(m.world.y, 26.0, 37.0)))
	act["s"] += dt
	light.shown = move_toward(light.shown, 0.0, dt / 0.6)
	if float(act["s"]) < float(DOWN["waits"]):
		_pic(m, "attack", 0.8 + float(ROWS2["each"]) - float(ROWS2["cut"]) + float(act["s"]))
		return
	gt += dt * 2.6
	_pic(m, "walk", gt)
	var there := _dash(m, act["down"], DOWN["fast"], dt)
	m.face = (hero.world - m.world).normalized()
	high = float(ROWS["high"]) * smoothstep(float(ROWS["from"]), float(ROWS["x"]), m.world.x)
	if there:
		high = 0.0
		peril(m, "cens:burst", m.world, {"dur": 0.6})
		say(m, "censor_ink", 0.7, true)
		hero.kick(2.0)
		act["t"] = a["long"]


# --- LIGHT AND DARK, BACK AND FORTH ---

## HIS OWN CLOCK FOR IT, whatever act it is and however fast he goes down, seconds: the day lies so long the first time (`first`), so long each time after (`day`); then so long the dark (`night`); so soon after
## it fell one that opens its eyes (`wakes`), and there is always one, as long as one is whole; so long he is not blinded by it (`his`).
## (the day's are told from when it is back to when he begins to paint it out: a second and a half more, and it is gone)
const SKY := {"first": [9.6, 10.5], "day": [8.2, 8.8], "night": [7.4, 8.0], "wakes": 0.15, "his": 3.9}
## THE LONG WAY, once: up over the rows of faces, as he always did it, only quicker from shaft to shaft (censor_fight.gd ROWS).
const ROWS2 := {"x": 20.5, "from": 24.0, "high": 34.0, "fast": 13.0, "each": 0.84, "cut": 0.6}
## HE PAINTS THE DAY OUT, where he is and in the middle of his fight: his brush up, the day's shafts stand in the air; two strokes, one after the other, each at the hero, along the floor; and with each the same swing throws
## its ink up across half of the shafts (`cuts`), and they are gone: under two seconds. (`at`: when they fall in his move `cross`, that runs so much faster; `warn`: so long each is told; `flies`: so long the ink)
## NEVER THE SAME TWICE: every second quick time he goes into the day itself first, and WIPES IT AWAY from there: a flat sweep of the brush, all of him behind it, and one stroke after it; from the middle shaft outward (`wipes`:
## his moves for it, from when, to when; the day's middle on the floor, how fast he is there).
const DUSK := {"at": [0.6, 1.5], "rate": 1.12, "warn": 0.52, "cuts": [[2, 3, 4], [0, 1]], "flies": 0.16, "over": 1.98}
const WIPES := {"in": 28.6, "fast": 15.0, "most": 0.8, "sweep": [0.4, 1.04], "then": [0.46, 0.8, 1.05], "cuts": [[1, 2, 3], [0, 4]]}
## AND THE LIGHT COMES BACK (`_dawn`): the head that is awake takes its look off the floor and up to where his strokes hang across the day, and burns a hole into them; they glow at the rim, tear and drip; shaft by shaft the day
## comes in, first the middle one. (`tears`: when the first is there, `each`: so long after it each next one; `shuts`: the eyes close; `long`: all of it)
const DAWN := {"high": 1.75, "tears": 0.46, "each": 0.12, "shuts": 1.2, "long": 1.95}
## So much shorter his blindness is in his first two acts, from which moment of it on.
const COVERS := {"at": 0.9, "less": [1.4, 1.1, 0.3]}
var _out_at := -1.0
var _back_at := -1.0
var _due := 10.0
var nights := 0
## (how often he has painted it out the quick way, how often it has come back, which shaft comes when; who has had its eyes open in this fight)
var _dusks := 0
var _dawned := 0
var _comes: Array = [2, 1, 3, 0, 4]
var _woken: Array = []
var _last_out := -1
var _dawns := -1.0
## (his second act begins, the light goes out the long way next time; his third: the next to wake looks straight at him)
var _long := false
var _eyes_due := false
var _finds := false
## (when the last of the bodies was gone; so long after it the next stand up; till when some are still on their way up)
var _fell := 0.0
var _till_more := 3.0
var _rising := 0.0
## (the checks: when the light went out and when it came back, when bodies stood up and how many)
var tale := {"out": [], "back": [], "rose": [], "woke": []}


## WHO KEEPS OFF AND SHOOTS HIM hits him so much harder: half of his shots go into the bodies that come at him, and he took two and a half minutes for what others do in one. (Measured: check_ratking_deadly.gd --hands=far)
const SHOT := 1.35
func hurt_k(m) -> float:
	return super(m) * (SHOT if Busts.here() and _keeps_off and not str(m.mgr.hero.cls) in UP_CLOSE else 1.0)


## HOWEVER FAST HE GOES DOWN, THE LIGHT GOES OUT THREE TIMES: before that he does not fall (censor_fight.gd has a floor for each of his acts; this is that of the third).
const LAST := 0.05
func life_floor(m) -> float:
	if Busts.here() and phase == 3 and nights < 3 and m.life >= -2.0 * m.max_life:
		return minf(_life_was, m.max_life * LAST)
	return super(m)


## So long yet till the light changes.
func _left() -> float:
	return _due - (clock - (_out_at if light.night else maxf(0.0, _back_at)))


func _sky(m, dt: float, hero) -> void:
	# (from the first moment of the fight on, not from his entrance's)
	if _back_at < 0.0 or m.waits or m.cine != null:
		_back_at = clock
		_fell = clock
	if (act != null and int(act["i"]) == I_BODIES) or clock < _rising or not _bodies(m).is_empty():
		_fell = clock
	if _dawns >= 0.0:
		_dawning(m, dt)
		return
	if not light.night:
		return
	var d := clock - _out_at
	if d > float(SKY["wakes"]) and (act == null or int(act["i"]) != I_LIGHT):
		if _eyes_due and _left() > 2.6:
			# (THE FACES OPEN THEIR EYES: his third act. Whatever he is at, and whoever is awake already: this one looks straight at him)
			_eyes_due = false
			_finds = true
			_blind_cd = 0.0
			_since_blind = 1
			_open(m, _first_eyes(hero), m.world)
		elif light.beams.all(func(b): return float(b["shut"]) >= 0.0):
			# (it looks at the hero first, there where he will need it, and turns after him who fights him)
			_open(m, _first_eyes(hero), hero.world)
	# (not before the flood's wave has gone by, if he has called it)
	var wave: bool = act != null and int(act["i"]) == I_FLOOD and float(act["t"]) < float(SCULPT_ACTS[I_FLOOD]["hit"]) + 1.0
	if (d >= _due and not wave) or d > _due + 3.4:
		_dawn(m)


func _went_out() -> void:
	_out_at = clock
	dark_ = clock
	# (he has his own dark for a moment before a look finds him; at the beginning of his third act it finds him at once: `_sky`)
	_blind_cd = maxf(_blind_cd, float(SKY["his"]))
	_due = randf_range(SKY["night"][0], SKY["night"][1])
	nights += 1
	tale["out"].append(snappedf(clock, 0.1))


func _dusk(m, a: Dictionary, dt: float, hero) -> void:
	light.shown = move_toward(light.shown, 1.0, dt / 0.3)
	if not act.has("way"):
		act["way"] = _dusks % 2
		_dusks += 1
	if int(act["way"]) == 1:
		_wipes(m, a, dt, hero)
		return
	var rate: float = DUSK["rate"]
	var was: float = act["s"]
	act["s"] += dt * rate
	var s: float = act["s"]
	_pic(m, "cross", s)
	for n in 2:
		var blow: float = DUSK["at"][n]
		var told: float = blow - float(DUSK["warn"]) * rate
		if was <= told and s > told:
			_dusk_told(m, a, hero, (blow - s) / rate)
		elif s > told and s < blow and act.has("by"):
			m.world = m.world.move_toward(act["by"], ASIDE * m.slow() * dt)
			m.face = act["f"]
		if was < blow and s >= blow:
			_dusk_blow(m, hero, DUSK["cuts"][n], n)
	if s >= float(DUSK["over"]):
		act["t"] = a["long"]


## The stroke at the hero is told, `warn` from now: a little before where he runs; not straight up the picture: he goes aside for it as for all his strokes.
func _dusk_told(m, a: Dictionary, hero, warn: float) -> void:
	m.face = _toward(m, hero, 0.25)
	var off: float = m.world.distance_to(hero.world)
	var at: Vector2 = m.world + m.face * off
	var by := _stands(m, at)
	act["by"] = by
	if by != m.world:
		m.face = (at - by).normalized()
	act["f"] = m.face
	bar(m, by + m.face * float(STROKE["from"]), m.face, clampf(off + 1.6, LONGER, 10.5), warn, float(a["dmg"]))
	say(m, "censor_brush_up", 0.6, true)


## It has fallen, and the same swing throws its ink up through the day.
func _dusk_blow(m, hero, K: Array, n: int) -> void:
	_cut(m, hero, 4.0)
	var S := sun(m)
	var tip: Vector2 = Anew.brush(m)
	peril(m, "sculp:flung", m.world, {"dur": 0.5, "done": 1, "sx": tip.x, "sy": tip.y, "no": randi(), "to": K.map(func(i): return _in_shaft(i, S, float(DAWN["high"])))})
	_late.append([clock + float(DUSK["flies"]), _cuts_day.bind(m, K, n), true])


func _wipes(m, a: Dictionary, dt: float, hero) -> void:
	var was: float = act["s"]
	act["s"] += dt
	var s: float = act["s"]
	var W := WIPES
	match int(act["ph"]):
		0:
			gt += dt * 2.2
			_pic(m, "walk", gt)
			if not act.has("to"):
				act["to"] = _free_by(m, Vector2(float(W["in"]), Light.shaft_y(2, float(W["in"]), sun(m))))
			if _dash(m, act["to"], float(W["fast"]), dt) or s > float(W["most"]):
				act["ph"] = 1
				act["s"] = float(W["sweep"][0])
				_dusk_told(m, a, hero, float(W["sweep"][1]) - float(W["sweep"][0]))
				stone(m, "cenb_swing")
		1:
			# (all the way round, in the middle of the light)
			_pic(m, "sweep", s)
			m.world = m.world.move_toward(act["by"], ASIDE * m.slow() * dt)
			m.face = act["f"]
			if s >= float(W["sweep"][1]):
				_dusk_blow(m, hero, W["cuts"][0], 0)
				act["ph"] = 2
				act["s"] = 0.0
		2:
			# (it goes on round, and comes down once more)
			var lead: float = 0.16
			_pic(m, "sweep" if s < lead else "attack", float(W["sweep"][1]) + s if s < lead else float(W["then"][0]) + s - lead)
			if was <= 0.0 and s > 0.0:
				_dusk_told(m, a, hero, lead + float(W["then"][1]) - float(W["then"][0]))
			m.world = m.world.move_toward(act["by"], ASIDE * m.slow() * dt)
			m.face = act["f"]
			var blow: float = lead + float(W["then"][1]) - float(W["then"][0])
			if was < blow and s >= blow:
				_dusk_blow(m, hero, W["cuts"][1], 1)
			if s >= lead + float(W["then"][2]) - float(W["then"][0]) + 0.12:
				act["t"] = a["long"]


## A place in the middle of shaft `i`, `z` up.
static func _in_shaft(i: int, S: Vector2, z: float) -> Vector3:
	var x: float = 27.0 - Light.FALL.x * z
	return Vector3(x, Light.shaft_y(i, x, S), z)


## His ink is across them, and they are gone: the first time half of the day, then all of it.
func _cuts_day(m, K: Array, n: int) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	var S := sun(m)
	for i in K:
		light.shafts[i] = 0.0
	light.half = 0.5
	# (two that lie apart are two strokes)
	for k in ([K] if K.size() != 2 or absi(int(K[0]) - int(K[1])) == 1 else [[K[0]], [K[1]]]):
		peril(m, "sculp:cut", m.world, {"dur": 1.5, "a": float(k[0]), "b": float(k[-1]), "sx": S.x, "sy": S.y, "z": float(DAWN["high"]), "no": randi(), "done": 1, "n": n})
	say(m, "censor_dark", 0.8)
	_drips.append([clock + 0.5, -7.0])
	m.mgr.hero.kick(2.0)
	if not light.shafts.any(func(k): return float(k) > 0.0):
		light.night = true
		_went_out()


## NOR IS THIS THE SAME TWICE: every second time no head does it, HIS INK RUNS OFF THE DAY BY ITSELF: it sags, long drips run down out of it, it tears, and the shafts come from one side to the other. And if more than one head
## is awake each burns a hole of its own.
func _dawn(m) -> void:
	_dawns = 0.0
	_finds = false
	var S := sun(m)
	var awake: Array = light.beams.filter(func(b): return float(b["shut"]) < 0.0 and Light.opened(b) > 0.5 and Light.whole(int(b["g"])))
	awake.sort_custom(func(x, y): return float(x["t"]) > float(y["t"]))
	var burns: bool = _dawned % 2 == 0 and not awake.is_empty()
	var at: Array = [2 if _dawned % 4 == 0 else 1] if awake.size() < 2 else ([3, 1] if awake.size() == 2 else [2, 4, 0])
	_comes = [0, 1, 2, 3, 4]
	if burns:
		for i in awake.size():
			var hole := _in_shaft(at[i], S, float(DAWN["high"]))
			awake[i]["burns"] = 0.0
			awake[i]["hole"] = hole
			peril(m, "sculp:burnt", Vector2(hole.x, hole.y), {"dur": 2.0, "z": hole.z, "sx": S.x, "sy": S.y, "burns": true, "band": i == 0, "no": randi(), "done": 1})
		_comes.sort_custom(func(x, y): return at.map(func(q): return absi(q - x)).min() < at.map(func(q): return absi(q - y)).min())
		say(m, "censor_eyes", 0.7)
	else:
		var mid := _in_shaft(2, S, float(DAWN["high"]))
		peril(m, "sculp:burnt", Vector2(mid.x, mid.y), {"dur": 2.0, "z": mid.z, "sx": S.x, "sy": S.y, "burns": false, "band": true, "no": randi(), "done": 1})
		say(m, "pitch_pour", 0.5)
		if randf() < 0.5:
			_comes.reverse()
	_dawned += 1
	# (what of the flood lies yet runs off)
	for p in m.mgr.perils.list:
		if p.get("a1") == "cens:flood" and p.get("src") == m:
			p["dur"] = minf(float(p["dur"]), float(p["t"]) + 1.0)


func _dawning(m, dt: float) -> void:
	var was := _dawns
	_dawns += dt
	for k in 5:
		if _dawns >= float(DAWN["tears"]) + float(DAWN["each"]) * k:
			light.shafts[_comes[k]] = 1.0
	light.shown = smoothstep(float(DAWN["tears"]) - 0.1, float(DAWN["tears"]) + 0.2, _dawns) * (1.0 - smoothstep(1.35, float(DAWN["long"]), _dawns))
	if was < float(DAWN["tears"]) and _dawns >= float(DAWN["tears"]):
		light.night = false
		light.half = 0.0
		_back_at = clock
		_due = randf_range(SKY["day"][0], SKY["day"][1])
		tale["back"].append(snappedf(clock, 0.1))
		stone(m, "cenb_dry")
		_drips.append([clock + 0.3, -5.5])
		_drips.append([clock + 0.7, -8.0])
		m.mgr.hero.kick(1.5)
	if _dawns >= float(DAWN["shuts"]):
		for b in light.beams:
			if float(b["shut"]) < 0.0:
				b["shut"] = 0.0
	if _dawns >= float(DAWN["long"]):
		_dawns = -1.0
		light.shown = 0.0


## (a move of his that ends takes the shafts out of the air: not while they come back)
func _there(m) -> void:
	var was: float = light.shown
	super(m)
	if _dawns >= 0.0:
		light.shown = was


## In the dark whoever is struck opens its eyes, and its look blinds him.
func _blinds() -> bool:
	return light.night if Busts.here() else super()


## (his way through the ink, and the bodies, are his great moves in the dark: a look that broke them off left him nothing in it but plain strokes. It finds him after them)
func _through_all() -> Array:
	return super() + ([I_OUT, I_BODIES, I_DUSK] if Busts.here() and not _finds else [])


func _flood_goes() -> float:
	return 9.5


func _rows() -> Dictionary:
	return ROWS2 if Busts.here() else super()


## THE FIRST THING HE DOES IN THE DARK. The first time the flood, so that one learns there what the light on the floor is for; then by turns it, or his way through the ink; and the heads get their bodies if it is time.
func _in_the_dark(m, hero) -> int:
	if nights > 1 and _may_raise(m, hero):
		return I_BODIES
	if nights % 2 == 1:
		cds[I_FLOOD] = 0.0
		return I_FLOOD
	cds[I_OUT] = 0.0
	return I_OUT


## Whether it is time for bodies: none there, and the last gone so long. (No two whole heads near: after a while longer one will do.)
func _may_raise(m, hero) -> bool:
	if clock - _fell < _till_more or not hero.alive or not _bodies(m).is_empty():
		return false
	return _to_raise(m, hero).size() >= (2 if clock - _fell < _till_more + 2.0 else 1)


## WHAT COMES BY THE CLOCK AND NOT BY HIS CHOICE: the light, and the bodies. (At once after his move, but he who strikes him up close has his moment first: a second at the most.)
func _turns(m, hero) -> bool:
	if not Busts.here():
		return super(m, hero)
	if _at_once >= 0:
		var i := _at_once
		_at_once = -1
		if i == I_FLOOD:
			# (in the middle of his hall: he goes there now)
			next = I_FLOOD
			rest = 0.0
		elif hero.alive and _may(m, i, hero):
			start_act(m, acts(), i, hero)
			return true
	if phase == 1 and m.life <= m.max_life * float(_phases()[0]):
		phase = 2
		_long = true
	if phase == 2 and m.life <= m.max_life * float(_phases()[1]):
		phase = 3
		_eyes_due = true
		if next == I_ROLLS:
			next = 0
		m.mgr.loot.say("The faces open their eyes", Color("#ffe2a0"))
	if not light.night and _dawns < 0.0:
		var over := -_left()
		if over >= 0.0 and (rest <= 0.3 or over > 1.0):
			# (the first dark is a quick one always, however early a strong hero has brought him into his second act)
			var up: bool = _long and nights > 0
			if up and clock - _fell > _till_more - 1.7 and _bodies(m).is_empty() and _to_raise(m, hero).size() >= 2:
				# (up there he is for six seconds: so the bodies first, that somebody is with the hero meanwhile)
				start_act(m, acts(), I_BODIES, hero)
				return true
			if up:
				_long = false
				m.mgr.loot.say("%s strikes out the light" % m.title, FOE)
				start_act(m, acts(), I_LIGHT, hero)
			else:
				start_act(m, acts(), I_DUSK, hero)
			return true
	if (rest <= 0.3 or clock - _fell > _till_more + 1.0) and _may_raise(m, hero) and (light.night or _left() > 0.8) and next != I_FLOOD and not _finds:
		start_act(m, acts(), I_BODIES, hero)
		return true
	return false


## WHOSE EYES OPEN IN THE DARK: each time another's, as long as there are others. In his first act one of the small ones, in his second a colossal head on its block; (THE FIRST EYES OF HIS THIRD ACT ARE THOSE OF A COLOSSAL HEAD
## THAT HAS ROLLED: they open from down there, and the light comes from the floor). Of those the nearest to the hero: its look falls on him wherever he is.
const REACHES := 13.0
func _first_eyes(hero) -> int:
	if not Busts.here():
		return super(hero)
	var best := -1
	var cost := INF
	for i in Light.GROUPS.size():
		if not Light.whole(i):
			continue
		var great: bool = i >= 4
		var lies: bool = great and Busts.live.list.any(func(b): return int(b["g"]) == i + 1 and b.has("lies"))
		var fits: bool = [not great, great and not lies, lies][phase - 1]
		var d: float = hero.world.distance_to(Light.GROUPS[i][0])
		var c: float = d + (0.0 if fits else 5.0) + (30.0 if _woken.has(i) else 0.0) + maxf(0.0, d - REACHES) * 4.0
		if c < cost:
			cost = c
			best = i
	if best < 0:
		return super(hero)
	_woken.append(best)
	tale["woke"].append([snappedf(clock, 0.1), best + 1, "lies" if Busts.live.list.any(func(b): return int(b["g"]) == best + 1 and b.has("lies")) else ("great" if best >= 4 else "small")])
	return best


## HE DRAWS BREATH: before one who fights him up close he does not go round him, he stands, his mask to him, the brush down.
## AND HE IS NEVER HELD BY WHAT STANDS IN HIS HALL: in a crook of busts and stumps he goes round it by one hand till he is out (censor_busts.gd lead; he stood wedged behind a group for two seconds).
var _led := {"held": false, "hand": 1.0}
func _glide(m, dt: float, to: Vector2, dist: float, hero) -> void:
	if _breath > 0.0 and dist < 2.9 and clock - _elbow < AT_HIS_ELBOW and not _keeps_off:
		m.face = m.face.rotated(clampf(m.face.angle_to(to), -7.0 * dt, 7.0 * dt)).normalized()
		gt += dt
		mode = "stand"
		return
	var was: Vector2 = m.world
	if _keeps_off:
		# (round one who keeps off he goes at about seven tiles, not three)
		var near := maxf(0.3, dist - (OFF - 3.2))
		super(m, dt, to / maxf(dist, 0.01) * near, near, hero)
	else:
		super(m, dt, to, dist, hero)
	var want: float = _pace * m.slow() * m.rage() * dt
	if Busts.here() and (_led["held"] or m.world.distance_to(was) < want * 0.4):
		var r: float = minf(m.r, 0.42)
		var q = Busts.live.lead(was, r, to / maxf(dist, 0.01) * want, _led, func(v: Vector2) -> bool: return m.mgr.clear(v.x, v.y, r))
		if q != null:
			gt += maxf(0.0, was.distance_to(q) - was.distance_to(m.world)) / PACE
			m.world = q
			m.face = m.face.rotated(clampf(m.face.angle_to(q - was), -14.0 * dt, 14.0 * dt)).normalized()


## (the checks: when it was over)
func _logged() -> void:
	if not log_.is_empty() and log_[-1].size() == 5:
		log_[-1].append(snappedf(clock, 0.1))


func broken(m, a: Dictionary, hero) -> void:
	_logged()
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")) in ["sculp:lane", "sculp:ride", "sculp:rolls"] and p.get("src") == m and float(p["t"]) < 0.0:
			p["dur"] = -9.0
	for b in (Busts.live.list if Busts.here() else []):
		if b.has("held"):
			b.erase("held")
			b["ink_to"] = 0.0
			b["ink_in"] = 1.5
	_late = _late.filter(func(q): return q.size() > 2)
	if str(a["id"]) == "cens:rolls" and Busts.here():
		Busts.live.leave_be()
	if held != null:
		_loose(m, hero)
	super(m, a, hero)


## (his end is long: he burns out, falls apart, and the words he has struck out fly free. The light that takes the hero home opened in the middle of it, before him: home_way.gd)
func way_waits() -> float:
	return 3.2


func died(m) -> void:
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")) in ["sculp:lane", "sculp:ride", "sculp:rolls"] and p.get("src") == m and float(p["t"]) < 0.0:
			p["dur"] = -9.0
	_late = []
	# (HE FALLS IN THE MIDDLE OF A DARK, as often as not: what lies of his on the floor runs off it, and the shafts fade out of the air (censor_light.gd step, censor_anew_hall.gd _day); it was all gone from one picture to the next)
	var lay := [light.grey, light.flood, light.shown]
	super(m)
	if Busts.here():
		light.grey = lay[0]
		light.flood = lay[1]
		light.shown = lay[2]


# --- round what stands ---

## (whither, how near he has been, how long he has come no nearer: then straight on)
var _goal := Vector2.INF
var _nearest := INF
var _no_nearer := 0.0
var _straight := false
func _dash(m, to: Vector2, fast: float, dt: float) -> bool:
	if not Busts.here() or high > 2.0:
		return super(m, to, fast, dt)
	if _goal == Vector2.INF or _goal.distance_to(to) > 0.6:
		_nearest = INF
		_no_nearer = 0.0
		_straight = false
	_goal = to
	var off: float = m.world.distance_to(to)
	_no_nearer = 0.0 if off < _nearest - 0.02 else _no_nearer + dt
	_nearest = minf(_nearest, off)
	# (come no nearer for that long, he goes straight on, and does not begin to go round again: he hung before a place that a bust stood in for a minute)
	if _no_nearer > 0.6:
		_straight = true
	# (to the foot of the rows of faces: in the open as far as the wall's foot, and there up over whatever stands at it)
	var by := to
	if act != null and int(act["i"]) == I_LIGHT and to.x < 22.0:
		if m.world.x < 23.8:
			return super(m, to, fast, dt)
		by = Vector2(23.5, to.y)
	var via: Vector2 = Busts.live.way_round(m.world, by, 0.46) if not _straight else to
	if via != to:
		super(m, via, fast, dt)
		return false
	return super(m, to, fast, dt)


func _past(m, way: Vector2) -> Vector2:
	if not Busts.here():
		return way
	var to: Vector2 = m.world + way * 1.7
	var q: Vector2 = Busts.live.way_round(m.world, to, 0.52)
	return way if q == to else (q - m.world).normalized()


# --- his brush meets stone ---

func bar(m, o: Vector2, f: Vector2, long: float, warn: float, mult: float, over := false) -> Dictionary:
	var p := super(m, o, f, long, warn, mult, over)
	if Busts.here():
		if over:
			p["dur"] = float(HOME["lies"])
		_meets(p, over)
	return p


## THE STROKES THAT STRIKE OUT THE LIGHT KEEP OFF THE WAY STRAIGHT UP THE PICTURE LIKE ALL HIS OTHERS, and are never short: one that did stood beside the hero like a black slab, for ten seconds. Such a one is turned
## about the hero, no further than it must, rather to the side on which it comes home near him who draws it; `least`: so long they are, if the floor and what stands on it let them; `beyond`: so far past the hero they
## begin, `most` at the most; `lies`: so long they lie, and not nine seconds like the others, for there are five of them.
const HOME := {"least": 8.0, "beyond": 1.8, "most": 5.0, "lies": 4.2, "wall": 20.7}
func _homeward(m, goes: Vector2, wall: Vector2) -> Array:
	var best: Array = super(m, goes, wall)
	if not Busts.here():
		return best
	var f0: Vector2 = best[1]
	var cost := INF
	for deg in [0.0, 6.0, -6.0, 12.0, -12.0, 18.0, -18.0, 24.0, -24.0, 30.0, -30.0, 36.0, -36.0, 42.0, -42.0, 48.0, -48.0, 54.0, -54.0]:
		var f := f0.rotated(deg_to_rad(deg))
		if upright(f):
			continue
		# (home: to the wall's foot, or where the floor ends)
		var on := 0.0
		while on < 14.0 and (goes + f * on).x > float(HOME["wall"]) and is_open(m, goes + f * on):
			on += 0.25
		var back := 0.0
		while back < clampf(float(HOME["least"]) - on, HOME["beyond"], HOME["most"]) and is_open(m, goes - f * (back + 0.25)):
			back += 0.25
		var o := goes - f * back
		# (a great one in its way: there it ends)
		var long := back + on
		for q in Busts.live.along(o, f, long, float(STROKE["half"])):
			if q[1]["great"] and float(q[0]) >= 2.6:
				long = minf(long, float(q[0]) - 0.6)
				break
		var c := absf(deg) * 0.05 + (goes + f * on).distance_to(wall) * 0.2 + maxf(0.0, float(HOME["least"]) - long) * 0.8 + (6.0 if long < back + 0.6 else 0.0)
		if c < cost:
			cost = c
			best = [o, f, back + on]
	return best


## What of the busts stands in the stroke `p`: each breaks as the brush comes to it; at a great one it ends. `over`: drawn from the wall's foot down (he puts out the light): there it runs round a great one that stands before the wall,
## and on; and breaks the others like any stroke of his (it ran under them, as when they were a picture on the floor).
func _meets(p: Dictionary, over := false) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	for q in Busts.live.along(o, f, float(p["a"]), float(p["w"])):
		if q[1]["great"] and not (over and float(q[0]) < 2.6):
			p["a"] = maxf(0.8, float(q[0]) - 0.6)
			p["stop"] = q[1]
			break


## A stroke has fallen (censor_fight_marks.gd _stroke_step): what stands in it now is struck.
func landed(p: Dictionary) -> void:
	if not Busts.here() or p.has("calm"):
		return
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var by := str(p.get("mv", "cens:stroke"))
	for q in Busts.live.along(o, f, float(p["a"]), float(p["w"])):
		if not q[1]["great"]:
			later(0.13 * float(q[0]) / maxf(1.0, float(p["a"])), _breaks.bind(q[1], f, 1.0, by))
		elif not is_same(q[1], p.get("stop")):
			later(0.05, _stops_at.bind(q[1], f))
	if p.has("stop"):
		later(0.13, _stops_at.bind(p["stop"], f))


func _breaks(b: Dictionary, f: Vector2, hard: float, by: String) -> void:
	if not Busts.here() or _me2 == null or not is_instance_valid(_me2):
		return
	if Busts.live.smash(b, f, hard, by):
		_jolted(_me2, 0.075, 4.5)
	elif b["great"]:
		_jolted(_me2, 0.09, 4.0)


func _stops_at(b: Dictionary, f: Vector2) -> void:
	if not Busts.here() or _me2 == null or not is_instance_valid(_me2):
		return
	Busts.live.smash(b, f, 0.6, "great")
	_jolted(_me2, 0.09, 4.0)
	peril(_me2, "sculp:foot", b["at"], {"dur": 6.0, "fx": f.x, "fy": f.y, "no": randi(), "done": 1})


## A JOLT IN HIS ARMS: his move stands for a moment where the brush met stone, and the picture with it.
func _jolted(m, sec: float, kick: float) -> void:
	jolt = maxf(jolt, sec)
	m.mgr.hero.kick(kick)
	if m.mgr.hero.fx != null:
		m.mgr.hero.fx.hold_for(0.045)


## The hero's great blow, his leap's landing, breaks one too, as long as he has no better use for it (in the dark it opens its eyes).
func _struck_at(at: Vector2, rad: float) -> void:
	var m = _me2
	if Busts.here() and m != null and is_instance_valid(m) and not m.dead and not m.waits and phase < 3 and not light.night and Anew.move == 2 and rad >= 0.9:
		for b in Busts.live.standing(-1, Busts.LESS):
			var d: Vector2 = b["at"] - at
			if d.length() < rad * 0.8 + 0.2:
				Busts.live.smash(b, d if d.length() > 0.1 else m.mgr.hero.face, 0.8, "hero")
	super(at, rad)


# --- HE ROLLS A COLOSSAL HEAD ---

## Which of the four, and which way: {b, f, at: where he stands to it}; {}: none. From wherever the hero is: one that has him before it, not too near, nothing as great between; he behind it has room to lean.
const BESIDE := [0.0, 9.0, -9.0, 18.0, -18.0, 27.0, -27.0]
func _tip_from(m, hero) -> Dictionary:
	if not Busts.here() or Busts.live.rolls != null:
		return {}
	var best := {}
	var most := -INF
	for b in Busts.live.list:
		if not b["great"] or b.has("lies") or int(b["is"]) != Busts.WHOLE or (only_head > 0 and int(b["g"]) != only_head):
			continue
		var at := _will_be(hero, 2.4)
		var to: Vector2 = at - b["at"]
		var d := to.length()
		if d < float(TIP["near"]) or d > float(TIP["far"]):
			continue
		var luck := randf() * 0.8
		# (straight at him; till two have rolled also close by him, if something great stands in the way of it)
		for off in ([0.0] if Busts.live.rolled > 1 else BESIDE):
			var f := (to / d).rotated(deg_to_rad(off))
			if float(Busts.live.way_of(b, f)[1]) > 9.0 or Busts.live.roll_long(b["at"] + f, f, b) < d - 0.6:
				continue
			var by := _leans_at(m, b, f)
			if by == Vector2.INF:
				continue
			# (near enough to see it come; he has not far to go; and best straight through a group that still stands)
			var full: int = Busts.live.along(b["at"], f, 14.0, 0.75).filter(func(q): return not q[1]["great"]).size()
			var k: float = -absf(d - float(TIP["best"])) * 0.55 - by.distance_to(m.world) * 0.16 + minf(3.0, full) * 0.35 + luck - absf(off) * 0.12
			if k > most:
				most = k
				best = {"b": b, "f": f, "at": by}
			break
	return best


## Where the hero will be, `sec` from now, if he goes on as he goes (half believed: he turns).
func _will_be(hero, sec: float) -> Vector2:
	var v := Vector2(float(a1.get("vx", 0.0)), float(a1.get("vy", 0.0)))
	var at: Vector2 = hero.world + v.limit_length(4.6) * minf(1.2, sec) * 0.55
	var mid := Vector2(33.0, 31.5)
	return mid + (at - mid).limit_length(9.5)


## Where he stands to lean on `b` so that it goes along `f`; INF: no room there.
func _leans_at(m, b: Dictionary, f: Vector2) -> Vector2:
	for far in [float(TIP["behind"]), float(TIP["behind"]) - 0.22]:
		var q: Vector2 = b["at"] - f * far
		if on_ground(m, q.x, q.y) and m.mgr.clear(q.x, q.y, 0.36, false):
			return q
	return Vector2.INF


func _tips(m, a: Dictionary, dt: float, hero) -> void:
	var was: float = act["s"]
	act["s"] += dt
	var s: float = act["s"]
	var T: Dictionary = act["tip"]
	if T.is_empty():
		return
	var b: Dictionary = T["b"]
	if int(act["ph"]) == 0:
		# (he goes to it, quick, round whatever stands)
		gt += dt * 1.9
		_pic(m, "walk", gt)
		var there := _dash(m, T["at"], TIP["goes"], dt)
		if dark_ >= 0.0 and clock - dark_ < 3.0:
			# (right out of the dark: his mask to the hero all the way)
			m.face = (hero.world - m.world).normalized()
		if there or s > 2.0:
			act["ph"] = 1
			act["s"] = 0.0
			if int(b["is"]) != Busts.WHOLE or Busts.live.rolls != null:
				act["t"] = a["long"]
				return
			_turns_it(m, hero, T, 99.0)
			m.world = _leans_at(m, b, T["f"]) if _leans_at(m, b, T["f"]) != Vector2.INF else T["at"]
			m.face = T["f"]
		return
	_pic(m, "lean", s)
	m.face = T["f"]
	var set_at: float = Busts.TIPS[0][0]
	if was < 0.2 and s >= 0.2:
		say(m, "censor_brush", 0.9, true)
	if was < set_at and s >= set_at:
		# THE BRUSH IS SET AGAINST ITS TEMPLE
		Busts.live.tip(b, T["f"], _rolled_over.bind(m, hero, {"dmg": m._roll() * HARM * float(a["dmg"])}), _runs_to.bind(m, hero))
		T["p"] = peril(m, "sculp:rolls", b["at"], {"t": set_at - Busts.FLOOR, "dur": 9.0, "a": 12.0, "w": float(Busts.COL["r"]), "fx": T["f"].x, "fy": T["f"].y, "word": "", "no": randi(), "dmg": 0.0, "mv": "cens:rolls"})
		stone(m, "cenb_hold", -3.0)
		hero.kick(1.5)
	# (he turns it a little after the hero while it only rocks; then it goes where it goes)
	if s > set_at and s < float(TIP["aims"]) and not T.has("on"):
		_turns_it(m, hero, T, float(TIP["turns"]) * dt)
		Busts.live.aim_roll(T["f"])
		T["p"]["fx"] = T["f"].x
		T["p"]["fy"] = T["f"].y
		var far: float = FEET[-1][1]
		for i in FEET.size() - 1:
			if s >= float(FEET[i][0]) and s < float(FEET[i + 1][0]):
				far = lerpf(FEET[i][1], FEET[i + 1][1], (s - float(FEET[i][0])) / (float(FEET[i + 1][0]) - float(FEET[i][0])))
		var q: Vector2 = b["at"] - (T["f"] as Vector2) * far
		if on_ground(m, q.x, q.y) and m.mgr.clear(q.x, q.y, 0.3, false):
			m.world = m.world.move_toward(q, dt * 6.0)
	if was < Busts.FLOOR - 0.8 and s >= Busts.FLOOR - 0.8:
		Busts.live.heard("tips", b["at"])
	for at in [0.62, 0.98]:
		if was < at and s >= at:
			hero.kick(2.0)
	if s >= float(TIP["aims"]) and not T.has("on"):
		T["on"] = true
		T["p"]["fx"] = T["f"].x
		T["p"]["fy"] = T["f"].y
		T["p"]["a"] = Busts.live.roll_long(b["at"] + T["f"], T["f"], b) + 1.0
	if was < Busts.GIVES and s >= Busts.GIVES:
		# (from here on it is on its way, whatever becomes of him)
		_great()
	if s >= float(TIP["long"]):
		act["t"] = a["long"]


## (the checks: how long after it strikes the floor a colossal head is `u` tiles from its block, and how far it has come; act2/censor_busts.gd COL)
static func comes(u: float) -> float:
	var C: Dictionary = Busts.COL
	var a: float = C["more"]
	var v: float = C["from"]
	return float(C["stays"]) + (sqrt(v * v + 2.0 * a * maxf(0.0, u - 1.2)) - v) / a


## Its way turned after the hero, `most` degrees now; only as far as it can go, and he behind it.
func _turns_it(m, hero, T: Dictionary, most: float) -> void:
	var b: Dictionary = T["b"]
	var want: Vector2 = (_will_be(hero, 1.0 + b["at"].distance_to(hero.world) / 7.0) - b["at"]).normalized()
	var f: Vector2 = (T["f"] as Vector2).rotated(clampf((T["f"] as Vector2).angle_to(want), -deg_to_rad(most), deg_to_rad(most)))
	if float(Busts.live.way_of(b, f)[1]) <= 9.0 and _leans_at(m, b, f) != Vector2.INF:
		T["f"] = f


## Where the hero will be when it is there (censor_busts.gd _step_roll turns it after him while it is slow).
func _runs_to(c: Dictionary, m, hero):
	if not is_instance_valid(m) or m.dead or not hero.alive:
		return null
	return _will_be(hero, minf(1.0, hero.world.distance_to(c["at"]) / 8.0))


## It has met the hero: once, with all it weighs; he is thrown out of its way.
func _rolled_over(c: Dictionary, m, hero, by: Dictionary) -> bool:
	if not is_instance_valid(m) or m.dead:
		return false
	var d: Vector2 = hero.world - c["at"]
	if d.length() > float(Busts.COL["r"]) + 0.26 or not finds(hero):
		return false
	var f: Vector2 = c["f"]
	var side := f.orthogonal() * (1.0 if d.dot(f.orthogonal()) >= 0.0 else -1.0)
	m.mgr.perils._hurt({"src": m, "dmg": by["dmg"], "by": m.blow(), "x": c["at"].x, "y": c["at"].y}, by["dmg"], c["at"])
	hits["cens:rolls"] = int(hits.get("cens:rolls", 0)) + 1
	hero.kick(8.0)
	if hero.fx != null:
		hero.fx.hold_for(0.05)
	knock(hero, hero.world - (f * 0.7 + side), 2.0)
	return true


## WHAT HAS TO BE IN THE PICTURE beside the hero (censor_anew_hall.gd _eye): he, whole. WHILE HE LEANS ON A COLOSSAL HEAD, bent down behind it, he and it; WHILE IT COMES AT THE HERO, it alone: so the eye goes
## nearer and nearer, and it is the greatest thing in the picture when it is there. Once it is past him, he again. `eye_room`: how much may be left at the picture's edges then.
func eye_box(m) -> Rect2:
	var own := Rect2(m.position + Vector2(-62, -164.0 - high * 2.0), Vector2(124, 176))
	if not Busts.here() or Busts.live.rolls == null:
		return Rect2(m.position + Vector2(-46, -112.0), Vector2(92, 120)) if act != null and int(act["i"]) == I_ROLLS and int(act["ph"]) == 1 else own
	var c: Dictionary = Busts.live.rolls
	var it := Rect2(Iso.to_screen(c["at"].x, c["at"].y) + Vector2(-44, -92), Vector2(88, 110))
	if int(c["ph"]) == 0:
		return it.merge(Rect2(m.position + Vector2(-46, -112.0), Vector2(92, 120)))
	if int(c["ph"]) == 1 and (m.mgr.hero.world - (c["at"] as Vector2)).dot(c["f"]) > -1.2:
		return it
	return own


func eye_room() -> Dictionary:
	if Busts.here() and Busts.live.rolls != null and int(Busts.live.rolls["ph"]) <= 1:
		return {"left": 44.0, "right": 44.0, "top": 40.0, "low": 44.0, "least": 0.66}
	return {}


# --- HE STEALS YOUR WORD ---

## (how fast he comes, so near; from which moment of his move `take` he goes on, when the brush is at the weapon, how long it drinks; the great stroke: from which moment of his `attack`, how broad, how long; so
## long after it the light runs home, and so long it takes)
const STEAL := {"goes": 17.0, "near": 3.0, "reach": 4.2, "from": 0.2, "wipe": 0.58, "drinks": 1.4, "winds": 0.2, "half": 0.86, "long": 13.0, "spent": 0.42, "home": 0.46}
func _steals(m, a: Dictionary, dt: float, hero) -> void:
	var was: float = act["s"]
	act["s"] += dt
	var s: float = act["s"]
	var off: float = m.world.distance_to(hero.world)
	match int(act["ph"]):
		0:
			# (at him, as quick as he can, wherever he is; to his side, not onto him)
			gt += dt * 2.4
			_pic(m, "walk", gt)
			var to: Vector2 = hero.world + (m.world - hero.world).normalized() * float(STEAL["near"])
			if off <= float(STEAL["near"]) + 0.1 or _dash(m, to, STEAL["goes"], dt) or s > 1.1:
				if off > float(STEAL["reach"]) + 1.5:
					act["t"] = a["long"]
					return
				act["ph"] = 1
				act["s"] = float(STEAL["from"])
				m.face = _toward(m, hero, 0.1)
				say(m, "censor_brush_up", 0.7, true)
		1:
			_pic(m, "take", s)
			if s < float(STEAL["wipe"]) - 0.1:
				m.face = m.face.rotated(clampf(m.face.angle_to(hero.world - m.world), -5.0 * dt, 5.0 * dt)).normalized()
			if was < float(STEAL["wipe"]) and s >= float(STEAL["wipe"]):
				# THE BRUSH GOES ACROSS HIS WEAPON
				hero.kick(2.0)
				if off > float(STEAL["reach"]) or absf(m.face.angle_to(hero.world - m.world)) > 0.9 or not finds(hero) or not _wiped(m, hero):
					say(m, "censor_brush", 0.9, true)
					act["missed"] = true
				else:
					_great()
			if act.has("missed") and s > 1.05:
				act["t"] = a["long"]
				return
			if s >= float(STEAL["drinks"]):
				act["ph"] = 2
				act["s"] = float(STEAL["winds"])
				var warn: float = 0.8 - float(STEAL["winds"])
				m.face = _toward(m, hero, 0.3)
				var o: Vector2 = m.world + m.face * float(STROKE["from"])
				var p := bar(m, o, m.face, float(STEAL["long"]), warn, float(a["dmg"]))
				p["w"] = float(STEAL["half"])
				p["lit"] = true
				act["bar"] = p
		2:
			# ONE GREAT STROKE OF IT, across the hall
			_pic(m, "attack", s)
			if was < 0.74 and s >= 0.74:
				say(m, "censor_brush", 1.0, true)
			if was < 0.8 and s >= 0.8:
				_cut(m, hero, 5.5)
				if held != null:
					held["glow"] = 0.0
					m.mgr.sfx.play({"fire": "fire", "frost": "frost", "lightning": "zap", "poison": "poison"}.get(str(held["el"]), "crit"), -2.0)
			if held != null and s >= 0.8 + float(STEAL["spent"]):
				# (spent: the light runs back)
				_loose(m, hero)
			if s >= 1.5:
				act["t"] = a["long"]


## Its light is off the weapon, and in his brush.
func _wiped(m, hero) -> bool:
	var q := Word.pick(hero, _last_move)
	if q.is_empty() or held != null or not hero.word_struck(int(q["skill"]), str(q["side"]), int(q["idx"]), 5.0):
		return false
	hits["cens:take"] = int(hits.get("cens:take", 0)) + 1
	m.mgr.used["censor_word"] = int(m.mgr.used.get("censor_word", 0)) + 1
	Dull.on(hero)
	stone(m, "cenb_wipe")
	var tip: Vector2 = Anew.brush(m)
	peril(m, "sculp:wiped", hero.world, {"dur": 0.5, "word": q["w"], "done": 1, "no": randi(), "sx": tip.x, "sy": tip.y})
	if not m.mgr.perils.list.any(func(p): return p.get("a1") == "cens:held" and p.get("src") == m):
		peril(m, "cens:held", m.world, {"dur": 1e18})
	held = {"w": q["w"], "el": Word.element(q["w"]), "n": 0, "glow": 0.0, "in": 0.26, "from": clock}
	return true


func caught(m, hero) -> bool:
	return _wiped(m, hero) if Busts.here() else super(m, hero)


## The light runs back from his brush to the weapon it came from.
func _loose(m, hero) -> void:
	if not Busts.here():
		super(m, hero)
		return
	var w: String = held["w"]
	held = null
	var tip: Vector2 = Anew.brush(m)
	peril(m, "sculp:home", m.world, {"dur": float(STEAL["home"]) + 0.2, "word": w, "done": 1, "no": randi(), "sx": tip.x, "sy": tip.y})
	if m.dead:
		hero.word_home()
	else:
		_late.append([clock + float(STEAL["home"]), hero.word_home, true])
		_late.append([clock + float(STEAL["home"]) - 0.05, m.mgr.sfx.play.bind("word", -1.0), true])


# --- SMALL HEADS FLY ---

## From behind what he can do it: {who: their busts, at: where he stands, g}; {}: none. (What he had broken already he swept up too, from where it lay: that was a handful of pebbles.)
func _roll_from(m, hero) -> Dictionary:
	if not Busts.here():
		return {}
	var best := {}
	var most := -INF
	var left := _whole_left()
	var keep: int = LEAVES if phase == 1 else (LEAVES2 if phase == 2 and not _raised else LEAVES3)
	var close: bool = clock - _elbow < AT_HIS_ELBOW and not _keeps_off
	var way_off: float = 3.8 if close else 6.0
	var dear: float = 0.8 if close else 0.22
	var go: float = 0.14 if close else 0.3
	for g in range(1, 5):
		if only_group > 0 and g != only_group:
			continue
		var W: Array = Busts.live.standing(g, Busts.WHOLE)
		# (some he leaves, for his second act)
		var n := mini(W.size(), int(ROLL["most"]))
		if _keeps_off:
			# (against one who keeps off he takes two of a group rather than none: it is his answer to that)
			n = mini(n, left - keep)
		if n < 2 or left - n < keep:
			continue
		var c := Vector2.ZERO
		for b in W:
			c += b["at"]
		c /= W.size()
		var at := _behind(m, hero, c)
		if at == Vector2.INF:
			continue
		# (nearer to him first; more heads; the hero not too near them and not too far)
		var k: float = n * 1.3 - at.distance_to(m.world) * go - absf(hero.world.distance_to(c) - way_off) * dear + randf() * 0.6
		if k > most:
			most = k
			W.sort_custom(func(x, y): return (x["at"] as Vector2).distance_squared_to(hero.world) < (y["at"] as Vector2).distance_squared_to(hero.world))
			best = {"who": W.slice(0, n), "at": at, "g": g}
	return best


## The place nearest to `at` where he can stand.
func _free_by(m, at: Vector2) -> Vector2:
	for r in 9:
		for i in 12:
			var q: Vector2 = at + Vector2.from_angle(TAU * i / 12.0) * 0.4 * r
			if on_ground(m, q.x, q.y) and m.mgr.clear(q.x, q.y, 0.5, false):
				return q
	return at


## How many whole ones the four groups on the floor still have.
func _whole_left() -> int:
	var n := 0
	for g in range(1, 5):
		n += Busts.live.standing(g, Busts.WHOLE).size()
	return n


## A place behind `c`, as the hero sees it, that he can stand on, a great one not at his elbow if it can be (his brush struck it each time he drew it back); INF, none.
func _behind(m, hero, c: Vector2) -> Vector2:
	var to: Vector2 = hero.world - c
	var d := to.length()
	if d < 2.4 or d > float(ROLL["far"]):
		return Vector2.INF
	var greats: Array = Busts.live.list.filter(func(b): return b["great"])
	for off in [2.7, 0.0]:
		for turn in [0.0, 24.0, -24.0, 48.0, -48.0]:
			for far in [1.0, 1.25]:
				var q: Vector2 = c - (to / d).rotated(deg_to_rad(turn)) * float(ROLL["behind"]) * far
				if on_ground(m, q.x, q.y) and m.mgr.clear(q.x, q.y, 0.42, false) and (off == 0.0 or greats.all(func(b): return (b["at"] as Vector2).distance_to(q) > off)):
					return q
	return Vector2.INF


func _heads_roll(m, a: Dictionary, dt: float, hero) -> void:
	var was: float = act["s"]
	act["s"] += dt
	var s: float = act["s"]
	var R: Dictionary = act["roll"]
	if R.is_empty():
		return
	if int(act["ph"]) == 0:
		# (he glides behind them, quick)
		gt += dt * 1.9
		_pic(m, "walk", gt)
		if _dash(m, R["at"], ROLL["goes"], dt) or s > 1.7:
			act["ph"] = 1
			act["s"] = 0.0
			R["lanes"] = []
			R["f"] = (hero.world - m.world).normalized()
			R["who"] = R["who"].filter(func(b): return int(b["is"]) == Busts.WHOLE)
			if R.has("bits"):
				R["who"] = R["bits"].filter(func(p): return Busts.live.lying.has(p))
			if R["who"].is_empty():
				# (all of them broken while he was on his way)
				act["t"] = a["long"]
		return
	if R["who"].is_empty():
		return
	# (he goes back with his brush, his mask on the hero; half a second before they fly it is fixed where they go)
	var off: float = m.world.distance_to(hero.world)
	if R["lanes"].is_empty() and s >= float(ROLL["hit"]) - clampf(float(ROLL["told"]) - maxf(0.0, off - 1.7) / flies(off), ROLL["aim"][0], ROLL["aim"][1]):
		R["who"] = R["who"].filter(func(b): return Busts.live.lying.has(b) if R.has("bits") else int(b["is"]) == Busts.WHOLE)
		if R["who"].is_empty():
			act["t"] = a["long"]
			return
		_aim_heads(m, R, hero)
	_pic(m, "sweep", s)
	m.face = R["f"]
	# (the sign: a crack over their faces; then the brush, fastest as it meets their necks)
	if int(act.get("cracked", 0)) < 1 and s > 0.2:
		act["cracked"] = 1
		Busts.live.heard("sign", m.world)
	if was < float(ROLL["hit"]) - 0.45 and s >= float(ROLL["hit"]) - 0.45:
		stone(m, "cenb_swing")
	if was < float(ROLL["hit"]) and s >= float(ROLL["hit"]):
		_let_go_heads(m, a, R, hero)
	if s >= float(ROLL["sweep"]):
		act["t"] = a["long"]


## Told now, a little before where he runs: each head's lane, the fan opened from the one that goes at him.
func _aim_heads(m, R: Dictionary, hero) -> void:
	var v := Vector2(float(a1.get("vx", 0.0)), float(a1.get("vy", 0.0)))
	var c := Vector2.ZERO
	for b in R["who"]:
		c += b["at"]
	c /= R["who"].size()
	# (as far before him as he runs till they are there)
	R["fast"] = flies(m.world.distance_to(hero.world))
	var secs: float = float(ROLL["hit"]) - float(act["s"]) + maxf(0.0, c.distance_to(hero.world) - 0.4) / float(R["fast"])
	var at: Vector2 = hero.world + v.limit_length(4.6) * minf(1.0, secs) * 0.9
	var f: Vector2 = (at - c).normalized()
	# (he is drawn from eight sides: turned again only when the hero has run round him meanwhile)
	if absf((R["f"] as Vector2).angle_to(at - m.world)) > 0.4:
		R["f"] = (at - m.world).normalized()
	# (side by side as they stand, so that no two lanes cross; the one that is nearest to the line at him goes at him)
	var side := f.orthogonal()
	R["who"].sort_custom(func(x, y): return (x["at"] as Vector2 - c).dot(side) < (y["at"] as Vector2 - c).dot(side))
	var n: int = R["who"].size()
	var run := v.dot(side)
	var mid: int = clampi(floori((n - 1) / 2.0) if run >= 0.0 else ceili((n - 1) / 2.0), 0, n - 1)
	R["lanes"] = []
	for i in n:
		var b: Dictionary = R["who"][i]
		# (the others beside it, so far apart where he is that he gets through between two: from near a wide fan, from far a narrow one)
		var own: Vector2 = (at + side * float(ROLL["gap"]) * (i - mid) - b["at"]).normalized()
		var o: Vector2 = b["at"] + own * 0.4
		var long := 0.0
		while long < minf(13.0, float(R["fast"]) * Busts.BOUNCED + 0.6) and is_open(m, o + own * long):
			long += 0.25
		# (as far as the first thing that stands in it, not of their own group)
		for q in Busts.live.along(o, own, long, 0.5):
			if int(q[1]["g"]) != int(R["g"]) and (float(q[0]) > 0.9 or R.has("bits")):
				long = minf(long, float(q[0]) - 0.1)
				break
		R["lanes"].append(peril(m, "sculp:lane", o, {"t": float(act["s"]) - float(ROLL["hit"]), "dur": 4.0, "a": maxf(1.2, long), "w": 0.42, "fast": R["fast"], "fx": own.x, "fy": own.y, "word": "", "no": randi(), "dmg": m._roll() * HARM * float(SCULPT_ACTS[I_HEADS]["dmg"]), "mv": "cens:heads"}))


func _let_go_heads(m, a: Dictionary, R: Dictionary, hero) -> void:
	_cut(m, hero, 6.5)
	Busts.live.heard("heads", m.world)
	if hero.fx != null:
		hero.fx.hold_for(0.06)
	var volley := {"struck": false}
	# (HIS BRUSH GOES ROUND before him in this: who has come too near is struck by the brush itself, and thrown; behind him he is safe)
	var to: Vector2 = hero.world - m.world
	if to.length() < float(ROLL["brush"]) and absf(rad_to_deg((R["f"] as Vector2).angle_to(to))) < float(ROLL["round"]) and not R["lanes"].is_empty() and finds(hero):
		volley["struck"] = true
		m.mgr.perils._hurt(R["lanes"][0], float(R["lanes"][0]["dmg"]) * 0.9, m.world)
		hits["cens:heads"] = int(hits.get("cens:heads", 0)) + 1
		hero.kick(6.0)
		knock(hero, m.world, 1.8)
	var past: Array = Busts.live.list.filter(func(b): return b["g"] == R["g"]).map(func(b): return b["i"])
	for i in R["who"].size():
		var b: Dictionary = R["who"][i]
		var lane: Dictionary = R["lanes"][i]
		if R.has("bits"):
			# (what he has broken already, swept up)
			if not Busts.live.lying.has(b):
				_lane_over(null, lane)
				continue
			var fp := Vector2(lane["fx"], lane["fy"])
			var h: Dictionary = Busts.live.take_up(b)
			Busts.live._splinters(b["at"], 0.1, fp, 4)
			h.merge({"v": fp * float(R["fast"]) * randf_range(0.98, 1.12), "vz": randf_range(2.6, 3.8), "bounces": 9, "springs": 0.4, "keeps": 0.88, "drag": 0.7, "ink": true, "past": [], "by": "head", "wait": 0.03 * i, "harm": _head_meets.bind(m, hero, lane, volley), "broke": _lane_over.bind(lane)})
			Busts.live.throw(h)
			continue
		b.erase("held")
		b["shake"] = 0.35
		var z: float = b["z"]
		var who: int = Busts.live.behead(b)
		if who < 0:
			_lane_over(null, lane)
			continue
		var f := Vector2(lane["fx"], lane["fy"])
		Busts.live._splinters(b["at"], z - 0.3, f, 6)
		Busts.live._dust(b["at"], f, 2)
		Busts.live.crown_off(who, b["at"], z + 0.3, f.rotated(randf_range(0.7, 1.2) * (1.0 if i % 2 else -1.0)))
		Busts.live.throw({"who": who, "at": (b["at"] as Vector2) + f * 0.12, "z": z, "v": f * float(R["fast"]) * randf_range(0.96, 1.06), "vz": randf_range(0.6, 1.5), "bounces": 2, "lasts": false, "springs": 0.46, "keeps": 0.9, "drag": 0.34, "ink": true,
			"past": past, "by": "head", "wait": 0.035 * i, "harm": _head_meets.bind(m, hero, lane, volley), "broke": _lane_over.bind(lane)})
	act["laid"] = []


## Its head is done, wherever that was: what was told beyond soaks in at once (censor_sculpture_marks.gd).
func _lane_over(_h, lane: Dictionary) -> void:
	if not lane.has("over"):
		lane["over"] = maxf(0.0, float(lane["t"]))
		lane["left"] = maxf(0.0, float(lane.get("front", 0.0)))
	lane["front"] = 1e3


## Whether the head `h` has met the hero.
func _head_meets(h: Dictionary, m, hero, lane: Dictionary, volley: Dictionary) -> bool:
	lane["front"] = ((h["at"] as Vector2) - Vector2(lane["x"], lane["y"])).dot(Vector2(lane["fx"], lane["fy"]))
	if not is_instance_valid(m) or m.dead or hero.world.distance_to(h["at"]) > (0.62 if h["big"] else 0.5) or float(h["z"]) > 1.5 or not finds(hero):
		return false
	if not volley["struck"]:
		volley["struck"] = true
		m.mgr.perils._hurt(lane, lane["dmg"], h["at"])
		hits["cens:heads"] = int(hits.get("cens:heads", 0)) + 1
		hero.kick(5.0)
		knock(hero, h["at"] - (h["v"] as Vector2).normalized(), 0.8)
	return true


# --- THE CROSS OF THE WHOLE FLOOR ---

## HE NEVER RIDES STRAIGHT UP OR DOWN THE PICTURE: so what the two lanes make is a slanted cross, struck through as his page has it, and never one that stands upright (a sign of a faith); nor does
## a lane stand there like a black pillar. (Less than this far, on the floor, from the way straight up the picture.)
const UPRIGHT := 24.0
static func upright(f: Vector2, by := UPRIGHT) -> bool:
	return absf(wrapf(f.angle() - PI / 4.0, -PI / 2.0, PI / 2.0)) < deg_to_rad(by)


## NOR DOES A STROKE OF HIS RUN SO, one that he strikes at somebody: seen from above and foreshortened it stood there black and as broad as long, a pillar with a flat top. Before it he moves aside, round the
## one he strikes at, no further than he must, to a place that is free.
const PILLAR := 18.0
func _fair(f: Vector2) -> bool:
	return not Busts.here() or not upright(f, PILLAR)


func _stands(m, at: Vector2, apart := 0.0, unseen := false) -> Vector2:
	var to: Vector2 = at - m.world
	var d := to.length()
	if not Busts.here() or d < 0.8:
		return m.world
	for deg in [0.0, 5.0, -5.0, 10.0, -10.0, 15.0, -15.0, 20.0, -20.0, 26.0, -26.0, 32.0, -32.0, 38.0, -38.0]:
		var f: Vector2 = (to / d).rotated(deg_to_rad(deg))
		if not (_fair(f.rotated(apart)) and _fair(f.rotated(-apart))):
			continue
		if deg == 0.0:
			return m.world
		var q := at - f * d
		var way: Vector2 = q - m.world
		if on_ground(m, q.x, q.y) and m.mgr.clear(q.x, q.y, 0.42, false) and (unseen or Busts.live.along(m.world, way.normalized(), way.length(), 0.4).is_empty()):
			return q
	return m.world


## A lane from wall to wall through where the hero is going to be, that no great one stands in: {o, f, a}. `from`: where he comes from; `not_along`: the way of the one before it.
func _lane_through(m, hero, from: Vector2, not_along: Vector2) -> Dictionary:
	var v := Vector2(float(a1.get("vx", 0.0)), float(a1.get("vy", 0.0)))
	var at: Vector2 = hero.world + v.limit_length(4.6) * 0.5
	var mid := Vector2(33.0, 31.5)
	if at.distance_to(mid) > 8.6:
		at = mid + (at - mid).normalized() * 8.6
	var best := {}
	var cost := INF
	var scarce: bool = Busts.here() and _whole_left() <= (LEAVES + 2 if phase == 1 else LEAVES2 + 2)
	for i in 24:
		var f := Vector2.from_angle(PI * i / 12.0)
		if upright(f):
			continue
		if not_along != Vector2.ZERO:
			var turn := absf(wrapf(f.angle_to(not_along), -PI / 2.0, PI / 2.0))
			if turn < deg_to_rad(52.0):
				continue
		# (where the lane comes in over the rim of his round floor, and goes out)
		var o := at - mid
		var b := o.dot(f)
		var c := o.length_squared() - float(RIDE["rim"]) * float(RIDE["rim"])
		var q := b * b - c
		if q <= 0.0:
			continue
		var u0 := -b - sqrt(q)
		var u1 := -b + sqrt(q)
		var s0 := at + f * u0
		var long := u1 - u0
		if long < 12.0 or not m.mgr.clear(s0.x, s0.y, 0.42, false):
			continue
		var n := 0
		var shut := false
		for w in Busts.live.along(s0, f, long, float(RIDE["half"])) if Busts.here() else []:
			if w[1]["great"]:
				shut = true
			n += 1
		if shut:
			continue
		var k: float = s0.distance_to(from) * (0.55 if not_along == Vector2.ZERO else 0.95) - long * 0.62 + (n * 2.5 if scarce else maxf(0.0, n - 2) * 1.6 - minf(2.0, n) * 0.5) + randf() * 1.2 + maxf(0.0, 4.0 + u0) * 1.5
		if k < cost:
			cost = k
			best = {"o": s0, "f": f, "a": long}
	return best


func _riding(m, a: Dictionary, dt: float, hero) -> void:
	act["s"] += dt
	var s: float = act["s"]
	var was := s - dt
	var L: Dictionary = act["lane"]
	if L.is_empty():
		act["t"] = a["long"]
		return
	var second: bool = int(act["n"]) == 1
	match int(act["ph"]):
		0:
			gt += dt * 2.0
			_pic(m, "walk", gt)
			if _dash(m, L["o"], float(RIDE["goes"]) * (1.25 if second else 1.0), dt) or s > 2.0:
				act["ph"] = 1
				act["s"] = 0.0
				m.world = L["o"]
				# (aimed once more, now that he is there: the lane turned a little to where the hero runs to)
				var at := _ahead(m)
				if at == Vector2.INF:
					at = hero.world
				var turn := clampf((L["f"] as Vector2).angle_to(at - m.world), -0.3, 0.3)
				var f: Vector2 = (L["f"] as Vector2).rotated(turn)
				if upright(f):
					f = L["f"]
				var long := 0.0
				while long < float(L["a"]) + 1.0 and is_open(m, m.world + f * (long + 0.5)):
					long += 0.2
				for w in Busts.live.along(m.world, f, long, float(RIDE["half"])) if Busts.here() else []:
					if w[1]["great"]:
						long = float(w[0]) - 1.1
						break
				L["f"] = f
				L["a"] = maxf(6.0, long)
				var rate: float = RIDE["again" if second else "first"]
				act["warn"] = float(RIDE["warn"]) / rate
				act["k"] = rate
				L["p"] = peril(m, "sculp:ride", m.world + f * 0.3, {"t": -float(act["warn"]), "dur": 9.0, "a": float(L["a"]), "w": float(RIDE["half"]), "fx": f.x, "fy": f.y, "word": held["w"] if held != null else "", "el": held["el"] if held != null else "", "no": randi(),
					"dmg": m._roll() * HARM * float(a["dmg"]), "mv": "cens:cross", "front": 0.0})
				L["those"] = (Busts.live.along(m.world, f, float(L["a"]), float(RIDE["half"])) if Busts.here() else []).filter(func(w): return not w[1]["great"])
		1:
			m.face = L["f"]
			_pic(m, "brace", minf(1.18, s * float(act["k"])))
			var hit: float = float(RIDE["hit"]) / float(act["k"])
			if was < hit - 0.2 and s >= hit - 0.2:
				say(m, "censor_brush", 0.9, true)
			if was < hit and s >= hit:
				# (the brush goes into the stone)
				hero.kick(4.0)
				stone(m, "cenb_drive")
				if Busts.here():
					Busts.live._splinters(m.world + L["f"] * 0.9, 0.05, L["f"], 7)
			if s >= float(act["warn"]):
				act["ph"] = 2
				act["s"] = 0.0
				act["on"] = 0.0
				if held != null:
					held["glow"] = GLOWS
				stone(m, "cenb_ride")
				if m.mgr.sfx.last_player != null:
					# (as long as he rides)
					m.mgr.sfx.last_player.pitch_scale = clampf(0.92 / (float(L["a"]) / float(RIDE["fast"]) + 0.12), 0.85, 1.15)
				hero.kick(5.0)
				_great()
		2:
			var go: float = float(RIDE["fast"]) * smoothstep(-0.05, 0.13, s)
			act["on"] = minf(float(L["a"]), float(act["on"]) + go * dt)
			var p: Dictionary = L["p"]
			p["front"] = act["on"]
			m.world = Vector2(p["x"], p["y"]) + (L["f"] as Vector2) * maxf(0.0, float(act["on"]) - 0.35)
			m.face = L["f"]
			gt += dt
			_pic(m, "ride", gt)
			while not L["those"].is_empty() and float(act["on"]) >= float(L["those"][0][0]) - 0.1:
				_breaks(L["those"].pop_front()[1], L["f"], 1.25, "cens:cross")
			if float(act["on"]) >= float(L["a"]) - 0.01:
				act["ph"] = 3
				act["s"] = 0.0
				p["over"] = p["t"]
				hero.kick(3.0)
				# (the wake comes down behind him)
				later(0.3, stone.bind(m, "cenb_wake"))
		3:
			# (he stands, the brush still down, while the wake falls behind him)
			_pic(m, "brace", 1.0 + minf(0.18, s))
			if s < float(RIDE["stays"]) * (1.0 if not second else 2.0):
				return
			if second or not hero.alive:
				act["t"] = a["long"]
				return
			act["n"] = 1
			act["ph"] = 0
			act["s"] = 0.0
			act["lane"] = _lane_through(m, hero, m.world, L["f"])


## The lane has fallen: from now on it is a stroke of his like the others (censor_sculpture_marks.gd).
func lies(m, p: Dictionary) -> void:
	var q := peril(m, "cens:stroke", Vector2(p["x"], p["y"]), {"t": 0.0, "dur": float(RIDE["lies"]), "dmg": 0.0, "tick": m._roll() * HARM * float(STROKE["tickDmg"]), "a": p["a"], "w": p["w"], "fx": p["fx"], "fy": p["fy"], "mv": "cens:cross", "word": p["word"], "el": p["el"], "no": p["no"],
		"twin": {"struck": true}, "busts": [], "calm": true})
	q["by"] = p["by"]


# --- HE GIVES THEM BODIES ---

func _bodies(m) -> Array:
	return m.mgr.list.filter(func(b): return is_instance_valid(b) and b.h2 != null and b.h2.get_script() == Bodies and not b.dead)


## Which busts give their heads: two, in his third act three, out of two groups about four and a half tiles from the hero (not at his feet, not at the hall's other end), on two sides of him: so they come at him at once,
## and not one after the other; none that the day lies on, or a look: there no ink stands. [which of his two flings, the bust]
const MANY := [2, 2, 3]
func _to_raise(m, hero) -> Array:
	if not Busts.here():
		return []
	var H: Vector2 = hero.world
	var G: Array = []
	var most: int = MANY[phase - 1]
	var wet := func(b) -> bool: return not light.lit(b["at"], 0.3) and not preload("res://scripts/act2/censor_fight_marks.gd").day_at(m.mgr.perils, b["at"])
	for g in range(1, 5):
		# (who is awake keeps his head: his look was gone from one moment to the next, and the light came back out of nothing)
		if light.open_at(g - 1) != null:
			continue
		var W: Array = Busts.live.standing(g, Busts.WHOLE).filter(wet)
		var d: float = Busts.live.middle(g).distance_to(H)
		if not W.is_empty() and d > 2.0:
			G.append([absf(d - 4.5) + (4.0 if d > 8.5 else 0.0) - 0.8 * mini(2, W.size()), W, d])
	G.sort_custom(func(x, y): return float(x[0]) < float(y[0]))
	var out: Array = []
	for i in mini(2, G.size()):
		var W: Array = G[i][1]
		if float(G[i][2]) > 8.5 and out.size() + Busts.live.fallen().size() >= most:
			continue
		W.sort_custom(func(x, y): return (x["at"] as Vector2).distance_squared_to(H) < (y["at"] as Vector2).distance_squared_to(H))
		for b in W.slice(0, mini(2, most) if out.is_empty() else maxi(0, most - out.size())):
			out.append([0 if out.is_empty() or i == 0 else 1, b])
	# (too few of them whole: the ink gathers up what lies broken, and holds it together; each on another side of him than those before)
	# (none for a while: then further off too, and nearer to him)
	var long: bool = clock - _fell > _till_more + 1.2
	var F: Array = Busts.live.fallen().filter(func(q): return (q["at"] as Vector2).distance_to(H) > (1.7 if long else 2.4) and (q["at"] as Vector2).distance_to(H) < (13.0 if long else 8.0) and wet.call(q) and m.mgr.clear(q["at"].x, q["at"].y, 0.34, false))
	while out.size() < most and not F.is_empty():
		var best = null
		var top := -INF
		for q in F:
			var to: Vector2 = q["at"] - H
			# (no two with one face, and not out of one heap)
			if out.any(func(o): return int(o[1]["who"]) == int(q["who"]) or (o[1]["at"] as Vector2).distance_to(q["at"]) < 1.1):
				continue
			var apart := PI
			for o in out:
				apart = minf(apart, absf(to.angle_to((o[1]["at"] as Vector2) - H)))
			var k: float = minf(apart, 1.8) * 2.0 - absf(to.length() - 4.5) * 0.7
			if k > top:
				top = k
				best = q
		if best == null:
			break
		F.erase(best)
		out.append([0 if out.is_empty() else 1, {"g": -1, "who": best["who"], "at": best["at"], "z": 0.1, "h": 0.0, "k": 0.0, "is": Busts.WHOLE, "lies": true}])
	return out.slice(0, most)


## WHERE HE STANDS TO DO IT: over them, a brush's length from the first, behind it or beside it as we see it (he is twice as high as they are), and never between it and the hero: there they come out. (so fast he is
## there, so near, and never on his way for longer)
const OVER := {"fast": 14.0, "near": 1.95, "most": 0.85}
func _over(m, at: Vector2, hero) -> Vector2:
	var best: Vector2 = m.world
	var cost := INF
	var on: Vector2 = (hero.world - at).normalized()
	for i in 16:
		for far in [1.0, 1.22]:
			var way := Vector2.from_angle(TAU * i / 16.0)
			var q: Vector2 = at + way * float(OVER["near"]) * far
			if not on_ground(m, q.x, q.y) or not m.mgr.clear(q.x, q.y, 0.42, false):
				continue
			var c: float = 0.22 * q.distance_to(m.world) + 2.6 * maxf(0.0, way.dot(on) + 0.1) + 1.7 * maxf(0.0, way.dot(Vector2(0.7071, 0.7071)))
			if c < cost:
				cost = c
				best = q
	return best


func _giving(m, _a: Dictionary, t0: float, t1: float, hero) -> void:
	if not act.has("those"):
		act["those"] = _to_raise(m, hero)
		if act["those"].is_empty():
			act["t"] = float(SCULPT_ACTS[I_BODIES]["long"])
			return
		act["go"] = _over(m, act["those"][0][1]["at"], hero)
		act["s"] = 0.0
	if act.has("go"):
		# (he is over it in a moment, his mask on it)
		var dt := t1 - t0
		act["s"] += dt
		act["t"] = 0.0
		gt += dt * 2.0
		_pic(m, "walk", gt)
		if not _dash(m, act["go"], float(OVER["fast"]), dt) and float(act["s"]) < float(OVER["most"]):
			return
		act.erase("go")
		m._set_list("fling", true)
		m.face = (act["those"][0][1]["at"] as Vector2 - m.world).normalized()
		say(m, "censor_brush_up", 0.8, true)
		return
	for i in 2:
		var at: float = [0.38, 0.82][i]
		var W: Array = act["those"].filter(func(q): return int(q[0]) == i).map(func(q): return q[1])
		if W.is_empty():
			continue
		if crossed(t0, t1, at - 0.3):
			act["to"] = (W[0]["at"] as Vector2 - m.world).normalized()
		if crossed(t0, t1, at):
			hero.kick(2.0)
			_great()
			later(0.2, stone.bind(m, "cenb_splash"))
			_rising = clock + 1.6
			var tip: Vector2 = Anew.brush(m)
			var all: Array = (Busts.live.standing(int(W[0]["g"]), Busts.LESS) if int(W[0]["g"]) >= 0 else []) + W.filter(func(b): return b.has("lies"))
			peril(m, "sculp:flung", m.world, {"dur": 0.5, "done": 1, "sx": tip.x, "sy": tip.y, "to": all.map(func(b): return Vector3(b["at"].x, b["at"].y, b["z"])), "no": randi()})
			for b in all:
				b["ink_in"] = 0.7
				later(0.2, _inks.bind(b))
			for n in W.size():
				later(0.62 + 0.24 * n, _stands_up.bind(m, W[n], i * 2 + n))
	if act != null and act.has("to"):
		m.face = m.face.rotated(clampf(m.face.angle_to(act["to"]), -0.35, 0.35)).normalized()


func _inks(b: Dictionary) -> void:
	b["ink_to"] = 1.0


func _stands_up(m, b: Dictionary, n: int) -> void:
	if not is_instance_valid(m) or m.dead or not Busts.here() or int(b["is"]) != Busts.WHOLE:
		return
	var hero = m.mgr.hero
	var f: Vector2 = (hero.world - b["at"]).normalized()
	var at := Vector2.INF
	for turn in [0.0, 40.0, -40.0, 80.0, -80.0, 130.0, -130.0, 180.0]:
		var q: Vector2 = b["at"] + f.rotated(deg_to_rad(turn)) * 0.72
		if at == Vector2.INF and m.mgr.clear(q.x, q.y, 0.3, false):
			at = q
	if at == Vector2.INF:
		at = b["at"] + f * 0.8
	var from := Vector3(b["at"].x, b["at"].y, float(b["h"]) + 0.86 * float(b["k"]))
	var who: int = int(b["who"])
	if b.has("lies"):
		at = b["at"]
		Busts.live.gather(who, at)
	else:
		who = Busts.live.behead(b)
	if who < 0:
		return
	peril(m, "sculp:puddle", at, {"dur": 2.4, "a": 0.62, "no": randi(), "done": 1})
	stone(m, "cenb_rise")
	# (he needs a second and more for it: so the next stand up six to eight seconds after the last was broken)
	_till_more = randf_range(4.6, 5.5)
	# (the checks: how many at once)
	if tale["rose"].is_empty() or clock - float(tale["rose"][-1][0]) > 3.0:
		tale["rose"].append([snappedf(clock, 0.1), 1])
	else:
		tale["rose"][-1][1] += 1
	Bodies.raise_one(m, at, who, from, TAU * n / 3.0 + 0.6)


func may_hold() -> bool:
	return clock - _held_was > HOLD_AGAIN


## One of them has him by the leg: his stroke is on its way to that spot.
func held_at(hero, _body) -> void:
	_held_was = clock
	var m = _me2
	hero.kick(2.0)
	stone(m, "cenb_grab")
	if act == null:
		next = 0
		rest = 0.0
		return
	if int(act["i"]) == I_OUT and int(act["ph"]) == 1:
		act["held"] = hero.world


func _going_out(m, a: Dictionary, dt: float, hero) -> void:
	if act.has("held") and int(act["ph"]) == 1:
		# (out of the dark, from where he is now or from nearer, unseen: just so late that who tears himself loose is away)
		var h: Vector2 = act["held"]
		act.erase("held")
		var off: float = m.world.distance_to(h)
		if off > 5.6 or off < 2.0:
			m.world = _other_side(m, hero)
		m.face = (h - m.world).normalized()
		act["ph"] = 2
		act["s"] = 0.0
		act["warn"] = 1.22
		bar(m, m.world + m.face * float(STROKE["from"]), m.face, minf(LONGER, m.world.distance_to(h) + 1.6), float(act["warn"]), float(a["dmg"]))
		return
	super(m, a, dt, hero)
