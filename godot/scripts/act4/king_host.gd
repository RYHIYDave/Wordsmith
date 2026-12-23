## THE ARMY OF THE KING OF THE OPEN DUNES, AS ONE: who of it is up, its ranks and what they do, on his beat (act4/sandking_army.gd; each of
## them: act4/king_people.gd).
##   THE RABBLE runs in from every side and nips, two at him at once. THE SPEARS: a rank of up to eight abreast. It marches a step to a beat,
##   lowers its spears, the ground before it marked, and comes on: whoever stands before a spear that is still carried is struck, once; a gap
##   cut in it lets him through. THE SHIELDS: up to six, across the way he would go; no way through but by felling one or round the end.
##   THE THROW, at his roar: each spear where the hero is or is going, marked.
##   WITHOUT HIS BEAT they stand where they are. BROKEN (he was struck hard as he beat it), all of them wander blind.
extends RefCounted

const People := preload("res://scripts/act4/king_people.gd")
const FX := preload("res://scripts/act4/sandking_fx.gd")
const MK := preload("res://scripts/act4/sandking_marks.gd")
const Iso := preload("res://scripts/iso.gd")
const MOST := 34
const APART := 0.86
const SPEARS := {"n": 8, "dmg": 1.75, "off": 7.4, "near": 5.6, "step": 1.0, "lead": 1.15, "far": 10.0, "pace": 9.0, "half": 0.5}
const SHIELDS := {"n": 6, "off": 3.3, "holds": 6.5}
const THROW := {"dmg": 1.0, "r": 0.85, "lead": 1.05, "every": 0.09}
const NIP_GAP := 0.45
const PRESS := 4

var king
var home := Vector2.ZERO
var men: Array = []
var ranks: Array = []
var nip_t := 0.0
var t := 0.0
## (into the beat, 0 to 1; under 0, no beat)
var beat := -1.0
var fallen := 0
## (for the checks)
var most := 0
var tally := {"charges": 0, "throws": 0, "walls": 0, "broken": 0}


func _init(k) -> void:
	king = k
	home = Vector2(k.h2.a1["home_x"], k.h2.a1["home_y"])


func hero():
	return king.mgr.hero


func alive(what := []) -> Array:
	return men.filter(func(m): return is_instance_valid(m) and not m.dead and (what.is_empty() or what.has(m.h2.does)))


func lost(m) -> void:
	men.erase(m)
	fallen += 1
	if is_instance_valid(king) and king.h2 != null:
		king.h2.felled(king)


## Gone under the sand, or up on his back: off the floor, and nobody the wiser.
func off(m) -> void:
	men.erase(m)
	m.visible = false
	m.h2.does = "lie"
	# (never in the middle of the game's own round of its monsters, monsters.gd _process: it would pass over the next one, and lose it)
	_off.call_deferred(king.mgr, m)


static func _off(ms, m) -> void:
	if is_instance_valid(ms) and is_instance_valid(m):
		ms.take_off(m)


func sunk(m) -> void:
	FX.burst(king.get_parent(), "foot", MK.on(king.mgr.perils, m.world), 0, 0.0, 1.3, randf() < 0.5)
	off(m)


func mount(m) -> void:
	if king.h2.seat_one(m.h2.helm):
		off(m)
	else:
		m.h2.do("run")


## Whether `m` is of the few nearest him, who press in on him.
var _press: Array = []
var _press_t := 0.0
func presses(m) -> bool:
	return _press.has(m)


func may_nip() -> bool:
	if nip_t > 0.0:
		return false
	nip_t = NIP_GAP
	return true


# --- called ---

## An open place in the bowl, `near` to `far` from its middle, `clear` of the hero and of each other of `had`.
func spot(near: float, far: float, clear: float, had: Array, apart: float) -> Vector2:
	var best := home
	for k in 60:
		var p := home + Vector2.from_angle(randf() * TAU) * sqrt(lerpf(near * near, far * far, randf()))
		if not king.mgr.clear(p.x, p.y, 0.5) or p.distance_to(hero().world) < clear:
			continue
		best = p
		if had.all(func(q): return q.distance_to(p) >= apart):
			return p
		apart *= 0.96
	return best


