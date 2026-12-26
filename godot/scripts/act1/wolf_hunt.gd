## THE MIST WOLF HUNTS: his fight on his frozen lake (snow/wolf_lake.gd WOLF_ICE, off), in place of act1/wolf_fight.gd's, which is of his glade. THE WOLF IS SEEN, whole, on his feet:
## the mist lies low (snow/wolf_mist.gd) and is where he goes, not what he is. Each thing he does can be said in three words.
##   HE CIRCLES (`hunt`): low, his eyes on the hero, always on a curve round him and never at him; whoever comes near him he gives way to at a run. He never stands and waits.
##   THE POUNCE (`crouch`, `pounce`): he sinks on his haunches, his hind feet tread, 0.7 s; three to four tiles through the air, jaws first. He has him; or he cannot stop: THE SKID
##     (`skid`), a second and a half on four spread paws, two tiles on, his hindquarters swinging round: the opening. To the left, to the right, all the way round, or with his
##     shoulder against ice or stone that stands in his way; never the same twice running.
##   THE RUN-BY (`runby`): a wide curve round him at full run, in, and a forepaw through him as he goes past; twice, in his second half three times, each from another side. Struck
##     in the ribs as he cuts in, he loses his feet.
##   INTO THE MIST (`into`, `bank`): he trots into a bank and does not come out; the bank comes; two eyes low in it; he bursts out of its front. A second and a half at most.
##   THE RING OF EYES (`backs`, `ring`): he backs off from the hero, head low; the mist creeps in from all sides and closes round them, the dark behind it; he goes into it backward: it closes over
##     his legs, takes him from the tail on, his eyes last. Then six pairs of eyes walk round the hero in it. One pair blinks and breathes; there his back goes through the mist like a fin. A blow there, and he crashes out on his side
##     (`fall`), the one time he lies; else he leaps out of that very place. Where he breaks out the mist is torn open; the rest is drawn away over the ice, and the light comes back with it.
##   THE HOWL (`up`, `cry`, `down`): on the plates before the frozen fall. It goes through the ice; the fall breaks, and comes down on the lake, piece after piece, each with its shadow
##     before it, and stands there a while (snow/wolf_ice.gd). He comes down over them, from block to block; what the hero stands behind he smashes.
##   BY THE LEG (`haul`), from half his life: his jaws shut round an ankle; he drags the hero backward in a curve; two blows on the muzzle or a swipe free him.
##   HIS END: snow/wolf_end.gd.
## Drawn by src/art/mist_wolf_hunt.ts (figure mistwolf_hunt); what each move is there in seconds is said here again.
extends "res://scripts/act1/f9_boss.gd"

const WolfAnew := preload("res://scripts/act1/mistwolf_anew.gd")
const Ground := preload("res://scripts/act1/wolf_ground.gd")
const Eyes := preload("res://scripts/snow/wolf_eyes.gd")

## His life, times what his floor gives him (and who_comes.gd's, for each hero).
const LIFE := 0.74


## (his row in who_comes.gd: here he lasts otherwise than in his glade)
func life_row() -> String:
	return "wolf_lake"


const BITE := 0.9
## (the pictures': src/art/mist_wolf_hunt.ts) A round of each pace: seconds, and tiles it covers.
const STALK := {"secs": 0.86, "tiles": 1.75, "n": 16}
const RUN := {"secs": 0.46, "tiles": 3.7, "n": 12}
## His paces, tiles a second; how far off the hero he keeps, how long he goes round before he strikes.
const PACE := {"stalk": 2.35, "lope": 5.6, "run": 8.2}
const HUNT := {"near": 3.7, "far": 5.2, "least": 0.6, "most": 1.1, "give": 2.7}
## THE POUNCE: he sinks so long; is so long in the air, his jaws shut then; so far at least and at most; how far round where they shut they reach; how high he goes (game px).
const POUNCE := {"sinks": 0.7, "flies": 0.34, "off": 0.05, "least": 2.7, "most": 4.3, "reach": 1.12, "high": 20.0, "aims": 0.14, "lead": 0.10}
## THE SKID: how long in all, how long he slides, how far; from when he can turn on one again.
const SKID := {"long": 1.5, "slides": 0.62, "far": 2.0, "hits": 0.24}
## THE RUN-BY: how far off his curve is; how near he goes by; his paw through him so long after it goes up, and how far it reaches; from how near on he no longer turns; so far ahead of
## him the hero is as the paw comes down; how near one must be to have him in the ribs.
const BY := {"off": 5.0, "near": 1.25, "hits": 0.215, "long": 0.46, "reach": 1.45, "blow": 0.55, "arc": 1.5, "sets": 4.6, "ahead": 0.75, "ribs": 2.7}
## INTO THE MIST: how long he takes to be gone; how fast the bank comes; from how far off he bursts out; how long at most from the last hair to the leap.
const MIST := {"goes": 0.42, "pace": 5.4, "from": 3.3, "least": 0.75, "most": 1.3}
## THE FOG COMES AND GOES: for so long; how far he backs off, a tile more or less; when it closes over his legs; from when to when it takes him, from his tail on; till when his eyes burn in it alone
## (the ring's own time); how much shorter his walk before it is.
const FOG := {"comes": 1.4, "goes": 1.4, "off": 1.35, "legs": 0.60, "takes": 0.52, "taken": 1.34, "shut": 1.02, "saves": 0.55}
## (his walk, and backward the same: src/art/mist_wolf_hunt.ts)
const WALK := {"n": 22, "tiles": 1.7}
## THE RING: how far off; he is gone in it from `shut` on (`backs` before it takes that long and more); the eyes from then, each so long after the other; when the true one shows itself, when his back
## goes through; when he leaps.
const RING := {"r": 3.05, "shut": 0.85, "eyes": 1.05, "each": 0.076, "tells": 1.45, "fin": 2.28, "sinks": 2.95, "leaps": 3.85, "round": 0.42, "near": 0.85, "tall": 1.15, "rise": 13.0, "line": 25.0}
const FALL := {"lies": 0.2, "up": 1.3, "long": 1.8, "thrown": 1.5, "off": 2.3}
## How he lies there (dots from where he is, his head to the left; the other way turned over), and how much each counts to be seen: his face, his muzzle, his breast, his belly, his haunch, his paws.
const LAID := [[Vector2(-102, -2), 1.6], [Vector2(-126, 16), 1.2], [Vector2(-52, -26), 0.6], [Vector2(0, -34), 0.4], [Vector2(56, -48), 0.3], [Vector2(20, 48), 0.3]]
## THE HOWL: up on the plates; when he cries, how long in all; the ice from then: how many pieces, the first so long after his cry begins, each so long after the other.
const CRY := {"from": 0.75, "long": 3.1, "breaks": 1.75, "each": 0.42, "many": 5}
const BOUND := {"long": 0.5, "off": 0.1, "down": 0.42}
## BY THE LEG: the bite of it, how quickly he is back off him, its pace, how long at most, how many blows free him.
const LEG := {"bite": 0.3, "yank": 0.18, "from": 1.6, "to": 4.4, "long": 1.9, "blows": 2, "off": 2.45, "blow": 0.6}

var ph := "hunt"
var pt := 0.0
var lasts := 1.0
## Which way round him he goes: 1, the hero on his left, -1 on his right.
var turn := 1.0
var ground = null
var ice = null
var hit_new := false
var quarter := 4
var plan: Array = ["pounce", "runby", "mist", "pounce", "ring", "runby", "howl"]
var now := "hunt"
var big_was := ""
## (a strike's: from where to where; whether it struck)
var from := Vector2.ZERO
var at_him := Vector2.ZERO
var bit := false
## The skid he does now, and those he has done, newest first.
var skid := ""
var skids: Array = []
var _way := Vector2.ZERO
var _paws := {}
var _foot := 0.0
## (the run-by) How many times he still goes by; where on his curve he is; is his paw up.
var left := 0
var _phase := ""
var _in_for := 0.0
var _set_in := false
var _arc := 0.0
var _side := 1.0
## The bank he is in, or goes to.
var bank = null
var _gone := 0.0
## The ring: its middle, the pairs of eyes in it, which of them he is, where he is on it (an angle).
var mid := Vector2.ZERO
var eyes: Array = []
var it_is := 0
var _ang := 0.0
var _fin := 0.0
var _late := 0.0
## (how often each was done, and how often it struck: the checks')
var tally := {"pounce": [0, 0], "runby": [0, 0], "mist": [0, 0], "ring": [0, 0], "found": [0, 0], "howl": [0, 0], "ice": [0, 0], "over": [0, 0], "after": [0, 0], "blocks": [0, 0], "leg": [0, 0], "freed": [0, 0], "ribs": [0, 0], "lost": [0, 0]}
## (seconds: whole, hidden, his back only, lying, skidding, in openings of all kinds: written under the film)
var secs := {"all": 0.0, "seen": 0.0, "hidden": 0.0, "part": 0.0, "lies": 0.0, "skids": 0.0, "open": 0.0, "most_hidden": 0.0, "barred": 0.0}
var _hid_for := 0.0
var _hero_was := Vector2.ZERO
var _hero_v := Vector2.ZERO
var broke := 0
var second := false


func gait() -> Dictionary:
	return {"pace": 2.4, "cycle": 0.625, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.6, "trueBack": true}


func flash_k(_m) -> float:
	return 0.0


# --- his voice, and what of him is heard (docs/audit/2026-12-24/sounds/wolf/HOW.md, 2026-12-25/sounds/wolf_ice/HOW.md: each made for its moment, at 0 dB) ---

func own_voice(m, what := "") -> bool:
	if what == "death":
		m.get_tree().create_timer(0.15).timeout.connect(func() -> void: if is_instance_valid(m): m.mgr.sfx.play("wolfn_death", -4.0))
	return true


## `left`: only the last `left` seconds of its `long` are heard, so that it ends where the blow falls.
func hear(m, name: String, db := 0.0, long := 0.0, left_ := 0.0) -> void:
	m.mgr.sfx.play("wolfn_" + name, db)
	var p = m.mgr.sfx.last_player
	if left_ > 0.0 and long > left_ and p != null and p.playing:
		p.seek(long - left_)


var _cried := -99.0


func struck_voice(m) -> void:
	hit_new = true
	var left_ := ceili(4.0 * m.life / m.max_life)
	if left_ < quarter:
		quarter = left_
		if m.mgr.sfx._clock - _cried > 6.0:
			_cried = m.mgr.sfx._clock
			hear(m, "hurt")


# --- where he can be struck, and how he is drawn ---

func gone() -> bool:
	return ph == "bank" or ph == "ring" and _fin <= 0.0 or ph == "backs" and pt >= float(FOG["taken"])


func reachable(_m) -> bool:
	return not gone() and not (ph == "into" and _gone > 0.8)


## (his shadow goes with him: shadows.gd)
func shadowless(_m) -> bool:
	return gone() or ph == "into" and _gone > 0.5 or ph == "backs" and _backed > 0.35


