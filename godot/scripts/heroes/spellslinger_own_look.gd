## WHAT OF THE SPELLSLINGER'S OWN UNIQUES IS SEEN (heroes/spellslinger_own.gd; drawn by first/spellslinger_look.gd): the one great chamber over his head, the
## lights that go round him, the one wide blast, what he shoots out of the air, the chambers more a dodge has given him. In the friend's cyan, or his word's colour.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const IRON := ["#120f2a", "#232144", "#3a3860", "#5a5882", "#8482a6", "#b6b4cc"]
const HIGH := 50.0

var l    # first/spellslinger_look.gd
var k    # first/spellslinger_kit.gd
var h
var blasts: Array = []
var sparks: Array = []
## when the beat was hit, and missed; when a dodge gave him a shot
var _hit_at := -9.0
var _miss_at := -9.0
var _brim_at := -9.0


func _init(look) -> void:
	l = look
	k = look.kit
	h = k.h


func tones(i: int) -> Array:
	return l.Tones.TONES.get(l._el(i), l.Tones.TONES["cyan"])


func told(e: Dictionary) -> bool:
	match str(e["t"]):
		"ssBlast":
			blasts.append({"at": Vector2(e["x"], e["y"]), "way": Vector2(e["dx"], e["dy"]), "n": int(e["n"]), "r": float(e["r"]), "t": 0.0})
		"ssBank":
			sparks.append({"at": Vector2(e["x"], e["y"]), "t": 0.0, "big": 0.6 + 0.35 * int(e["n"]), "i": 0})
		"ssDowned":
			sparks.append({"at": Vector2(e["x"], e["y"]), "t": 0.0, "big": 0.9, "i": 2, "line": true})
		"ssBeaten":
			_hit_at = l._t
		"ssMissed":
			_miss_at = l._t
		"ssBrim":
			_brim_at = l._t
		_:
			return false
	return true


func step(dt: float) -> void:
	for q in blasts:
		q["t"] = float(q["t"]) + dt
	for q in k.own_u.traces:
		q["end"] = Vector2(q["p"]["x"], q["p"]["y"])
		if not k.shots.any(func(p): return is_same(p, q["p"])):
			q["t"] = float(q["t"]) + dt
	k.own_u.traces = k.own_u.traces.filter(func(q): return float(q["t"]) < 0.35)
	blasts = blasts.filter(func(q): return float(q["t"]) < 0.3)
	for q in sparks:
		q["t"] = float(q["t"]) + dt
	sparks = sparks.filter(func(q): return float(q["t"]) < 0.2)


# --- under everybody: FISTFUL's blast lies on the floor as far as it strikes; the round the lights go ---

func floor_(c: CanvasItem) -> void:
	if not k.own_u.lights.is_empty():
		var o: Vector2 = l.at(h.world)
		var t: Array = tones(1)
		for i in 48:
			if i % 4 == 3:
				continue
			var a := Vector2.from_angle(i * TAU / 48.0) * float(k.own_u.N["ring_r"])
			var b := Vector2.from_angle((i + 1) * TAU / 48.0) * float(k.own_u.N["ring_r"])
			c.draw_line(_to(o, a), _to(o, b), Color(Color(str(t[5])), 0.55), 2.0)
	for q in blasts:
		_fist(c, q)


func _to(o: Vector2, d: Vector2) -> Vector2:
	return (o + Iso.to_screen(d.x, d.y) - Iso.to_screen(0, 0)).round()


## One wide roar: tongues of light out of both wands, each with its white heart, that run out to where they strike and are torn off from behind.
func _fist(c: CanvasItem, q: Dictionary) -> void:
	var u := float(q["t"]) / 0.3
	var o: Vector2 = l.at(q["at"], HIGH * 0.5)
	var t: Array = tones(1)
	var out := 1.0 - pow(1.0 - clampf(u * 3.0, 0.0, 1.0), 2.0)
	var gone := clampf((u - 0.3) / 0.7, 0.0, 1.0)
	var many := 9 + int(q["n"])
	for layer in 3:
		for i in many:
			var v := (i - (many - 1) / 2.0) / (many / 2.0)
			var d: Vector2 = (q["way"] as Vector2).rotated(v * 1.08)
			var r: float = float(q["r"]) * (0.82 + 0.18 * absf(sin(i * 2.1))) * out
			var a := _to(o, d * lerpf(0.5, r, gone * 0.95))
			var b := _to(o, d * r)
			var s: Vector2 = (b - a).orthogonal().normalized() * [15.0, 9.0, 4.0][layer] * (1.0 - gone) * (0.8 + 0.06 * int(q["n"]))
			if (b - a).length() < 6.0 or s.length() < 1.0:
				continue
			var m := a.lerp(b, 0.72)
			c.draw_colored_polygon(PackedVector2Array([a, m + s, b, m - s]), Color(str(t[[4, 3, 0][layer]])))


# --- over everybody ---

