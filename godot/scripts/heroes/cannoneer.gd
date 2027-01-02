## THE CANNONEER (six.gd; the frame he shares, six_kit.gd). One way of playing: he lays powder and sets it off with a ship's gun.
##   TAP, CANNON SHOT     90%, slow, bursts 1.6 tiles round where it strikes for six tenths of that (kit.gd _ball_burst). It sets off every keg it meets or bursts by, but those he stood
##                        at as he fired: the one at his feet burns down while he shoots on.
##   HOLD, POWDER KEG     put down at his feet; it goes up after 3 s or as a ball bursts by it, 100%, 2.5 tiles. Three charges: the kegs on his back. HARD BOOT (cnboot): it is
##                        kicked to where he aims, 4 tiles at most, and hits whom it meets on the way. (his words, 27 Dec 2026: “I want the barrel for the cannoneer to have
##                        a larger radius to start with and I want it to be set down at his feet instead of sliding to a target.  Have a talent add the kick if you want”)
##   BIG, THE BIG ONE     a charge. A ring up to 9 tiles off, 2, 3, 4 tiles round: 200, 330, 520%, and every keg in it with it; the shot throws him
##                        back 1, 2, 3 tiles, and nothing touches him while he flies. He loads while he walks, and stops to fire (heroes/big/cannoneer.gd).
##   THE ROLL TURNED      (cnkick) a shot into the floor throws him four tiles, and burns who stood there.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"fuse": 3.0, "kegs": 3, "touch": 0.55, "round": [2.0, 3.0, 4.0], "dmg": [2.0, 3.3, 5.2], "back": [1.0, 2.0, 3.0], "fly": 0.45, "kick": 4.0, "kickDmg": 0.8, "kickR": 1.6,
	"boot": 4.0, "bootDmg": 0.5, "bootR": 0.45, "by": 1.0}

## {x, y, t: seconds left, frac, age}
var kegs: Array = []
## the big ball in the air: {from, to, t, dur, step, frac}
var balls: Array = []
## HIS OWN UNIQUES (new_uniques.gd; off, there is none of them to wear): cannoneer_own.gd; null as long as he has worn none.
var own_u = null
func wears(id: String) -> bool:
	return own_u != null and own_u.wears(id)
var fired := 0
var laid := 0
var blown := 0


## Whether he is seen drawn new now (first/cannoneer.gd).
func large() -> bool:
	return h.first != null and h.first.has_method("told") and h.first.lists.has("tap1")


## THE BARREL IS DOWN WHEN ONE SEES IT DOWN: drawn new he lifts it, hugs it and sets it at his feet, nine pictures (today's 0.24 seconds are a slap on its lid). Ring, fuse and balls go by the same moment.
const SETS_DOWN := 0.295
var _barrel_def := {}
## HIS SHOT LEAVES IN THE PICTURE OF THE FLASH, drawn new: he sets his feet and fires, four pictures after the press (0.33 seconds till then). What it is quicker to the flash it is longer after it: his pace is today's.
const FIRES := 4.0 / 30.0
var _shot_def := {}

func _def(i: int) -> Dictionary:
	var d := super(i)
	if i == 0 and str(d.get("id", "")) == "cnshot" and large():
		if _shot_def.get("of") == null or not is_same(_shot_def["of"], d):
			_shot_def = {"of": d, "def": d.merged({"windup": FIRES, "follow": float(d["follow"]) + float(d["windup"]) - FIRES}, true)}
		return _shot_def["def"]
	if i != 1 or str(d.get("id", "")) != "cnkeg" or not large():
		return d
	if _barrel_def.get("of") == null or not is_same(_barrel_def["of"], d):
		_barrel_def = {"of": d, "def": d.merged({"windup": SETS_DOWN}, true)}
	return _barrel_def["def"]