## Helmets lying about in the sand, waiting for his call.
func lay(n: int) -> void:
	var had: Array = men.map(func(m): return m.world)
	for i in mini(n, MOST - men.size()):
		var p := spot(2.6, 9.4, 1.6, had, 1.7)
		had.append(p)
		var m = People.make(king.mgr, self, p, randi() % People.HELMS)
		m.face = Vector2.from_angle(randf() * TAU)
		men.append(m)


## THE CALL: all that lie get up, the nearest to him first; and more come, till there are `n`.
func call_up(n: int) -> void:
	lay(n - alive().size())
	for m in alive(["lie"]):
		m.h2.do("rise", m.world.distance_to(king.world) * 0.055 + randf() * 0.12)


## THE RANKS: those that run about fall in, spears first, then shields, then spears again.
func form() -> void:
	# (as many as it takes: those felled since the first clap are made up out of the sand)
	call_up(15)
	var L := alive(["run", "nip", "rise"])
	var h: Vector2 = hero().world
	L.sort_custom(func(a, b): return a.world.distance_squared_to(king.world) < b.world.distance_squared_to(king.world))
	var want := [["spear", int(SPEARS["n"])], ["shield", int(SHIELDS["n"])], ["spear", int(SPEARS["n"])]]
	var side := 1.0 if randf() < 0.5 else -1.0
	for w in want:
		if ranks.filter(func(r): return r["role"] == w[0]).size() >= (2 if w[0] == "spear" else 1) or L.size() < 4:
			continue
		var some: Array = L.slice(0, w[1])
		L = L.slice(some.size())
		var way: Vector2 = (king.world - h).normalized() if king.world.distance_to(h) > 0.5 else Vector2.RIGHT
		if w[0] == "shield":
			way = way.rotated(side * PI * 0.8)
		else:
			# (on open sand, where they are seen: well off him, and inside the bowl)
			var best := -1e9
			var first := way
			for a in [0.9, -0.9, 1.4, -1.4, 1.9, -1.9, 2.4, -2.4]:
				var p: Vector2 = h + first.rotated(a) * float(SPEARS["off"])
				var good: float = minf(p.distance_to(king.world), 6.5) - 2.0 * maxf(0.0, p.distance_to(home) - 9.0) + randf() * 0.6
				if ranks.any(func(q): return q["c"].distance_to(p) < 4.0):
					good -= 4.0
				if good > best:
					best = good
					way = first.rotated(a)
		side = -side
		var r := {"role": w[0], "men": some, "c": _held_in(h + way * float(SPEARS["off"] if w[0] == "spear" else SHIELDS["off"]) * (1.0 if w[0] == "spear" else 1.6)), "f": -way, "does": "form", "t": 0.0, "steps": 0, "hit": false}
		ranks.append(r)
		for m in some:
			m.h2.carries = w[0]
			if m.h2.does == "rise":
				continue
			m.h2.do("slot")
			FX.burst(king.get_parent(), "foot", MK.on(king.mgr.perils, m.world), 0, 0.0, 0.8, randf() < 0.5)
		_place_rank(r)


## Kept where a rank can stand: inside the bowl.
func _held_in(p: Vector2, r := 9.6) -> Vector2:
	var d := p - home
	return home + d.limit_length(r)


func _place_rank(r: Dictionary) -> void:
	var L: Array = r["men"]
	var side: Vector2 = (r["f"] as Vector2).orthogonal()
	for i in L.size():
		var o := (i - (L.size() - 1) / 2.0) * APART
		# (the shields a little bent about whom they shut in)
		var back := o * o * 0.07 if r["role"] == "shield" else 0.0
		L[i].h2.to = r["c"] + side * o + r["f"] * back
		L[i].h2.look = r["f"] if r["role"] == "spear" else (r["f"] - side * o * 0.1).normalized()


func _filled(r: Dictionary) -> void:
	r["men"] = (r["men"] as Array).filter(func(m): return is_instance_valid(m) and not m.dead and m.h2.does in ["slot", "low", "rise"])


## (a rank that comes no more: its mark goes from the ground with it)
func _unmark() -> void:
	for p in king.mgr.perils.list:
		if p.has("rank"):
			p["dur"] = 0.0


## THE RANKS BROKEN: helmets slip, all of them blind for `secs`.
func break_ranks(secs: float) -> void:
	tally["broken"] += 1
	_unmark()
	ranks.clear()
	beat = -1.0
	for m in alive(["slot", "low", "run", "nip", "rise", "throw"]):
		m.h2.carries = ""
		m.h2.do("daze", secs * randf_range(0.85, 1.15))


