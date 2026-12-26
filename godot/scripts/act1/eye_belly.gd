## THE DROWNED EYE'S THIRD ACT, ITS RULES (floor 10; his new body's switch: eye_anew.gd EYE_ANEW): HE SWALLOWS YOU. Kept by his fight (colossus_fight.gd `belly`),
## drawn by eye_belly_draw.gd, done to the game by colossus.gd.
##   HE TAKES YOU (SWALLOW): worn down to TAKES of his bar on his stone he dives and comes up gaping at its end once more; this time both his arms scrape at once
##     and nothing gets by them: the hero is carried into his jaws, they shut, it is black. None of it hurts.
##   IN HIS BELLY: a floor of folds, eight places on it higher than the rest. HIS EYE comes down his own throat and looks for the hero. Its light only aims: held
##     in it `SEE` long, he is found; it draws back, and strikes that spot. There it sticks: a while in flesh, twice as long in timber, and can be hurt as nowhere
##     else. The cart and two masts throw a shadow its light does not reach into: whoever hides there is not found, and it strikes at the timber itself.
##     After three strikes it goes, and THE BILE rises a step, told by a swell. Standing in it hurts a little and often. A fifth step, for who is slow, leaves
##     three islands; none leaves less.
##     THE DROWNED SOLDIERS wake as it rises, walk, and strike with what they have. What strikes at the hero crushes them where they stand.
##     HIS TENTACLES slap his belly from outside: the whole floor jumps, the soldiers reel, his light is shaken off whoever it had; and who stands on the cart is
##     thrown to another island, dry.
##   It ends by his life, not by a clock: at GIVES of his bar he throws all of it up, the hero with it, and hangs half dead over his stone for the last stretch.
## Places are dots from his belly's middle: x across, z toward the camera; TILE of them a tile. Where that middle is on the stone: MID.
extends RefCounted

const TILE := 22.627417
const MID := Vector2(8.5, 5.5)
const TAKES := 0.64
const GIVES := 0.2
## (how much more his eye takes in here)
const RAW := 1.8
## (from his dive on, seconds: where his arms begin to scrape; where the jaws from within come in, all but shut, shut; where the black lifts)
const SWALLOW := {"scrape": 84.0 / 30.0, "teeth": 4.45, "slit": 5.05, "shut": 5.5, "in": 5.95}
const RETCH := {"flood": 0.55, "out": 1.05, "land": 1.95, "long": 3.1}
const HALL := Vector2(372.0 * 0.83, 262.0 * 0.83)
const STEPS := [-8.0, 4.0, 9.0, 14.0, 18.0, 24.0]
const SWELL := 1.3
const RISE := 1.5
const BATH := {"tick": 0.5, "mult": 0.12, "deep": 1.5}
const EYE := {"first": 1.6, "down": 0.9, "pace": 5.4, "see": 0.42, "r": 2.1, "gives_up": 4.2, "aim": 0.72, "strike": 0.16, "hit": 1.45, "flesh": 1.5, "wood": 3.0, "up": 0.55, "leave": 0.8, "away": 3.1, "strikes": 3, "crush": 1.9}
## What throws a shadow: where, how wide, how high; and the timber his eye sticks fast in.
## (what lies in it: his old third act's, as it is painted; in HE EATS THE FLOOR, act1/eye_feast.gd, what he ate in the fight: `laid`)
const HIDES0 := [[Vector2(122, 44), 38.0, 42.0], [Vector2(-262, -104), 26.0, 110.0], [Vector2(250, -122), 24.0, 110.0]]
const TIMBER0 := [[Vector2(122, 44), 50.0], [Vector2(-118, 26), 58.0], [Vector2(-262, -104), 40.0], [Vector2(250, -122), 40.0]]
static var HIDES: Array = HIDES0
static var TIMBER: Array = TIMBER0
static var CART := Vector2(122, 44)
const CART_R := 38.0
const MEN := {"most": 4, "life": 0.028, "wake": 0.8, "pace": 1.8, "near": 1.0, "wind": 0.55, "reach": 1.25, "mult": 0.5, "after": 0.7, "fall": 0.5}
const SLAP := {"first": 6.5, "every": [8.5, 11.0], "warn": 1.15, "reel": 0.8, "fly": 0.6}