## (six_kit.gd swing tells the strike its arc on the move's own definition, which the strike reads: not on the quicker one made of it above)
func swing(i: int, from: Vector2, way: Vector2, frac: float, n: int, echo: bool, reach: float, cos_: float) -> void:
	_def(i)
	if i != 0 or not large() or _shot_def.is_empty():
		super(i, from, way, frac, n, echo, reach, cos_)
		return
	var d: Dictionary = _shot_def["of"]
	var was := [d.get("arc", false), d.get("arcCos")]
	d["arc"] = true
	d["arcCos"] = cos_
	super(i, from, way, frac, n, echo, reach, cos_)
	d["arc"] = was[0]
	d["arcCos"] = was[1]


## CANNONBALL IS A COMBO OF TWO, drawn new (his pick, 30 December 2026), the second the greater; else three, as it was.
func chain() -> int:
	return 2 if large() else 3


## (class_words.gd: FINISHER on his tap, drawn new) Whether the shot he is at is his last.
func combo_ends():
	return blow == chain() - 1


## (worn: the kegs on his back)
func worn() -> Dictionary:
	return {"k": charges[1] / float(maxi(1, max_charges[1])), "n": charges[1], "of": max_charges[1]}


func more_charges() -> Dictionary:
	return {1: int(N["kegs"]) + (1 if h.has("cnfour") else 0)}


func guard() -> float:
	return 0.88 if h.has("cnbelly") else 1.0


func firm() -> bool:
	return h.has("cnfirm")


func on_hit(m, i: int, _dmg: float) -> void:
	if i == 0:
		if h.has("cnhot"):
			alight(m, 0.3)
		if h.has("cnchainshot"):
			slow(m, 0.25)
	elif i == 1 and h.has("cnnails"):
		cut(m, 0.6)


func on_kill(_m) -> void:
	if h.has("cnbring") and charges[1] < max_charges[1]:
		cd[1] -= 1.0


func tap_k() -> float:
	return 0.85


func _release_sound(_def_: Dictionary) -> void:
	snd("cn_shot", "explode", linear_to_db(0.45) if h.sfx._takes_of("cn_shot").is_empty() else -3.5, "shot", linear_to_db(0.9))


