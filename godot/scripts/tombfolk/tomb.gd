## WHAT THE PYRAMID'S FIVE SHARE, over the desert's own running (dunefolk/folk.gd, act1/act1.gd): their colours and how they look in the beam;
## which way they are turned; and THE PACK'S TURNS: no two blows of one pack land within GAP of each other, whoever of the five gives them.
extends "res://scripts/dunefolk/folk.gd"

const TDIR := "res://assets/tombfolk"
const GAP := 0.42
## The four ways their pictures go: down right, up right, down left, up left.
const WAYS := [Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, 0)]


static func way4(f: Vector2) -> Vector2:
	return (Vector2(signf(f.x), 0) if absf(f.x) >= absf(f.y) else Vector2(0, signf(f.y))) if f != Vector2.ZERO else Vector2(1, 0)


## Turned the way `f`: not back and forth where two sides meet (it keeps its side till the way is well over into the next).
static func turn(m, f: Vector2) -> void:
	if f == Vector2.ZERO:
		return
	f = f.normalized()
	var was := way4(m.face)
	if way4(f) != was and f.dot(was) > 0.55:
		# (just inside its own side still)
		var s := signf(was.cross(f))
		m.face = was.rotated(s * 0.77)
		return
	m.face = f


## How far of a step `v` the way its picture goes, a share of it (its legs are played by that).
static func along_way(f: Vector2, v: Vector2) -> float:
	return maxf(0.62, absf(v.normalized().dot(way4(f)))) if v != Vector2.ZERO else 1.0


## ITS FEET PLANTED ON A SLANT: its pictures go one of four ways, it may go between two; what it goes to the side of its picture is held back while a foot
## stands and made up as the feet change (`_lat`, tiles to its left it is drawn short of). `--planted=0`: slid, as before.
static var PLANTED := true
const STANDS_FOR := 0.6
var _lat := 0.0
func _plant(m, v: Vector2, sp: float, dt: float) -> void:
	if not PLANTED:
		_lat = 0.0
		return
	_lat += v.normalized().dot(left_of(way4(m.face))) * sp * dt
	var half: float = maxf(1.0, m.art.count(0, "walk") / 2.0)
	if fmod(gt * FPS, half) / half >= STANDS_FOR:
		_lat *= pow(0.0001, dt / 0.16)
	_lat = clampf(_lat, -0.24, 0.24)


## Gone `sp * dt` the way `v`, its picture turned to the nearest of the four, its steps as long as it goes.
func goes(m, v: Vector2, sp: float, dt: float, pace: float, look := true) -> bool:
	if mode != "walk":
		_to("walk")
		gt = m.own_seed * 1.5
	m.state = "chase"
	if look:
		turn(m, v)
	gt += dt * sp * along_way(m.face, v) / pace
	_plant(m, v, sp, dt)
	return went(m, v.normalized() * sp * dt)


func stands_still(m) -> void:
	m.state = "chase"
	if mode != "stand":
		_to("stand")
		gt = m.own_seed * 2.0


# --- in the beam ---

static var _hot := {}
## Whether the sun's beam has it now (pyramid_floor.gd _burn).
static func burns(m) -> bool:
	var D = m.mgr.main.get("desert") if m.mgr.main != null else null
	return D != null and "_burning" in D and D._burning.has(m)


func shown(m) -> Dictionary:
	if m.held_in and m._sprite.material != null and m._sprite.material.has_meta("cut"):
		return {}
	# (the fallen go dim where they lie, so that nobody living is lost among them; not the king: he is a statue)
	if m.dead and m.kind != "tomb_guardian":
		m._sprite.modulate = Color.WHITE.lerp(Color(0.8, 0.74, 0.76), clampf((m._dead_for - 1.4) / 1.6, 0.0, 1.0))
	if _lat != 0.0:
		if mode != "walk" or m.state != "chase" or m.dead:
			_lat = move_toward(_lat, 0.0, m.get_process_delta_time() * 1.6)
		var off := left_of(way4(m.face)) * _lat
		m._sprite.position -= Iso.to_screen(off.x, off.y)
	if on_water:
		if a1 is Dictionary and a1.has("taken"):
			return {"hide": true} if float(a1["taken"]) >= 1.0 else {}
		m._sprite.material = crusted(m.art.name)
		return {}
	m._sprite.material = hot(m.art.name) if burns(m) else (linen(m) if m.kind == "tomb_mummy" and not m.dead else (thinned(m.art.name) if m.kind != "tomb_guardian" and covers(m) else Ink.ink(TDIR, m.art.name)))
	return {}


