## THE TINKERER'S BIG MOVE: SALVO, a charge (aimed_move.gd). She shoulders a rocket pod, and a laser runs out 10 tiles; the thumb sweeps it, and an enemy it stays on for 0.25 s is
## marked, a ring round it and a beep: four marks at most, two on one enemy at most, each mark a step. Let go, a rocket curls out to each mark in 0.6 s and bursts, 1.2 tiles
## round, 150% of her tap. No marks: one rocket straight down the laser. Her Golem fires one at each mark too, at half. She walks at 40%. By itself after 4 s.
##   TWIN: two rockets to a mark, each at its share; OF ECHOES the salvo again a moment later, weaker.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "SALVO", "verb": "MARK AND FIRE", "icon": "blastjump", "hit": 1.5,
	"text": "Swipe and hold: sweep a laser. Each enemy under the laser for 0.25 seconds is marked, up to 4 marks, 2 on a single enemy. Let go: a rocket flies to each mark and bursts within 1.2 tiles for 150% of your TAP's damage. Your Golem fires at each mark too, for 50% of the rocket's damage. No marks: one rocket straight ahead.",
	"kind": "charge", "steps": [99.0], "mark": "line", "reach": 10.0, "walk": 0.4, "end_walks": true, "mana": 14.0, "cast": "melee",
	"pics": {"big_in": {"list": 14, "from": 0, "to": 11}, "big_1": {"list": 14, "from": 11, "to": 11}, "big_end": {"list": 14, "from": 14, "to": 30}},
	"sound_in": ["golem", -12.0], "sound_go": ["cannon", -5.0],
}
## (her painted moves: painted_moves.gd, tinkerer/BAKED.md; the rack comes out a bank a mark, and stays out as she walks)
const PAINTED := {"pics": {}, "stride": 0.75}
const N := {"stay": 0.25, "most": 4, "each": 2, "wide": 0.3, "flight": 0.6, "r": 1.2, "dmg": 1.5, "golem": 0.5, "gap": 0.07, "echo_after": 0.5,
	# (how wide a pack is, from its middle, and how far whoever falls is thrown out of it: tiles; seen only)
	"knot": 2.6, "throws": 2.9}

## (the marks, an enemy each; whom the laser is on, and for how long; the rockets in the air: {from, to, m, t, side, k, up})
var marks: Array = []
var _on = null
var _on_t := 0.0
var rockets: Array = []


func began() -> void:
	marks = []
	_on = null
	_on_t = 0.0


func forget() -> void:
	marks = []
	rockets = []


func holding(dt: float) -> void:
	# (her rockets are painted as she charges, one way a frame: none is left to be painted while they fly)
	for small in ([false, true] if h.has("bigcluster") else [false]):
		var had := _painted.size()
		for way in WAYS:
			rocket_pic(Vector2.from_angle(TAU * way / WAYS), small)
			if _painted.size() > had:
				break
	marks = marks.filter(func(m): return hittable(m))
	var end := end_of(h.world, h.face, by("reach"))
	var best = null
	var bd := INF
	for m in foes():
		var q: Vector2 = Geometry2D.get_closest_point_to_segment(m.world, h.world, end)
		if m.world.distance_to(q) <= m.r + float(N["wide"]) and h.world.distance_to(m.world) < bd and marks.count(m) < int(N["each"]):
			bd = h.world.distance_to(m.world)
			best = m
	if best != _on:
		_on = best
		_on_t = 0.0
	if _on == null or marks.size() >= int(N["most"]):
		return
	_on_t += dt
	if _on_t >= float(N["stay"]):
		_on_t = 0.0
		marks.append(_on)
		steps = mini(3, marks.size())
		_flash = 0.0
		h.sfx.play("click", -2.0 + marks.size())
		h.sfx.play("notch", -6.0)
		h._tell({"t": "aimed", "what": "step", "n": marks.size()})


