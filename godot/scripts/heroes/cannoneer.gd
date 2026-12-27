## THE CANNONEER (six.gd; the frame he shares, six_kit.gd). One way of playing: he lays powder and sets it off with a ship's gun.
##   TAP, CANNON SHOT     90%, slow, bursts 1.6 tiles round where it strikes for six tenths of that (kit.gd _ball_burst). It sets off a keg it meets.
##   HOLD, POWDER KEG     put down where he aims, 3 tiles at most (nobody about: at his feet); it goes up after 3 s or as a ball meets it, 100%, 1.6
##                        tiles. Three charges: the kegs on his back.
##   BIG, THE BIG ONE     a charge. A ring up to 9 tiles off, 2, 3, 4 tiles round: 200, 330, 520%, and every keg in it with it; the shot throws him
##                        back 1, 2, 3 tiles, and nothing touches him while he flies. He loads while he walks, and stops to fire (heroes/big/cannoneer.gd).
##   THE ROLL TURNED      (cnkick) a shot into the floor throws him four tiles, and burns who stood there.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"fuse": 3.0, "kegs": 3, "touch": 0.55, "round": [2.0, 3.0, 4.0], "dmg": [2.0, 3.3, 5.2], "back": [1.0, 2.0, 3.0], "fly": 0.45, "kick": 4.0, "kickDmg": 0.8, "kickR": 1.6}

## {x, y, t: seconds left, frac, age}
var kegs: Array = []
## the big ball in the air: {from, to, t, dur, step, frac}
var balls: Array = []
var fired := 0
var laid := 0
var blown := 0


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
	if h.has("cnbutt") and _butt(from, way, frac, n, first):
		return
	var far: float = float(_def(0)["range"]) + (3.0 if h.has("cnlong") else 0.0)
	shoot(0, from, way.rotated(0.16 * n * (1 if n % 2 == 1 else -1)), far, frac, [], n, false, {"look": "ball", "cannon": true, "nth": _blow})
	if h.has("cngrape") and _blow == 2 and n == 0:
		for a in [-0.36, -0.18, 0.18, 0.36]:
			shoot(0, from, way.rotated(a), far * 0.7, frac * 0.4 / float(_def(0)["dmg"]), [], 1, true, {"look": "ball", "cannon": true, "nth": _blow})
	fired += 1
	if first and n == 0:
		# (DRAWN LARGE, first/cannoneer.gd: the kick is in him, the picture is not shaken for a plain shot)
		if not large():
			h.kick(1.2)
		# (the kick of it: half a step back)
		h._slide(-way * 0.22)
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
	var near = near_to(to, 1.5, [], false)
	var at := _reach_point(to, float(_def(1)["range"])) if near != null or to.distance_to(from) > 0.3 and Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) else from
	# (THE BARREL, his own pictures: it stands where his arms set it down; aimed further off, his slap sends it skidding there over the floor: cannoneer_look.gd)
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
	if hand != Vector2.INF and not kegs.is_empty():
		kegs[-1]["hand"] = hand
		kegs[-1]["held"] = _first and n == 0


## Where on the floor the barrel leaves his arms, as he is turned now (tiles); INF without his own pictures.
func set_down() -> Vector2:
	var at = h.art.lists.get("hold", {}).get("stands") if own() else null
	if not at is Array:
		return Vector2.INF
	return h.world + Iso.to_world(Vector2(at[h._side][0], at[h._side][1]))