## On the salt flat: salt dried on it.
static func crusted(figure: String) -> ShaderMaterial:
	if not _linens.has(figure) or not is_instance_valid(_linens[figure]):
		var M: ShaderMaterial = Ink.ink(TDIR, figure).duplicate()
		M.set_shader_parameter("crust", 1.0)
		M.set_meta("figure", figure)
		_linens[figure] = M
	return _linens[figure]


## NO TWO ALIKE IN THE FRONT ROW, AND THOSE BEHIND HALF A TONE DARKER: each has its own linen, one of three; the further it is from him the more of
## the hall's blue lies on it, in two steps. [the colour laid over it, how much]
const LINENS := [[Color("#fff6e2"), 0.2], [Color("#e8c48e"), 0.0], [Color("#d9a68c"), 0.2]]
const HALL := Color("#0c0e30")
const BEHIND := [[2.9, 0.0], [4.6, 0.16], [99.0, 0.29]]
static var _linens := {}
## HE IS SEEN IN THE THICKEST CROWD: whoever stands before him and covers him on the screen is half clear.
const THIN := 0.42
static func covers(m) -> bool:
	var h = m.mgr.hero
	if h == null or not h.alive or m.dead:
		return false
	var d := Iso.to_screen(m.world.x - h.world.x, m.world.y - h.world.y)
	return absf(d.x) < 27.0 and d.y > -3.0 and d.y < 50.0


static func thinned(figure: String) -> ShaderMaterial:
	var key := figure + ":thin"
	if not _linens.has(key) or not is_instance_valid(_linens[key]):
		var M: ShaderMaterial = Ink.ink(TDIR, figure).duplicate()
		M.set_shader_parameter("thin", THIN)
		_linens[key] = M
	return _linens[key]
static func linen(m) -> ShaderMaterial:
	var d: float = m.world.distance_to(m.mgr.hero.world) if m.mgr.hero != null else 0.0
	var far := 0 if d < BEHIND[0][0] else (1 if d < BEHIND[1][0] else 2)
	var one := int(fmod(m.own_seed * 61.7, 3.0))
	var clear := covers(m)
	var key := "%s:%d:%d:%s" % [m.art.name, one, far, clear]
	if not _linens.has(key) or not is_instance_valid(_linens[key]):
		var M: ShaderMaterial = Ink.ink(TDIR, m.art.name).duplicate()
		var a: float = LINENS[one][1]
		var b: float = BEHIND[far][1]
		var k := 1.0 - (1.0 - a) * (1.0 - b)
		var c: Color = (LINENS[one][0] * a * (1.0 - b) + HALL * b) / maxf(k, 0.001)
		M.set_shader_parameter("tint", Color(c.r, c.g, c.b, k))
		M.set_shader_parameter("thin", THIN if clear else 1.0)
		_linens[key] = M
	return _linens[key]


static func hot(figure: String) -> ShaderMaterial:
	if not _hot.has(figure) or not is_instance_valid(_hot[figure]):
		var M: ShaderMaterial = Ink.ink(TDIR, figure).duplicate()
		M.set_shader_parameter("burns", 1.0)
		_hot[figure] = M
	return _hot[figure]


## (no sand takes these: they lie, and are gone as the game's others are; the salt flat's water takes them)
func died(m) -> void:
	if on_water:
		laid(m, a1, LIES, 0.0)


# --- the pack's turns ---

static var _due := {}
static func _key(m) -> String:
	return "%d:%d" % [m.mgr.get_instance_id(), m.pack_id if m.pack_id >= 0 else 100000 + m.id]