func go(_n: int, at: Vector2) -> void:
	last_step = marks.size()
	_salvo(marks.duplicate(), at, 1.0)
	if float(h.loadout.r(2)["echo"]) > 0.0:
		var again := marks.duplicate()
		h.kit._after(float(N["echo_after"]), func() -> void: _salvo(again, at, float(h.loadout.r(2)["echo"])))
	marks = []
	# (Drop In, her turrets on, big_talents.gd: a turret where she stands)
	if h.has("bombsaway") and h.kit.get("TK") != null and h.kit.TK.TINK_TURRETS:
		h.kit.drop_turret(h.world)


func _salvo(to: Array, at: Vector2, k: float) -> void:
	var from: Vector2 = h.world
	if to.is_empty():
		to = [null]
	# (one salvo's rockets throw whoever falls out of one middle: _middle)
	var knot := {"at": Vector2.INF, "to": to.filter(func(m): return m != null)}
	var had := rockets.size()
	for i in to.size():
		for c in int(h.loadout.r(2)["count"]):
			_rocket(from, to[i], at, k, i * float(N["gap"]) + c * 0.05, i * 2 + c)
		if to[i] != null and h.cls == "tinkerer":
			for g in h.kit._up():
				_rocket(Vector2(g["x"], g["y"]), to[i], at, k * float(N["golem"]), 0.1 + i * float(N["gap"]), i * 2 + 1)
	for q in rockets.slice(had):
		q["knot"] = knot


func _rocket(from: Vector2, m, at: Vector2, k: float, wait: float, i: int) -> void:
	rockets.append({"from": from, "to": m.world if m != null else at, "m": m, "t": -wait, "side": (1.0 if i % 2 == 0 else -1.0) * (0.8 + 0.5 * float(i / 2)), "k": k, "id": randi() % 97,
		"was": Vector2.INF, "small": false})


func age(dt: float) -> void:
	for q in rockets.duplicate():
		q["t"] = float(q["t"]) + dt
		if q["m"] != null and hittable(q["m"]):
			q["to"] = q["m"].world
		if float(q["t"]) >= float(N["flight"]) * (0.6 if q["small"] else 1.0):
			q["gone"] = true
			_bursts(q)
		elif float(q["t"]) >= 0.0:
			if not q.has("off"):
				q["off"] = true
				if not q["small"]:
					_heard("rocket_go", "", 0.0)
			_fly(q)
	rockets = rockets.filter(func(q): return not q.has("gone"))


## (her own sound, heroes/tinkerer.gd hers; whoever else has this move, and with no such file, today's)
func _heard(own_: String, was: String, was_db: float, db := 0.0) -> void:
	if h.kit != null and h.kit.has_method("hers") and not h.sfx._takes_of("tink_" + own_).is_empty():
		h.kit.hers(own_, "", 0.0, db)
	elif was != "":
		h.sfx.play(was, was_db)


func _sound(what: String, more := 0.0) -> void:
	# (let go: no cannon of the game's, her rockets themselves)
	if what == "sound_go" and h.kit != null and h.kit.has_method("hers") and not h.sfx._takes_of("tink_rocket_go").is_empty():
		return
	super(what, more)


## (out to its side first, up over the heads, then in)
func _fly(q: Dictionary) -> void:
	var k: float = float(q["t"]) / (float(N["flight"]) * (0.6 if q["small"] else 1.0))
	var a: Vector2 = q["from"]
	var b: Vector2 = q["to"]
	var on := (b - a).normalized()
	var p := a.lerp(b, k * k * 0.6 + k * 0.4) + on.orthogonal() * float(q["side"]) * sin(k * PI) * (0.5 if q["small"] else 1.0)
	var up := 30.0 + 46.0 * sin(k * PI) * (1.0 - 0.3 * k) - 22.0 * k
	var at := Iso.to_screen(p.x, p.y) - Vector2(0.0, up)
	if q["was"] != Vector2.INF and at.distance_to(q["was"]) > 0.5:
		# (the kit draws it a picture later than her rocket: laid that much ahead, so that the flame burns at its tail)
		flying(_stuff(), at + ((at - (q["was"] as Vector2)) if h.fx.kit.ON else Vector2.ZERO), (at - (q["was"] as Vector2)).normalized(), 0.45 if q["small"] else 0.8, p.distance_to(a) + 0.5, up, int(q["id"]))
		q["on"] = (at - (q["was"] as Vector2)).normalized()
	q["was"] = at