## HE EATS THE FLOOR (act1/eye_feast.gd, `laid`): no blows from outside; his heart beats, and the bile rises. (His stomach clenched too, a fold that ran through all of it: the owner, 25 December
## 2026: "I don’t understand the wave that goes through the whole belly", and "Take it out (Recommended)". It is gone.)
const CLENCH := {"beat": 1.5}
## (this is his belly in HE EATS THE FLOOR)
static var clenches := false
## (how far his flesh swells up round each of them)
const RAMP := 34.0
## AND HIS TONGUE HANGS FROM THE ROOF LIKE A BELL'S CLAPPER (his word, 24 Dec 2026: no beam, no laser): it swings once round the whole hall, ends over the hero, is
## drawn up, and comes down eye first where he stands; there it sticks for two seconds, and its lid cannot close. No light looks for anybody.
const CLAPPER := {"swing": 1.9, "aim": 0.46, "wide": Vector2(232.0, 128.0), "high": 74.0, "flesh": 2.0, "wood": 3.0}
## HIS PINK LASER, IN HERE TOO (the owner, 25 December 2026: "I want the laser to also be an option in the belly"): as on his stone (eye_feast.gd LASER, whose numbers these are): one of the three
## things his eye does each time it comes down; never twice running. It hangs high at the back; `load`: his light goes pink and into it, a thin line shows where it begins (still for the last `set`);
## `burn`: after the hero, slower than one runs; his own drowned burn in it as far as its fire reaches (`men`); `fall`: it is spent and drops, and lies there for `lies`: one strikes it.
const LASER := {"load": 1.2, "set": 0.4, "burn": 3.6, "slow": 3.2, "fast": 4.1, "r": 0.8, "men": 1.7, "tick": 0.36, "fall": 0.44, "lies": 1.5, "mult": 0.5}
var visits := 0
var plan: Array = []
var spent := false
var _burn_v := Vector2.ZERO
var _sears := 0.0
var _way := 1.0

class Man:
	var id := 0
	var p := Vector2.ZERO
	var face := Vector2(0, 1)
	## wake, walk, strike, reel, fall, gone
	var state := "wake"
	var t := 0.0
	var walked := 0.0
	var hit := false

var t := 0.0
var level := -8.0
var step_n := 0
## (-1: none; else how long it has swelled, then risen)
var swell := -1.0
var bath := 0.0
## away, down, look, aim, strike, stuck, up, leave; load, burn, falls (and stuck with it, `spent`)
var eye := "away"
var eye_t := 0.0
var eye_in := 0.0
## Where its light falls, and (found) where it will strike.
var light := Vector2(20, -60)
var spot := Vector2.ZERO
var seen := 0.0
var struck := 0
var timber := false
var men: Array = []
var slap := -1.0
var slap_side := 1.0
var slap_in := 0.0
## The hero carried: {from, to, t, secs, high}; empty: he goes on his own feet.
var fly := {}
var _next := 1
static var _land: Image = null
static var _isles: Array = []


static func to_px(p: Vector2) -> Vector2:
	return (p - MID) * TILE


static func to_stone(p: Vector2) -> Vector2:
	return MID + p / TILE


## Another's belly: its floor from `path` (`L` its place in it), pieces of stone lying on it [middle, how wide, how high], what hides and what holds his eye fast.
static func laid(path: String, L: Dictionary, pieces: Array, hides: Array, timber: Array, cart: Vector2) -> void:
	var f := FileAccess.open(path, FileAccess.READ)
	f.seek(int(L["at"][0]))
	_land = Image.create_from_data(int(L["w"]), int(L["h"]), false, Image.FORMAT_R8, f.get_buffer(int(L["at"][1])).decompress(int(L["w"]) * int(L["h"]), FileAccess.COMPRESSION_ZSTD))
	clenches = true
	_isles = []
	for q in pieces:
		var c: Vector2 = q[0]
		_isles.append([c, float(q[1]), float(q[2])])
		for j in int(L["h"]):
			for i in int(L["w"]):
				var far := (Vector2(i * 4.0 - 380.0, j * 4.0 - 268.0) - c).length() - float(q[1])
				if far < 0.0:
					_land.set_pixel(i, j, Color((float(q[2]) + 20.0) * 4.0 / 255.0, 0, 0))
				elif far < RAMP:
					# (his flesh has closed round it: it swells up to it from all sides: tools/eye3d/belly.py `swell`)
					var u := 1.0 - far / RAMP
					var was: float = _land.get_pixel(i, j).r
					_land.set_pixel(i, j, Color(maxf(was, lerpf(was, 40.0 * 4.0 / 255.0, u * u * (3.0 - 2.0 * u))), 0, 0))
	HIDES = hides
	TIMBER = timber
	CART = cart


