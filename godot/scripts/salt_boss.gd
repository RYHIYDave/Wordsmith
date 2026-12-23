## THE WORM OF THE SALT FLAT, FOUGHT (kind "saltworm"; salt.gd FIGHT, off). He is a boss as every other is (his bar, his name, his words,
## his blows by his own roll), run from here; what is seen of him is salt_worm.gd's moves and salt_deep.gd's reflection, on salt.gd's flat.
##   UNDER THE MIRROR IS HIS HOME. Down, nothing reaches him; he is seen swimming under the hero's feet, and where his point stops he comes
##     up. Up, he is struck wherever he stands out of the water: his place (`m.world`) is kept at whatever of him is nearest the hero.
##   THE SALT IS THE HERO'S. He cannot come up through it, so whoever stands on it is hung over and fallen on; it does not break under his
##     fall: he lies felled on it, open, and then it goes with him. Three dry out as each phase begins.
##   PHASE 1: HUNT (the wake; where it has the hero, or has lost its breath, the burst, and he stands there), FALL, ARCHES (each arch laid at
##     the hero as it comes), never the same twice running; after each he stands up beside the hero for STAND seconds, heaving slabs at him.
##   Every blow is told on the floor before it falls (`salt.tell`): the rounds drawn there are the rounds that strike.
## (Phases 2 and 3 are the next step's; until then phase 1 goes on till he falls.)
extends "res://scripts/act1/act1.gd"

const Worm := preload("res://scripts/salt_worm.gd")

## ALL HIS NUMBERS.
const N := {
	"name": "The Salt Worm",
	# (as the boss of a floor 25. The game's floors past 20 are its depths: life and blows as at Endless 1 (21), a third more each depth,
	# a depth for every three floors: main.gd DELVE, endless_strength)
	"power": 21.0, "tough": 1.4675,
	# (his kind's own, before that: beside the Moth's 780 x 1.5 x 0.8, 27 to 38)
	"life": 1300.0, "dmgMin": 28.0, "dmgMax": 38.0, "xp": 1400.0,
	"r": 1.45,
	# (his phases, by his life)
	"phases": [0.66, 0.33],
	# EACH BLOW: its share of his roll; how far it throws whoever it strikes, tiles
	"burst": {"dmg": 2.4, "throw": 2.6}, "fall": {"dmg": 3.3, "throw": 3.0},
	"gate_up": {"dmg": 1.9, "throw": 1.6}, "gate_in": {"dmg": 2.1, "throw": 1.6}, "crush": {"dmg": 2.8, "throw": 2.2},
	"slab": {"dmg": 1.8, "throw": 0.5},
	# (how long each is told before it, seconds: at 4.6 tiles a second he is out of the widest in 0.6)
	"lock": 0.5, "slab_air": 1.15, "gate_lead": 0.85,
	# (how long he stands, and the slabs he heaves the while: when, from his head's coming round)
	"stand": 3.0, "slabs": [0.3, 1.3, 2.3],
	# (how long a wake hunts at most; how long he swims between moves)
	"hunt": 4.6, "swim": 0.95,
	"first": 1.0,
}

var S = null
var W = null
var m = null
var hero = null
var clock := 0.0
var last := ""
var phase := 1
var _later: Array = []
var _life := 0.0
var _begun := false
var _lean := false
var _said := 0.0
## (the checks: every blow that struck the hero, and every move begun)
var log: Array = []
var made: Array = []