## The middle a rocket throws them out of: of the pack that those marked stand in (the marks themselves are its front, the laser goes no further), as the salvo's first comes down;
## its own place, if that is not in that pack.
func _middle(q: Dictionary) -> Vector2:
	var at: Vector2 = q["to"]
	if not q.has("knot"):
		return at
	var knot: Dictionary = q["knot"]
	if knot["at"] == Vector2.INF:
		var marked: Array = (knot["to"] as Array).filter(func(m): return is_instance_valid(m))
		if marked.is_empty():
			return at
		var front := Vector2.ZERO
		for m in marked:
			front += m.world / marked.size()
		var all: Array = foes().filter(func(m): return m.world.distance_to(front) <= float(N["knot"]))
		knot["at"] = front
		if not all.is_empty():
			var mid := Vector2.ZERO
			for m in all:
				mid += m.world / all.size()
			knot["at"] = mid
	return knot["at"] if (knot["at"] as Vector2).distance_to(at) <= float(N["knot"]) else at


func _bursts(q: Dictionary) -> void:
	var r: float = float(N["r"]) * float(h.loadout.r(2)["size"]) * (0.7 if q["small"] else 1.0)
	# (WHOEVER FALLS IS THROWN OUT OF THE MIDDLE, to all sides, as by the Cannoneer's keg: hero.gd burst_from)
	h.burst_from = [_middle(q), float(N["knot"]), float(N["throws"])]
	blast(q["to"], r, float(N["dmg"]) * float(q["k"]), dir, 1, _stuff())
	h.burst_from = []
	# (and lights the floor round it, as on her page)
	if h.fx.kit.ON and _stuff() != "":
		h.fx.kit.pile("fire").glow_on(q["to"], r * 1.5, 0.5)
	if not q["small"]:
		var at: Vector2 = q["to"]
		var k: float = q["k"]
		# (Bombs Away: a second bomb where it bursts; her turrets on, it is Drop In)
		if h.has("bombsaway") and not (h.kit.get("TK") != null and h.kit.TK.TINK_TURRETS):
			h._after(0.18, func() -> void: blast(at, r, float(N["dmg"]) * k * 0.5, dir, 0, _stuff()))
		# (CLUSTER ROCKETS, bigcluster: three small ones out of it)
		if h.has("bigcluster"):
			for i in 3:
				rockets.append({"from": at, "to": at + Vector2.from_angle(TAU * (i + randf() * 0.5) / 3.0) * 1.3, "m": null, "t": 0.0, "side": 0.4, "k": k * 0.5, "id": randi() % 97,
					"was": Vector2.INF, "small": true})
	_heard("rocket_in", "explode", -8.0 if not q["small"] else -14.0, 0.0 if not q["small"] else -6.0)
	h.kick(1.6)


## THE ROCKET, painted as on her page, dot by dot in her own grain: a steel body lit from above, a gold band, a cyan nose, red fins, ink round it and a rim of her cyan. Thirty-two ways it
## may fly, each painted once, when it is first needed; a small one (CLUSTER ROCKETS) six tenths as large.
static var _painted := {}
const WAYS := 32