static func as_it_was() -> void:
	clenches = false
	_land = null
	_isles = []
	HIDES = HIDES0
	TIMBER = TIMBER0
	CART = Vector2(122, 44)


static func ask() -> void:
	if _land != null:
		return
	var m = JSON.parse_string(FileAccess.get_file_as_string("res://assets/eye_giant/giant.json"))["belly"]
	var f := FileAccess.open("res://assets/eye_giant/" + str(m["file"]), FileAccess.READ)
	var L: Dictionary = m["land"]
	f.seek(int(L["at"][0]))
	_land = Image.create_from_data(int(L["w"]), int(L["h"]), false, Image.FORMAT_R8, f.get_buffer(int(L["at"][1])).decompress(int(L["w"]) * int(L["h"]), FileAccess.COMPRESSION_ZSTD))
	for q in m["isles"]:
		_isles.append([Vector2(q[0], q[1]), float(q[2]), float(q[3])])


## How high his floor lies there, dots.
static func ground(p: Vector2) -> float:
	ask()
	var x := clampf((p.x + 380.0) / 4.0, 0.0, 188.0)
	var y := clampf((p.y + 268.0) / 4.0, 0.0, 132.0)
	var i := int(x)
	var j := int(y)
	var a := lerpf(_land.get_pixel(i, j).r, _land.get_pixel(i + 1, j).r, x - i)
	var b := lerpf(_land.get_pixel(i, j + 1).r, _land.get_pixel(i + 1, j + 1).r, x - i)
	return lerpf(a, b, y - j) * 255.0 * 0.25 - 20.0


## Whether a body may stand there (a place of the stone), `r` tiles round.
static func inside(p: Vector2, r: float) -> bool:
	var q := to_px(p)
	return Vector2(q.x / (HALL.x - r * TILE), q.y / (HALL.y - r * TILE)).length() <= 1.0


static func on_cart(p: Vector2) -> bool:
	return p.distance_to(CART) < CART_R


## Where his eye hangs as its light falls at `at`: dots across, up, toward us.
func eye_at(at: Vector2) -> Vector3:
	if clenches:
		return Vector3(at.x, float(CLAPPER["high"]), at.y - 24.0)
	return Vector3(lerpf(24.0, at.x, 0.5), 128.0, lerpf(-170.0, at.y, 0.42))


## Whether wreck keeps the light off `p`.
func shaded(p: Vector2) -> bool:
	var e := eye_at(light)
	var way := Vector2(e.x, e.z) - p
	for w in HIDES:
		var on: Vector2 = way * minf(1.0, float(w[2]) / e.y)
		var k := clampf(((w[0] as Vector2) - p).dot(on) / maxf(1.0, on.length_squared()), 0.0, 1.0)
		if k > 0.02 and (p + on * k).distance_to(w[0]) < float(w[1]):
			return true
	return false


func begin(ev: Array) -> void:
	ask()
	t = 0.0
	eye_in = EYE["first"]
	slap_in = SLAP["first"]
	_wake(Vector2(-190, -30), ev)
	_wake(Vector2(204, 50), ev)


func _wake(p: Vector2, ev: Array) -> void:
	var m := Man.new()
	m.id = _next
	_next += 1
	m.p = p
	m.face = -p.normalized()
	men.append(m)
	ev.append({"t": "manUp", "id": m.id})


func man_of(id: int) -> Man:
	for m in men:
		if m.id == id:
			return m
	return null


func alive() -> int:
	return men.filter(func(m): return m.state != "fall").size()


func fell(id: int) -> void:
	var m := man_of(id)
	if m != null and m.state != "fall":
		m.state = "fall"
		m.t = 0.0


## Where his eye can be struck: {at (of the stone), r}; empty: out of reach.
func open() -> Dictionary:
	return {"at": to_stone(spot), "r": 1.6} if eye == "stuck" else {}