func lay(at: Vector2, frac: float) -> void:
	kegs.append({"x": at.x, "y": at.y, "t": 1.5 if h.has("cnshort") else float(N["fuse"]), "frac": frac, "age": 0.0})
	while kegs.size() > int(more_charges()[1]) * int(h.loadout.r(1)["count"]):
		_boom(kegs.pop_front())
	laid += 1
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
	for k in range(kegs.size() - 1, -1, -1):
		if k >= kegs.size():
			continue
		var g: Dictionary = kegs[k]
		g["t"] = float(g["t"]) - dt
		g["age"] = float(g["age"]) + dt
		var at := Vector2(g["x"], g["y"])
		var hit: bool = shots.any(func(p): return p.get("cannon", false) and Vector2(p["x"], p["y"]).distance_to(at) <= float(N["touch"]) + float(p["r"]))
		if not hit and h.has("cntrip") and float(g["age"]) > 0.35 and foes().any(func(m): return m.world.distance_to(at) <= 0.8 + m.r):
			kegs.remove_at(k)
			_boom(g, 1.3)
			continue
		if hit or float(g["t"]) <= 0.0:
			if hit:
				for p in shots:
					if p.get("cannon", false) and Vector2(p["x"], p["y"]).distance_to(at) <= float(N["touch"]) + float(p["r"]):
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
func _boom(g: Dictionary, k := 1.0) -> void:
	var at := Vector2(g["x"], g["y"])
	var rad: float = keg_r() * float(h.loadout.r(1)["size"])
	blown += 1
	snd("cn_keg_blow", "trapBoom", 0.0)
	h.kick(2.0)
	_say({"t": "cnBoom", "x": at.x, "y": at.y, "r": rad})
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
	return 2.2 if h.has("cnbigger") else float(_def(1)["radius"])


# --- THE BIG ONE ---

func ring_r(step: int) -> float:
	return float(N["round"][clampi(step, 1, 3) - 1]) * float(h.loadout.r(2)["size"])


func _go(step: int, from: Vector2, way: Vector2, spot: Vector2, frac: float, _first: bool) -> void:
	if h.has("cnbroad"):
		for k in 3:
			var at: Vector2 = _reach_point(spot + way * 1.8 * (k - 1), 3.0, spot)
			balls.append({"from": from, "to": at, "t": -0.18 * k, "dur": float(N["fly"]), "step": step, "frac": frac * 0.5})
	else:
		balls.append({"from": from, "to": spot, "t": 0.0, "dur": float(N["fly"]), "step": step, "frac": frac})
	snd("cn_big_go", "explode", linear_to_db(0.9), "slam", linear_to_db(0.7))
	h.kick(2.0 + step)
	_say({"t": "cnShot", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "big": true})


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
	kegs.clear()
	balls.clear()


# --- his own pictures ---

const Bodies := ["Deck Gun", "Brass Gun", "Siege Gun"]
func colours() -> void:
	if h.art.more.has("looks"):
		var n: String = ["dockside", "drowned", "stormbell", "redmaw"][weapon_look(Bodies)]
		h.art.relit(n, h.art.more["looks"][n])


## (the barrel down, he takes his gun up again: seen out to its end where he stands)
func own_picture(_moving: bool) -> Array:
	if not attack.is_empty() and int(attack["skill"]) == 1:
		_tail = {"n": "hold", "at": _clock - float(attack["age"]) + float(attack["wind"])}
	return []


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


## (which ball it is that bursts: its picture and what it does to those round it are told by it)
var _burst_of := {}
func _ball_burst(p: Dictionary, m) -> void:
	_burst_of = p
	if large():
		h.burst_from = [m.world, float(T["swap"]["ball"]["r"]) * float(h.loadout.r(int(p["skill"]))["size"]), 1.2]
	super(p, m)
	h.burst_from = []
	_burst_of = {}


## (drawn large: whom the ball goes into is struck in its own fire, whose splinters fly: none of the common cyan tufts, as at a keg; and thrown the way it flew)
func _shot_hit(p: Dictionary, m) -> void:
	if large() and p.get("cannon", false):
		h.burst_from = [m.world - Vector2(p["vx"], p["vy"]).normalized() * 0.8, 1.6, 1.4]
	super(p, m)
	h.burst_from = []


## Whether he is seen drawn large now (first/cannoneer.gd).
func large() -> bool:
	return h.first != null and h.first.has_method("told") and h.first.lists.has("tap1")


func _end_shot(p: Dictionary) -> void:
	if own() and look != null and is_instance_valid(look):
		snd("cn_ball_blow", "", linear_to_db(0.8))
		look.on_event({"t": "cnBall", "x": p["x"], "y": p["y"], "n": int(p.get("nth", 0)), "small": bool(p.get("volley", false))}, h.fx)
	super(p)