func unaimed(_m) -> bool:
	return gone() or ph == "ring"


func seen_by(m) -> bool:
	return ground != null and is_instance_valid(ground) and m.mgr.hero.world.distance_to(ground.home) < 16.0


## (nor is he pushed off the one he has by the leg)
func aloft(_m) -> bool:
	return ph in ["pounce", "bank", "backs", "ring", "up", "cry", "down", "haul"]


## (in his end: how high he still is: snow/wolf_end.gd)
var fallen := 0.0
var ending = null


func lift(m) -> float:
	return fallen if m.dead else lift_alive(m)


func lift_alive(_m) -> float:
	match ph:
		"pounce":
			return float(POUNCE["high"]) * sin(PI * clampf((pt - 0.03) / (float(POUNCE["flies"]) - 0.03), 0.0, 1.0))
		"up", "down":
			return _bound_high()
		"cry":
			return _ledge
		"ring":
			# (his back through the mist, like a fin: all of him that is below it is not drawn, `cut`)
			return lerpf(-56.0, -31.0, _fin)
	return 0.0


func over(_m) -> float:
	return 0.0


func to(next: String, secs_ := 0.0) -> void:
	ph = next
	pt = 0.0
	lasts = secs_


func shown(m) -> Dictionary:
	return held if m.dead else shown_alive(m)


func shown_alive(m) -> Dictionary:
	if m.frozen_t > 0.0:
		return {}
	match ph:
		"hunt":
			return _pace_picture()
		"crouch":
			return {"list": "crouch", "i": floori(pt * 20.0)}
		"pounce":
			return {"list": "pounce", "i": floori(pt * 30.0)}
		"skid":
			return {"list": skid, "i": floori(pt * 20.0)}
		"runby":
			return {"list": "slashL" if _side > 0.0 else "slashR", "i": floori(_arc * 30.0)} if _phase == "slash" else _run_picture(turn if _phase == "round" else _side)
		"into":
			return _run_picture(0.0)
		"bank":
			return {"hide": true}
		"backs":
			# (one paw behind the other)
			if gone():
				return {"hide": true}
			var s: String = m.art.EIGHT_ORDER[m.art.eight_side(m.face.x, m.face.y)]
			return {"list": "walk", "i": posmod(-floori(gt * float(WALK["n"])), int(WALK["n"]))} if s in ["toward", "front", "frontL"] else {"list": "stalkL" if turn > 0.0 else "stalkR", "i": posmod(-floori(gt * 16.0), 16)}
		"ring":
			return {"list": "stalkL" if turn > 0.0 else "stalkR", "i": posmod(floori(gt * 16.0), 16)} if _fin > 0.02 else {"hide": true}
		"fall":
			return {"list": "fall", "i": floori(pt * 20.0)}
		"up", "down":
			return {"list": "bound", "i": clampi(floori(_leap_u * float(BOUND["long"]) * 30.0), 0, 14)}
		"cry":
			return {"list": "cry", "i": mini(floori(pt * 20.0), 62)}
		"haul":
			return {"list": "haul", "i": posmod(floori(gt * 20.0), 16)}
		"run":
			return _run_picture(0.0)
		"held":
			return held
	return {}


## (the checks': held in one of his pictures)
var held := {}


var _fast := false
## (how long he has been running to come near enough to leap)
var _far_for := 0.0
## (and how long, to turn his face to us before he leaps)
var _back_for := 0.0


func _pace_picture() -> Dictionary:
	if _fast:
		return _run_picture(turn)
	return {"list": "stalkL" if turn > 0.0 else "stalkR", "i": posmod(floori(gt * 16.0), 16)}


func _run_picture(way: float) -> Dictionary:
	return {"list": "runL" if way > 0.0 else "runR" if way < 0.0 else "run", "i": posmod(floori(gt * 12.0), 12)}


func spawned(_m) -> void:
	to("hunt", 0.8)


func died(m) -> void:
	var pic := shown_alive(m)
	var up_: float = lift_alive(m)
	_let_go(m, m.mgr.hero)
	_shut()
	m.z_index = 0
	if ground == null:
		return
	# (struck down in the mist he bursts out of it, whole: nothing of him is mist any more)
	if ph in ["backs", "ring", "into", "bank"] and ice != null:
		ice.burst(m.world, m.face)
	if ph in ["backs", "ring"]:
		ground.goes(m.world, m.face, float(FOG["goes"]))
	else:
		ground.let_go()
	if m._sprite != null and m._sprite.material is ShaderMaterial and m._sprite.material.has_meta("clips"):
		m._sprite.material.set_shader_parameter("line", 1e9)
		m._sprite.material.set_shader_parameter("into", Vector3(1.0, 0.0, 0.0))
	ground.holds = null
	ground.lake.day(m.position, float(FOG["goes"]))
	var e = load("res://scripts/snow/wolf_end.gd").new()
	e.m = m
	e.ground = ground
	e.hero = m.mgr.hero
	e.was = {"ph": ph if not ph in ["backs", "ring", "bank"] else "hunt", "pt": pt, "list": pic.get("list", "heave"), "i": pic.get("i", 0), "lift": up_, "way": _way if ph == "skid" else m.face}
	held = {"list": e.was["list"], "i": e.was["i"]}
	fallen = up_
	ending = e
	ground.add_child(e)


## How long all is held for his end (anew.gd quiet).
func quiet() -> float:
	return 6.2


## Which way he looks once a picture that turns him is over: as its last one has him.
func faced_after(m, list: String, f: Vector2) -> Vector2:
	if list == "fall":
		var s: String = m.art.EIGHT_ORDER[m.art.eight_side(f.x, f.y)]
		return f.rotated(-PI / 4.0 if s in ["frontL", "backL", "sideL", "toward"] else PI / 4.0).normalized()
	return f.rotated(float({"skidL": -PI / 2.0, "slamL": -PI / 2.0, "skidR": PI / 2.0, "slamR": PI / 2.0, "round": PI}.get(list, 0.0))).normalized()


## On along `way`, so far, if nothing bars it.
func _go_on(m, way: Vector2, far: float) -> void:
	if ok(m, m.world + way * far, 0.45):
		m.world += way * far
		m._place()


func broken(_m, _a: Dictionary, _hero) -> void:
	pass


func _fog(m):
	if ground == null or not is_instance_valid(ground):
		ground = Ground.of(m)
		if ground != null:
			ice = ground.lake.ice
			# (whom he covers is seen through him)
			var b = load("res://scripts/snow/wolf_behind.gd").new()
			b.hero = m.mgr.hero
			b.m = m
			b.ice = ice
			ground.lake.stands.add_child(b)
	return ground


func fog_at(_p: Vector2) -> float:
	return 1.0


## (mistwolf_anew.gd hold, while the hero is near) What he may show next, asked for off the game's thread: his paces from the side he is seen from and those beside it; his crouch
## and his leap toward the hero; the skids from the side he flies to.
func holds(m) -> void:
	_fog(m)
	m.set_meta("own_ring", true)
	var side := func(f: Vector2) -> int: return m.art.side_of(f.x, f.y)[0]
	var h: Vector2 = m.mgr.hero.world - m.world
	for a in [0.0, 0.785, -0.785]:
		var s: int = side.call(m.face.rotated(a))
		for l in (["stalkL", "runL"] if turn > 0.0 else ["stalkR", "runR"]):
			m.art.want(l, s)
	if ph == "backs" or now == "turns" or not plan.is_empty() and plan[0] == "ring":
		for a in [0.0, 0.785, -0.785]:
			m.art.want("walk", side.call(h.rotated(a)))
	if ph in ["hunt", "crouch", "runby", "into", "bank", "backs", "ring", "down"]:
		for l in ["crouch", "pounce"]:
			m.art.want(l, side.call(h))
	if ph in ["crouch", "pounce", "bank"]:
		var s: int = side.call(h if ph != "pounce" else m.face)
		for l in _skids_for(m, h if ph != "pounce" else m.face):
			m.art.want(l, s)
	if ph == "runby":
		for a in [0.0, 0.785, -0.785]:
			m.art.want("slashL" if _side > 0.0 else "slashR", side.call(m.face.rotated(a)))
	if ph == "ring":
		for f in [Vector2(1, -1), Vector2(-1, 1)]:
			m.art.want("fall", side.call(f))
	if now == "howl" or not plan.is_empty() and plan[0] == "howl":
		for f in [Vector2(1, 0), Vector2(0, 1)]:
			m.art.want("cry", side.call(f))
	if ph in ["up", "cry", "down"]:
		m.art.want("bound", side.call(h))
	if now == "leg":
		m.art.want("haul", side.call(m.face if ph == "haul" else h))
	if m.life < m.max_life * 0.2:
		for f in [Vector2(1, 0), Vector2(0, 1), Vector2(1, -1), Vector2(-1, 1)]:
			m.art.want("heave", side.call(f))
			m.art.want("goes", side.call(f))


func ok(m, p: Vector2, r := 0.5) -> bool:
	return m.mgr.map.walkable(floori(p.x), floori(p.y)) and m.mgr.clear(p.x, p.y, r, false)


# --- each step ---

func step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	m._cd = 0.5
	m.state = "chase"
	act = null
	_fog(m)
	if ground == null:
		return
	ground.fresh()
	if _paws.is_empty():
		_paws = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/mistwolf_hunt_paws.json"))
	# (how the hero runs, evened out a little: he leaps at where he will be)
	if dt > 0.0:
		var v: Vector2 = (hero.world - _hero_was) / dt
		_hero_v = _hero_v.lerp(v if v.length() < 9.0 else Vector2.ZERO, 1.0 - exp(-dt * 9.0))
	_hero_was = hero.world
	var was := pt
	var k: float = m.wind_chill()
	pt += dt * k
	var d: Vector2 = hero.world - m.world
	match ph:
		"hunt":
			_hunt(m, dt * k, hero, d)
		"crouch":
			_crouch(m, was, dt * k, hero, d)
		"pounce":
			_pounce(m, was, hero)
		"skid":
			_skid(m, was, hero)
		"runby":
			_runby(m, dt * k, hero, d)
		"into":
			_into(m, dt * k, hero)
		"bank":
			_in_bank(m, dt * k, hero)
		"backs":
			_backs(m, was, dt * k, hero)
		"ring":
			_ring(m, was, dt * k, hero)
		"fall":
			_fall(m, was, hero)
		"run":
			_run_to(m, dt * k, hero)
		"up":
			_up(m, was, hero)
		"cry":
			_cry(m, was, hero)
		"down":
			_down(m, was, hero)
		"haul":
			_haul(m, was, dt * k, hero)
	# (up there, and from block to block, he is over whatever still comes down; set down on the lake he is among what stands on it)
	m.z_index = 4 if ph == "cry" or ph == "down" and (_hops[_hop + 1][2] != null or pt < 0.30) else 0
	_counts(m, dt)
	if ph != "bank" and ph != "ring":
		# (the mist parts round his legs and closes behind him; as he backs into it, it closes over them)
		var bare: float = 0.96 * (1.0 - smoothstep(float(FOG["legs"]) - 0.35, float(FOG["legs"]), pt)) if ph == "backs" else 0.96
		for x in [1.05, 0.0, -1.0]:
			ground.part(m.world + m.face * x, 0.78, bare)
	_look(m, hero)
	_own_colours(m)
	hit_new = false
	m._set_list("idle")