## A step of it. `hero`: where he stands (of the stone).
func step(dt: float, hero: Vector2, dodging: bool, bite: Dictionary, ev: Array) -> void:
	t += dt
	var h := to_px(hero)
	_bile(dt, h, dodging, ev)
	_look(dt, h, dodging, bite, ev)
	_men(dt, h, dodging, bite, ev)
	if clenches:
		if fmod(t, 4.0 * float(CLENCH["beat"])) < dt:
			ev.append({"t": "beats"})
	else:
		_slap(dt, h, ev)


func _bile(dt: float, h: Vector2, dodging: bool, ev: Array) -> void:
	if swell >= 0.0:
		var was := swell
		swell += dt
		if was < SWELL and swell >= SWELL:
			step_n = mini(step_n + 1, STEPS.size() - 1)
			ev.append({"t": "rises"})
			for q in [Vector2(-60, 120), Vector2(150, -120), Vector2(-170, 100), Vector2(60, -150), Vector2(-240, 20), Vector2(250, 40)]:
				if alive() < int(MEN["most"]) and q.distance_to(h) > 90.0 and not men.any(func(m): return m.p.distance_to(q) < 40.0):
					_wake(q, ev)
					if alive() % 2 == 0:
						break
		if swell >= SWELL + RISE:
			swell = -1.0
	level = move_toward(level, STEPS[step_n], dt * 9.0)
	bath -= dt
	if bath <= 0.0 and fly.is_empty() and not dodging and not on_cart(h) and ground(h) < level - BATH["deep"]:
		bath = BATH["tick"]
		ev.append({"t": "hurt", "by": "bath", "mult": BATH["mult"], "du": 0.0, "dv": 0.0, "secs": 0.0})


func _go(what: String, ev: Array, tell := "") -> void:
	eye = what
	eye_t = 0.0
	if tell != "":
		ev.append({"t": tell, "u": to_stone(spot).x, "v": to_stone(spot).y})


