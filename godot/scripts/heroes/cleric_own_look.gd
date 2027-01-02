## WHAT OF THE CLERIC'S OWN UNIQUES IS SEEN (heroes/cleric_own.gd; drawn by heroes/cleric_look.gd): the ball that swells with what she has stopped, the ball that
## goes round her over her ward, the balls more on her chain, the shards of her broken ward, the ring that closes round her helmet. All of it cyan, or her word's colour.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const IRON := ["#0e0a22", "#232144", "#3a3860", "#5a5882", "#8482a6", "#b6b4cc"]

var l    # heroes/cleric_look.gd
var k    # heroes/cleric.gd
var h
var flying: Array = []
var arcs: Array = []
var bangs: Array = []
var _sooner_at := -9.0


func _init(look) -> void:
	l = look
	k = look.kit
	h = k.h


func told(e: Dictionary) -> bool:
	match str(e["t"]):
		"clShard":
			flying.append({"m": e["m"], "from": h.world + h.face * 0.8, "to": e["m"].world, "secs": float(e["secs"]), "t": 0.0, "n": flying.size()})
		"clHead":
			arcs.append({"at": Vector2(e["x"], e["y"]), "way": Vector2(e["dx"], e["dy"]), "j": int(e["j"]), "r": float(e["r"]), "t": 0.0})
		"clReck":
			bangs.append({"at": Vector2(e["x"], e["y"]), "k": float(e["k"]), "t": 0.0})
		"clSooner":
			_sooner_at = l._t
		_:
			return false
	return true


func step(dt: float) -> void:
	for list in [flying, arcs, bangs]:
		for q in list:
			q["t"] = float(q["t"]) + dt
	flying = flying.filter(func(q): return float(q["t"]) < float(q["secs"]) + 0.1)
	arcs = arcs.filter(func(q): return float(q["t"]) < 0.22)
	bangs = bangs.filter(func(q): return float(q["t"]) < 0.35)


func _hue() -> Array:
	return l.hue()


## Her iron, `r` dots of it, glowing through its cracks (`lit`, 0 to 1).
func iron(c: CanvasItem, o: Vector2, r: float, lit: float) -> void:
	var H := _hue()
	o = o.round()
	for i in 8:
		var d := Vector2.from_angle(i * TAU / 8.0 + 0.2)
		var s := d.orthogonal() * r * 0.24
		c.draw_colored_polygon(PackedVector2Array([o + d * r * 0.8 + s, o + d * r * 1.42, o + d * r * 0.8 - s]), Color(str(IRON[4 if d.y < 0.0 else 2])))
	c.draw_circle(o, r + 1.5, Color(str(IRON[0])))
	c.draw_circle(o, r, Color(str(IRON[2])))
	c.draw_circle(o - Vector2(r, r) * 0.2, r * 0.7, Color(str(IRON[3])))
	c.draw_circle(o - Vector2(r, r) * 0.34, r * 0.3, Color(str(IRON[5])))
	if lit <= 0.03:
		return
	if r < 12.0:
		# (a small one: one glint of light through it)
		c.draw_line(o + Vector2(-r * 0.5, r * 0.25), o + Vector2(r * 0.45, -r * 0.05), H[2], 3.0)
		c.draw_line(o + Vector2(-r * 0.25, r * 0.15), o + Vector2(r * 0.25, 0.0), H[0], 1.5)
		return
	# (the cracks: jagged, no two alike, out of one place a little aside of its middle)
	var from := o + Vector2(r * 0.12, r * 0.08)
	for q: Array in CRACKS:
		var pts := PackedVector2Array([from])
		for p: Array in q:
			pts.append((o + Vector2(p[0], p[1]) * r).round())
		c.draw_polyline(pts, H[2], maxf(2.0, r * 0.17 * lit))
		c.draw_polyline(pts.slice(0, 3), H[1], maxf(1.5, r * 0.1 * lit))
		c.draw_polyline(pts.slice(0, 2), H[0], maxf(1.0, r * 0.08 * lit))


const CRACKS := [[[-0.2, -0.12], [-0.3, -0.5], [-0.62, -0.62]], [[0.38, -0.2], [0.42, -0.58], [0.7, -0.66]], [[0.5, 0.2], [0.86, 0.08]], [[0.1, 0.45], [0.34, 0.66], [0.22, 0.92]], [[-0.38, 0.3], [-0.44, 0.62], [-0.72, 0.58]], [[-0.3, -0.5], [-0.1, -0.84]]]


# --- under everybody ---

func floor_(c: CanvasItem) -> void:
	# (RECKONING given out: the whole circle of it lights up on the floor)
	for q in bangs:
		var u := float(q["t"]) / 0.35
		var H := _hue()
		var o: Vector2 = l.at(q["at"])
		for n in 3:
			c.draw_set_transform(o, 0.0, Vector2(1.0, 0.5))
			c.draw_arc(Vector2.ZERO, lerpf(40.0, 2.9 * 32.0 * sqrt(2.0), 1.0 - pow(1.0 - u, 3.0)) - n * 4.0, 0.0, TAU, 56, H[2 - n], (14.0 - 4.0 * n) * (0.4 + float(q["k"])) * (1.0 - u) + 1.0)
			c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