func air_(c: CanvasItem) -> void:
	var t: Array = tones(1)
	for q in k.own_u.lights:
		var far: float = float(k.own_u.N["ring_r"]) * clampf(float(q["t"]) * 5.0, 0.2, 1.0)
		var was := Vector2.INF
		for i in range(9, -1, -1):
			var d := Vector2.from_angle(float(q["a"]) - i * 0.075) * far
			var p: Vector2 = l.at(h.world + d, 30.0)
			if was != Vector2.INF and p.distance_to(was) > 0.5:
				c.draw_line(was, p, Color(str(t[4 if i > 5 else 3])), lerpf(8.0, 2.0, i / 9.0))
			was = p
		c.draw_circle(was, 6.0, Color(str(t[3])))
		c.draw_circle(was, 3.5, Color(str(t[0])))
	# (BANK SHOT: its way stays a moment, from wall to wall, each stretch broader than the one before it)
	for q in k.own_u.traces:
		var st: Array = tones(0)
		var gone := 1.0 - float(q["t"]) / 0.35
		var pts: Array = (q["pts"] as Array) + [q["end"]]
		for i in pts.size() - 1:
			var a: Vector2 = l.at(pts[i], 42.0)
			var b: Vector2 = l.at(pts[i + 1], 42.0)
			if a.distance_to(b) > 2.0:
				c.draw_line(a, b, Color(Color(str(st[4])), 0.85 * gone), (3.0 + 2.5 * i) * gone + 1.0)
				c.draw_line(a, b, Color(Color(str(st[1])), 0.9 * gone), (1.0 + 1.3 * i) * gone + 0.5)
	for q in sparks:
		var u := float(q["t"]) / 0.2
		var o: Vector2 = l.at(q["at"], HIGH * 0.8)
		var st: Array = tones(int(q["i"]))
		if q.has("line"):
			l._ray(c, l.at(h.world, h._lift) + l._tip(), o, 4.0, l._el(2), u, false)
		for i in 7:
			var d := Vector2.from_angle(i * TAU / 7.0 + float(q["at"].x)) * float(q["big"])
			var s := d.orthogonal().normalized() * 3.0 * float(q["big"]) * (1.0 - u)
			if s.length() > 0.8:
				c.draw_colored_polygon(PackedVector2Array([o + d * (4.0 + 14.0 * u) - s, o + d * (16.0 + 18.0 * u), o + d * (4.0 + 14.0 * u) + s]), Color(str(st[2 if i % 2 else 0])))


## THE CYLINDER: true, it is drawn here. Of one chamber (or two) a wheel of his own; else the plain one, and on it what this beat is worth and the shots more.
func wheel(c: CanvasItem, at: Vector2, most: int, lit: int) -> bool:
	var t: Array = tones(0)
	var o := at.round()
	if most <= 2:
		for q in [[25.0, 0], [23.0, 2], [20.0, 1]]:
			c.draw_circle(o, q[0], Color(str(IRON[q[1]])))
		for i in 6:
			var d := Vector2.from_angle(i * TAU / 6.0 + PI / 6.0)
			c.draw_circle(o + d * 22.0, 3.4, Color(str(IRON[0])))
		c.draw_arc(o, 22.0, -2.6, -0.9, 10, Color(str(IRON[5])), 2.0)
		for i in most:
			var p := o + (Vector2.ZERO if most == 1 else Vector2(-8.5 + 17.0 * i, 0))
			var r := 14.0 if most == 1 else 8.0
			c.draw_circle(p, r, Color(str(IRON[0])))
			if i < lit:
				c.draw_circle(p, r - 2.0, Color(str(t[4])))
				c.draw_circle(p, r - 4.0, Color(str(t[2])))
				c.draw_circle(p - Vector2(r, r) * 0.18, r * 0.35, Color(str(t[0])))
			elif k.reload_t > 0.0:
				c.draw_circle(p, (r - 2.0) * clampf(1.0 - k.reload_t / maxf(0.1, k.reload_secs()), 0.0, 1.0), Color(str(t[5])))
	# (WIDE BRIM: a light outside the wheel for every shot more than it holds)
	var more: int = int(k.loaded) + int(k.own_u.owed) - most if k.own_u.wears("ssbrim") else 0
	for i in maxi(0, more):
		var p := o + Vector2.from_angle(-PI / 2.0 + (i - (more - 1) / 2.0) * 0.42) * 31.0
		var new_: bool = i == more - 1 and l._t - _brim_at < 0.2
		c.draw_circle(p, 5.5, Color(str(IRON[0])))
		c.draw_circle(p, 5.0 if new_ else 3.8, Color(str(t[0 if new_ else 3])))
	# (ON THE BEAT: the ring that closes on the wheel as the moment comes; hit, a flash; missed, it goes grey; six shots long it burns)
	if k.own_u.wears("ssbeat"):
		if k.reload_t > 0.0 and l._t - _miss_at > 1.5:
			var u := clampf(k.reload_t / maxf(0.1, k.reload_secs()), 0.0, 1.0)
			var now: bool = k.reload_t <= float(k.own_u.N["beat"])
			c.draw_arc(o, 24.0 + 26.0 * u, 0.0, TAU, 40, Color(str(t[0 if now else 4])), 5.0 if now else 2.5)
		elif k.reload_t > 0.0:
			c.draw_arc(o, 24.0, 0.0, TAU, 40, Color(str(IRON[4])), 2.5)
		var since: float = l._t - _hit_at
		if since < 0.25:
			c.draw_arc(o, 24.0 + 120.0 * since, 0.0, TAU, 40, Color(str(t[0])), 9.0 * (1.0 - since * 4.0) + 1.0)
		for i in int(k.own_u.hot):
			var d := Vector2.from_angle(i * TAU / 6.0 + l._t * 3.0)
			var s := d.orthogonal() * 4.0
			c.draw_colored_polygon(PackedVector2Array([o + d * 23.0 + s, o + d * (34.0 + 3.0 * sin(l._t * 20.0 + i * 2.0)), o + d * 23.0 - s]), Color(str(t[2])))
	return most <= 2