## His own steps on it, as he runs: seen by what they throw up. (Not heard: his growl says that he comes, and the hero's own steps are enough.)
func _steps(m, dt: float, quick: float) -> void:
	_foot += dt * (2.0 / float(RUN["secs"]) if _fast or ph != "hunt" else 0.0)
	if _foot >= 1.0:
		_foot -= 1.0
		var on_snow: bool = ground.lake.snowy(m.world)
		if ice != null:
			ice.kick_up(m.world - m.face * 0.9, -m.face, 4, 0.5 + 0.4 * quick, on_snow)


func _counts(m, dt: float) -> void:
	secs["all"] += dt
	var hid: bool = gone() or ph == "into" and _gone > 0.7
	if hid:
		secs["hidden"] += dt
		_hid_for += dt
		secs["most_hidden"] = maxf(secs["most_hidden"], _hid_for)
	else:
		_hid_for = 0.0
		secs["part" if ph == "ring" and _fin > 0.0 else "seen"] += dt
	if ph == "fall" and pt >= float(FALL["lies"]) and pt < float(FALL["up"]):
		secs["lies"] += dt
	if ph == "skid":
		secs["skids"] += dt
	if ph in ["skid", "fall"]:
		secs["open"] += dt


func _count(what: String, i: int) -> void:
	tally[what][i] += 1


## (whose leap it is)
func _which() -> String:
	return {"leg": "leg", "smash": "after", "mist": "mist", "ring": "ring"}.get(now, "pounce")


func _struck_now() -> bool:
	return hit_new


## The place's night lies blue over whoever stands in it: he keeps the colours his page has.
func _own_colours(m) -> void:
	if m._sprite != null and m.frozen_t <= 0.0:
		var c: Color = m._sprite.modulate
		m.modulate = Color(lerpf(1.0, 1.0 / maxf(0.3, c.r), 0.85), lerpf(1.0, 1.0 / maxf(0.3, c.g), 0.85), lerpf(1.0, 1.0 / maxf(0.3, c.b), 0.85), m.modulate.a)
		if m._sprite.material is ShaderMaterial and m._sprite.material.has_meta("clips"):
			var way := Iso.to_screen(m.face.x, m.face.y).normalized()
			# (backward: from the tail on; as flat as the mist lies; and evenly: no tuft of him left hanging in the air)
			if ph == "backs":
				way = _tailward(m)
			m._sprite.material.set_shader_parameter("uneven", 34.0 if ph == "backs" else 80.0)
			m._sprite.material.set_shader_parameter("into", Vector3(way.x, way.y, _backed) if ph == "backs" else Vector3(way.x, way.y, _gone if ph == "into" else 0.0))
			m._sprite.material.set_shader_parameter("feet", m.position)
			# (what of him is under the mist: it closes over his legs as he backs into it)
			m._sprite.material.set_shader_parameter("line", m.position.y - float(RING["line"]) if ph == "ring" else m.position.y + lerpf(26.0, -13.0, smoothstep(float(FOG["legs"]) - 0.10, float(FOG["legs"]) + 0.25, pt)) if ph == "backs" else 1e9)


## BOTH ARE IN THE PICTURE, whole, and it is calm: it lies between the two of them, goes back as he goes wide, and does not follow his circles.
func _look(m, hero) -> void:
	if not hero.alive or ph in ["up", "cry", "down", "run"]:
		return
	var p: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, 40) - hero.position
	if ph == "ring" or ph == "backs":
		p = Iso.to_screen(mid.x, mid.y) - Vector2(0, 40) - hero.position
	var see: Vector2 = hero.get_viewport_rect().size
	var need := maxf((absf(p.x) + 190.0) * 2.0 / see.x, (absf(p.y) + 130.0) * 2.0 / see.y)
	hero.look_zoom_want = clampf(1.0 / maxf(0.01, need * 0.88), 0.86, 1.28)
	hero.look_pace = 1.5
	hero.look_want = Vector2(clampf(p.x * 0.30, -130.0, 130.0), clampf(p.y * 0.30, -84.0, 46.0) - 26.0)


# --- he goes round him ---

## Turned toward `want`, no faster than `rate` radians a second: he goes in curves.
func _steer(m, want: Vector2, rate: float, dt: float) -> void:
	if want.length() < 0.001:
		return
	m.face = m.face.rotated(clampf(m.face.angle_to(want), -rate * dt, rate * dt)).normalized()


## On along the way he faces, `pace` tiles a second; barred, he slides along it. True: he came on.
func _go(m, pace: float, dt: float, tiles: float) -> bool:
	var before: Vector2 = m.world
	var v: Vector2 = m.face * pace * m.slow() * dt
	if _out != Vector2.INF and m.world.distance_to(_out) > 3.0:
		_out = Vector2.INF
	if _out != Vector2.INF:
		_steer(m, _out - m.world, 12.0, dt)
		m.world = m.world.move_toward(_out, pace * m.slow() * dt)
		if m.world.distance_to(_out) < 0.05:
			_out = Vector2.INF
	elif not ok(m, m.world):
		# (he stands where he has no room: he slid against the plates, or ice came down beside him: out of there first, whichever way is shortest)
		m.world = m.world.move_toward(_room(m), pace * m.slow() * dt)
	elif ok(m, m.world + v):
		m.world += v
	elif ok(m, m.world + Vector2(v.x, 0)):
		m.world.x += v.x
	elif ok(m, m.world + Vector2(0, v.y)):
		m.world.y += v.y
	m._place()
	var went: float = m.world.distance_to(before)
	gt += maxf(went, 0.35 * pace * dt) / tiles
	var on_ := went > pace * dt * 0.4
	# (something bars him all the same: round and back to where the lake is free; he never runs on the spot)
	_barred = 0.0 if on_ else _barred + dt
	secs["barred"] = maxf(secs["barred"], _barred)
	if _barred > 0.12:
		turn = -turn if _barred - dt <= 0.12 else turn
		_steer(m, _free_way(m, (ground.home - m.world).normalized(), 1.2), 12.0, dt)
	if _barred > 0.4 and _out == Vector2.INF:
		_out = _room(m, 0.95)
	return on_


var _barred := 0.0
## (in a nook between the stones, and no way out of it as wide as he is: where he goes, over whatever holds him)
var _out := Vector2.INF


## The nearest place that has room for him, `r` tiles round him.
func _room(m, r := 0.5) -> Vector2:
	for far in [0.15, 0.3, 0.5, 0.75, 1.0, 1.4, 1.9, 2.5]:
		var best := Vector2.INF
		var worth := -INF
		for i in 12:
			var w := Vector2.from_angle(i * TAU / 12.0)
			var p: Vector2 = m.world + w * far
			if ok(m, p, r) and w.dot(m.face) > worth:
				worth = w.dot(m.face)
				best = p
		if best != Vector2.INF:
			return best
	return ground.home


## Which way to turn so as to come neither against the banks nor against what stands there: of the ways near `want`, the first that is free for `far` tiles.
func _free_way(m, want: Vector2, far := 1.6) -> Vector2:
	for a in [0.0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2]:
		var w := want.rotated(a)
		if ok(m, m.world + w * far * 0.5, 0.7) and ok(m, m.world + w * far, 0.7):
			return w
	return (ground.home - m.world).normalized()


func _left_of(f: Vector2) -> Vector2:
	return f.rotated(-PI / 2.0)


## Is the hero on his left (1) or on his right (-1)?
func _hand(m, hero) -> float:
	return 1.0 if (hero.world - m.world).dot(_left_of(m.face)) >= 0.0 else -1.0


func _hunt(m, dt: float, hero, d: Vector2) -> void:
	var far := d.length()
	var u := d / maxf(far, 0.01)
	turn = _hand(m, hero) if pt < 0.1 else turn
	# (round him: with him on his left he goes the way his left hand points at him)
	var round_ := u.rotated(PI / 2.0 * turn)
	var want: float = lerpf(HUNT["near"], HUNT["far"], 0.5 + 0.5 * sin(gt * 0.7))
	var w := (round_ + u * clampf((far - want) * 0.55, -1.1, 1.1)).normalized()
	if now == "far":
		# (he is too far off to leap at: nearer, still on a curve)
		w = (round_ * 0.55 + u).normalized()
		_far_for += dt
	elif now == "turns":
		_back_for += dt
	# (whoever comes near him: he gives way at a run, outward and round; too far off he comes on at a run, still on a curve)
	_fast = now in ["far", "turns"] or far < float(HUNT["give"]) or far > float(HUNT["far"]) + 1.0 or _fast and (far < float(HUNT["near"]) - 0.3 or far > float(HUNT["far"]) + 0.2)
	w = _free_way(m, w)
	# (the free way is behind him: he goes round the other way)
	if w.dot(round_) < -0.35 and pt > 0.3:
		turn = -turn
	_steer(m, w, 5.2 if _fast else 3.0, dt)
	_go(m, PACE["run"] if _fast else PACE["stalk"], dt, float(RUN["tiles"]) if _fast else float(STALK["tiles"]))
	_steps(m, dt, 0.5)
	if not hero.alive:
		return
	if pt >= lasts and (far > 2.3 or pt > lasts + 1.0):
		_next(m, hero)


## What he does now. Every other thing is an everyday one, the pounce or the run-by; between two of them a great one, that he has done least: never the same again at once.
func _next(m, hero) -> void:
	if plan.is_empty():
		day = "runby" if day == "pounce" and randf() < 0.75 else "pounce"
		plan = [day, _great(m)]
	now = plan.pop_front()
	if now == "ring" and _turns_first(m, hero):
		return
	# (no room for it where the hero stands: another of his great ones in its place; it comes as soon as there is)
	var no_room := []
	while now in ["mist", "ring"] and not (_into_begins(m, hero) if now == "mist" else _ring_begins(m, hero)):
		no_room.append(now)
		now = _great(m, no_room)
	if now in ["mist", "ring", "howl", "leg"]:
		big_was = now
	match now:
		"mist", "ring":
			pass
		"runby":
			_by_begins(m, hero)
		"howl":
			_howl_begins(m, hero)
		_:
			_crouch_begins(m, hero)


var day := "runby"


func _great(m, but := []) -> String:
	# (what is new in his second half comes first there)
	if _half(m) and tally["leg"][0] == 0:
		return "leg"
	var best := "pounce"
	var worth := INF
	for b in ["mist", "ring", "howl"] + (["leg"] if _half(m) else []):
		var v: float = float(tally[b][0]) + randf() * 0.9
		if b != big_was and not b in but and v < worth:
			worth = v
			best = b
	return best


