## ONE OF THE KING OF THE OPEN DUNES' PEOPLE: a small scorpion under a helmet too large for it (kind "king_soldier"; src/art/king_soldier.ts,
## tools/kingarmy_bake.ts: assets/kingarmy/). Laid only by act4/king_host.gd, which tells each what to do (`does`): this file is how it does it.
##   lie     a helmet in the sand: nothing reaches it     rise   up on its eight legs, after `wait`
##   run     at him, and a nip                             slot   to its place in the rank (`to`), and there it stands or steps on the beat
##   low     spears lowered, carried by the rank            throw  its spear is thrown
##   daze    the rank broken: round and round, blind         fly    thrown through the air (from `from` to `to`)
##   climb   to its king and up on him                      flee   away, and under the sand
## Small, and it falls to a blow or two; what is dangerous is the rank, and that is king_host.gd's.
extends "res://scripts/act1/act1.gd"

const DIR := "res://assets/kingarmy/"
const FX := preload("res://scripts/act4/sandking_fx.gd")
const MK := preload("res://scripts/act4/sandking_marks.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const HELMS := 5
const DEF := {"kind": "king_soldier", "name": "Helmet Scorpion", "life": 1, "dmgMin": 1, "dmgMax": 1, "speed": 4.6, "radius": 0.32, "range": 1, "windup": 0.3, "cooldown": 1.0, "xp": 0,
	"ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "small"}
## (its life, two blows of a hero of that floor at most; its own blow, which each thing it does takes a share of)
const LIFE := 420.0
const BLOW := [118.0, 152.0]
const NIP := {"dmg": 0.55, "at": 1.05, "reach": 1.35, "every": [1.6, 2.8]}
const GAIT := {"pace": 2.0, "cycle": 8.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.2, "trueBack": true}

static var _arts: Array = []
static var _mat: ShaderMaterial
static var _n := 0

var does := "lie"
var t := 0.0
var wait := 0.0
var to := Vector2.ZERO
var from := Vector2.ZERO
var look := Vector2.ZERO
var helm := 0
var host = null
## (what it carries: "", "spear", "shield"; whether its rank steps now, how far into the beat)
var carries := ""
var beat := -1.0
var high := 0.0
var _gone := 0.0


static func arts() -> Array:
	if _arts.is_empty():
		var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "people.json"))
		for k in HELMS:
			var a := BakedFigure.new(DIR.trim_suffix("/"), "soldier_%d" % k, {"soldier_%d" % k: info})
			_arts.append(a)
	return _arts


static func material() -> ShaderMaterial:
	if _mat == null:
		_mat = ShaderMaterial.new()
		_mat.shader = FX.material().shader
		_mat.set_shader_parameter("pal", load(DIR + "people_pal.png"))
	return _mat


static func let_go() -> void:
	_arts = []
	_mat = null


## One more of them at `at`, for `host`, under helmet `helm`.
static func make(ms, host, at: Vector2, helm: int, what := "lie"):
	var m = load("res://scripts/monster.gd").new()
	m.mgr = ms
	_n += 1
	var strong: Dictionary = ms.strength
	ms.strength = {}
	m.setup({"id": 990200 + _n, "kind": "king_soldier", "name": DEF["name"], "x": at.x, "y": at.y, "r": DEF["radius"], "fx": 0.0, "fy": 1.0, "life": LIFE, "maxLife": LIFE,
		"dmgMin": BLOW[0], "dmgMax": BLOW[1], "speed": DEF["speed"], "elite": false, "champion": false, "boss": false, "state": "chase", "packId": -21, "words": [], "half": [], "carries": [], "a1": {}},
		DEF, arts()[helm % HELMS])
	ms.strength = strong
	m.state = "chase"
	m.h2.host = host
	m.h2.helm = helm % HELMS
	m.h2.does = what
	ms.stands.add_child(m)
	ms.list.append(m)
	return m


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return []


func do(what: String, w := 0.0) -> void:
	if does == what:
		return
	does = what
	t = 0.0
	wait = w


func up() -> bool:
	return does != "lie" and does != "fly" and not (does == "rise" and t < 0.35)


func reachable(_m) -> bool:
	return up()


func aloft(_m) -> bool:
	return not up()


func shadowless(_m) -> bool:
	return does == "lie" or does == "fly"


## (blind under its helmet it takes as much again)
func harm_k(_m) -> float:
	return 2.0 if does == "daze" else 1.0


func lift(_m) -> float:
	return high


func died(m) -> void:
	if host != null:
		host.lost(m)
	FX.burst(m.get_parent(), "foot", MK.on(m.mgr.perils, m.world), 0, 0.0, 1.1, randf() < 0.5)
	sound(m, "bug_death", 0.4)


## A step of `v`, wherever it may.
func _go(m, v: Vector2, dt: float, sp: float) -> void:
	if v.length() < 0.001:
		return
	m.face = v.normalized()
	slide(m, v.normalized() * minf(v.length(), sp * m.slow() * dt), 0.3)
	gt += dt * sp / float(GAIT["pace"]) / 2.2


