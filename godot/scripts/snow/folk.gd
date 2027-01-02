## THE SNOW'S FIVE OTHER MONSTERS (kinds "snow_half", "snow_xbow", "snow_wall", "snow_high", "snow_engine"), behind battle.gd SNOW, off; battle.gd
## lays them where the way teaches them (src/art/snow_land.ts FOLK). Painted by src/art/snowfolk_*.ts, baked by tools/godot_bake_snowfolk.ts. Frozen, thawed and frozen again as the
## army's men are (soldier.gd, which this goes by); what they throw and leave: folk_fx.gd.
##   THE HALF-THAWED turns himself with his pole, an eighth at a stroke, and slides, spinning, sword out: whoever is in his way goes down, his
##     own too; the edge of the snow throws him back. A blow cracks his block; the next one breaks it, and he is an officer on his legs.
##   THE CROSSBOWMAN stands off and shoots; a bolt that misses stays standing in the snow behind the hero, till he breaks it.
##   THE SHIELD WALL turns slowly; nothing comes through its front; it leans back and falls on whoever stands before it, a street broad. Flat,
##     and from the side and behind, it can be struck: a fifth of its life gone so, it breaks into five spearmen.
##   THE HIGH HORSE goes on two legs, and drops all of its weight.
##   THE CATAPULT winds its arm back while the shadow of what is coming gathers where it will land, and throws a man; near to, it is whirled about.
extends "res://scripts/snow/soldier.gd"