# --- over everybody ---

func air_(c: CanvasItem) -> void:
	var H := _hue()
	var u = k.own_u
	var foot: Vector2 = l.at(h.world, h._lift)
	# (THE COMET CHAIN over her ward: her hands hold the pane, the iron goes round by itself)
	if u.comet > 0.0 and (k.warding() or not k.attack.is_empty()):
		var a: float = u.comet_t / float(u.N["turn"]) * TAU
		var r: float = float(u.N["comet_r"])
		var was := Vector2.INF
		for i in range(12, -1, -1):
			var d := Vector2.from_angle(a - i * 0.13) * r
			var p: Vector2 = l.at(h.world + d, 40.0)
			if was != Vector2.INF:
				c.draw_line(was, p, Color(H[2] if i > 7 else H[1], 0.9 - i * 0.05), lerpf(13.0, 3.0, i / 12.0))
			was = p
		var hand := foot - Vector2(0, 46)
		for i in 9:
			var p := hand.lerp(was, (i + 0.5) / 9.0).round()
			c.draw_rect(Rect2(p - Vector2(3, 2) if i % 2 else p - Vector2(2, 3), Vector2(6, 4) if i % 2 else Vector2(4, 6)), Color(str(IRON[3 if i % 2 else 4])))
		iron(c, was, 11.0, 0.7)
	# (RECKONING: her ball, as much bigger as her ward has stopped; while her hands are at the ward it hangs at her side)
	if u.ball > 0.0 and h.alive and not h.in_town:
		var big: float = clampf(u.ball / maxf(1.0, k.holds_most()), 0.0, 1.0)
		var tip: Vector2 = k.tip()
		if tip == Vector2.INF or k.warding():
			tip = Vector2(-26 if h.face.x - h.face.y > 0.0 else 26, -22)
		iron(c, foot + tip, lerpf(9.0, 24.0, big) + sin(l._t * 9.0) * big, 0.3 + 0.7 * big)
	# (MANY HEADS: the balls more hang about the first, each on a link of its own; and as she strikes each has its own way through the air)
	if not u.heads.is_empty() and h.alive and not h.in_town:
		var tip: Vector2 = k.tip()
		if tip != Vector2.INF:
			for i in u.heads.size():
				var d := Vector2.from_angle(l._t * 2.2 + i * TAU / u.heads.size()) * Vector2(17.0, 12.0)
				c.draw_line(foot + tip, foot + tip + d, Color(str(IRON[4])), 3.0)
				iron(c, foot + tip + d, 6.5, 0.5)
	for q in arcs:
		var t := float(q["t"]) / 0.22
		var side := 1.0 if int(q["j"]) % 2 else -1.0
		var r: float = float(q["r"]) * (0.96 - 0.13 * int(q["j"]))
		var was := Vector2.INF
		for i in 13:
			var v := i / 12.0
			if v > t * 1.6 or v < t * 1.6 - 0.8:
				was = Vector2.INF
				continue
			var p: Vector2 = l.at((q["at"] as Vector2) + (q["way"] as Vector2).rotated(side * lerpf(-1.7, 1.7, v)) * r, 30.0 + 7.0 * int(q["j"]))
			if was != Vector2.INF:
				c.draw_line(was, p, H[2], 9.0 * (1.0 - t) + 1.0)
				c.draw_line(was, p, H[0], 4.0 * (1.0 - t) + 1.0)
			was = p
	# (BRITTLE LIGHT: a shard of the pane for everybody)
	for q in flying:
		var v := clampf(float(q["t"]) / float(q["secs"]), 0.0, 1.0)
		if is_instance_valid(q["m"]):
			q["to"] = q["m"].world
		var a: Vector2 = l.at(q["from"], 46.0)
		var b: Vector2 = l.at(q["to"], 34.0)
		var p := a.lerp(b, v)
		var d := (b - a).normalized()
		var s := d.orthogonal() * (7.0 + int(q["n"]) % 3 * 2.0)
		var al := 1.0 - clampf((float(q["t"]) - float(q["secs"])) / 0.1, 0.0, 1.0)
		c.draw_line(a.lerp(p, 0.45), p, Color(l.CYAN[2], 0.5 * al), 4.0)
		c.draw_colored_polygon(PackedVector2Array([p - d * 20.0, p + s, p + d * 22.0, p - s * 0.6]), Color(l.CYAN[1], al))
		c.draw_colored_polygon(PackedVector2Array([p - d * 12.0, p + s * 0.4, p + d * 18.0]), Color(l.CYAN[0], al))
	# (IRON VERDICT: the ring round her helmet closes as Judgement comes)
	if u.wears("clverdict") and h.alive and not h.in_town and k.charges[2] < k.max_charges[2] and float(k.full[2]) > 0.0:
		var on := clampf(1.0 - float(k.cd[2]) / float(k.full[2]), 0.0, 1.0)
		var lit: bool = l._t - _sooner_at < 0.18
		c.draw_set_transform(foot - Vector2(0, 88), 0.0, Vector2(1.0, 0.42))
		c.draw_arc(Vector2.ZERO, 22.0, -PI / 2.0, -PI / 2.0 + TAU * on, 28, l.CYAN[0 if lit else 2], 7.0 if lit else 4.5)
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