func tick(m, dt: float, dist: float, hero) -> bool:
	m.state = "chase"
	t += dt
	mode = does
	match does:
		"rise":
			if t - wait > 26.0 / 30.0:
				# (one called straight into a rank goes to its place in it)
				do("slot" if carries != "" else "run")
			elif t >= wait and t - dt < wait:
				FX.burst(m.get_parent(), "foot", MK.on(m.mgr.perils, m.world), 0, 2.0, 1.2, randf() < 0.5)
		"run":
			gt += 0.0
			wait -= dt
			var d: Vector2 = hero.world - m.world
			if not hero.alive:
				_go(m, m.world - hero.world, dt, 2.0)
			elif host != null and not host.presses(m) and dist < 4.2:
				# (a few are at him at a time; the rest go round outside them)
				var ring: Vector2 = -d.normalized().rotated(0.5 if m.get_instance_id() % 2 == 0 else -0.5) * (2.7 + 0.12 * float(m.get_instance_id() % 7))
				_go(m, hero.world + ring - m.world, dt, 2.6)
				m.face = d.normalized()
			elif dist > float(NIP["at"]):
				# (from every side: each comes round by its own way)
				var side := (0.55 if m.get_instance_id() % 2 == 0 else -0.55) * clampf((dist - 1.5) / 4.0, 0.0, 1.0)
				_go(m, d.normalized().rotated(side) * d.length(), dt, m.speed)
			else:
				m.face = d.normalized() if d.length() > 0.01 else m.face
				if wait <= 0.0 and host != null and host.may_nip():
					do("nip")
					sound(m, "scraper_claw", 0.25)
		"nip":
			if t - dt < 10.0 / 30.0 and t >= 10.0 / 30.0 and open_to(hero) and hero.world.distance_to(m.world) < float(NIP["reach"]):
				blow(m, hero, NIP["dmg"], false)
			if t > 20.0 / 30.0:
				do("run", randf_range(NIP["every"][0], NIP["every"][1]))
		"slot", "low":
			var v: Vector2 = to - m.world
			if v.length() > 0.07:
				var quick := 8.5 if does == "low" else (5.6 if beat < 0.0 else 3.4)
				var was: Vector2 = m.face
				_go(m, v, dt, quick)
				if beat >= 0.0 or does == "low" or v.length() < 0.5:
					m.face = look if look != Vector2.ZERO else was
			elif look != Vector2.ZERO:
				m.face = look
		"throw":
			m.face = look
			if t > 22.0 / 30.0:
				carries = ""
				do("run", randf_range(0.6, 1.4))
		"daze":
			# (they run into each other, and round, and into each other)
			gt += dt
			var v2 := Vector2.from_angle(float(m.get_instance_id() % 63) * 0.1 + t * (2.6 if m.get_instance_id() % 2 == 0 else -2.2))
			slide(m, v2 * 1.7 * dt, 0.3)
			m.face = v2
			if t > wait:
				do("run", randf_range(0.3, 1.2))
		"fly":
			var k := clampf(t / wait, 0.0, 1.0)
			m.world = from.lerp(to, k)
			high = 72.0 * sin(PI * k) + (1.0 - k) * 32.0
			gt = t
			if k >= 1.0:
				high = 0.0
				FX.burst(m.get_parent(), "clamp", MK.on(m.mgr.perils, m.world), 0, 3.0, 0.7, randf() < 0.5)
				sound(m, "slam", 0.35)
				do("daze", randf_range(1.2, 1.9))
		"climb":
			var k2: Vector2 = host.king.world - m.world if host != null and is_instance_valid(host.king) else Vector2.ZERO
			_go(m, k2, dt, 8.5)
			if k2.length() < 2.3 and host != null:
				host.mount(m)
			elif t > 4.0:
				do("run")
		"flee":
			var out: Vector2 = m.world - (host.home if host != null else hero.world)
			_go(m, out if out.length() > 0.2 else Vector2.RIGHT.rotated(m.get_instance_id()), dt, 7.0)
			if t > wait and host != null:
				host.sunk(m)
	_show(m)
	return true


func shown(m) -> Dictionary:
	if m._sprite != null and m._sprite.material == null:
		m._sprite.material = material()
	if m.dead:
		# (THE FALLEN are nobody's to mistake: half the sand's own colour at once, and in a second and a half the sand has them)
		_gone += m.get_process_delta_time()
		m._sprite.modulate = Color.WHITE.lerp(Color(0.9, 0.74, 0.6, 1.0), clampf(_gone / 0.4, 0.0, 1.0) * 0.8)
		m._sprite.modulate.a = 1.0 - clampf((_gone - 1.3) / 0.45, 0.0, 1.0)
		return {"hide": true} if _gone > 1.75 else {}
	var L := "idle"
	var i := 0
	var n30 := int(gt * 30.0)
	match does:
		"lie": return {"list": "rise", "i": 0}
		"rise": return {"list": "rise", "i": int(maxf(0.0, t - wait) * 30.0)}
		"nip": return {"list": "attack", "i": int(t * 30.0)}
		"daze": return {"list": "daze", "i": int(t * 30.0 + float(m.get_instance_id() % 24)) % 24}
		"fly": return {"list": "fly", "i": int(t * 30.0) % 12}
		"throw": return {"list": "sthrow", "i": int(t * 30.0)}
		"low": return {"list": "slow", "i": n30 % 8}
		"slot":
			var far: bool = m.world.distance_to(to) > 0.6 and beat < 0.0
			if far:
				return {"list": "walk", "i": n30 % 8} if carries == "" else {"list": "slow" if carries == "spear" else "wmarch", "i": n30 % (8 if carries == "spear" else 18)}
			if carries == "shield" and beat < 0.0:
				return {"list": "wall", "i": int(t * 30.0) % 24}
			L = "smarch" if carries == "spear" else ("wmarch" if carries == "shield" else "idle")
			i = int(clampf(beat, 0.0, 0.999) * 18.0) if beat >= 0.0 else 15
			return {"list": L, "i": i}
	L = "walk"
	return {"list": L, "i": n30 % 8}


func _show(m) -> void:
	m._set_list("idle")