func _half(m) -> bool:
	return m.life < m.max_life * 0.5


## On his feet again: round him, for a moment only.
func _hunts(m, hero, long := -1.0) -> void:
	now = "hunt"
	_far_for = 0.0
	_back_for = 0.0
	bank = null
	ground.holds = null
	turn = _hand(m, hero)
	_fast = false
	var secs_: float = long if long >= 0.0 else randf_range(HUNT["least"], HUNT["most"])
	# (the fog takes its time to come: it is taken from his walk before it)
	to("hunt", maxf(0.12, secs_ - float(FOG["saves"])) if not plan.is_empty() and plan[0] == "ring" else secs_)


# --- the pounce ---

func _crouch_begins(m, hero) -> void:
	var d: Vector2 = hero.world - m.world
	# (too far off for one leap, or something stands between them that is no ice of his: nearer first, at a run, round)
	if d.length() > float(POUNCE["most"]) + 0.9:
		plan.push_front(now)
		if _far_for > 1.1:
			# (whoever keeps away from him: at him in one run, and past him; that is then his everyday thing, and a great one comes next)
			if plan[0] == "pounce":
				plan.pop_front()
			now = "runby"
			_by_begins(m, hero)
			return
		now = "far"
		to("hunt", 0.2)
		_fast = true
		return
	# (never from so near that he would leap over him; nor with his back to us, if he can help it: off, and on round the hero, till one sees his face or his side)
	if (Iso.to_screen(d.x, d.y).normalized().y < -0.42 or d.length() < 2.5) and _back_for < 2.0:
		plan.push_front(now)
		now = "turns"
		to("hunt", 0.1)
		_fast = true
		return
	_way = d.normalized()
	to("crouch")
	if not now in ["mist", "ring"]:
		_count(_which(), 0)
	hear(m, "come", 0.0, 1.5, float(POUNCE["sinks"]) + float(POUNCE["flies"]))


func _crouch(m, _was: float, dt: float, hero, _d: Vector2) -> void:
	# (his eyes go with him, and he with them, till just before he goes)
	if pt < float(POUNCE["sinks"]) - float(POUNCE["aims"]) and hero.alive:
		_steer(m, (hero.world + _hero_v * float(POUNCE["lead"]) - m.world).normalized(), 7.0, dt)
	if pt >= float(POUNCE["sinks"]) * (0.72 if second else 1.0):
		_leaps(m, hero)


## Off he goes, at where the hero will be.
func _leaps(m, hero, far := 0.0) -> void:
	from = m.world
	# (a little ahead of him who runs; who goes on to the side, or turns, is not there when he comes down)
	var aim: Vector2 = hero.world + _hero_v * float(POUNCE["flies"]) * 0.25 - from
	var L := clampf(aim.length() + 0.15, float(POUNCE["least"]), maxf(float(POUNCE["most"]), far))
	# (he cannot turn in the air: from where he looked, no more than a little)
	if aim.length() > 0.2:
		m.face = m.face.rotated(clampf(m.face.angle_to(aim), -0.35, 0.35)).normalized()
	at_him = from + m.face * L
	while L > 1.0 and not ok(m, at_him, 0.4):
		L -= 0.25
		at_him = from + m.face * L
	bit = false
	second = false
	# (heard is what has been coming since he crouched, till his jaws shut: one act, one sound)
	to("pounce")
	if ice != null:
		ice.kick_up(from - m.face * 0.8, -m.face, 12, 1.0, ground.lake.snowy(from))


func _pounce(m, was: float, hero) -> void:
	var F := float(POUNCE["flies"])
	var u := clampf((pt - float(POUNCE["off"])) / (F - float(POUNCE["off"])), 0.0, 1.0)
	m.world = from.lerp(at_him, u)
	m._place()
	_smashes(m, hero, 0.9)
	# (struck in the air he comes down all the same, and slides)
	if crossed(was, pt, F):
		hear(m, "snap")
		hero.kick(4.0)
		var jaws: Vector2 = m.world + m.face * 1.25
		var near := minf(hero.world.distance_to(jaws), Geometry2D.get_closest_point_to_segment(hero.world, m.world - m.face * 0.4, jaws).distance_to(hero.world) + 0.15)
		if hero.alive and near < float(POUNCE["reach"]) + (0.15 if now == "leg" else 0.0) and _reaches(hero):
			bit = true
			_blow(m, hero, float(LEG["bite"]) if now == "leg" else BITE, "bite")
			_count(_which(), 1)
			if now == "leg" and hero.alive and _grab(m, hero):
				return
			hero.knock(m.face, 0.9)
	if pt >= F + 0.03:
		_slides(m, hero)


## Asked last, where a blow of his has found the hero: does it reach him? Not while a swipe or a roll carries him through it (act1.gd open_to; with the free roll in the game its `finds`, which
## tells the roll of it): then he is neither hurt nor thrown, nor taken by the leg, and the wolf has missed.
func _reaches(hero) -> bool:
	return call("finds", hero) if has_method("finds") else open_to(hero)


func _blow(m, hero, k: float, felt: String) -> void:
	m.fear_move = "bite"
	strike_hero(m, hero, {"dmg": m._roll(), "by": m.blow()}, k, m.world)
	m.fear_move = ""
	beat(m, hero, felt)


# --- and on the ice he cannot stop ---

## The skids that bring his face round to us as he flies `f`; the half turn where he would else end with his back to us.
func _skids_for(m, f: Vector2) -> Array:
	var s: String = m.art.EIGHT_ORDER[m.art.eight_side(f.x, f.y)]
	return {"front": ["skidR", "skidL"], "frontL": ["skidL", "skidR"], "side": ["skidR", "round"], "sideL": ["skidL", "round"], "back": ["round", "skidR"], "backL": ["round", "skidL"], "toward": ["skidL", "skidR"], "away": ["round", "skidR"]}[s]


func _slides(m, hero) -> void:
	_way = m.face
	from = m.world
	# (something stands in his way: into it with his shoulder)
	var far := float(SKID["far"]) * (0.75 if bit else 1.0)
	var stop := far
	var n := 0.2
	while n < far + 0.5:
		if not ok(m, from + _way * n, 0.55):
			stop = n
			break
		n += 0.1
	var fits := _skids_for(m, _way)
	if stop < far and stop > 0.35 and stop < 1.9 and _stands(from + _way * (stop + 0.8)):
		skid = "slamR" if fits.has("skidR") and (fits[0] == "skidR" or not fits.has("skidL")) else "slamL"
		at_him = from + _way * maxf(0.2, stop - 0.05)
	else:
		skid = fits[0]
		if not skids.is_empty() and skids[0] == skid:
			skid = fits[1]
		elif randf() < 0.22 and fits.size() > 1 and (skids.is_empty() or skids[0] != fits[1]):
			skid = fits[1]
		at_him = from + _way * minf(far, maxf(0.3, stop - 0.2))
	skids.push_front(skid)
	if skids.size() > 6:
		skids.pop_back()
	to("skid", float(SKID["long"]) * (0.62 if bit else 1.0))
	if not skid.begins_with("slam"):
		hear(m, "skid")
	if ice != null:
		ice.kick_up(m.world + _way * 1.1, _way, 16, 1.2, ground.lake.snowy(m.world))


## He came to rest over the hero: as he gets up he steps off him, a little at a time (the bodies would else spring apart as he stands: monsters.gd _part).
func _off_him(m, hero, dt: float) -> void:
	var off: Vector2 = at_him - hero.world
	var need: float = float(m.r) * 0.8 + 0.35
	if not hero.alive or off.length() >= need:
		return
	var p: Vector2 = at_him + (off.normalized() if off.length() > 0.05 else _left_of(_way)) * minf(need - off.length(), 1.7 * dt)
	if ok(m, p, 0.45):
		at_him = p


## (does ice or stone stand there, and not only the lake's edge)
func _stands(p: Vector2) -> bool:
	for q in ground.stands_at:
		if Vector2(q[0], q[1]).distance_to(p) < 1.5:
			return true
	return ice != null and ice.block_at(p, 1.3) != null


func _skid(m, was: float, hero) -> void:
	var slam := skid.begins_with("slam")
	var S := float(SKID["hits"]) if slam else float(SKID["slides"])
	var u := clampf(pt / S, 0.0, 1.0)
	# (fast at first, slower and slower; against the ice at full pace)
	var k := u if slam else 1.0 - pow(1.0 - u, 2.1)
	var u0 := clampf(was / S, 0.0, 1.0)
	var k0 := u0 if slam else 1.0 - pow(1.0 - u0, 2.1)
	if pt > S:
		_off_him(m, hero, pt - was)
	m.world = from.lerp(at_him, k)
	m._place()
	_furrows(m, was)
	if pt < S and ice != null:
		var quick: float = from.distance_to(at_him) * (k - k0) / maxf(0.001, pt - was)
		if quick > 1.0 and randf() < 0.75:
			ice.kick_up(m.world + _way * randf_range(0.3, 1.3), _way, 3, 0.35 + quick * 0.10, ground.lake.snowy(m.world))
	# (he has stopped, and his claws seek a hold, the last one has it: the second half of the same sound; not where he has bitten, there he is up at once)
	if crossed(was, pt, SKID["slides"]) and lasts > 1.2:
		hear(m, "scrabble")
	if slam and crossed(was, pt, SKID["hits"]):
		hear(m, "slam")
		hero.kick(6.0)
		var at_: Vector2 = m.world + _way * 1.0
		if ice != null:
			ice.kick_up(at_, -_way, 14, 1.1, false)
			var b = ice.block_at(at_, 1.5)
			if b != null:
				b.shaken()
	if pt >= lasts:
		m.face = faced_after(m, skid, _way)
		_hunts(m, hero, randf_range(0.4, 0.8))


## THE FOUR FURROWS of a skid lie behind him, side by side, from where he came down to under his belly: a little uneven, and bent the way his hindquarters swing. (Under him his paws go
## round with him; what they scratch there would be a scribble.)
const FURROWS := [[-0.70, 0.30], [-0.34, -0.05], [0.28, 0.12], [0.66, -0.25]]


func _furrows(m, was: float) -> void:
	if ice == null or pt > float(SKID["slides"]) + 0.02:
		return
	var l := _left_of(_way)
	var bend := -0.55 if skid.ends_with("L") else 0.55 if skid.ends_with("R") else 0.0
	var gone_ := from.distance_to(m.world)
	for k in 4:
		if was <= 0.0:
			ice.lifted(k)
		var a: float = float(FURROWS[k][1]) - 0.5
		var b := gone_ + 0.35
		if b <= a + 0.05:
			continue
		var j := (b - a) / 2.6
		ice.score(k, from + _way * b + l * (float(FURROWS[k][0]) * (1.0 - 0.12 * j) + bend * j * j))