## As he goes under they run apart, all over the bowl.
func scatter() -> void:
	_unmark()
	ranks.clear()
	beat = -1.0
	var had: Array = []
	for m in alive():
		if m.h2.does == "lie":
			had.append(m.world)
	for m in alive(["run", "nip", "slot", "low", "daze", "throw", "climb", "rise"]):
		m.h2.carries = ""
		m.h2.does = "slot"
		m.h2.beat = -1.0
		m.h2.look = Vector2.ZERO
		m.h2.to = spot(2.0, 9.6, 1.4, had, 1.7)
		had.append(m.h2.to)


## All of them into the sand where they are, and still: helmets, lying about.
func be_still() -> void:
	_unmark()
	ranks.clear()
	beat = -1.0
	for m in alive():
		if m.h2.does != "lie":
			m.h2.carries = ""
			m.h2.does = "lie"
			FX.burst(king.get_parent(), "foot", MK.on(king.mgr.perils, m.world), 0, 0.0, 1.0, randf() < 0.5)


func climb(n: int) -> void:
	var L := alive(["run", "nip", "slot", "daze"])
	L.sort_custom(func(a, b): return a.world.distance_squared_to(king.world) < b.world.distance_squared_to(king.world))
	for m in L.slice(0, n):
		m.h2.carries = ""
		m.h2.do("climb")
	for r in ranks:
		_filled(r)


func flee() -> void:
	_unmark()
	ranks.clear()
	beat = -1.0
	for m in alive():
		if m.h2.does == "lie":
			off(m)
		else:
			m.h2.carries = ""
			m.h2.do("flee", randf_range(1.0, 2.2))


func end() -> void:
	for m in alive():
		off(m)
	men.clear()
	ranks.clear()


# --- on the beat ---

## His claw comes down: a step.
func on_beat() -> void:
	beat = 0.0
	for r in ranks:
		if r["does"] == "march":
			r["steps"] = int(r["steps"]) + 1
			var h: Vector2 = hero().world
			if r["role"] == "spear":
				var to: Vector2 = h - r["c"]
				r["f"] = (r["f"] as Vector2).rotated(clampf((r["f"] as Vector2).angle_to(to), -0.3, 0.3))
				var d := to.length()
				if d > float(SPEARS["near"]):
					r["c"] = _held_in(r["c"] + to / d * minf(float(SPEARS["step"]), d - float(SPEARS["near"]) + 0.2))
				if int(r["steps"]) >= 3 and d < float(SPEARS["near"]) + 1.6 and absf((r["f"] as Vector2).angle_to(to)) < 0.12 and not ranks.any(func(q): return q["does"] in ["low", "charge"]):
					_lower(r)
			else:
				# (across the way out behind him, seen from the king)
				var way: Vector2 = (h - king.world).normalized()
				var spot0 := _held_in(h + way * float(SHIELDS["off"]), 9.0)
				var v: Vector2 = spot0 - (r["c"] as Vector2)
				r["c"] = (r["c"] as Vector2) + v.limit_length(1.9)
				r["f"] = (h - r["c"]).normalized()
				if v.length() < 0.6 or int(r["steps"]) >= 6:
					r["does"] = "wall"
					r["t"] = 0.0
					tally["walls"] += 1
			_place_rank(r)