static func now(m) -> float:
	return float(m.mgr.perils._clock)


## Whether a blow of its pack may land `secs` from now; if so it is booked.
static func book(m, secs: float) -> bool:
	var at := now(m) + secs
	var L: Array = _due.get(_key(m), []).filter(func(q): return q[0] > now(m) - 1.5 and q[0] < now(m) + 6.0)
	for q in L:
		if absf(q[0] - at) < GAP + 0.06:
			_due[_key(m)] = L
			return false
	L.append([at, m.get_instance_id()])
	_due[_key(m)] = L
	return true


## Whether the blow it booked may land now (a chilled one's comes late: into another's moment, it does no harm).
static func lands(m) -> bool:
	var L: Array = _due.get(_key(m), [])
	for q in L:
		if q.size() > 2 and now(m) - float(q[2]) < GAP and now(m) - float(q[2]) >= 0.0:
			return false
	# (nor into one that another has on its way this moment: an arrow in the air)
	for q in L:
		if q.size() == 2 and int(q[1]) != m.get_instance_id() and absf(float(q[0]) - now(m)) < GAP + 0.08:
			return false
	for q in L:
		if int(q[1]) == m.get_instance_id():
			q.append(now(m))
			return true
	L.append([now(m), m.get_instance_id(), now(m)])
	_due[_key(m)] = L
	return true


## THE OTHERS OF ITS PACK (the guards, the bowmen, who fight by the game's common rules) keep the same turns: one begins only where no blow of the
## pack is on its way or has just fallen; the rest of them wait a moment more.
const ARROW := 11.0
static func others(mgr) -> void:
	var L: Array = mgr.list.filter(func(o): return is_instance_valid(o) and not o.dead and not o.held_in and o.h2 == null and o.pack_id >= 0 and o.state in ["windup", "chase"])
	for o in L:
		if o.state == "windup":
			if not o.has_meta("booked"):
				o.set_meta("booked", true)
				var K := _key(o)
				var Q: Array = _due.get(K, []).filter(func(q): return q[0] > now(o) - 1.5)
				Q.append([now(o) + maxf(0.0, o._t) + (o.world.distance_to(mgr.hero.world) / maxf(1.0, (float(o.def.get("projSpeed", ARROW)) if float(o.def.get("projSpeed", 0.0)) > 0.0 else ARROW)) if o.kind == "archer" or (o.kind == "boneward" and o.world.distance_to(mgr.hero.world) > 2.6) else 0.0), o.get_instance_id()])
				_due[K] = Q
		elif o.has_meta("booked"):
			o.remove_meta("booked")
	# (whose moment it is goes round, half a second each: one that stands where it cannot strike does not keep the rest waiting)
	var ready := {}
	for o in L:
		if o.state == "chase" and o._cd <= 0.3:
			var K := _key(o)
			if not ready.has(K):
				ready[K] = []
			ready[K].append(o)
	for K in ready:
		var R: Array = ready[K]
		var t := now(R[0])
		var busy: bool = _due.get(K, []).any(func(q): return q[0] > t - 0.9 and q[0] < t + 1.5)
		var one := int(t * 2.0) % R.size()
		for i in R.size():
			if busy or i != one:
				R[i]._cd = 0.3


## A blow of its own on him: `share` of its roll. Told by what came before it.
func strikes(m, hero, a: Dictionary, way: Vector2, far: float, shake: float) -> bool:
	if not open_to(hero) or not lands(m):
		return false
	hit_hero(m, hero, a, way, far, shake)
	return true


## Dust knocked up where something lands.
func dust(m, at: Vector2, size: float) -> void:
	var D = floor_of(m)
	if on_water:
		puff(m, at, size)
	elif D != null and D.has_method("burst"):
		D.burst(at, clampi(int(size / 3.0), 3, 16), 40.0 + size, "#b08a62", 3.0)


## The five are quiet about each other: none of a pack begins while one of it has just begun.
static func floor_of(m):
	return m.mgr.main.get("desert") if m.mgr.main != null else null