func _look(dt: float, h: Vector2, dodging: bool, bite: Dictionary, ev: Array) -> void:
	eye_t += dt
	match eye:
		"away":
			eye_in -= dt
			if eye_in <= 0.0:
				struck = 0
				plan = [["blow", "laser", "blow"], ["laser", "blow", "blow"], ["blow", "blow", "laser"]][visits if visits < 2 else randi() % 3]
				visits += 1
				light = Vector2(h.x * 0.3, -90.0)
				_go("down", ev, "eyeDown")
		"down":
			if eye_t >= EYE["down"]:
				seen = 0.0
				_way = -_way
				_go("look", ev)
		"look" when clenches:
			var k := clampf(eye_t / float(CLAPPER["swing"]), 0.0, 1.0)
			# (once round, slow as it sets out, fastest at the far side, and over him at its end)
			var a := (h / (CLAPPER["wide"] as Vector2)).angle() - _way * TAU * (1.0 - k * k * (3.0 - 2.0 * k))
			var far := lerpf(1.0, minf(1.0, (h / (CLAPPER["wide"] as Vector2)).length()), smoothstep(0.72, 1.0, k))
			light = light.lerp(Vector2.from_angle(a) * far * (CLAPPER["wide"] as Vector2), minf(1.0, dt * 14.0))
			if k >= 1.0:
				spot = h
				spent = false
				if plan[mini(struck, plan.size() - 1)] == "laser":
					_go("load", ev, "laserLoads")
				else:
					_aim(ev)
		"load":
			if eye_t < float(LASER["load"]) - float(LASER["set"]):
				spot = _within(spot.lerp(h, minf(1.0, dt * 8.0)))
			light = spot
			if eye_t >= float(LASER["load"]):
				_burn_v = Vector2.ZERO
				_sears = 0.0
				_go("burn", ev, "laserBurns")
		"burn":
			# (after him: it swings round behind who turns, never as quick as he; who stands still has it over him)
			var way: Vector2 = h - spot
			var quick := lerpf(float(LASER["slow"]), float(LASER["fast"]), smoothstep(0.0, float(LASER["burn"]) * 0.7, eye_t)) * TILE
			_burn_v = _burn_v.lerp(way.normalized() * quick * minf(1.0, way.length() / (0.4 * TILE)), minf(1.0, dt * 5.5))
			spot = _within(spot + _burn_v * dt)
			light = spot
			_sears -= dt
			if not dodging and fly.is_empty() and way.length() < (float(LASER["r"]) + 0.3) * TILE and _sears <= 0.0:
				_sears = LASER["tick"]
				ev.append({"t": "hurt", "by": "laser", "mult": LASER["mult"], "du": 0.0, "dv": 0.0, "secs": 0.0})
			for m in men:
				if m.state != "fall" and m.p.distance_to(spot) < float(LASER["men"]) * TILE:
					fell(m.id)
					ev.append({"t": "crushed", "id": m.id, "by": "laser"})
			if eye_t >= float(LASER["burn"]):
				_go("falls", ev, "laserEnds")
				spot = _bare(Vector2(spot.x * 0.62, spot.y * 0.5 + 6.0))
				light = spot
		"falls":
			if eye_t >= float(LASER["fall"]):
				struck += 1
				spent = true
				timber = false
				_go("stuck", ev, "eyeFalls")
		"look":
			# (it goes over the floor after him, never straight: it does not know where he is, only about where)
			var about := h + Vector2(sin(t * 2.3) * 58.0, cos(t * 1.7) * 40.0) * clampf(1.4 - eye_t * 0.45, 0.25, 1.0)
			light = light.move_toward(about, float(EYE["pace"]) * TILE * dt)
			var hid := shaded(h)
			if h.distance_to(light) < float(EYE["r"]) * TILE and not hid:
				seen += dt
			else:
				seen = maxf(0.0, seen - dt * 1.5)
			if seen >= EYE["see"]:
				spot = h
				_aim(ev)
			elif eye_t >= EYE["gives_up"]:
				# (nothing found: it strikes at what he must be hiding behind, or at where he was about)
				spot = light
				for w in HIDES:
					if h.distance_to(w[0]) < 110.0:
						spot = w[0]
				_aim(ev)
		"aim":
			light = light.move_toward(spot, 300.0 * dt)
			if eye_t >= (CLAPPER["aim"] if clenches else EYE["aim"]):
				_go("strike", ev)
		"strike":
			if eye_t >= EYE["strike"]:
				struck += 1
				_go("stuck", ev, "eyeHit")
				var by := float(EYE["hit"]) * TILE + 0.3 * TILE
				if not dodging and fly.is_empty() and h.distance_to(spot) < by:
					# (thrown off its place, as on his stone: eye_feast.gd)
					var off := (h - spot).normalized() * 1.4 if clenches and h.distance_to(spot) > 1.0 else (Vector2(0, 1.4) if clenches else Vector2.ZERO)
					ev.append({"t": "hurt", "by": "eye", "mult": bite["eye"], "du": off.x, "dv": off.y, "secs": 0.25 if clenches else 0.0})
				for m in men:
					if m.state != "fall" and m.p.distance_to(spot) < float(EYE["crush"]) * TILE:
						fell(m.id)
						ev.append({"t": "crushed", "id": m.id})
		"stuck":
			if eye_t >= stays():
				_go("up", ev)
		"up":
			if eye_t >= EYE["up"]:
				if struck >= int(EYE["strikes"]):
					_go("leave", ev, "eyeGone")
				else:
					light = spot
					seen = 0.0
					_go("look", ev)
		"leave":
			if eye_t >= EYE["leave"]:
				eye_in = EYE["away"]
				if step_n < STEPS.size() - 1:
					swell = 0.0
					ev.append({"t": "swells"})
				_go("away", ev)


## How long it sticks where it came down.
func stays() -> float:
	if spent:
		return LASER["lies"]
	return (CLAPPER if clenches else EYE)["wood" if timber else "flesh"]


## (a place of his floor, at most so far out)
static func _within(p: Vector2) -> Vector2:
	var far := Vector2(p.x / (HALL.x - 14.0), p.y / (HALL.y - 14.0)).length()
	return p / maxf(1.0, far)


## (where no wreck lies)
static func _bare(p: Vector2) -> Vector2:
	for w in TIMBER:
		var off: Vector2 = p - w[0]
		if off.length() < float(w[1]) + 34.0:
			p = (w[0] as Vector2) + (off.normalized() if off.length() > 1.0 else Vector2(0, 1)) * (float(w[1]) + 34.0)
	return _within(p)


func _aim(ev: Array) -> void:
	timber = false
	for w in TIMBER:
		if spot.distance_to(w[0]) < float(w[1]):
			timber = true
	_go("aim", ev, "eyeWarn")


