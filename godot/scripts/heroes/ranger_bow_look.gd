## HOW THE RANGER'S THREE TALENTS OF BOW AND TRAPS LOOK (heroes/ranger_bow.gd their rules), all cyan, as what glows on a friend is:
##   BARBED ARROWS  the arrows stand in the enemy, their feathers out toward him; the third in, all three tear out of it and fly off
##                  streaming light, a ring out to where it reaches;
##   LEAPING TRAPS  the trap itself, jaws open, high over the floor from where it burst onto the next enemy, its light arched behind it;
##   TRAP SHOT      the arrow goes on with the trap's jaws round its head and a long tail of light; what it hits, great jaws shut on.
## Drawn over the figures by heroes/ranger_look.gd, with swap_draw.gd's pens; the sparks and rings the fight's own (fx.gd).
extends RefCounted

const Fx := preload("res://scripts/fx.gd")
const STEEL := [Color("#39424e"), Color("#7d8a99"), Color("#d6e0ea")]

var look
## Moments being drawn: {k: "rip" or "bite", x, y, t, dur, list}
var acts: Array = []


func _init(l) -> void:
	look = l


func step(dt: float) -> void:
	for a in acts:
		a["t"] = float(a["t"]) + dt
	acts = acts.filter(func(a): return float(a["t"]) < float(a["dur"]))


func on_event(e: Dictionary, fx) -> void:
	var kind := str(e.get("t", ""))
	if not kind in ["barbRip", "trapBite", "trapLeap", "trapLand", "trapShot"]:
		return
	var x: float = e["x"]
	var y: float = e["y"]
	if kind == "barbRip":
		acts.append({"k": "rip", "x": x, "y": y, "t": 0.0, "dur": 0.42, "list": e["list"]})
	elif kind == "trapBite":
		acts.append({"k": "bite", "x": x, "y": y, "t": 0.0, "dur": 0.5})
	if fx == null or not is_instance_valid(fx):
		return
	var C: Array = look._sd.C
	var cy := PackedColorArray([Color.WHITE, C[2], C[1]])
	match kind:
		"barbRip":
			fx.ring(x, y, float(e["r"]), 0.3, cy, false, {"heavy": true})
			fx.streaks(x, y, 22, cy, 11.0, 9.0, {"z": 14.0, "up": 40.0, "life": 0.24})
			fx.spray(x, y, 14, PackedColorArray([Color("#c8283c"), Color("#8a1428")]), 3.0, 90.0, 14.0)
			fx.flash(x, y, 14.0, 0.6, 0.09, cy)
			fx.glow(x, y, 60.0, 0.16, 40)
			fx.hold_for(0.05)
		"trapBite":
			fx.ring(x, y, float(e["r"]) * 1.1, 0.34, cy, false, {"heavy": true, "double": true})
			fx.streaks(x, y, 20, cy, 10.0, 9.0, {"z": 12.0, "up": 30.0, "life": 0.22})
			fx.flash(x, y, 12.0, 0.7, 0.09, cy)
			fx.glow(x, y, 70.0, 0.18, 40)
			fx.kick(3.2)
			fx.hold_for(0.06)
		"trapLeap":
			fx.ring(x, y, 0.9, 0.2, cy, false)
			fx.streaks(x, y, 8, cy, 3.0, 6.0, {"z": 4.0, "up": 130.0, "life": 0.22})
		"trapLand":
			fx.ring(x, y, float(e["r"]), 0.3, cy, false, {"heavy": true})
			fx.spray(x, y, 18, PackedColorArray([Color("#9a8f80"), Color("#6c6258"), C[2]]), 4.0, 110.0, 2.0)
			fx.flash(x, y, 5.0, 0.6, 0.09, cy)
			fx.glow(x, y, 60.0, 0.16, 40)
			fx.hold_for(0.04)
		"trapShot":
			fx.ring(x, y, float(e["r"]), 0.36, cy, false, {"heavy": true, "double": true})
			fx.streaks(x, y, 16, cy, 14.0, 10.0, {"z": 14.0, "dx": e["vx"], "dy": e["vy"], "spread": 0.35, "life": 0.22})