## Him alone on the flat (main.gd _build, FIGHT): the floor's own data made his.
static func lay(map, data: Dictionary) -> void:
	map.depth = 20
	var T: float = N["tough"]
	var life := roundf(float(N["life"]) * (1.0 + 0.4 * (float(N["power"]) - 1.0)) * T)
	var hit := (1.0 + 0.22 * (float(N["power"]) - 1.0)) * T
	data["defs"]["saltworm"] = {"kind": "saltworm", "name": N["name"], "life": N["life"], "dmgMin": N["dmgMin"], "dmgMax": N["dmgMax"], "speed": 0.0, "radius": N["r"],
		"range": 3.0, "windup": 0.8, "cooldown": 2.0, "xp": N["xp"], "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
	var at: Dictionary = {"x": 65.0, "y": 65.0}
	# (his figure is never shown: the flat draws him; a small one of the game's stands in for it)
	data["monsters"] = [{"id": 1, "kind": "saltworm", "name": N["name"], "x": at["x"], "y": at["y"], "r": N["r"], "fx": 0.7071, "fy": 0.7071, "life": life, "maxLife": life,
		"dmgMin": float(N["dmgMin"]) * hit, "dmgMax": float(N["dmgMax"]) * hit, "speed": 0.0, "elite": false, "champion": false, "boss": true, "packId": -1, "xp": roundf(float(N["xp"]) * 6.0),
		"seed": 0.5, "figure": "skeleton", "words": [], "half": [], "carries": []}]


func gait() -> Dictionary:
	return {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 999.0, "slack": 1.0, "trueBack": false}


func shown(_m) -> Dictionary:
	return {"hide": true}


func aloft(_m) -> bool:
	return true


func seen_by(_m) -> bool:
	return true


func sighted(_m, _from: Vector2) -> bool:
	return true


func reachable(_m) -> bool:
	return W != null and not W.body().is_empty()


## His bar and his name, from his first coming up.
func hittable(_m) -> bool:
	return _begun


## (doors.gd _intro) Met: no wait and no card over an empty flat; his name comes with him, as he first comes up.
func cine_intro(_m) -> bool:
	return true


func hurt_voice(mon, dmg: float, crit: bool) -> void:
	if crit or dmg >= mon.max_life * 0.04:
		mon.mgr.voice("colossus_growl", 2.5, -3.0)


func tick(mon, dt: float, _dist: float, h) -> bool:
	m = mon
	hero = h
	if W == null:
		var main = m.mgr.main
		if main == null or main.salt == null or main.salt.worm == null:
			return true
		S = main.salt
		W = S.worm
		W.struck.connect(_struck_by)
		W.ready_for(["rise", "broken", "breath", "over1", "over2", "gate1", "gate2", "felled1", "felled2"])
		_life = m.life
		_then(float(N["first"]), _enter)
	m._bar = 0.0
	# (his time: slowed as every boss's is, by Stilling and by a chill)
	S.pace = m._tk * m.wind_chill()
	dt *= m.wind_chill()
	clock += dt
	for q in _later.duplicate():
		if clock >= q[0]:
			_later.erase(q)
			q[1].call()
	if m.life < _life - 0.5:
		W.flinch()
	_life = m.life
	_stand_where()
	_keep_out(dt)
	hero.surge_k = S.slow_at(hero.world)
	_look_up(dt)
	return true


func _then(secs: float, fn: Callable) -> void:
	_later.append([clock + secs, fn])


## Where he is for whoever strikes at him: what of him stands nearest the hero; down, where he swims.
func _stand_where() -> void:
	var best := INF
	for q in W.body():
		var d: float = hero.world.distance_to(q[0]) - q[1]
		if d < best:
			best = d
			m.world = q[0]
			m.r = q[1]
	if best == INF and S.deep.way.size() > 0:
		m.world = S.deep.point()


## Nobody walks through him.
func _keep_out(dt: float) -> void:
	if hero._act == "lunge":
		return
	for q in W.body():
		var d: Vector2 = hero.world - q[0]
		var need: float = q[1] - 0.1
		if d.length() < need:
			var out := d.normalized() if d.length() > 0.05 else Vector2(0.7071, 0.7071)
			hero._slide(out * minf(need - d.length(), 9.0 * dt))


## The picture drawn up toward him while he stands over the hero.
func _look_up(_dt: float) -> void:
	var want := Vector2.ZERO
	for q in W.moves:
		match q["kind"]:
			"over":
				want = Vector2(26.0 * q["side"], -112.0)
			"stand", "burst", "breath":
				var o: Vector2 = Iso.to_screen(q["at"].x, q["at"].y) - Iso.to_screen(hero.world.x, hero.world.y)
				if o.length() < 420.0:
					want = Vector2(clampf(o.x * 0.3, -80.0, 80.0), clampf(o.y * 0.5 - 66.0, -120.0, 30.0))
			"gate":
				want = Vector2(0.0, -56.0)
	if want == Vector2.ZERO and not _lean:
		return
	_lean = true
	hero.lean = hero.lean.lerp(want, 0.06).round() if hero.lean.distance_to(want) > 9.0 else hero.lean.move_toward(want, 1.0)
	if want == Vector2.ZERO and hero.lean == Vector2.ZERO:
		_lean = false


# --- where he can come up ---

func _open(p: Vector2, r := 1.8) -> bool:
	return m.mgr.map.open_at(floori(p.x), floori(p.y)) and p.x + p.y > 46.0 and not S.salted(p, r)


## The first of these places (across the screen, down it, from the hero) where he can come up; INF, none.
func _place_by(at: Vector2, tries: Array) -> Vector2:
	for q in tries:
		var p: Vector2 = W.off(at, q[0], q[1])
		if _open(p):
			return p
	return Vector2.INF


## Salt dried out round the hero, clear of what lies already and of him: `n` of them.
func _salt(n: int) -> void:
	var a0 := randf() * TAU
	for i in n:
		for k in 14:
			var a := a0 + i * TAU / n + k * 0.45
			var p: Vector2 = W.off(hero.world, cos(a) * (6.6 + 0.35 * k), sin(a) * (6.2 + 0.35 * k))
			if not _open(p, 3.4) or S.salts.any(func(s): return s["at"].distance_to(p) < 6.0):
				continue
			S.dry(p, 1, i % 2 == 1)
			break


# --- HIS FIGHT ---

func _enter() -> void:
	_begun = true
	_salt(3)
	if m.mgr.main != null:
		m.mgr.main.boss_card(m.title, 2.6)
	var p := _place_by(hero.world, [[0.6, -5.2], [-0.6, -5.2], [3.0, -4.6], [-3.0, -4.6]])
	S.deep.from(W.off(hero.world, 12.0, 6.0))
	S.deep.swim(hero.world, p if p != Vector2.INF else hero.world, 1.5)
	_then(1.3, func(): _come_up(p if p != Vector2.INF else hero.world, float(N["stand"]) * 0.7))


func _next() -> void:
	if m.dead:
		return
	if not hero.alive:
		_then(0.5, _next)
		return
	var can: Array = ["hunt", "fall", "arches"].filter(func(k): return k != last)
	var k: String = can.pick_random()
	# (on the salt nothing can come up under him: he is hung over)
	if S.salt_at(hero.world) != null and last != "fall":
		k = "fall"
	last = k
	made.append([clock, k])
	m.mgr.used["saltworm_" + k] = m.mgr.used.get("saltworm_" + k, 0) + 1
	m.call_out("saltworm:" + k)
	call("_" + k)


## He comes up at `p` and stands: told, the round he breaks open strikes.
func _come_up(p: Vector2, stay: float) -> void:
	S.tell(p, 1.9, float(N["lock"]) + Worm.BULGE)
	S.deep.to(p)
	_then(float(N["lock"]), func():
		W.stand(p, stay)
		_then(Worm.BULGE + 0.02, func(): S.deep.want = 0.0)
		for t in N["slabs"]:
			if t < stay - 0.4:
				_then(Worm.BULGE + Worm.RISEN + t, func(): _slab(p))
		_then(Worm.BULGE + Worm.RISEN + Worm.LOOK_UP + stay + 0.15, _next))


## A slab heaved at where the hero is going.
func _slab(from: Vector2) -> void:
	if not hero.alive:
		return
	var at: Vector2 = hero.world
	var d := at - from
	S.tell(at, 1.2, float(N["slab_air"]))
	W.heave(from + d.normalized() * 1.7, at, float(N["slab_air"]))


## Up beside the hero, for the hero's blows.
func _up_by(stay: float) -> void:
	var p := _place_by(hero.world, [[1.6, -2.9], [-1.6, -2.9], [3.3, -1.4], [-3.3, -1.4], [3.4, 1.0], [-3.4, 1.0], [0.0, -5.0], [5.0, 0.0], [-5.0, 0.0]])
	if p == Vector2.INF:
		_next()
		return
	S.deep.swim(hero.world.lerp(p, 0.25), p, 0.6)
	_then(0.45, func(): _come_up(p, stay))


## HUNT: off from under the hero's feet to the edge of sight, and back at the hero on the water.
func _hunt() -> void:
	var side := 1.0 if randf() < 0.5 else -1.0
	var from := _place_by(hero.world, [[9.2 * side, -2.2], [-9.2 * side, -2.2], [8.0 * side, 4.0], [-8.0 * side, 4.0], [9.2 * side, 1.0]])
	if from == Vector2.INF:
		_arches()
		return
	S.deep.swim(hero.world, from, float(N["swim"]))
	_then(float(N["swim"]), func():
		W.wake(from, float(N["hunt"]), _caught)
		_track())


func _track() -> void:
	if S.wake.is_empty():
		return
	S.deep.to(S.wake["tip"])
	# (bare salt before him: the line dies on it, and he goes up over whoever stands there)
	if S.salt_at(S.wake["tip"] + S.wake["dir"] * 0.8) != null:
		for q in W.moves.duplicate():
			if q["kind"] == "wake":
				W._end(q)
		S.wake = {}
		W._spray(S.deep.point(), 30, 4.0, Color("#fffaf2"), 1.0)
		W._say("mirror_crack", -4.0)
		_fall()
		return
	_then(0.0, _track)


func _caught(p: Vector2) -> void:
	if not _open(p, 1.6):
		_fall()
		return
	_come_up(p, float(N["stand"]))


## FALL: up the screen from the hero, over; down on where the hero was.
func _fall() -> void:
	if last != "fall":
		last = "fall"
		made.append([clock, "fall"])
	var side0 := _side_over(hero.world)
	S.deep.swim(hero.world, W.off(hero.world, -Worm.SPOT.x * (side0 if side0 != 0 else 1), -Worm.SPOT.y), 0.7)
	_then(0.7, func():
		# (the place is where the hero is as he begins to come up: his hole goes with it)
		var spot: Vector2 = hero.world
		var side := _side_over(spot)
		if side == 0:
			# (no water to come up through there: at the hero by another way)
			_up_by(float(N["stand"]))
			return
		var hole: Vector2 = W.off(spot, -Worm.SPOT.x * side, -Worm.SPOT.y)
		if S.deep.point().distance_to(hole) > 0.5:
			S.deep.swim(S.deep.point().lerp(hole, 0.5), hole, 0.3)
		# (his hole told, and the place under him from the moment he stands over it)
		S.tell(hole, 1.9, Worm.BULGE + 0.1)
		W.over(spot, side)
		_then(Worm.BULGE, func(): S.deep.want = 0.0)
		_then(Worm.BULGE + Worm.RISEN, func(): S.tell(spot, 2.6, Worm.PART + Worm.HANG + 0.225))
		_then(Worm.BULGE + Worm.RISEN * 0.5, func(): _slab(hole))
		_then(Worm.BULGE + Worm.RISEN + Worm.PART + Worm.HANG + 0.3, func(): _fallen(spot)))


## From which side he can hang over `spot`: 1 the right, -1 the left, 0 neither.
func _side_over(spot: Vector2) -> int:
	var first := 1 if fmod(clock, 2.0) < 1.0 else -1
	for s in [first, -first]:
		if _open(W.off(spot, -Worm.SPOT.x * s, -Worm.SPOT.y), 1.7):
			return s
	return 0


func _fallen(spot: Vector2) -> void:
	var down: bool = W.moves.any(func(q): return q["kind"] == "over" and q.get("salt") != null)
	_then(Worm.FELLED + 0.7 if down else 0.7, func():
		S.deep.from(spot)
		_up_by(float(N["stand"])))


## ARCHES: three in a row across the screen; each laid at the hero as it comes; told where it leaves the water and where it goes in; the
## last of a row to the left comes down flat along its line.
func _arches(n := 3) -> void:
	var way := -1 if randf() < 0.65 else 1
	# (the first at the edge of sight, the second's head down on the hero, the third up beside him)
	var from: Vector2 = W.off(hero.world, -way * 14.4, 0.0)
	S.deep.swim(hero.world, from, float(N["swim"]))
	_then(float(N["swim"]) - 0.2, func():
		_then(0.4, func(): S.deep.want = 0.0)
		_arch(from, way, n, n))


func _arch(near: Vector2, way: int, left: int, n: int) -> void:
	# (his next hole: on along his way from where he went in, and over toward the hero as far as he can turn)
	var o: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) - Iso.to_screen(near.x, near.y)
	var b := clampf(o.y / Worm.PXB, -3.4, 3.4)
	var at := Vector2.INF
	for e in [0.0, 1.8, -1.8, 3.6, -3.6, 5.4, -5.4]:
		var p: Vector2 = W.off(near, 0.0, b + e)
		if at == Vector2.INF and _open(p, 1.5) and _open(_far_end(p, way), 1.5):
			at = p
	if at == Vector2.INF:
		_up_by(float(N["stand"]))
		return
	var end := _far_end(at, way)
	var lead: float = N["gate_lead"]
	var falls := left == 1 and way < 0
	S.tell(at, 1.6, lead)
	S.tell(end, 1.9, lead + Worm.LEAD * 0.86)
	_then(lead - 0.02, func(): W.gates(at, 1, way, falls))
	if falls:
		_then(lead + 0.75, func(): S.tell(W.off(at, 0.0, 0.8), 1.5, Worm.LEAD + 0.2, W.off(end, 0.0, 0.8)))
	if left > 1:
		_then(lead + Worm.LEAD * 0.86 - 0.45, func(): _arch(W.off(end, way * Worm.GAP, 0.0), way, left - 1, n))
	else:
		_then(lead + Worm.LEAD + (1.9 if falls else 0.75), func():
			S.deep.from(end)
			_up_by(float(N["stand"])))