func _tap(_blow: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	if own_u != null:
		if first and n == 0:
			own_u.lights()
		if own_u.mouths(from, way, _to, frac, n, first) or own_u.rolls_it(from, way, frac, n, first):
			_kicks(_blow, from, way, n, first)
			return
	if h.has("cnbutt") and _butt(from, way, frac, n, first):
		return
	var far: float = float(_def(0)["range"]) + (3.0 if h.has("cnlong") else 0.0)
	shoot(0, from, way.rotated(0.16 * n * (1 if n % 2 == 1 else -1)), far, frac, [], n, false, {"look": "ball", "cannon": true, "nth": _blow})
	# (GRAPESHOT, every third shot: of a combo of two it is counted for itself)
	if h.has("cngrape") and n == 0 and (fired % 3 == 2 if chain() != 3 else _blow == 2):
		for a in [-0.36, -0.18, 0.18, 0.36]:
			shoot(0, from, way.rotated(a), far * 0.7, frac * 0.4 / float(_def(0)["dmg"]), [], 1, true, {"look": "ball", "cannon": true, "nth": _blow})
	_kicks(_blow, from, way, n, first)


## The shot is out: the kick of it, in him and in what stands at his feet.
func _kicks(_blow: int, from: Vector2, way: Vector2, n: int, first: bool) -> void:
	if own_u != null and first and n == 0:
		own_u.loaded = 0.0
	fired += 1
	if own_u != null and n == 0 and _blow == chain() - 1:
		own_u.swivels(1.0 if first else 0.5, way)
	if first and n == 0:
		# (DRAWN NEW, first/cannoneer.gd: the kick is in him; the picture goes with the greater shot only)
		if not large():
			h.kick(1.2)
		# (the kick of it: half a step back)
		var was: Vector2 = h.world
		h._slide(-way * 0.22)
		for g in kegs:
			g["back"] = (g.get("back", Vector2.ZERO) as Vector2) + h.world - was
		_say({"t": "cnShot", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "n": _blow})


## The Butt: somebody right before him is struck with the gun itself.
var butts := 0
func _butt(from: Vector2, way: Vector2, frac: float, n: int, first: bool) -> bool:
	var m = h.monsters.strike_target(from, way, 1.8) if h.monsters != null else null
	if m == null or m.state == "sleep":
		return false
	var k: float = 1.6 / float(_def(0)["dmg"])
	var wide: bool = h.has("cnwide")
	var there: Array = foes().filter(func(o): return o == m or (wide and o.world.distance_to(from) <= 1.8 + o.r and (o.world - from).normalized().dot(way) >= 0.0))
	if wide:
		swing(0, from, way, frac * k, n, not first, 1.8, 0.0)
	else:
		h._strike(0, from, way, frac * k, n, not first, 1.8)
	for o in there:
		if is_instance_valid(o) and not o.dead:
			o.throw_from(from, 1.5)
			if h.has("cnbell"):
				o.stun_for(0.8, "", true)
	butts += 1
	return true


func _hold(from: Vector2, way: Vector2, to: Vector2, frac: float, n: int, _first: bool) -> void:
	if own_u != null and (own_u.keeps(frac, _first and n == 0) or own_u.loads(frac)):
		return
	# (THE BARREL, his own pictures: it stands where his arms set it down; HARD BOOT: from there it skids over the floor to where he aims: cannoneer_look.gd)
	var boot: bool = h.has("cnboot")
	var at := _reach_point(to, float(N["boot"])) if boot else from
	var hand := set_down()
	if at == from and hand != Vector2.INF:
		# (a wall or a pillar before him: as far towards it as there is room for a barrel)
		for k in [1.0, 0.85, 0.7, 0.55]:
			var p := from.lerp(hand, k)
			if h.map.fits(p.x, p.y, 0.22):
				at = p
				break
	var there := at
	at += Vector2(-way.y, way.x) * 0.8 * n
	lay(at if h._clear(at.x, at.y) or n == 0 and at == there and hand != Vector2.INF else from, frac)
	if kegs.is_empty():
		return
	var g: Dictionary = kegs[-1]
	var stands := Vector2(g["x"], g["y"])
	if hand != Vector2.INF and (boot or n == 0):
		g["hand"] = hand if boot else stands
		g["held"] = _first and n == 0
	if boot and stands.distance_to(from) > 0.3:
		# (it leaves his arms a tenth of a second after it is down, as in his pictures)
		g["boot"] = {"from": hand if hand != Vector2.INF else from, "t": -(h.first.boots() if large() else 0.1), "had": [], "frac": frac * float(N["bootDmg"])}


## How long a barrel kicked slides over so many tiles, seconds; and where it is `t` seconds after it was kicked.
static func slides(off: float) -> float:
	return 0.1 + 0.07 * off


static func slid(from: Vector2, to: Vector2, t: float) -> Vector2:
	var k := clampf(t / slides(from.distance_to(to)), 0.0, 1.0)
	return from.lerp(to, 1.0 - (1.0 - k) * (1.0 - k))


## HARD BOOT: the barrel on its way strikes everyone it meets, once each.
func _sliding(g: Dictionary, dt: float) -> void:
	var b: Dictionary = g["boot"]
	var to := Vector2(g["x"], g["y"])
	var was := slid(b["from"], to, float(b["t"]))
	b["t"] = float(b["t"]) + dt
	if float(b["t"]) > 0.0:
		sweep(1, was, slid(b["from"], to, float(b["t"])), float(N["bootR"]), float(b["frac"]), b["had"])
	if float(b["t"]) >= slides((b["from"] as Vector2).distance_to(to)):
		g.erase("boot")


# --- HIS BALLS AND HIS BARRELS (his words, 27 Dec 2026, told that a ball sets one off: “I don't think that actually works.  I'm pretty sure I've shot barrels and they didn't go off”:
# only a ball that flew into one did; one that burst on an enemy beside it did not) ---

## A ball leaves alone the barrels he stands at as it is fired (its own kick, that throws him back from them, not counted): they burn down while he shoots on.
func shoot(i: int, from: Vector2, u: Vector2, reach: float, frac: float, hit: Array, k := 0, volley := false, more := {}) -> Dictionary:
	var p := super(i, from, u, reach, frac, hit, k, volley, more)
	if p.get("cannon", false):
		p["by"] = kegs.filter(func(g): return (h.world - (g.get("back", Vector2.ZERO) as Vector2)).distance_to(Vector2(g["x"], g["y"])) <= float(N["by"]))
	return p


func _leaves(p: Dictionary, g: Dictionary) -> bool:
	return (p.get("by", []) as Array).any(func(q): return is_same(q, g))


## (which ball it is that bursts: its picture is told by it)
var _burst_of := {}
## (the last places a ball of his burst at, and how wide: for the checks)
var _bursts: Array = []


## A ball has burst at `at`: every barrel its burst reaches goes off.
func _burst_by(p: Dictionary, at: Vector2) -> void:
	if not p.get("cannon", false):
		return
	var rad: float = float(T["swap"]["ball"]["r"]) * float(h.loadout.r(int(p["skill"]))["size"])
	_bursts.append([at, rad])
	if own_u != null:
		own_u.blast_at(at)
	if _bursts.size() > 20:
		_bursts.pop_front()
	for g in kegs:
		if Vector2(g["x"], g["y"]).distance_to(at) <= rad and not _leaves(p, g):
			g["t"] = 0.0


func _ball_burst(p: Dictionary, m) -> void:
	var at: Vector2 = m.world
	_burst_of = p
	super(p, m)
	_burst_of = {}
	_burst_by(p, at)


## (SPLITTING: a copy of his ball that strikes at `at`: city_words.gd; it has no burst of its own)
func copy_lands(i: int, at: Vector2, r: float) -> void:
	if i != 0:
		return
	for g in kegs:
		if Vector2(g["x"], g["y"]).distance_to(at) <= float(N["touch"]) + r and (h.world - (g.get("back", Vector2.ZERO) as Vector2)).distance_to(Vector2(g["x"], g["y"])) > float(N["by"]):
			g["t"] = 0.0


## Where on the floor the barrel leaves his arms, as he is turned now (tiles); INF without his own pictures.
func set_down() -> Vector2:
	if large():
		return h.first.set_down()
	var at = h.art.lists.get("hold", {}).get("stands") if own() else null
	if not at is Array:
		return Vector2.INF
	return h.world + Iso.to_world(Vector2(at[h._side][0], at[h._side][1]))


func lay(at: Vector2, frac: float) -> void:
	kegs.append({"x": at.x, "y": at.y, "t": 1.5 if h.has("cnshort") else float(N["fuse"]), "frac": frac, "age": 0.0})
	if wears("camatch"):
		kegs[-1]["t"] = float(own_u.N["wait"])
	if own_u != null:
		own_u.laid(kegs[-1])
	while kegs.size() > maxi(int(more_charges()[1]) * int(h.loadout.r(1)["count"]), int(own_u.N["lie"]) if wears("camatch") else 0):
		_boom(kegs.pop_front())
	laid += 1
	snd("cn_keg_down", "trapSet", 0.0)
	_say({"t": "cnKeg", "x": at.x, "y": at.y})


func _thump(at: Vector2) -> void:
	snd("cn_keg_down", "trapSet", 0.0)
	_say({"t": "cnKeg", "x": at.x, "y": at.y})


## THE BARREL SKIDS (cannoneer_look.gd: it has left his arms and slides `secs` to where it stands): the slide heard from its beginning, and as it stands the knock,
## which each take has at a place of its own (seconds).
const KNOCKS := {"cn_keg_skid_1": 0.55, "cn_keg_skid_2": 0.43}
func skids(secs: float) -> void:
	snd("cn_keg_skid", "", 0.0)
	var p = h.sfx.last_player
	var take: String = p.stream.resource_path.get_file().get_basename() if p != null and p.stream != null else ""
	if not KNOCKS.has(take):
		return
	_after(secs, func() -> void:
		if is_instance_valid(p) and p.playing and p.stream != null and p.stream.resource_path.get_file().get_basename() == take and p.get_playback_position() < float(KNOCKS[take]):
			p.seek(float(KNOCKS[take])))


func _goes_on(dt: float) -> void:
	if own_u == null and h.uniques != null and h.uniques.worn.any(func(id): return preload("res://scripts/heroes/new_uniques.gd").ALL.has(id)):
		own_u = preload("res://scripts/heroes/cannoneer_own.gd").new(self)
	if own_u != null:
		own_u.step(dt)
	for k in range(kegs.size() - 1, -1, -1):
		if k >= kegs.size():
			continue
		var g: Dictionary = kegs[k]
		g["t"] = float(g["t"]) - dt
		g["age"] = float(g["age"]) + dt
		var at := Vector2(g["x"], g["y"])
		if g.has("boot"):
			_sliding(g, dt)
		# (all of the way a ball has flown since, not only where it is now)
		var met := func(p: Dictionary) -> bool:
			var now := Vector2(p["x"], p["y"])
			return p.get("cannon", false) and Geometry2D.get_closest_point_to_segment(at, now - Vector2(p["vx"], p["vy"]) * minf(dt, float(p["age"])), now).distance_to(at) <= float(N["touch"]) + float(p["r"]) and not _leaves(p, g)
		var hit: bool = shots.any(met)
		if not hit and h.has("cntrip") and not g.has("boot") and float(g["age"]) > 0.35 and foes().any(func(m): return m.world.distance_to(at) <= 0.8 + m.r):
			kegs.remove_at(k)
			_boom(g, 1.3)
			continue
		if hit or float(g["t"]) <= 0.0:
			if hit:
				for p in shots:
					if met.call(p):
						p["dist"] = 0.0
			kegs.remove_at(k)
			_boom(g)
	for k in range(balls.size() - 1, -1, -1):
		var b: Dictionary = balls[k]
		b["t"] = float(b["t"]) + dt
		if float(b["t"]) >= float(b["dur"]):
			balls.remove_at(k)
			_lands(b)


## (a keg blown sets off those its burst reaches, a moment after)
func _boom(g: Dictionary, k := 1.0, wide := 0.0) -> void:
	var at := Vector2(g["x"], g["y"])
	var rad: float = (wide if wide > 0.0 else keg_r()) * float(h.loadout.r(1)["size"])
	blown += 1
	if g.get("match", false):
		k *= float(own_u.N["match"])
	if own_u != null:
		own_u.blast_at(at)
	snd("cn_keg_blow", "trapBoom", 0.0)
	h.kick(2.0)
	_say({"t": "cnBoom", "x": at.x, "y": at.y, "r": rad, "keg": true})
	if g.get("set_off", false) and h.has("cnchain"):
		k *= 1.4
	h.burst_from = [at, rad, 1.5]
	h._blast(1, at, rad, float(g["frac"]) * k, "blast", true, -4.0)
	h.burst_from = []
	for o in kegs:
		if Vector2(o["x"], o["y"]).distance_to(at) <= rad:
			o["t"] = minf(float(o["t"]), 0.12)
			o["set_off"] = true


func keg_r() -> float:
	return 3.5 if h.has("cnbigger") else float(_def(1)["radius"])


# --- THE BIG ONE ---

func ring_r(step: int) -> float:
	return float(N["round"][clampi(step, 1, 3) - 1]) * float(h.loadout.r(2)["size"])


func _go(step: int, from: Vector2, way: Vector2, spot: Vector2, frac: float, _first: bool) -> void:
	if own_u != null and own_u.sails(step, spot, frac, _first):
		return
	if h.has("cnbroad"):
		for k in 3:
			var at: Vector2 = _reach_point(spot + way * 1.8 * (k - 1), 3.0, spot)
			balls.append({"from": from, "to": at, "t": -0.18 * k, "dur": float(N["fly"]), "step": step, "frac": frac * 0.5})
	else:
		balls.append({"from": from, "to": spot, "t": 0.0, "dur": float(N["fly"]), "step": step, "frac": frac})
	snd("cn_big_go", "explode", linear_to_db(0.9), "slam", linear_to_db(0.7))
	h.kick(2.0 + step)
	_say({"t": "cnShot", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "big": true, "n": step})


## Thrown back by it (heroes/big/cannoneer.gd), he lands.
func comes_down() -> void:
	snd("cn_heels", "", -6.0 if h.has("cnland") else 0.0)
	if h.has("cnland"):
		snd("cn_lands", "slam", linear_to_db(0.9))
		h.kick(3.0)
		_say({"t": "cnBoom", "x": h.world.x, "y": h.world.y, "r": 2.0})
		h._blast(2, h.world, 2.0, 1.5, "land", false, -4.0)


func _lands(b: Dictionary) -> void:
	var step := clampi(int(b["step"]), 1, 3)
	var at: Vector2 = b["to"]
	var rad := ring_r(step)
	snd("cn_big_blow", "trapBoom", 0.0, "explode", linear_to_db(1.0))
	h.kick(3.0 + step)
	if own_u != null:
		own_u.blast_at(at)
	_say({"t": "cnBig", "x": at.x, "y": at.y, "r": rad, "n": step})
	h.burst_from = [at, rad, 2.1]
	last_big["hits"] = int(last_big.get("hits", 0)) + h._blast(2, at, rad, float(b["frac"]) * float(N["dmg"][step - 1]), "blast", true, -2.0)
	h.burst_from = []
	for g in kegs:
		if Vector2(g["x"], g["y"]).distance_to(at) <= rad + 0.3:
			g["t"] = minf(float(g["t"]), 0.1)


# --- the roll turned ---

func roll_kind() -> String:
	return "cnkick" if h.has("cnkick") else ""


func roll_begins(mv: Dictionary) -> void:
	if own_u != null:
		own_u.strikes()
	var free: bool = Aimed.FreeWords.on()
	if h.has("cnleave") and (not free or charges[1] > 0):
		# (THE ROLL IS FREE: it is one of his three)
		if free:
			charges[1] -= 1
			if cd[1] <= 0.0:
				cd[1] = float(h.loadout.r(1)["cooldown"])
				full[1] = maxf(0.01, cd[1])
		lay(mv["from"], float(h.loadout.r(1)["count_dmg"]))
	if mv["kind"] != "cnkick" or free:
		return
	mv["to"] = h.roll._end_of(mv["from"], mv["dir"], float(N["kick"]))
	mv["safe"] = float(mv["dur"])
	snd("cn_kick", "explode", linear_to_db(0.6))
	_say({"t": "cnBoom", "x": mv["from"].x, "y": mv["from"].y, "r": float(N["kickR"])})
	h._blast(0, mv["from"], float(N["kickR"]), float(N["kickDmg"]) / float(_def(0)["dmg"]), "land", false, -4.0)


## THE CANNONBALL (free_roll.gd BIG cnkick, his list `cannonball`): two running steps, a leap, and down flat on his belly. Everyone near him is struck, and staggers.
func roll_goes(mv: Dictionary, _dt: float) -> void:
	if mv["kind"] != "cnkick" or not Aimed.FreeWords.on() or float(mv["t"]) < float(mv["dur"]) or mv["struck"]:
		return
	mv["struck"] = true
	var at: Vector2 = h.world
	snd("cn_belly", "cn_lands", 0.0, "slam", -2.0)
	h.kick(6.0)
	if h.monsters != null and h.monsters.fx != null:
		h.monsters.fx.hold(0.07)
	_say({"t": "cnBelly", "x": at.x, "y": at.y, "r": float(N["kickR"])})
	h._blast(0, at, float(N["kickR"]), float(N["kickDmg"]) / float(_def(0)["dmg"]), "land", false, -4.0)
	for m in foes():
		if not m.dead and m.world.distance_to(at) <= float(N["kickR"]) + m.r:
			m.stagger_from(at)


func _gone() -> void:
	if own_u != null:
		own_u.clear()
	kegs.clear()
	balls.clear()


# --- his own pictures ---

const Bodies := ["Deck Gun", "Brass Gun", "Siege Gun"]
func colours() -> void:
	if h.art.more.has("looks"):
		var n: String = ["dockside", "drowned", "stormbell", "redmaw"][weapon_look(Bodies)]
		h.art.relit(n, h.art.more["looks"][n])


## (BEAR HUG: his arms are full; BIG MOUTH: there is room for one barrel in the gun)
func _use_basic(at: Vector2) -> void:
	if own_u == null or own_u.hug.is_empty():
		super(at)


func _use_skill(i: int, at: Vector2) -> void:
	if own_u != null and (not own_u.hug.is_empty() or i == 1 and own_u.loaded > 0.0):
		if own_u.hug.is_empty():
			tell("Loaded")
		return
	super(i, at)


## The picture of his hold in which he has the barrel up against his chest.
const HUGS := 5
## (the barrel down, he takes his gun up again: seen out to its end where he stands)
func own_picture(_moving: bool) -> Array:
	# (BEAR HUG: the barrel against his chest, both arms round it)
	if own_u != null and not own_u.hug.is_empty():
		_shown = ["hold", HUGS]
		return [Art.number("hold"), HUGS]
	if not attack.is_empty() and int(attack["skill"]) == 1:
		_tail = {"n": "hold", "at": _clock - float(attack["age"]) + float(attack["wind"])}
	return []


## THE SLAP ON THE BARREL'S LID (his list `hold`, pictures 12 to 15) is the kick's: without HARD BOOT he sets it down, lets go and stands up.
const SLAP := [12, 16]
func named(n_: String, t: float, loop := false, wind := -1.0) -> Array:
	var out := super(n_, t, loop, wind)
	if own() and n_ == "hold" and not out.is_empty() and not h.has("cnboot") and int(_shown[1]) >= SLAP[0]:
		_shown[1] = mini(int(_shown[1]) + SLAP[1] - SLAP[0], int(h.art.lists["hold"]["n"]) - 1)
		out[1] = _shown[1]
	return out


## How many kegs are on his back in the picture he is in: one less from the picture he has it in his hand.
func on_back() -> int:
	var in_hand: bool = not windup.is_empty() and int(windup["skill"]) == 1 and int(_shown[1]) >= 5
	return clampi(charges[1] - (1 if in_hand else 0), 0, 3)


## The ball's burst in his own paint, not the common one.
func _say(e: Dictionary) -> void:
	if own() and str(e["t"]) == "burst" and look != null and is_instance_valid(look):
		snd("cn_ball_blow", "", linear_to_db(0.8))
		look.on_event({"t": "cnBall", "x": e["x"], "y": e["y"], "n": int(_burst_of.get("nth", 0)), "small": bool(_burst_of.get("volley", false))}, h.fx)
		return
	super(e)


func _end_shot(p: Dictionary) -> void:
	_burst_by(p, Vector2(p["x"], p["y"]))
	if own() and look != null and is_instance_valid(look):
		snd("cn_ball_blow", "", linear_to_db(0.8))
		look.on_event({"t": "cnBall", "x": p["x"], "y": p["y"], "n": int(p.get("nth", 0)), "small": bool(p.get("volley", false))}, h.fx)
	super(p)