static func rocket_pic(on: Vector2, small: bool) -> ImageTexture:
	var way := posmod(roundi(on.angle() / TAU * WAYS), WAYS)
	var key := way + (WAYS if small else 0)
	if _painted.has(key):
		return _painted[key]
	var k := 0.6 if small else 1.0
	var u := Vector2.from_angle(TAU * way / WAYS)
	# (across it, toward the light: the side of it that looks up)
	var s := u.orthogonal() if u.orthogonal().y < 0.0 or (u.orthogonal().y == 0.0 and u.y > 0.0) else -u.orthogonal()
	var half := 20
	var tone := func(p: Vector2) -> String:
		var a := p.dot(u) / k
		var b := p.dot(s) / k
		var wide := absf(b)
		if a >= 6.5 and a <= 13.5 and wide <= 4.6 * (1.0 - pow((a - 6.5) / 7.5, 1.6)):
			return "8af6f6" if b > 1.6 else ("3cdeea" if b > -1.4 else "1fa4c4")
		if a >= 3.0 and a < 6.5 and wide <= 4.6:
			return "ffe080" if b > 1.6 else ("e8b440" if b > -1.4 else "b88426")
		# (the fin that looks at us lies over the body's tail; the other two stand off it)
		if a >= -11.5 and a <= -4.5 and absf(b + 1.6) <= 1.9 * clampf((-4.5 - a) / 4.0, 0.0, 1.0):
			return "e87840"
		if a >= -11.0 and a < 3.0 and wide <= 4.6:
			return "ffffff" if b > 2.6 and a < -7.0 else ("dce2f6" if b > 1.6 else ("a8b0dc" if b > -1.0 else "7880bc"))
		if a >= -13.0 and a <= -4.0 and wide > 4.6 and wide <= 4.6 + 5.4 * clampf((-4.0 - a) / 5.0, 0.0, 1.0):
			return "c4482c" if b > 0.0 else "a03424"
		return ""
	var img := Image.create(half * 2 + 1, half * 2 + 1, false, Image.FORMAT_RGBA8)
	var body := {}
	for y in range(-half, half + 1):
		for x in range(-half, half + 1):
			var c: String = tone.call(Vector2(x, y))
			if c != "":
				body[Vector2i(x, y)] = Color(c)
	const NEXT := [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]
	var ink := {}
	for q in body:
		for n in NEXT:
			if not body.has(q + n):
				ink[q + n] = Color("0a0a24")
	for lay in [ink, body]:
		if is_same(lay, ink):
			for q in ink:
				for n in NEXT:
					var o: Vector2i = q + n + Vector2i(half, half)
					if not body.has(q + n) and not ink.has(q + n) and o.x >= 0 and o.y >= 0 and o.x <= half * 2 and o.y <= half * 2:
						img.set_pixelv(o, Color(0.45, 0.85, 0.86, 0.75))
		for q in lay:
			var o: Vector2i = q + Vector2i(half, half)
			if o.x >= 0 and o.y >= 0 and o.x <= half * 2 and o.y <= half * 2:
				img.set_pixelv(o, lay[q])
	_painted[key] = ImageTexture.create_from_image(img)
	return _painted[key]


## (the rockets themselves, before their flame)
func draw_over(c: CanvasItem, here: Vector2) -> void:
	for q in rockets:
		if not q.has("on"):
			continue
		var pic_ := rocket_pic(q["on"], q["small"])
		c.draw_texture(pic_, ((q["was"] as Vector2) - here + (q["on"] as Vector2) * (6.0 if not q["small"] else 3.6) - pic_.get_size() / 2.0).round())


## (a thin ring round whoever is marked; a second, wider, for the second mark)
func draw_more(c: CanvasItem, here: Vector2) -> void:
	if st != "hold":
		return
	var seen := {}
	for m in marks:
		if not is_instance_valid(m):
			continue
		seen[m] = int(seen.get(m, 0)) + 1
		c.draw_polyline(ring_points(m.world, m.r + 0.18 * int(seen[m]), here), Aimed.CYAN, 2.0)


## (a rocket is fire; with a word on the move, of that word's stuff)
func _stuff() -> String:
	if h.fx != null and h.fx.kit.ON and not h.fx.kit.of_slot(2) in ["", "own"]:
		return ""
	# (as her page shows them: page_light.gd)
	return "page_tinkerer" if h.fx != null and h.fx.kit.ON and h.Painted.ON else "fire"


var _bank := 0
var _bank_t := 0.0


func picture(side: int) -> Array:
	if not h.Painted.ON or st != "hold" or h.painted.with("big_to2") == null:
		_bank = 0
		return super(side)
	var n := maxi(1, steps)
	if n != _bank:
		_bank = n
		_bank_t = t
	if walking():
		var w := list_of("big_walk" if n == 1 else "big_walk_%d" % n)
		return [w["list"], int(fposmod(walked / float(D["stride"]), 1.0) * int(w["n"])) % int(w["n"]), w["art"]]
	if n > 1 and t - _bank_t < 0.3:
		return pic("big_to%d" % n, t - _bank_t, "once")
	return super(side)