## What his claws score in the ice in picture `i` of `list`, he facing `f`.
func _score(m, list: String, i: int, f: Vector2) -> void:
	if ice == null or not _paws.has(list):
		return
	var all: Array = _paws[list]
	var q: Array = all[clampi(i, 0, all.size() - 1)]
	var l := _left_of(f)
	# (four of them side by side, the way he slides: a paw that swings round or steps draws nothing)
	var way: Vector2 = -f if list == "haul" else f
	for k in 4:
		var p: Vector2 = m.world + f * float(q[k * 3]) + l * float(q[k * 3 + 1])
		var on: bool = float(q[k * 3 + 2]) < 3.0 and i > 0 and (p - (_paw_was[k] as Vector2)).normalized().dot(way) > 0.55
		_paw_was[k] = p
		if on:
			ice.score(k, p)
		else:
			ice.lifted(k)


var _paw_was := [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]


# --- the run-by ---

func _by_begins(m, hero) -> void:
	left = 3 if _half(m) else 2
	_passes = 0
	_round(m, hero)
	to("runby")


var _passes := 0


## Out onto the curve again, the way he is going.
func _round(m, hero) -> void:
	_phase = "round"
	_arc = 0.0
	turn = _hand(m, hero)
	_late = randf_range(0.0, 0.35)


func _runby(m, dt: float, hero, d: Vector2) -> void:
	var far := d.length()
	var u := d / maxf(0.01, far)
	_fast = true
	_steps(m, dt, 1.0)
	match _phase:
		"round":
			# (a wide curve round him; so far round it, and in)
			var w := (u.rotated(PI / 2.0 * turn) + u * clampf((far - float(BY["off"])) * 0.6, -1.2, 1.0)).normalized()
			var free := _free_way(m, w, 2.0)
			if free.dot(u.rotated(PI / 2.0 * turn)) < -0.35:
				turn = -turn
			_steer(m, free, 5.4, dt)
			_go(m, PACE["run"], dt, RUN["tiles"])
			_arc += PACE["run"] * dt / maxf(2.0, far)
			if _in_the_ribs(m, hero):
				return
			# (from half his life on, three times by, he comes round the sooner: his great moves are not to wait for it)
			if _arc > float(BY["arc"]) * ((0.42 if _half(m) else 0.60) + _late) and far > 3.2 and _clear_to(m, hero.world):
				_phase = "in"
				_in_for = 0.0
				_set_in = false
				_side = turn
				_count("runby", 0)
				# (heard as he comes for the first time; from then on one sees him)
				if _passes == 0:
					hear(m, "come", -4.0, 1.5, 0.75)
				_passes += 1
			elif _arc > 5.0:
				_hunts(m, hero)
		"in":
			_in_for += dt
			# (where he will be beside him: the two of them come together the faster, the more the hero runs at him)
			var meets := clampf(far / maxf(4.0, float(PACE["run"]) - _hero_v.dot(u)), 0.0, 0.6)
			# (as he runs to him or from him he reckons with it whole; with a step aside only by a third: it saves)
			var along: Vector2 = u * _hero_v.dot(u)
			var aim: Vector2 = hero.world + (along + (_hero_v - along) * 0.33) * meets
			# (past him, a tile and a quarter off, on the side he had him all the time)
			var by: Vector2 = aim - _left_of((aim - m.world).normalized()) * _side * float(BY["near"])
			var off := absf(m.face.angle_to(by - m.world))
			# (turned in, he runs: from there on he turns no more than a little, and who steps out of his way in time is past him)
			if off < 0.16:
				_set_in = true
			_steer(m, by - m.world, 0.45 if _set_in and far < float(BY["sets"]) else 7.5, dt)
			var was: Vector2 = m.world
			_go(m, PACE["run"], dt, RUN["tiles"])
			if _in_the_ribs(m, hero):
				return
			# (so near that his paw comes down where the hero is as he goes by)
			var ahead: float = (hero.world - m.world).dot(m.face)
			var closing := maxf(3.0, float(PACE["run"]) - _hero_v.dot(m.face))
			if (_set_in or off < 0.5) and ahead - closing * float(BY["hits"]) < float(BY["ahead"]):
				_phase = "slash"
				_arc = 0.0
				bit = false
			elif m.world.distance_to(was) < 0.01:
				_hunts(m, hero)
		"slash":
			var was := _arc
			_arc += dt
			_go(m, PACE["run"], dt, RUN["tiles"])
			_swipes(m, was)
			if crossed(was, _arc, BY["hits"]):
				hear(m, "claw", 2.0)
				var paw: Vector2 = m.world + m.face * 1.25 + _left_of(m.face) * _side * 0.85
				if hero.alive and hero.world.distance_to(paw) < float(BY["reach"]) and _reaches(hero):
					bit = true
					_blow(m, hero, BY["blow"], "claw")
					hero.knock((hero.world - m.world).normalized(), 0.8)
					_count("runby", 1)
			if _arc > float(BY["hits"]) and not bit and _in_the_ribs(m, hero):
				return
			if _arc >= float(BY["long"]):
				left -= 1
				if left <= 0:
					_hunts(m, hero, randf_range(0.5, 1.0))
				else:
					_round(m, hero)
					# (each from another side)
					_late = [0.0, 0.5, 0.25][left % 3] * (0.55 if _half(m) else 1.0)


## WHO STEPS INSIDE HIS CURVE, or is out of his paw's way and strikes back at once, has him in the ribs: his feet go from under him, and he slides. (Not from far off; not as his paw
## comes at him.)
func _in_the_ribs(m, hero) -> bool:
	if not _struck_now() or hero.world.distance_to(m.world) > float(BY["ribs"]):
		return false
	_count("ribs", 0)
	bit = false
	_slides(m, hero)
	return true


## What his paw leaves in the air and on the ice is where the paw goes: along the way it takes in his pictures (mistwolf_hunt_paws.json swipeL, swipeR, 120 to a second), from where it hangs up
## behind his head to where it comes down.
const SWIPE := {"from": 0.168, "to": 0.236}


func _swipes(m, was: float) -> void:
	if ice == null:
		return
	if crossed(was, _arc, SWIPE["from"]):
		var on := func(s: float, x: float, y: float) -> Vector2: return m.world + m.face * (PACE["run"] * (s - _arc) + x) + _left_of(m.face) * y
		var way := []
		for i in 25:
			var s := lerpf(SWIPE["from"], SWIPE["to"], i / 24.0)
			# (evened out over a few of its points: a bow through the air, no corner in it)
			var q := Vector3.ZERO
			for k in range(-2, 3):
				q += _paw_in(minf(s + k * 0.008, SWIPE["to"])) / 5.0
			var p: Vector2 = on.call(s, q.x, q.y)
			way.append(Iso.to_screen(p.x, p.y) - Vector2(0, q.z))
		var e := _paw_in(SWIPE["to"])
		var foot: Vector2 = on.call(SWIPE["to"], e.x, e.y)
		ice.swipe(way, float(SWIPE["to"]) - float(SWIPE["from"]), Iso.to_screen(foot.x, foot.y), Iso.to_screen(m.face.x, m.face.y).normalized().y < -0.42)
	if crossed(was, _arc, SWIPE["to"]):
		ice.claw(m.world, m.face, _side)


## Where his slashing paw is, `s` seconds into it: tiles forward, tiles to his left, dots up.
func _paw_in(s: float) -> Vector3:
	var all: Array = _paws["swipeL" if _side > 0.0 else "swipeR"]
	var u := clampf(s * 120.0, 0.0, all.size() - 1.001)
	var a: Array = all[floori(u)]
	var b: Array = all[floori(u) + 1]
	return Vector3(a[0], a[1], a[2]).lerp(Vector3(b[0], b[1], b[2]), u - floorf(u))


## Nothing stands between him and `p`.
func _clear_to(m, p: Vector2) -> bool:
	var d: Vector2 = p - m.world
	for i in range(1, 9):
		if not ok(m, m.world + d * (i / 9.0), 0.5):
			return false
	return true


# --- into the mist ---

func _into_begins(m, hero) -> bool:
	# (a bank not at the hero's feet, that he can be in within a second)
	var best = null
	var worth := INF
	for b in ground.banks:
		var off: float = b.at.distance_to(hero.world)
		if off < 3.4 or not ok(m, b.at, 0.4):
			continue
		# (one beside the hero or up the picture from him rather: he will come out of it with his face to us)
		var v: float = m.world.distance_to(b.at) + absf(m.face.angle_to(b.at - m.world)) * 0.9 + absf(off - 5.5) * 0.7 + 4.0 * maxf(0.0, Iso.to_screen(b.at.x - hero.world.x, b.at.y - hero.world.y).normalized().y - 0.3)
		# (something stands in the way: rather another one)
		for k in range(1, floori(m.world.distance_to(b.at) / 0.7)):
			if not ok(m, m.world.move_toward(b.at, 0.7 * k), 0.6):
				v += 2.5
		if v < worth:
			worth = v
			best = b
	if best == null or m.world.distance_to(best.at) > 9.5:
		return false
	bank = best
	_gone = 0.0
	_count("mist", 0)
	to("into")
	# (it gathers for him as he runs at it: thick by the time he is there, and no shot opens it)
	bank.call_to(bank.at, 0.8, 1.15, 2.4)
	ground.holds = bank
	return true


func _into(m, dt: float, hero) -> void:
	var d: Vector2 = bank.at - m.world
	_fast = true
	_steps(m, dt, 0.4)
	_steer(m, _free_way(m, d.normalized(), 0.9) if d.length() > 1.2 else m.face, 6.0, dt)
	var in_: bool = bank.over(m.world, 74.0)
	_go(m, PACE["run"] if not in_ else PACE["lope"] * 0.7, dt, RUN["tiles"])
	if in_ or _gone > 0.0:
		if _gone == 0.0:
			hear(m, "slip")
		_gone = minf(1.0, _gone + dt / float(MIST["goes"]))
	if _gone >= 1.0:
		# (his last hair is gone: from here on the bank is all one sees)
		to("bank")
		hear(m, "near")
		_stare(m, true)
	elif pt > 2.4:
		# (he does not get there: at the hero, then, at once)
		_count("lost", 0)
		_gone = 0.0
		ground.holds = null
		bank.let_go()
		plan.push_front("pounce")
		_hunts(m, hero, 0.1)


func _in_bank(m, _dt: float, hero) -> void:
	var d: Vector2 = hero.world - bank.at
	var u := d.normalized()
	# (it comes to where he can leap from: before him, not over him)
	bank.call_to(hero.world - u * float(MIST["from"]), float(MIST["pace"]), 1.18, 1.4)
	m.world = bank.at
	m.face = u
	m._place()
	_stare(m, true)
	if hero.alive and pt >= float(MIST["least"]) and (d.length() < float(MIST["from"]) + 0.7 or pt >= float(MIST["most"])):
		_stare(m, false)
		ground.holds = null
		bank.let_go()
		_gone = 0.0
		# (out of its front)
		var out_: Vector2 = bank.at + u * 0.4
		if ok(m, out_, 0.4):
			m.world = out_
		if ice != null:
			ice.burst(m.world, u)
		ground.lane(m.world, m.world + u * 2.4, 0.8, 0.7)
		hear(m, "come", 0.0, 1.5, float(POUNCE["flies"]))
		now = "mist"
		_leaps(m, hero, 5.2)