## An arrow, its head at (hx, hy), pointing the way `a` (radians, on the screen).
func _arrow(d, hx: float, hy: float, a: float, long: float, lit: bool) -> void:
	var u := Vector2(cos(a), sin(a))
	var side := Vector2(-u.y, u.x)
	var b := Vector2(hx, hy) - u * long
	for w in [-1.0, 1.0]:
		Fx.pline(d.c, b.x + side.x * w, b.y + side.y * w, hx + side.x * w, hy + side.y * w, Color("#1c120c"))
	Fx.pline(d.c, b.x, b.y, hx, hy, Color("#e0b47c"))
	# (its feathers: swept back from the shaft on both sides, cyan, white at the tips)
	for k in 5:
		var q: Vector2 = b + u * (k * 1.2)
		for w in [-1.0, 1.0]:
			var out: float = 3.0 if k < 3 else 2.0
			Fx.pline(d.c, q.x, q.y, q.x - u.x * 2.0 + side.x * w * out, q.y - u.y * 2.0 + side.y * w * out, d.C[2] if k < 4 else d.C[1])
	d.dot(b.x, b.y, Color.WHITE, 1, 1)
	if lit:
		d.dot(hx - 1.0, hy - 1.0, Color.WHITE, 3, 3)


## The trap's jaws, `r` game pixels, `open` from 1 to 0 (shut), turned by `turn`: two bars of steel, dark round their edge, `teeth` thick
## teeth in each, cyan at their points, those of the one between those of the other as they shut.
func _jaws(d, cx: float, cy: float, r: float, open: float, turn := 0.0, teeth := 5) -> void:
	var ca := cos(turn)
	var sa := sin(turn)
	var bar := maxf(2.0, roundf(r * 0.1))
	var put := func(lx: float, ly: float, w: float, col: Color) -> void:
		d.dot(cx + lx * ca - ly * sa - w * 0.5, cy + lx * sa + ly * ca - w * 0.5, col, w, w)
	var tl := r * (0.6 if teeth > 5 else 0.42)
	var tw := maxf(3.0, r * (0.22 if teeth > 5 else 0.3))
	for edge in [true, false]:
		for s in [-1.0, 1.0]:
			var high: float = 0.22 + 0.78 * open
			var n := maxi(10, ceili(r * PI / bar))
			for i in n + 1:
				var a := PI * i / n
				put.call(-cos(a) * r, s * sin(a) * r * high, bar + (2.0 if edge else 0.0), STEEL[0] if edge else (STEEL[2] if s < 0.0 else STEEL[1]))
			for k in teeth:
				# (the lower jaw's half a tooth along)
				var a: float = PI * (0.14 + 0.72 * (k + (0.3 if s < 0.0 else 0.7)) / teeth)
				var ly: float = s * sin(a) * r * high
				for q in range(0, ceili(tl), 1):
					var w: float = maxf(1.0, roundf(tw * (1.0 - q / tl)))
					var col: Color = STEEL[0]
					if not edge:
						col = Color.WHITE if q > tl * 0.8 else (d.C[2] if q > tl * 0.5 else STEEL[2])
					put.call(-cos(a) * r * 0.97, ly - s * (q + w * 0.5), w + (2.0 if edge else 0.0), col)


## (Trap Shot) What an arrow carries: a long tail of light, and the jaws round its head.
func carried(d, sx: float, sy: float, u: Vector2, t: float) -> void:
	d.alpha(1.0)
	var side := Vector2(-u.y, u.x)
	for w in [-3.0, -2.0, -1.0, 0.0, 1.0, 2.0, 3.0]:
		var long: float = 58.0 - absf(w) * 13.0
		var a: Vector2 = side * w
		Fx.pline(d.c, sx - u.x * long + a.x, sy - u.y * long + a.y, sx + a.x, sy + a.y, Color(d.C[3] if absf(w) < 1.5 else d.C[2], 0.9 - absf(w) * 0.2))
	d.glow(sx, sy, 13.0, d.C[2], 0.16)
	_jaws(d, sx, sy, 11.0, 0.55 + 0.35 * sin(t * 40.0), u.angle(), 3)