## Spears down, and the ground before them marked.
func _lower(r: Dictionary) -> void:
	r["does"] = "low"
	r["t"] = 0.0
	r["hit"] = false
	tally["charges"] += 1
	var wide: float = (r["men"].size() - 1) * APART / 2.0 + 0.5
	for m in r["men"]:
		if m.h2.does == "slot":
			m.h2.do("low")
	king.mgr.perils.list.append({"kind": "a1", "a1": "sandking:lane", "x": r["c"].x, "y": r["c"].y, "fx": r["f"].x, "fy": r["f"].y, "t": 0.0, "hit": 0.0, "dur": float(SPEARS["lead"]) + (float(SPEARS["far"]) - 1.4) / float(SPEARS["pace"]), "dmg": 0.0, "done": 0,
		"a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "hand": 1, "src": king, "by": king.blow(), "fig": king.art, "from": 0.4, "to": SPEARS["far"], "half": wide, "lead": SPEARS["lead"], "rank": true})
	king.h2.sound(king, "crank_turn", 0.7)
	king.h2.sound(king, "atkSteel", 0.5)


## AT HIS ROAR: every spear thrown, one after another, half where he is, half where he is going.
func throw_all() -> void:
	var h = hero()
	var n := 0
	var going: Vector2 = preload("res://scripts/dunefolk/folk.gd").going(h)
	for r in ranks:
		if r["role"] != "spear" or r["does"] in ["low", "charge"]:
			continue
		_filled(r)
		for m in r["men"]:
			if n >= 9:
				break
			var at: Vector2 = h.world + going * (0.0 if n % 2 == 0 else 0.7) + Vector2.from_angle(n * 2.4) * (0.35 + 0.42 * n)
			m.h2.look = (at - m.world).normalized()
			m.h2.do("throw")
			_spear(m, at, n * float(THROW["every"]))
			n += 1
		r["does"] = "gone"
	if n > 0:
		tally["throws"] += 1


func _spear(m, at: Vector2, late: float) -> void:
	var lead := float(THROW["lead"]) + late
	var p := {"kind": "a1", "a1": "sandking:disc", "x": at.x, "y": at.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": 0.0, "dur": lead, "dmg": 0.0, "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "hand": 1,
		"src": king, "by": king.blow(), "fig": king.art, "r": THROW["r"], "lead": lead}
	king.mgr.perils.list.append(p)
	var S := Flight.new()
	S.host = self
	S.from = Iso.to_screen(m.world.x, m.world.y) + Vector2(0, m._sprite.position.y - 26.0)
	S.to = MK.on(king.mgr.perils, at)
	S.at = at
	S.wait = 13.0 / 30.0
	S.long = lead
	S.dmg = m._roll() * float(THROW["dmg"])
	S.src = m
	king.get_parent().add_child(S)


## A SPEAR IN THE AIR, and then in the sand, leaning, till the wind has it.
class Flight extends Node2D:
	var host
	var from := Vector2.ZERO
	var to := Vector2.ZERO
	var at := Vector2.ZERO
	var wait := 0.0
	var long := 1.0
	var t := 0.0
	var dmg := 0.0
	var src
	var down := false

	func _ready() -> void:
		position = Vector2(to.x, to.y + 1.0)

	func _process(dt: float) -> void:
		t += dt
		if not down and t >= long:
			down = true
			var h = host.hero() if is_instance_valid(host.king) else null
			if h != null and host.king.h2.open_to(h) and h.world.distance_to(at) <= float(THROW["r"]) + 0.1:
				if is_instance_valid(src):
					src.harm_hero(h, dmg)
				else:
					host.king.harm_hero(h, dmg)
				h.kick(2.5)
			if is_instance_valid(host.king):
				FX.burst(get_parent(), "foot", to, 0, 2.0, 1.2, randf() < 0.5)
				host.king.h2.sound(host.king, "pierce_lance", 0.3)
		if t > long + 2.6 or not is_instance_valid(host.king):
			queue_free()
		queue_redraw()

	func _draw() -> void:
		if t < wait:
			return
		var k := clampf((t - wait) / maxf(0.05, long - wait), 0.0, 1.0)
		var p := (from - position).lerp(to - position, k) - Vector2(0, 170.0 * 4.0 * k * (1.0 - k))
		var q := (from - position).lerp(to - position, minf(1.0, k + 0.03)) - Vector2(0, 170.0 * 4.0 * minf(1.0, k + 0.03) * (1.0 - minf(1.0, k + 0.03)))
		var w := (q - p).normalized() if k < 0.97 else Vector2(0.24 if to.x > from.x else -0.24, 1.0).normalized()
		var fade := clampf((long + 2.6 - t) / 0.5, 0.0, 1.0)
		var sink := 46.0 if k < 1.0 else 30.0 + 0.0 * fade
		var tail := p - w * sink
		if k < 1.0:
			draw_line(tail, p, Color("#1b0f1c"), 5.0)
			draw_line(tail, p, Color("#a87e5c"), 2.0)
			var s := Vector2(-w.y, w.x)
			draw_colored_polygon(PackedVector2Array([p - s * 4.0, p + s * 4.0, p + w * 12.0]), Color("#dfe6ee"))
		else:
			draw_line(p - w * sink * fade, p, Color("#1b0f1c"), 5.0)
			draw_line(p - w * sink * fade, p, Color("#a87e5c"), 2.0)


# --- every frame ---

func tick(dt: float) -> void:
	t += dt
	nip_t -= dt
	_press_t -= dt
	if _press_t <= 0.0:
		_press_t = 0.35
		var h0: Vector2 = hero().world
		var L0 := alive(["run", "nip"])
		L0.sort_custom(func(a, b): return a.world.distance_squared_to(h0) < b.world.distance_squared_to(h0))
		_press = L0.slice(0, PRESS)
	men = men.filter(func(m): return is_instance_valid(m) and not m.dead)
	most = maxi(most, alive().filter(func(m): return m.h2.does != "lie").size())
	if beat >= 0.0:
		beat += dt / 0.6
		if beat > 1.35:
			beat = -1.0
	for r in ranks.duplicate():
		_filled(r)
		r["t"] = float(r["t"]) + dt
		if r["men"].size() < (3 if r["role"] == "spear" else 2) and r["does"] != "charge" or r["does"] == "gone" or r["men"].is_empty():
			for m in r["men"]:
				m.h2.carries = ""
				m.h2.do("run")
			ranks.erase(r)
			continue
		var set_down: bool = r["men"].all(func(m): return m.world.distance_to(m.h2.to) < 0.5)
		match str(r["does"]):
			"form":
				if set_down or float(r["t"]) > 2.6:
					r["does"] = "march"
					r["steps"] = 0
				_place_rank(r)
			"march":
				_place_rank(r)
			"wall":
				if float(r["t"]) > float(SHIELDS["holds"]):
					r["does"] = "march"
					r["steps"] = 0
			"low":
				if float(r["t"]) > float(SPEARS["lead"]):
					r["does"] = "charge"
					r["gone"] = 0.0
					king.h2.sound(king, "gust", 0.8)
					king.h2.sound(king, "bug_aggro", 0.8)
			"charge":
				var go: float = float(SPEARS["pace"]) * dt
				r["gone"] = float(r["gone"]) + go
				r["c"] = r["c"] + r["f"] * go
				_place_rank(r)
				_charge_hits(r)
				if randf() < dt * 14.0 and not r["men"].is_empty():
					FX.burst(king.get_parent(), "foot", MK.on(king.mgr.perils, r["men"].pick_random().world), 0, 0.0, 0.9, randf() < 0.5)
				if float(r["gone"]) >= float(SPEARS["far"]) - 1.4:
					r["does"] = "form"
					r["t"] = 0.0
					r["c"] = _held_in(r["c"])
					r["f"] = (hero().world - r["c"]).normalized()
					for m in r["men"]:
						m.h2.do("slot")
					_place_rank(r)
		var b := beat if r["does"] in ["march", "wall"] and beat < 1.0 else -1.0
		for m in r["men"]:
			m.h2.beat = b if m.world.distance_to(m.h2.to) < 1.6 and (r["role"] == "spear" or r["does"] == "march") else (0.999 if r["role"] == "spear" and set_down else -1.0)
	_shields(dt)


func _charge_hits(r: Dictionary) -> void:
	var h = hero()
	if r["hit"] or not king.h2.open_to(h):
		return
	for m in r["men"]:
		var d: Vector2 = h.world - m.world
		var ahead: float = d.dot(r["f"])
		if ahead > -0.3 and ahead < 1.5 and absf(d.cross(r["f"])) < float(SPEARS["half"]):
			r["hit"] = true
			m.harm_hero(h, m._roll() * float(SPEARS["dmg"]))
			h.knock(r["f"], 1.8)
			h.kick(4.5)
			if king.mgr.fx != null and king.mgr.fx.has_method("hold_for"):
				king.mgr.fx.hold_for(0.07)
			return


## No way through a shield that is held.
func _shields(_dt: float) -> void:
	var h = hero()
	if not h.alive or h._act == "lunge":
		return
	for r in ranks:
		if r["role"] != "shield" or r["does"] != "wall":
			continue
		for m in r["men"]:
			var d: Vector2 = h.world - m.world
			if d.length() < 0.78 and d.length() > 0.01:
				var p: Vector2 = m.world + d.normalized() * 0.78
				if king.h2.is_open(king, p):
					h.world = p