## Two eyes, low in the bank, going where it goes.
var two: Array = []


func _stare(m, on_: bool) -> void:
	if not on_:
		for e in two:
			if is_instance_valid(e):
				e.shut(0.06)
		two.clear()
		return
	if two.is_empty():
		var e := Eyes.new()
		m.mgr.stands.add_child(e)
		two.append(e)
	var hero = m.mgr.hero
	var u: Vector2 = (hero.world - m.world).normalized()
	two[0].at(m.world + u * 0.9, u, 30.0)
	two[0].flare = clampf((pt - float(MIST["most"]) + 0.5) / 0.4, 0.0, 1.0)


# --- the ring of eyes ---

func _ring_begins(m, hero) -> bool:
	mid = hero.world
	# (drawn in from the bank of the lake as far as four of his six ways need ground)
	for k in 12:
		mid = hero.world + (ground.home - hero.world).limit_length(0.25 * k)
		var on := 0
		for i in 8:
			if ok(m, mid + Vector2.from_angle(i * TAU / 8.0) * float(RING["r"]), 0.5):
				on += 1
		if on >= 6:
			break
	if hero.world.distance_to(mid) > 1.4:
		return false
	_count("ring", 0)
	turn = _hand(m, hero)
	_fin = 0.0
	_backed = 0.0
	eyes.clear()
	from = m.world
	at_him = _off_into(m, hero)
	to("backs")
	hear(m, "wall")
	# (the mist comes, and the dark after it)
	ground.comes(mid, at_him, float(RING["tall"]), float(RING["rise"]), float(FOG["comes"]))
	ground.lake.night(Iso.to_screen(mid.x, mid.y), 0.22 * float(FOG["comes"]), 0.80 * float(FOG["comes"]))
	return true


## He goes into the mist backward, his face to the hero: so he begins it where one sees his face and the length of him, up the picture from the hero and to one side. (From anywhere else: on round
## him first, at a run; not for long.)
func _turns_first(m, hero) -> bool:
	if _seen_backing(m, hero.world - m.world) or _back_for > 1.1:
		return false
	plan.push_front("ring")
	now = "turns"
	to("hunt", 0.1)
	_fast = true
	return true


var _eye_was := Vector2(0, -60)


## Which way on the picture it draws his fur out as he backs into it: from his head to his tail, but flat over the ice, as all of it lies. (Straight to us: up the picture.)
func _tailward(m) -> Vector2:
	var way := -Iso.to_screen(m.face.x, m.face.y).normalized()
	return Vector2(way.x, way.y * 0.35).normalized() if absf(way.x) > 0.45 else way


## (his walk is drawn from three sides: straight to us, and three quarters to us, to the left and to the right)
func _seen_backing(m, f: Vector2) -> bool:
	return m.art.EIGHT_ORDER[m.art.eight_side(f.x, f.y)] in ["front", "frontL"]


## Where he is gone in it: straight away from the hero, or as near to that as there is room; not further than the mist lies, nor out of the picture.
func _off_into(m, hero) -> Vector2:
	var d: Vector2 = m.world - hero.world
	var far := d.length()
	var best: Vector2 = m.world
	var worth := -INF
	for a in [0.0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.3, -1.3]:
		for L in [float(FOG["off"]), 0.9, 1.7]:
			var p: Vector2 = m.world + d.normalized().rotated(a) * L
			if not ok(m, p, 0.5) or not ok(m, m.world.lerp(p, 0.5), 0.45):
				continue
			var s := Iso.to_screen(p.x - mid.x, p.y - mid.y)
			var v: float = -absf(a) * 0.8 - absf(L - float(FOG["off"])) * 0.5 - maxf(0.0, absf(s.x) - 250.0) / 60.0 - maxf(0.0, -s.y - 130.0) / 30.0 - maxf(0.0, s.y - 40.0) / 30.0 - maxf(0.0, 3.3 - p.distance_to(hero.world))
			if v > worth:
				worth = v
				best = p
	if far < 0.05:
		return m.world
	return best


## (how much of him it has taken, from the tail on)
var _backed := 0.0
var _last_eyes = null


## HE BACKS OFF INTO IT, his head low, his eyes on the hero: the mist closes over his legs; it takes him from the tail on, his fur drawn out into rags of it; his eyes burn in it a moment longer,
## and go out.
func _backs(m, was: float, dt: float, hero) -> void:
	var u := clampf(pt / float(FOG["taken"]), 0.0, 1.0)
	var before: Vector2 = m.world
	# (off at once, slower at the end)
	m.world = from.lerp(at_him, 1.0 - pow(1.0 - u, 1.35))
	gt += maxf(m.world.distance_to(before), 0.35 * dt if u < 1.0 else 0.0) / float(WALK["tiles"])
	if hero.alive:
		_steer(m, hero.world - m.world, 9.0, dt)
	m._place()
	_fast = false
	# (it closes round the hero wherever he goes now, till it is nearly shut)
	if hero.alive and pt < float(FOG["comes"]) - 0.4:
		var to_: Vector2 = mid.move_toward(hero.world, 3.4 * dt)
		if ok(m, to_, 0.5) and to_ != mid:
			ground.shifts(to_ - mid)
			var c := Iso.to_screen(to_.x, to_.y)
			ground.lake.shade.x = c.x
			ground.lake.shade.y = c.y
			mid = to_
	# (his own eyes, where they are in his picture)
	var eye := Vector2.ZERO
	var ls: Array = m._lit_f.get("lights", []) if m._sprite != null else []
	if not ls.is_empty():
		for q in ls:
			eye += Vector2(float(q["dx"]), float(q["dy"])) * 2.0 * float(m.look) / ls.size()
		_eye_was = eye
	# (as far as his eyes, and no further, till they are all that is left: mistwolf_anew.gd GOES)
	var till: float = clampf((150.0 - (_eye_was + Vector2(0, 42)).dot(_tailward(m))) / 340.0 - 0.10, 0.2, 1.0)
	_backed = till * smoothstep(float(FOG["takes"]), float(FOG["taken"]), pt)
	if crossed(was, pt, float(FOG["takes"]) + 0.1):
		hear(m, "slip")
	if crossed(was, pt, FOG["taken"]):
		_last_eyes = Eyes.new()
		_last_eyes.open = 1.0
		m.mgr.stands.add_child(_last_eyes)
	if is_instance_valid(_last_eyes):
		# (they go down into it)
		var low := smoothstep(float(FOG["taken"]), float(FOG["comes"]), pt)
		_last_eyes.at(Iso.to_world(m.position + Vector2(_eye_was.x, 0.0)), (hero.world - m.world).normalized(), lerpf(-_eye_was.y, minf(-_eye_was.y, 26.0), low))
	if pt >= float(FOG["comes"]):
		_in_the_ring(m)


## It is shut, and he gone in it. He goes to another of the six places: to one that will be up the picture from the hero as his back goes through the mist, where it is seen from the side.
func _in_the_ring(m) -> void:
	var shut := float(RING["shut"])
	_ang = (m.world - mid).angle()
	var then: float = -turn * float(RING["round"]) * (float(RING["fin"]) + 0.3 - shut)
	var ways: Array = [0, 1, 2, 3, 4, 5].map(func(k): return _ang + k * TAU / 6.0)
	ways.sort_custom(func(a, b): return absf(angle_difference(a + then, -PI * 0.75)) < absf(angle_difference(b + then, -PI * 0.75)))
	_ang = ways[0 if randf() < 0.6 else 1]
	it_is = 0
	to("ring")
	pt = shut


## Where on the ring the pair `i` walks now (world); the first of them is not he.
func _pair_at(i: int) -> Vector2:
	return mid + Vector2.from_angle(_ang + i * TAU / 6.0) * float(RING["r"])


func _ring(m, was: float, dt: float, hero) -> void:
	if crossed(was, pt, FOG["shut"]) and is_instance_valid(_last_eyes):
		_last_eyes.shut(0.08)
	# (they walk round him, he among them; his place is the first pair's)
	_ang += turn * -1.0 * float(RING["round"]) * dt
	gt += dt * 1.1
	var here := _pair_at(0)
	m.face = (Vector2.from_angle(_ang).rotated(-turn * PI / 2.0)).normalized()
	m.world = here
	m._place()
	for i in 6:
		var when: float = float(RING["eyes"]) + float(RING["each"]) * i
		if crossed(was, pt, when):
			var e := Eyes.new()
			e.walks = true
			e.beat = i * 1.7
			m.mgr.stands.add_child(e)
			eyes.append(e)
			if i == 0 or i == 3:
				hear(m, "eye")
	for i in eyes.size():
		if is_instance_valid(eyes[i]):
			var p := _pair_at(i)
			eyes[i].at(p, (mid - p).normalized() * 0.55 + Vector2.from_angle(_ang + i * TAU / 6.0).rotated(-turn * PI / 2.0) * 0.45, _eye_high(p))
			# (another's place cut open: only mist)
			if i != it_is and pt > float(RING["eyes"]) + 0.7 and ground.cut_now(p, 0.5):
				eyes[i].shut(0.1)
	if eyes.size() > it_is and is_instance_valid(eyes[it_is]):
		var e = eyes[it_is]
		e.toward = (Iso.to_screen(mid.x, mid.y) - Iso.to_screen(here.x, here.y)).normalized()
		if crossed(was, pt, RING["tells"]):
			e.tells = true
			hear(m, "breath")
		e.flare = clampf((pt - float(RING["leaps"]) + 0.45) / 0.4, 0.0, 1.0)
		# (while his back is seen his head is down)
		e.mum = pt > float(RING["tells"]) + 0.5 and pt < float(RING["sinks"]) + 0.1
		# (it goes through the mist before his muzzle: two white jets on the dark ice)
		ground.snort = e.blown()
	_fin = smoothstep(float(RING["fin"]), float(RING["fin"]) + 0.22, pt) * (1.0 - smoothstep(float(RING["sinks"]) - 0.2, float(RING["sinks"]), pt))
	if pt > float(RING["tells"]) - 0.4 and (ground.cut_now(here, float(RING["near"])) or _struck_now()):
		_found(m, hero)
		return
	if pt >= float(RING["leaps"]) - float(POUNCE["flies"]) and was < float(RING["leaps"]) - float(POUNCE["flies"]):
		hear(m, "come", 0.0, 1.5, float(POUNCE["flies"]) * 2.0)
	if pt >= float(RING["leaps"]):
		_shut()
		m.face = (hero.world - m.world).normalized()
		_tears_open(m, m.face)
		if ice != null:
			ice.burst(m.world, m.face)
		_leaps(m, hero)