static func _far_end(p: Vector2, way: int) -> Vector2:
	return Worm.off(p, absf(Worm.GATE.x) * way, Worm.GATE.y * way)


# --- what strikes ---

func _struck_by(kind: String, at: Vector2, far: float) -> void:
	if m == null or m.dead or hero == null or not is_instance_valid(hero) or not N.has(kind):
		return
	var p: Vector2 = hero.world
	var from := at
	if kind == "crush":
		from = Geometry2D.get_closest_point_to_segment(p, W.line[0], W.line[1])
		far = 1.5
	if p.distance_to(from) > far or not open_to(hero):
		return
	var B: Dictionary = N[kind]
	var before: float = hero.life + hero.barrier
	m.fear_move = kind
	blow(m, hero, B["dmg"])
	m.fear_move = ""
	var how: Dictionary = hero.last_blow
	log.append([clock, kind, before - hero.life - hero.barrier, "blocked" if how.get("blocked", false) else ("dodged" if how.get("dodged", false) else "")])
	var out: Vector2 = (p - from).normalized() if p.distance_to(from) > 0.05 else -hero.face
	hero.knock(out, B["throw"])


## His end: whatever he was at is left, and he goes as he was filmed.
func died(mon) -> void:
	_later.clear()
	S.untell()
	W.clear()
	S.deep.want = 0.0
	S.pace = 1.0
	hero.surge_k = 1.0
	S.ended = true
	W.death(W.off(hero.world, 0.6, -4.2))
	mon.mgr.used["saltworm_death"] = 1