func _men(dt: float, h: Vector2, dodging: bool, bite: Dictionary, ev: Array) -> void:
	for m in men:
		m.t += dt
		match m.state:
			"wake":
				if m.t >= MEN["wake"]:
					m.state = "walk"
					m.t = 0.0
			"walk":
				var to: Vector2 = h - m.p
				if to.length() > 1.0:
					m.face = to.normalized()
				if to.length() < float(MEN["near"]) * TILE and fly.is_empty():
					m.state = "strike"
					m.t = 0.0
					m.hit = false
					continue
				var way: Vector2 = m.face
				for q in men:
					if q != m and q.state != "fall" and q.p.distance_to(m.p) < 26.0:
						way += (m.p - q.p).normalized() * 0.9 if q.p != m.p else Vector2(1, 0)
				# (he does not see the light coming, nor cares)
				var on: Vector2 = m.p + way.normalized() * float(MEN["pace"]) * TILE * dt * (0.75 + 0.45 * absf(sin(m.walked * PI)))
				if inside(to_stone(on), 0.3):
					m.p = on
				m.walked += dt * 1.15
			"strike":
				if not m.hit and m.t >= MEN["wind"]:
					m.hit = true
					var d: Vector2 = h - m.p
					if not dodging and fly.is_empty() and d.length() < float(MEN["reach"]) * TILE and (d.length() < 6.0 or d.normalized().dot(m.face) > 0.2):
						ev.append({"t": "hurt", "by": "man", "mult": MEN["mult"], "du": 0.0, "dv": 0.0, "secs": 0.0})
				if m.t >= float(MEN["wind"]) + float(MEN["after"]):
					m.state = "walk"
					m.t = 0.0
			"reel":
				if m.t >= SLAP["reel"]:
					m.state = "walk"
					m.t = 0.0
	for m in men.filter(func(x): return x.state == "fall" and x.t >= MEN["fall"]):
		ev.append({"t": "manGone", "id": m.id})
		men.erase(m)


static func on_stone(p: Vector2) -> bool:
	for q in _isles:
		if p.distance_to(q[0]) < float(q[1]) + 4.0:
			return true
	return false


func _slap(dt: float, h: Vector2, ev: Array) -> void:
	if not fly.is_empty():
		fly["t"] = float(fly["t"]) + dt
		if float(fly["t"]) >= float(fly["secs"]):
			fly = {}
	if slap < 0.0:
		slap_in -= dt
		if slap_in <= 0.0 and eye != "strike":
			slap = 0.0
			slap_side = -1.0 if randf() < 0.5 else 1.0
			ev.append({"t": "slapWarn"})
		return
	var was := slap
	slap += dt
	if was < float(SLAP["warn"]) and slap >= float(SLAP["warn"]):
		ev.append({"t": "slapHit"})
		seen = 0.0
		if eye == "look":
			light += Vector2(randf_range(-1, 1), randf_range(-1, 1)).normalized() * 90.0
			eye_t = maxf(0.0, eye_t - 0.8)
		for m in men:
			if m.state in ["walk", "strike"]:
				m.state = "reel"
				m.t = 0.0
		if on_cart(h):
			var best = null
			var far := -1.0
			for i in _isles.size():
				var q: Array = _isles[i]
				var d: float = (q[0] as Vector2).distance_to(h)
				# (another island, dry, and dry after the next step too if there is one)
				if d < 80.0 or not inside(to_stone(q[0]), 0.4) or ground(q[0]) < STEPS[mini(step_n + 1, STEPS.size() - 1)]:
					continue
				var away: float = (q[0] as Vector2).distance_to(light) - 0.6 * maxf(0.0, d - 240.0)
				if away > far:
					far = away
					best = q[0]
			if best != null:
				fly = {"from": h, "to": best, "t": 0.0, "secs": SLAP["fly"], "high": 74.0}
				ev.append({"t": "thrown"})
	if slap >= float(SLAP["warn"]) + 0.8:
		slap = -1.0
		slap_in = randf_range(SLAP["every"][0], SLAP["every"][1])


## Where the hero is carried to now: [of the stone, dots over the ground]; [] where he goes himself.
func carried() -> Array:
	if fly.is_empty():
		return []
	var k := clampf(float(fly["t"]) / float(fly["secs"]), 0.0, 1.0)
	return [to_stone((fly["from"] as Vector2).lerp(fly["to"], k)), 4.0 * float(fly["high"]) * k * (1.0 - k)]