## THE FOG GOES: his body tears it open where he breaks out, `way` he goes; and the light comes back with it.
func _tears_open(m, way: Vector2) -> void:
	ground.goes(m.world, way, float(FOG["goes"]))
	ground.lake.day(Iso.to_screen(m.world.x, m.world.y), float(FOG["goes"]))


func _eye_high(p: Vector2) -> float:
	var south: float = (p - mid).normalized().dot(Vector2(0.7071, 0.7071))
	return lerpf(46.0, 26.0, smoothstep(-0.2, 0.7, south))


func _shut() -> void:
	for e in eyes + two + [_last_eyes]:
		if is_instance_valid(e):
			e.shut(0.08)
	eyes.clear()
	two.clear()
	_last_eyes = null


## THERE HE IS: out of it on his side, his head flat on the ice toward us and away from the hero, his legs limp beside him.
func _found(m, hero) -> void:
	_count("found", 1)
	_shut()
	_tears_open(m, (mid - m.world).normalized())
	from = m.world
	at_him = from
	_way = (mid - from).normalized()
	m.face = Vector2(1, -1).normalized()
	# (thrown along the ice to where he is best seen: beside the hero, his face clear of him and of whatever stands there)
	var worth := -INF
	for k in 12:
		var way := Vector2.from_angle(k * TAU / 12.0)
		for L in [float(FALL["thrown"]), 1.0, 0.5]:
			var p: Vector2 = from + way * L
			if not ok(m, p, 0.5):
				continue
			for f in [Vector2(1, -1).normalized(), Vector2(-1, 1).normalized()]:
				var v: float = _laid_well(m, p, f, hero) + L * 0.2
				if v > worth:
					worth = v
					at_him = p
					_way = way
					m.face = f
	to("fall", FALL["long"])
	# (he crashes out of it: it is torn open all along him where he will lie, and before him toward us, and closes again when he is long up)
	ground.lane(from, at_him, 0.9, 1.2)
	var along: Vector2 = (m.face + Vector2(1, 1).normalized()).normalized()
	for s in [0.0, 1.0]:
		var c: Vector2 = at_him + Vector2(s, s)
		ground.lane(c - along * 2.2, c + along * 2.8, 0.95, 1.5)
	hear(m, "tumble")
	hero.kick(6.0)
	if ice != null:
		ice.burst(m.world, _way)
	if m.mgr.fx != null:
		m.mgr.fx.hold(0.10)


## How well he is seen lying at `p`, his head to the side `f` looks to: as near to the hero as he is to be, his face clear of the hero and turned from him, nothing before him.
func _laid_well(m, p: Vector2, f: Vector2, hero) -> float:
	var at_ := Iso.to_screen(p.x, p.y)
	var over: float = -1.0 if f.x - f.y > 0.0 else 1.0
	var v: float = -absf(p.distance_to(hero.world) - float(FALL["off"])) * 1.2
	var head: Vector2 = at_ + Vector2(LAID[0][0].x * over, LAID[0][0].y)
	var d: Vector2 = head - Iso.to_screen(hero.world.x, hero.world.y)
	var gap: float = maxf(absf(d.x) - 62.0, maxf(d.y - 32.0, -112.0 - d.y))
	v -= 3.0 - gap * 0.05 if gap < 0.0 else 0.8 * (1.0 - minf(gap / 40.0, 1.0))
	v += 0.7 * clampf((head.x - at_.x) * (at_.x - Iso.to_screen(hero.world.x, hero.world.y).x) / 8000.0, -1.0, 1.0)
	var there: Vector2 = Iso.to_world(head)
	if not ok(m, there, 0.15):
		v -= 0.8
	# (nothing that stands on the lake rises before his face)
	var face := Rect2(at_ + Vector2(-118.0 + 118.0 * (1.0 - over) - 34.0, -30.0), Vector2(68.0, 72.0))
	var L: Dictionary = ground.lake.land
	for q in L["things"]:
		var c: Array = L["cuts"][q[0]]
		var foot: Vector2 = ground.lake.mid + Vector2(q[1], q[2])
		if foot.y > at_.y - 10.0 and face.intersects(Rect2(foot - Vector2(c[4], c[5]), Vector2(c[2], c[5]))):
			v -= 1.6
	for b in (ice.blocks if ice != null else []):
		if is_instance_valid(b) and b.state != "goes" and b.world.x + b.world.y > p.x + p.y - 0.6:
			for q in LAID:
				v -= 1.5 * float(q[1]) if b.covers(at_ + Vector2(q[0].x * over, q[0].y)) else 0.0
	return v


func _fall(m, was: float, hero) -> void:
	var u := clampf(pt / 0.75, 0.0, 1.0)
	if u >= 1.0:
		_off_him(m, hero, pt - was)
	m.world = from.lerp(at_him, 1.0 - pow(1.0 - u, 2.4))
	m._place()
	# (no mist over his face while he lies: it keeps off his head and off the ice before it)
	var bare: float = smoothstep(0.05, 0.2, pt) * (1.0 - smoothstep(1.3, 1.7, pt))
	var over: float = -1.0 if m.face.x - m.face.y > 0.0 else 1.0
	for q in [LAID[0][0], LAID[1][0], LAID[2][0]]:
		var there: Vector2 = Iso.to_world(m.position + Vector2(q.x * over, q.y))
		ground.part(there, 0.85, bare)
		ground.part(there + Vector2(0.75, 0.75), 0.85, bare)
	if crossed(was, pt, FALL["lies"]):
		hero.kick(5.0)
		if ice != null:
			ice.kick_up(m.world, _way, 18, 1.1, ground.lake.snowy(m.world))
	if pt > float(FALL["lies"]) and pt < 0.8 and ice != null and randf() < 0.4:
		ice.kick_up(m.world + _way * randf_range(-0.6, 0.9), _way, 2, 0.5, ground.lake.snowy(m.world))
	if pt >= float(FALL["long"]):
		m.face = faced_after(m, "fall", m.face)
		_hunts(m, hero, 0.6)


# --- the howl, and what it brings down ---

var _ledge := 0.0
var _leap_u := 0.0
var _hops: Array = []
var _hop := 0


func _howl_begins(m, _hero) -> void:
	_count("howl", 0)
	at_him = ground.rock
	to("run")


## To the foot of the plates at full run, straight there, and up as soon as one leap brings him: from whichever side he comes.
func _run_to(m, dt: float, hero) -> void:
	var d: Vector2 = ground.rock + Vector2(0.9, 0.9) - m.world
	_fast = true
	_steps(m, dt, 0.8)
	_steer(m, _free_way(m, d.normalized(), 0.8), 9.0, dt)
	_go(m, PACE["run"] * 1.15, dt, RUN["tiles"])
	_look_up(hero, clampf(pt / 0.8, 0.0, 1.0))
	if m.world.distance_to(ground.rock) < 4.0 and m.face.dot((ground.rock - m.world).normalized()) > 0.7 or pt > 1.8:
		_hops = [[m.world, 0.0], [ground.rock, 0.0]]
		_hop = 0
		to("up")
		hear(m, "leap")


## Between two of his marks: how far, how high.
func _bounds(m) -> void:
	var a: Array = _hops[_hop]
	var b: Array = _hops[_hop + 1]
	_leap_u = clampf(pt / float(BOUND["long"]), 0.0, 1.0)
	var u := clampf((pt - float(BOUND["off"])) / (float(BOUND["down"]) - float(BOUND["off"])), 0.0, 1.0)
	var d: Vector2 = (b[0] as Vector2) - (a[0] as Vector2)
	if d.length() > 0.1:
		m.face = d.normalized()
	m.world = (a[0] as Vector2).lerp(b[0], u)
	_ledge = lerpf(float(a[1]), float(b[1]), u) + (20.0 + 0.25 * absf(float(b[1]) - float(a[1]))) * sin(PI * u)
	m._place()


func _bound_high() -> float:
	return _ledge * 0.5


func _up(m, _was: float, hero) -> void:
	_bounds(m)
	_look_up(hero, 1.0)
	if pt >= float(BOUND["long"]):
		_ledge = 0.0
		m.face = Vector2(1, 0) if hero.world.x - ground.home.x >= hero.world.y - ground.home.y else Vector2(0, 1)
		to("cry")


## THE EYE GOES BACK AND UP: he on the plates, the fall and the moon over him, and the lake round the hero, all in one picture. And there it stays while the ice comes down: it breaks off up there
## and strikes down here before an eye that does not move (an eye that goes down with it makes it hang in the air).
func _look_up(hero, k: float) -> void:
	var p := Iso.to_screen(ground.rock.x, ground.rock.y)
	var see: Vector2 = hero.get_viewport_rect().size
	var box := Rect2(p - Vector2(270, 412), Vector2(540, 454)).merge(Rect2(hero.position - Vector2(60, 80), Vector2(120, 180)))
	hero.look_zoom_want = lerpf(1.0, clampf(minf(see.x / box.size.x, see.y / box.size.y), 0.64, 1.2), k)
	hero.look_pace = 3.0
	hero.look_want = (box.get_center() - hero.position + Vector2(0, 24)) * k


func _cry(m, was: float, hero) -> void:
	_look_up(hero, 1.0)
	if crossed(was, pt, CRY["from"]):
		hear(m, "howl")
		if ice != null:
			# (out of his open jaws, a hand before his eye as his head goes back)
			var ls: Array = m._lit_f.get("lights", []) if m._sprite != null else []
			var way: float = 1.0 if Iso.to_screen(m.face.x, m.face.y).x >= 0.0 else -1.0
			var eye_: Vector2 = m._sprite.position + Vector2(float(ls[0]["dx"]), float(ls[0]["dy"])) * 2.0 * float(m.look) if not ls.is_empty() else Vector2(way * 8.0, -150.0)
			ice.breath(m.position + eye_ + Vector2(way * 25.0, -24.0), way)
	if crossed(was, pt, float(CRY["from"]) + 0.25) and ice != null:
		# (it goes through the ice: cracks run up the fall)
		hear(m, "ice")
		ice.fall_cracks(broke)
	if crossed(was, pt, CRY["breaks"]) and ice != null:
		ice.fall_breaks(m, hero, self, broke, int(CRY["many"]), float(CRY["each"]))
		broke += 1
	if pt >= float(CRY["long"]):
		_down_begins(m, hero)


func _look_at_ice(hero) -> void:
	hero.look_zoom_want = 0.80
	hero.look_pace = 2.2
	hero.look_want = Vector2(clampf((ground.mid.x - hero.position.x) * 0.3, -110.0, 110.0), -92.0)


## Down to him over the ice he called, in leaps from block to block, two at most (snow/wolf_ice.gd lets them fall on his way); each leap is chosen as he takes off. The last brings him where the
## block that is nearest to the hero stands between the two of them: he goes through it at him.
func _down_begins(m, hero) -> void:
	_hops = [[ground.rock, 0.0]]
	_hop = 0
	_over.clear()
	_next_hop(m, hero)
	# (he is not heard: the ice he called is still striking)
	to("down")