const Soldier := preload("res://scripts/snow/soldier.gd")
const Fx := preload("res://scripts/snow/folk_fx.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const KINDS := ["half", "xbow", "wall", "high", "engine"]
const F := 1.0 / 30.0
## (what each is worth beside a common spearman: life, blow; how broad it stands; its pace)
const DEFS := {
	"half": {"name": "Half-Thawed", "life": 2.2, "dmg": 1.5, "radius": 0.45, "speed": 3.0}, "xbow": {"name": "Frozen Crossbowman", "life": 1.0, "dmg": 1.15, "radius": 0.3, "speed": 3.2},
	"wall": {"name": "Shield Wall", "life": 5.0, "dmg": 1.95, "radius": 0.8, "speed": 1.5}, "high": {"name": "High Horse", "life": 6.0, "dmg": 1.95, "radius": 0.6, "speed": 1.9},
	"engine": {"name": "Walking Catapult", "life": 8.5, "dmg": 1.9, "radius": 1.1, "speed": 1.1},
}
const ACTS := {
	"half": [{"id": "snow_half:slide", "clip": "shove", "long": 26 * F, "hit": 24 * F, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 9.0}],
	"xbow": [{"id": "snow_xbow:shoot", "clip": "shoot", "long": 52 * F, "hit": 30 * F, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 9.5},
		{"id": "snow_xbow:load", "clip": "load", "long": 44 * F, "hit": 44 * F, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.35, "near": 0.0, "far": 99.0, "forced": true}],
	"wall": [{"id": "snow_wall:slam", "clip": "slam", "long": 88 * F, "hit": 38 * F, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.9, "near": 0.0, "far": 2.5}],
	"high": [{"id": "snow_high:drop", "clip": "drop", "long": 82 * F, "hit": 33 * F, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 0.0, "far": 3.0}],
	"engine": [{"id": "snow_engine:throw", "clip": "throw", "long": 116 * F, "hit": 72 * F, "dmg": 1.0, "cooldown": 1.0, "first": 0.0, "after": 0.7, "near": 3.4, "far": 13.0},
		{"id": "snow_engine:sweep", "clip": "sweep", "long": 66 * F, "hit": 36 * F, "dmg": 0.8, "cooldown": 1.5, "first": 0.0, "after": 0.6, "near": 0.0, "far": 3.4}],
}
const GAITS := {
	"half": {"pace": 3.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 99.0, "slack": 0.0, "trueBack": true},
	"xbow": {"pace": 3.2, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 6.5, "slack": 1.6, "trueBack": true},
	"wall": {"pace": 1.5, "cycle": 0.8, "setOff": 0.0, "halt": 0.0, "stopAt": 1.7, "slack": 0.5, "trueBack": true},
	"high": {"pace": 1.9, "cycle": 32 * F, "setOff": 0.0, "halt": 0.0, "stopAt": 2.2, "slack": 0.5, "trueBack": true},
	"engine": {"pace": 1.1, "cycle": 32 * F, "setOff": 0.0, "halt": 0.0, "stopAt": 5.0, "slack": 1.5, "trueBack": true},
}
## (degrees a second it can turn)
const TURNS := {"wall": 42.0, "high": 95.0, "engine": 60.0}
const THROW_LOCK := 28 * F
const FLIGHT := 0.72
const SLIDE := {"pace": 9.5, "long": 1.75}
## (the sweep: at which frame its arm's end is how far round to its left, degrees: snowfolk_moves.ts WHIRL; and from where to where it reaches)
const WHIRL := [[34.0, -135.0], [35.0, -22.5], [36.0, 67.5], [43.0, 225.0]]
const REACH_IN := 1.1
const REACH_OUT := 3.3

var who := "half"
var _punt := {}
var _slide := {}
var _stop := -1.0
var _crack := 0.0
var _life := 0.0
var _flank := 0.0
var _shot := false
var _target := Vector2.ZERO
var _swept := {}


static func is_folk(figure: String) -> bool:
	return figure.begins_with("snow_") and figure.substr(5) in KINDS


static var _lists = null
static func lists() -> Dictionary:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/folk.json"))
	return _lists


static var _inks := {}
static func ink_of(k: String):
	if not _inks.has(k):
		var L: Dictionary = lists()["snow_" + k]
		_inks[k] = Ink.new(lists()["slots"], [L.get("wears", {})], float(L["tall"]))
	return _inks[k]


## One of the five (`kind` without "snow_"), or a common man, put on the floor at `p`; `ice`: frozen.
static func put(mgr, kind: String, p: Vector2, face: Vector2, pack := 900, ice := true):
	var K := "snow_" + kind
	if not mgr._figures.has(K):
		mgr._figures[K] = BakedFigure.new(DIR, K, lists(), false, true)
	var S: Dictionary = mgr._defs["snow_spear"]
	var D: Dictionary = DEFS[kind]
	if not mgr._defs.has(K):
		var d: Dictionary = S.duplicate(true)
		d.merge({"name": D["name"], "speed": D["speed"], "radius": D["radius"], "life": float(S["life"]) * D["life"], "dmgMin": float(S["dmgMin"]) * D["dmg"], "dmgMax": float(S["dmgMax"]) * D["dmg"]}, true)
		mgr._defs[K] = d
	var one: Dictionary = {}
	for m in mgr._any.values():
		if m["kind"] == "snow_spear":
			one = m.duplicate(true)
	one["xp"] = roundf(float(one["xp"]) * maxf(1.0, float(D["life"]) * 0.8))
	one.merge({"kind": K, "figure": K, "name": D["name"], "r": D["radius"], "speed": D["speed"], "words": [], "half": [], "elite": false, "champion": false, "carries": [], "seed": randf()}, true)
	for n in ["life", "maxLife"]:
		one[n] = roundf(float(one["maxLife"]) * (D["life"] if n == "life" else 1.0))
	one["maxLife"] = one["life"]
	one["dmgMin"] = float(one["dmgMin"]) * D["dmg"]
	one["dmgMax"] = float(one["dmgMax"]) * D["dmg"]
	var m = mgr.call_up_as(one, p, pack, face)
	if m != null and ice:
		m.h2.frozen = true
		m.h2.ice = ALL
		m.state = "sleep"
	elif m != null:
		m.h2.frozen = false
		m.h2.ice = NONE
	return m


## A spearman, awake, where the ice burst (out of the catapult's ball, out of the wall).
static func call_man(mgr, map, p: Vector2, face: Vector2, pack: int, n := -1):
	if not map.fits(p.x, p.y, 0.3):
		return null
	for q in mgr._any.values():
		if q["kind"] == "snow_spear":
			var one: Dictionary = q.duplicate(true)
			var f: String = ["snow_a", "snow_b", "snow_c", "snow_d"][randi() % 4 if n < 0 else n % 4]
			if not mgr._figures.has(f):
				mgr._figures[f] = BakedFigure.new(Soldier.DIR, f, Soldier.info(), false, true)
			one.merge({"figure": f, "words": [], "half": [], "elite": false, "champion": false, "seed": randf(), "life": one["maxLife"]}, true)
			var m = mgr.call_up_as(one, p, pack, face)
			if m != null:
				m.h2.frozen = false
				m.h2.ice = NONE
				m.h2.angry = true
			return m
	return null


func fx(m):
	var B = m.mgr.main.wild
	if B.folk == null:
		B.folk = Fx.new(B, self.get_script())
		B.add_child(B.folk)
	return B.folk


static func ink(k := "half"):
	return ink_of(k)


func spawned(m) -> void:
	who = str(m.kind).substr(5)
	pose = "p0"
	_froze = [pose, 0]
	_life = m.life


func gait() -> Dictionary:
	return GAITS[who]


func acts() -> Array:
	return ACTS[who]


func wakes_into() -> Array:
	var w: Array = lists()["snow_" + who]["wake"]
	for k in acts().size():
		if acts()[k]["clip"] == w[0]:
			return [k, float(w[1]) * F, 12.0]
	return [0, 0.0, 0.0]


func _material(m, k: int) -> ShaderMaterial:
	return ink_of(who).of(0, k, m.dead, _crack, _under, _dim, who in ["wall", "high"])


func thaw(m, by_blow := false) -> void:
	super.thaw(m, by_blow)
	# (the catapult was struck still as it let go: where that shot will come down is told as it thaws)
	if who == "engine" and not frozen and _froze[0] == "p0" and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 13.0:
		_target = m.mgr.hero.world
		fx(m).shade(_target, shiver + (THAWS + WAKE) / _quick + F + FLIGHT, 1.35)


func freeze(m, for_secs := 0.0) -> void:
	super.freeze(m, for_secs)
	_punt = {}
	_slide = {}
	_stop = -1.0


func _at_now(m, n: int, i: int) -> Array:
	if not _slide.is_empty():
		return ["slide", int(_slide["t"] * 30.0) % 48]
	if _stop >= 0.0:
		return ["stop", mini(int(_stop * 30.0), 21)]
	if not _punt.is_empty():
		return [_punt["list"], mini(int(_punt["t"] * 30.0), 15)]
	return super._at_now(m, n, i)


func step(m, dt: float, hero) -> void:
	_feels(m, hero)
	if m.h2 != self:
		return
	var was: Vector2 = m.face
	var acted := act != null
	super.step(m, dt, hero)
	if m.h2 != self or m.dead:
		return
	# (a great thing turns slowly, whatever it means to do)
	if TURNS.has(who) and not acted and was.length() > 0.01:
		m.face = was.rotated(clampf(was.angle_to(m.face), -deg_to_rad(TURNS[who]) * dt, deg_to_rad(TURNS[who]) * dt))


## A blow that has landed on it since it was last asked: his block cracks, and breaks; the wall gives from the side.
func _feels(m, hero) -> void:
	if m.life >= _life - 0.5 or m.dead:
		_life = m.life
		return
	var lost: float = _life - m.life
	_life = m.life
	if who == "half":
		fx(m).ice(m.world, 7, 20.0, 26.0, 130.0)
		if _crack == 0.0:
			_crack = 1.0
			_shown_ice = -1
			sound(m, "break_glass", 0.8)
		elif shiver < 0.0 and not _thawing:
			_legs(m)
	elif who == "wall":
		_flank += lost
		_crack = 1.0
		_shown_ice = -1
		sound(m, "break_glass", 0.6)
		fx(m).ice(m.world, 6, 40.0, 40.0, 120.0)
		if (_flank > m.max_life * 0.2 or m.life <= 1.5) and act == null or m.life <= 1.5:
			_five(m, hero)


func life_floor(_m) -> float:
	return 1.0 if who == "wall" else 0.0


## THE BLOCK IS OFF HIM: he has legs, and is an officer like the others.
func _legs(m) -> void:
	fx(m).ice(m.world, 26, 24.0, 40.0, 230.0)
	sound(m, "shatter", 0.9)
	var F0: Dictionary = m.mgr._figures
	if not F0.has("snow_o"):
		F0["snow_o"] = BakedFigure.new(DIR, "snow_o", Soldier.info(), false, true)
	var S = Soldier.new()
	S._officer = true
	S.frozen = false
	S.ice = NONE
	S.angry = true
	m.h2 = S
	m.art = F0["snow_o"]
	m.r = 0.3
	m.state = "chase"
	m._set_list("idle", true)
	S._wear(m)
	m._cd = 0.5


## THE WALL GIVES along its joints, and there are five men.
func _five(m, _hero) -> void:
	if act != null:
		broken(m, acts()[int(act["i"])], null)
		act = null
	a1["burst"] = 0.0
	sound(m, "shatter", 1.0)
	fx(m).ice(m.world, 30, 70.0, 44.0, 220.0)
	m.mgr.hero.kick(3.0)


func died(m) -> void:
	if who == "half":
		# (struck dead in his block: it goes to pieces, and he falls out of it)
		_legs(m)
		m.state = "chase"
		m._set_list("die", true)
	elif who == "engine":
		sound(m, "break_wood", 1.0)
		sound(m, "ledge_crumble", 0.8)


## NOTHING GETS THROUGH ITS FRONT, but as it lies on its face, or goes to pieces.
func absorbs(m) -> bool:
	if who != "wall" or m.mgr.hero == null or a1.has("burst"):
		return false
	if act != null and float(act["t"]) > 37 * F and float(act["t"]) < 66 * F:
		return false
	var to: Vector2 = m.mgr.hero.world - m.world
	if to.length() > 0.05 and absf(rad_to_deg(m.face.angle_to(to))) < 62.0:
		if _clang_t < Time.get_ticks_msec() - 140:
			_clang_t = Time.get_ticks_msec()
			sound(m, "atkShield", 0.8)
			m.mgr.main.wild.grains(Iso.to_screen(m.world.x + m.face.x * 0.7, m.world.y + m.face.y * 0.7) - Vector2(0, 36), 6, 90.0)
		return true
	return false


var _clang_t := 0


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	var to: Vector2 = m.mgr.hero.world - m.world
	if who in ["wall", "high"]:
		return absf(rad_to_deg(m.face.angle_to(to))) < 24.0
	if who == "xbow":
		return a["clip"] == "shoot" and not _shot
	return true


func forced(_m) -> int:
	return 1 if who == "xbow" and _shot else -1


func start_act(m, A: Array, i: int, hero) -> void:
	var f: Vector2 = m.face
	super.start_act(m, A, i, hero)
	if TURNS.has(who):
		m.face = f
	if act != null:
		start_told(m, A[i], hero)


## THE WARNINGS: each lies on the snow as the thing itself will.
func start_told(m, a: Dictionary, _hero) -> void:
	match str(a["clip"]):
		"slam":
			fx(m).shade(m.world + m.face * 0.35, float(a["hit"]), 2.35, m.face, 1.75, m)
			sound(m, "crank_turn", 0.5)
		"drop":
			fx(m).shade(m.world + m.face * 2.2, float(a["hit"]), 1.5, Vector2.ZERO, 0.0, m)
			sound(m, "troll_aggro", 0.7)
		"sweep":
			_swept = {}
			fx(m).shade(m.world, float(a["hit"]) + 0.2, REACH_OUT, Vector2.ZERO, 0.0, m)
			sound(m, "crank_gear", 0.8)
		"throw":
			sound(m, "crank_gear", 0.7)


func tick(m, dt: float, dist: float, hero) -> bool:
	if a1.has("burst"):
		m.state = "chase"
		a1["burst"] = float(a1["burst"]) + dt
		if float(a1["burst"]) >= 14 * F and not a1.has("gone"):
			# (once the round of all monsters is over: the list of them changes)
			a1["gone"] = true
			_five_men.call_deferred(m)
		return true
	if who != "half":
		return false
	return _curls(m, dt, dist, hero)


func _five_men(m) -> void:
	if not is_instance_valid(m):
		return
	var n := Vector2(-m.face.y, m.face.x)
	for i in 5:
		var p: Vector2 = m.world + n * (2 - i) * 0.6
		# (at the snow's edge: nearer in)
		for q in [m.world + n * (2 - i) * 0.3, m.world]:
			if not m.mgr.main.map.fits(p.x, p.y, 0.3):
				p = q
		var man = call_man(m.mgr, m.mgr.main.map, p, m.face, m.pack_id, i)
		if man != null:
			man._cd = 0.25 + 0.2 * randf()
	m.mgr.take_off(m)


## THE HALF-THAWED between his slides: he stops, turns himself, and shoves off.
func _curls(m, dt: float, dist: float, hero) -> bool:
	if act != null:
		return false
	m.state = "chase"
	if not _slide.is_empty():
		_sliding(m, dt, hero)
		return true
	if _stop >= 0.0:
		_stop += dt
		if _stop > 22 * F:
			_stop = -1.0
			m._cd = randf_range(0.2, 0.5)
		return true
	if not _punt.is_empty():
		var t0: float = _punt["t"]
		_punt["t"] = t0 + dt
		if crossed(t0, _punt["t"], 4 * F):
			sound(m, "step_gravel", 0.7)
			fx(m).ice(m.world, 2, 22.0, 3.0, 60.0)
		if _punt["t"] >= 16 * F:
			m.face = m.face.rotated(-PI / 4 * float(_punt["s"]))
			_punt = {}
		return true
	if not hero.alive:
		return false
	var off := rad_to_deg(m.face.angle_to(hero.world - m.world))
	if absf(off) > 28.0:
		var s := -1 if off > 0.0 else 1
		_punt = {"t": 0.0, "s": s, "list": "puntL" if s > 0 else "puntR"}
		return true
	if m._cd <= 0.0 and dist < 9.0 and m.sees_hero(hero):
		start_act(m, acts(), 0, hero)
		return true
	return true


func end(m, a: Dictionary, _hero) -> void:
	match str(a["clip"]):
		"shove":
			_slide = {"t": 0.0, "way": m.face, "v": float(SLIDE["pace"]), "struck": {}}
			sound(m, "meld_sunder_hit", 0.35)
		"shoot":
			_shot = true
		"load":
			_shot = false


func _sliding(m, dt: float, hero) -> void:
	_slide["t"] = float(_slide["t"]) + dt
	var k: float = float(_slide["t"]) / float(SLIDE["long"])
	var v: float = float(SLIDE["pace"]) * pow(maxf(0.0, 1.0 - k), 0.55)
	var w: Vector2 = _slide["way"]
	var X = fx(m)
	for part in 3:
		var s: Vector2 = w * v * dt / 3.0
		if m.mgr.clear(m.world.x + s.x, m.world.y, 0.42, false):
			m.world.x += s.x
		else:
			w.x = -w.x
			_bumps(m)
		if m.mgr.clear(m.world.x, m.world.y + s.y, 0.42, false):
			m.world.y += s.y
		else:
			w.y = -w.y
			_bumps(m)
	_slide["way"] = w
	X.way(m, m.world)
	if randf() < 0.75:
		X.B.grains(Iso.to_screen(m.world.x, m.world.y) + Vector2(0, 4), 4, 40.0 + v * 9.0)
	var S: Dictionary = _slide["struck"]
	if hero.alive and not S.has(0) and m.world.distance_to(hero.world) < 1.2 and open_to(hero):
		S[0] = true
		blow(m, hero, 1.0)
		hero.knock((w + (hero.world - m.world).normalized() * 0.7).normalized(), 1.7)
		hero.kick(5.0)
		sound(m, "stagger_hit", 1.0)
	# (whoever is in his way, his own people too; one still in his ice is knocked awake)
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and not S.has(o.get_instance_id()) and o.world.distance_squared_to(m.world) < 1.0:
			S[o.get_instance_id()] = true
			sound(m, "hit", 0.8)
			if str(o.kind) in ["snow_spear", "snow_officer", "snow_xbow"]:
				o.hurt(24.0)
				if not o.dead:
					o.throw_from(m.world - w * 0.7, 2.1, 0.34)
					if o.h2.has_method("gets_up") and not o.h2.frozen and o.art.has("die"):
						o.h2.gets_up()
	if k >= 1.0 or v < 1.6:
		# (however he lies as he stops is how he faces: he has to push himself round)
		m.face = m.face.rotated(-deg_to_rad(snappedf(float(int(_slide["t"] * 30.0) % 48) * 7.5, 45.0)))
		_slide = {}
		_stop = 0.0
		sound(m, "step_gravel", 0.8)


func _bumps(m) -> void:
	sound(m, "atkStone", 0.6)
	fx(m).ice(m.world, 5, 20.0, 16.0, 130.0)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var f0 := t0 * 30.0
	var f1 := t1 * 30.0
	var hit := crossed(t0, t1, float(a["hit"]))
	var n := Vector2(-m.face.y, m.face.x)
	var to: Vector2 = hero.world - m.world
	match str(a["clip"]):
		"shove":
			if f0 < 14.0 and to.length() > 0.05:
				m.face = m.face.slerp(to.normalized(), 0.12).normalized()
			if hit:
				sound(m, "swing", 0.8)
				fx(m).ice(m.world - m.face * 0.4, 5, 16.0, 6.0, 110.0)
		"load":
			if crossed(f0, f1, 9.0):
				sound(m, "click", 0.5)
			if crossed(f0, f1, 24.0):
				sound(m, "crank_turn", 0.6)
		"shoot":
			if f0 < 22.0 and to.length() > 0.05:
				m.face = m.face.slerp(to.normalized(), 0.3).normalized()
			if hit:
				sound(m, "atkCrossbow", 1.0)
				# (what misses him comes down behind him, and to either side: that is what makes the fence)
				var w: Vector2 = m.face.rotated(randf_range(-0.09, 0.09))
				fx(m).shoot(m, m.world + m.face * 0.9, w, clampf(to.length(), 2.0, 11.0) + randf_range(0.2, 1.5))
				m.mgr.main.wild.grains(Iso.to_screen(m.world.x - m.face.x * 0.4, m.world.y - m.face.y * 0.4), 8, 90.0)
			if f1 > 30.0 and f0 < 33.0:
				slide(m, -m.face * 2.2 * dt)
		"slam":
			if crossed(f0, f1, 24.0):
				sound(m, "atkTroll", 0.8)
			if crossed(f0, f1, 35.0):
				sound(m, "punchWhoosh", 0.9)
			if hit:
				sound(m, "slab_quake", 1.0)
				sound(m, "slam", 1.0)
				hero.kick(9.0)
				var p: Vector2 = m.world + m.face * 2.35
				fx(m).gust(p - n * 1.9, p + n * 1.9, 12, 230.0)
				for s in [-1.9, 1.9]:
					fx(m).gust(m.world + m.face * 0.5 + n * s, p + n * s, 6, 170.0)
				fx(m).ice(p, 14, 60.0, 8.0, 190.0)
				var r: Vector2 = from_figure(m.world, m.face, 1, hero.world)
				if open_to(hero) and r.x > 0.0 and r.x < 2.65 and absf(r.y) < 1.95:
					blow(m, hero, 1.0)
					hero.knock(m.face, 1.2)
				_flattens(m, func(q: Vector2) -> bool: var u := from_figure(m.world, m.face, 1, q); return u.x > 0.3 and u.x < 2.5 and absf(u.y) < 1.8)
		"drop":
			if f1 > 31.0 and f0 < 33.0:
				slide(m, m.face * 16.0 * dt)
			if hit:
				sound(m, "slab_quake", 1.0)
				sound(m, "heavyKick", 1.0)
				hero.kick(9.0)
				var p: Vector2 = m.world + m.face * 1.2
				fx(m).ice(p, 22, 34.0, 30.0, 240.0)
				for i in 16:
					var o := Vector2.from_angle(i / 16.0 * TAU)
					fx(m).gust(p + o * 0.7, p + o * 1.3, 2, 210.0)
				if open_to(hero) and hero.world.distance_to(p) < 1.6:
					blow(m, hero, 1.0)
					hero.knock((hero.world - m.world).normalized(), 1.5)
				_flattens(m, func(q: Vector2) -> bool: return q.distance_to(p) < 1.3)
			if crossed(f0, f1, 62.0):
				sound(m, "troll_hurt", 0.6)
		"throw":
			if f0 < 14.0:
				var d := deg_to_rad(TURNS["engine"]) * dt
				m.face = m.face.rotated(clampf(m.face.angle_to(to), -d, d))
			for g in [18.0, 30.0, 42.0, 54.0]:
				if crossed(f0, f1, g):
					sound(m, "crank_turn", 0.9)
			if crossed(f0, f1, 54.0):
				fx(m).ice(m.world - m.face * 2.0, 8, 14.0, 10.0, 110.0)
			if crossed(t0, t1, THROW_LOCK):
				_target = hero.world
				fx(m).shade(_target, float(a["hit"]) - THROW_LOCK + FLIGHT, 1.35)
			if hit:
				sound(m, "slam", 0.9)
				sound(m, "swing", 1.0)
				hero.kick(3.0)
				if _target == Vector2.ZERO or _target.distance_to(m.world) > 16.0:
					_target = hero.world
				fx(m).ice(m.world, 10, 30.0, 190.0, 120.0, Iso.to_screen(m.face.x, m.face.y).normalized())
				fx(m).throw_man(m.world, 205.0, _target, FLIGHT, m._roll() * float(a["dmg"]), m.pack_id)
		"sweep":
			if f0 < 16.0:
				var d := deg_to_rad(TURNS["engine"] * 1.6) * dt
				m.face = m.face.rotated(clampf(m.face.angle_to(to), -d, d))
			for g in [17.0, 22.0, 27.0]:
				if crossed(f0, f1, g):
					sound(m, "crank_turn", 0.7)
			if crossed(f0, f1, 33.5):
				sound(m, "mirror_swing", 1.0)
				sound(m, "atkTroll", 0.8)
			if f1 > 34.0 and f0 < 43.0:
				_whirls(m, a, f0, f1, hero)
			if crossed(f0, f1, 45.0):
				sound(m, "ledge_crumble", 0.6)


## His own people under it: down with them too.
func _flattens(m, under: Callable) -> void:
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and str(o.kind) in ["snow_spear", "snow_officer", "snow_xbow"] and not o.h2.frozen and under.call(o.world):
			o.hurt(60.0)
			if not o.dead:
				o.throw_from(m.world, 1.2, 0.25)


## THE ARM'S END going round, low: whoever it reaches is swept off his feet the way it goes.
static func _round(f: float) -> float:
	for i in range(1, WHIRL.size()):
		if f <= WHIRL[i][0]:
			return lerpf(WHIRL[i - 1][1], WHIRL[i][1], clampf((f - WHIRL[i - 1][0]) / (WHIRL[i][0] - WHIRL[i - 1][0]), 0.0, 1.0))
	return WHIRL[-1][1]


func _whirls(m, a: Dictionary, f0: float, f1: float, hero) -> void:
	var a0 := _round(f0)
	var a1_ := _round(f1)
	var end: Vector2 = m.world + m.face.rotated(-deg_to_rad(a1_)) * 2.6
	m.mgr.main.wild.grains(Iso.to_screen(end.x, end.y), 9, 190.0)
	var hits := func(p: Vector2) -> bool:
		var d: Vector2 = p - m.world
		if d.length() < REACH_IN or d.length() > REACH_OUT:
			return false
		# (how far to its left he is, and whether the end has just gone over there)
		var u := -rad_to_deg(m.face.angle_to(d))
		for turn in [0.0, 360.0]:
			if u + turn >= a0 - 9.0 and u + turn <= a1_ + 9.0:
				return true
		return false
	if not _swept.has(0) and hits.call(hero.world) and open_to(hero):
		_swept[0] = true
		var d: Vector2 = (hero.world - m.world).normalized()
		blow(m, hero, float(a["dmg"]))
		hero.knock((d + Vector2(d.y, -d.x) * 1.2).normalized(), 1.9)
		hero.kick(7.0)
		sound(m, "stagger_hit", 1.0)
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and not _swept.has(o.get_instance_id()) and str(o.kind) in ["snow_spear", "snow_officer", "snow_xbow"] and not o.h2.frozen and hits.call(o.world):
			_swept[o.get_instance_id()] = true
			o.hurt(40.0)
			if not o.dead:
				o.throw_from(m.world, 2.0, 0.3)


func shown(m) -> Dictionary:
	var had := super.shown(m)
	if not had.is_empty() or m.dead:
		return had
	if a1.has("burst"):
		return {"list": "burst", "i": mini(int(float(a1["burst"]) * 30.0), 13)}
	if act != null:
		return {}
	if not _slide.is_empty():
		return {"list": "slide", "i": int(_slide["t"] * 30.0) % 48}
	if _stop >= 0.0:
		return {"list": "stop", "i": int(_stop * 30.0)}
	if not _punt.is_empty():
		return {"list": _punt["list"], "i": int(_punt["t"] * 30.0)}
	return {}