func draw_air(d) -> void:
	if d.fx == null or not is_instance_valid(d.fx):
		return
	d.alpha(1.0)
	var bow = look.kit.bow
	# (the arrows standing in them)
	for x in bow.barbs:
		var at: Vector2 = x["at"]
		for a in x["list"]:
			var jolt: float = maxf(0.0, 1.0 - float(a["t"]) / 0.12) * 2.0
			var u := Vector2(cos(float(a["a"])), sin(float(a["a"])))
			var hx: float = d.gx(at.x, at.y) + float(a["dx"]) + u.x * (2.0 - jolt)
			var hy: float = d.gy(at.x, at.y) - float(a["z"]) + u.y * (2.0 - jolt)
			_arrow(d, hx, hy, float(a["a"]), 21.0, false)
			if x["rip"]:
				d.glow(hx, hy, 9.0, d.C[2], 0.4)
	for l in bow.leaps:
		_leap(d, l)
	for a in acts:
		var k: float = float(a["t"]) / float(a["dur"])
		var cx: float = d.gx(a["x"], a["y"])
		var cy: float = d.gy(a["x"], a["y"]) - 14.0
		if a["k"] == "rip":
			_rip(d, a["list"], cx, cy, k)
		else:
			_bite(d, cx, cy, k)
	d.alpha(1.0)


## Torn out: one on through it, two back and fanned wide past him, each streaming light.
func _rip(d, list: Array, cx: float, cy: float, k: float) -> void:
	var far := 62.0 * (1.0 - pow(1.0 - k, 2.2))
	for i in list.size():
		var a: float = float(list[i]["a"]) + [0.0, PI + 0.7, PI - 0.7][i % 3]
		var u := Vector2(cos(a), sin(a))
		var hx := cx + u.x * (12.0 + far)
		var hy := cy + u.y * (12.0 + far) - sin(k * PI) * 10.0
		d.alpha(1.0 - k)
		var side := Vector2(-u.y, u.x)
		for w in [-2.0, -1.0, 0.0, 1.0, 2.0]:
			var tail: float = (12.0 + far) * (1.0 - absf(w) * 0.2)
			Fx.pline(d.c, hx - u.x * tail + side.x * w, hy - u.y * tail + side.y * w, hx + side.x * w, hy + side.y * w, Color(Color.WHITE if w == 0.0 else d.C[2], (1.0 - k) * (0.95 - absf(w) * 0.25)))
		d.alpha(1.0)
		if k < 0.85:
			_arrow(d, hx, hy, a, 21.0, true)


## Great jaws open round what was hit, and shut on it.
func _bite(d, cx: float, cy: float, k: float) -> void:
	var open := 1.0 if k < 0.16 else maxf(0.0, 1.0 - (k - 0.16) / 0.12)
	d.alpha(1.0 if k < 0.6 else 1.0 - (k - 0.6) / 0.4)
	if k < 0.4:
		d.glow(cx, cy, 30.0, d.C[2], 0.12 * (1.0 - k / 0.4))
	_jaws(d, cx, cy, 38.0, open, 0.0, 6)


## The trap in the air: high, turning, its light arched behind it and its shadow under it.
func _leap(d, l: Dictionary) -> void:
	var from: Vector2 = l["from"]
	var to: Vector2 = l["to"]
	var spot := func(k: float) -> Vector2:
		var w := from.lerp(to, k)
		return Vector2(d.gx(w.x, w.y), d.gy(w.x, w.y) - 4.0 - sin(k * PI) * 46.0)
	var k := clampf(float(l["t"]), 0.0, 1.0)
	var g := from.lerp(to, k)
	d.alpha(0.35)
	d.dot(d.gx(g.x, g.y) - 6.0, d.gy(g.x, g.y) - 1.0, Color.BLACK, 12, 3)
	d.alpha(1.0)
	var was: Vector2 = spot.call(maxf(0.0, k - 0.5))
	for i in range(1, 13):
		var q: Vector2 = spot.call(maxf(0.0, k - 0.5) + minf(k, 0.5) * i / 12.0)
		for w in [-1.0, 0.0, 1.0, 2.0]:
			Fx.pline(d.c, was.x, was.y + w, q.x, q.y + w, Color(d.C[3] if w == 0.0 else d.C[2], 0.85 * i / 12.0))
		was = q
	d.glow(was.x, was.y, 17.0, d.C[2], 0.14)
	d.disc(was.x, was.y, 5.0, STEEL[0])
	d.disc(was.x, was.y, 3.5, d.C[2])
	_jaws(d, was.x, was.y, 17.0, 0.6 + 0.4 * k, k * TAU, 4)