var _over: Array = []


func _next_hop(m, hero) -> void:
	var at_: Vector2 = _hops[-1][0]
	# (what the hero stands behind)
	var thru = null
	for b in (ice.blocks if ice != null else []):
		if is_instance_valid(b) and b.state in ["stands", "comes"] and not b in _over and b.world.distance_to(hero.world) < 3.2 and (thru == null or b.world.distance_to(hero.world) < thru.world.distance_to(hero.world)):
			thru = b
	var best = null
	for b in (ice.blocks if ice != null and _over.size() < 2 else []):
		if not is_instance_valid(b) or b == thru or b in _over or not b.stands_in(float(BOUND["down"]) - 0.06):
			continue
		var far: float = b.world.distance_to(at_)
		if far > 5.8 or far < 1.5 or b.world.distance_to(hero.world) < 2.4 or b.world.distance_to(hero.world) > at_.distance_to(hero.world) - (0.0 if b.step else 0.8):
			continue
		if best == null or b.step and not best.step or b.step == best.step and far < best.world.distance_to(at_):
			best = b
	if best != null:
		_over.append(best)
		# (a hand before the middle of it, so that he is seen on it)
		_hops.append([best.world + Vector2(0.12, 0.12), best.top + 4.0, best])
		return
	# (and down onto the lake: behind what the hero stands behind; else as far from him as he leaps. There where the ice hides least of him as he sinks for his leap)
	var end := Vector2.INF
	var least := INF
	if thru != null:
		var w: Vector2 = (thru.world - hero.world).normalized()
		for a in [0.0, 0.3, -0.3, 0.6, -0.6]:
			for r in [2.4, 2.1, 2.7, 3.0]:
				var p: Vector2 = thru.world + w.rotated(a) * r
				var worse: float = _behind_ice(p, hero.world - p) + absf(a) * 3.0 + absf(r - 2.4)
				if worse < least and ok(m, p, 0.55) and p.distance_to(hero.world) < 5.2:
					least = worse
					end = p
	if end == Vector2.INF:
		var d: Vector2 = at_ - hero.world
		for a in [0.0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]:
			for r in [3.6, 4.2, 3.0]:
				var p: Vector2 = hero.world + d.normalized().rotated(a) * r
				var worse: float = _behind_ice(p, hero.world - p) + absf(a) * 1.2 + absf(r - 3.6) * 0.5
				if worse < least and ok(m, p, 0.6) and p.distance_to(at_) < 6.5:
					least = worse
					end = p
	if end == Vector2.INF:
		end = at_ + (hero.world - at_).normalized() * minf(4.0, at_.distance_to(hero.world) * 0.5)
		while not ok(m, end, 0.5) and end.distance_to(hero.world) > 1.5:
			end += (hero.world - end).normalized() * 0.3
	_hops.append([end, 0.0, null])


## How much of him, low on the lake at `p` and turned along `f`, the ice before him hides: his head counts most (all of it, 3), his haunches least; all of him, 6.
func _behind_ice(p: Vector2, f: Vector2) -> float:
	var most := 0.0
	var at_ := Iso.to_screen(p.x, p.y)
	var way := Iso.to_screen(f.x, f.y).normalized()
	for b in (ice.blocks if ice != null else []):
		if not is_instance_valid(b) or b.state == "goes" or b.world.x + b.world.y < p.x + p.y:
			continue
		var on := 0.0
		for q in [[84.0, 0.75], [64.0, 0.75], [40.0, 0.6], [12.0, 0.5], [-20.0, 0.4]]:
			for y in [26.0, 50.0]:
				on += float(q[1]) if b.covers(at_ + way * float(q[0]) - Vector2(0, y)) else 0.0
		most = maxf(most, on)
	return most


func _down(m, was: float, hero) -> void:
	_bounds(m)
	var b: Array = _hops[_hop + 1]
	# (the last leap brings him down to the hero: there one looks now)
	if b[2] == null:
		_look_at_ice(hero)
	else:
		_look_up(hero, 1.0)
	if crossed(was, pt, BOUND["down"]):
		if b[2] != null:
			# (it gives under him, and holds)
			if is_instance_valid(b[2]):
				b[2].trodden()
				hear(m, "lands")
		else:
			hear(m, "claw", 0.0)
			if ice != null:
				ice.kick_up(b[0], m.face, 8, 0.8, false)
	if pt >= float(BOUND["long"]):
		_hop += 1
		if b[2] == null:
			_ledge = 0.0
			m.world = b[0]
			m.face = (hero.world - m.world).normalized()
			# (and at him at once; what he stands behind, he goes through)
			now = "smash"
			second = true
			_crouch_begins(m, hero)
			return
		_count("over", 0)
		_next_hop(m, hero)
		pt = 0.0


## In his leap he goes through whatever ice of his stands in his way.
func _smashes(m, hero, r: float) -> void:
	if ice == null:
		return
	var b = ice.block_at(m.world + m.face * 0.7, r)
	if b != null and b.stands():
		b.smashed(m.face)
		_count("blocks", 0)
		hero.kick(8.0)
		if m.mgr.fx != null:
			m.mgr.fx.hold(0.05)


# --- by the leg ---

var gone_by := 0.0
var blows := 0
var _drag := Vector2.ZERO


## His jaws are round his ankle. Backward with him, in a curve, over free ice.
func _grab(m, hero) -> bool:
	if hero.untouched() or hero._act == "lunge" or hero.has("resolute"):
		return false
	var at_: Vector2 = m.face
	if hero.world.distance_to(m.world) > 0.4:
		at_ = m.face.lerp((hero.world - m.world).normalized(), 0.6).normalized()
	# (back from the leg he has, so that it is in his jaws; from there backward, round to the side where the ice is free for the two of them, and the longer. Nowhere: then it was a bite)
	var best := 1.0
	for a in [0.0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]:
		var f := at_.rotated(a)
		var b: Vector2 = hero.world - Vector2.from_angle(roundf(f.angle() / (PI / 4.0)) * PI / 4.0) * float(_paws["jaws"][0][0])
		if not ok(m, b, 0.5):
			continue
		for side in ([1.0, -1.0] if randf() < 0.5 else [-1.0, 1.0]):
			var long: float = _drags_free(m, b, -f, side) - absf(a) * 0.5
			if long > best:
				best = long
				_drag = -f
				_back = b
				turn = side
	if best <= 1.0:
		return false
	m.face = -_drag
	gone_by = 0.0
	_slips = 0.0
	blows = 0
	to("haul")
	hear(m, "grip")
	m.get_tree().create_timer(0.12).timeout.connect(func() -> void:
		if is_instance_valid(m) and ph == "haul":
			hear(m, "drag")
			_dragging = m.mgr.sfx.last_player)
	return true


var _dragging = null


var _back := Vector2.ZERO
var _slips := 0.0


## How long he can drag one from `p`, backward along `w` and round to this side, before something bars him or the one in his jaws (seconds).
func _drags_free(m, p: Vector2, w: Vector2, side: float) -> float:
	var s := 0.0
	while s < float(LEG["long"]):
		s += 0.1
		w = w.rotated(side * 0.095)
		p += w * lerpf(LEG["from"], LEG["to"], clampf(s / 0.9, 0.0, 1.0)) * 0.1
		var leg := p - w * float(_paws["jaws"][0][0])
		if not ok(m, p, 0.6) or not m.mgr.clear(leg.x, leg.y, 0.3, false):
			return s - 0.1
	return s


func _haul(m, _was: float, dt: float, hero) -> void:
	if not hero.alive:
		_let_go(m, hero)
		_hunts(m, hero)
		return
	# (he sprang at him, and springs back off him with the leg, onto his haunches; from there on he drags)
	var yanks: bool = pt < float(LEG["yank"])
	if yanks:
		m.world = m.world.move_toward(_back, 13.0 * dt)
	var k := clampf((pt - float(LEG["yank"])) / 0.9, 0.0, 1.0)
	var pace := lerpf(LEG["from"], LEG["to"], k) if not yanks else 0.0
	# (backward, round in a curve; away from what stands there)
	var w := _drag.rotated(turn * 0.95 * dt) if not yanks else _drag
	for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
		if ok(m, m.world + w.rotated(a) * 1.3, 0.6):
			w = w.rotated(clampf(a, -3.0 * dt, 3.0 * dt))
			break
	_drag = w.normalized()
	m.face = -_drag
	var before: Vector2 = m.world
	if ok(m, m.world + _drag * pace * dt, 0.5):
		m.world += _drag * pace * dt
	m._place()
	gone_by += m.world.distance_to(before)
	gt += dt
	_score(m, "haul", posmod(floori(gt * 20.0), 16), m.face)
	# (his ankle where the jaws are shut, whichever way he is seen; the rest of him trails behind it)
	hero.held = maxf(hero.held, 0.12)
	var J: Array = _paws["jaws"][posmod(floori(gt * 20.0), 16)]
	# (as he is drawn: the nearest of his eight sides)
	var way := Vector2.from_angle(roundf(m.face.angle() / (PI / 4.0)) * PI / 4.0)
	var p: Vector2 = m.world + way * float(J[0]) + _left_of(way) * float(J[1])
	if not yanks and m.mgr.clear(p.x, p.y, 0.25, false):
		hero.world = hero.world.move_toward(p, dt * 16.0)
	hero.position = Iso.to_screen(hero.world.x, hero.world.y)
	hero.dragged = {"way": way, "t": pt, "off": 0.0, "up": float(J[2]) - 20.0}
	# (something stands between them that he cannot be pulled through: the leg slips out)
	_slips = _slips + dt if hero.world.distance_to(p) > 1.0 and not yanks else 0.0
	if _slips > 0.25:
		_let_go(m, hero)
		_hunts(m, hero, 0.4)
		return
	if ice != null and randf() < 0.5:
		ice.kick_up(hero.world, m.face, 2, 0.5, ground.lake.snowy(hero.world))
	if _struck_now():
		blows += 1
	if blows >= int(LEG["blows"]) or hero.untouched():
		_count("freed", 1)
		_let_go(m, hero)
		hear(m, "tumble", -4.0)
		bit = false
		m.face = -_drag
		_way = _drag
		_reels(m, hero)
		return
	if pt >= float(LEG["long"]):
		_let_go(m, hero)
		_blow(m, hero, LEG["blow"], "claw")
		hero.knock(m.face, 1.6)
		_hunts(m, hero, 0.6)


## Struck on the muzzle: back from him, his feet going from under him.
func _reels(m, hero) -> void:
	m.face = _way
	_slides(m, hero)


func _let_go(_m, hero) -> void:
	if _dragging != null and is_instance_valid(_dragging) and _dragging.stream != null and "wolfn_drag" in _dragging.stream.resource_path:
		_dragging.stop()
	_dragging = null
	if hero != null and is_instance_valid(hero) and not hero.dragged.is_empty():
		hero.dragged = {}
		hero.held = 0.0
